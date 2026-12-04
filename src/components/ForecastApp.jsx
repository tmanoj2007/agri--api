import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Database,
  Leaf,
  MapPin,
  WarningCircle,
} from '@phosphor-icons/react'
import SearchableSelect from './SearchableSelect.jsx'
import FixedLocationField from './FixedLocationField.jsx'
import MandiComparison from './MandiComparison.jsx'
import { cropCatalog, getCropById } from '../data/crops.js'
import { getHistoricalMarketPrices, getMarketsForDistrict } from '../data/marketPriceService.js'
import { getCountryById, getDistrictById, getStateById, pilotLocation } from '../data/locations.js'
import { calculateDemoEstimate } from '../data/priceCalculations.js'
import './ForecastApp.css'

const MINIMUM_LOADING_FEEDBACK_MS = 250

const quantityUnits = [
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'quintal', label: 'Quintals' },
]

function optionsFrom(items) {
  return items.map(({ id, name }) => ({ value: id, label: name }))
}

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDatasetDate(value) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function HistoricalPriceChart({ records, dataStatus }) {
  const values = records.map((record) => record.modalPrice)
  const minimum = Math.min(...values)
  const maximum = Math.max(...values)
  const range = maximum - minimum || 1
  const points = records.map((record, index) => {
    const x = records.length === 1 ? 324 : 88 + (index * 472) / (records.length - 1)
    const y = 164 - ((record.modalPrice - minimum) / range) * 112
    return { ...record, x, y }
  })
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const firstDate = records[0]?.date
  const lastDate = records.at(-1)?.date

  return (
    <figure className="historical-chart">
      <figcaption className="historical-chart-caption">
        <span>{dataStatus === 'DEMO' ? 'DEMO modal price trend' : 'Historical modal price trend'}</span>
        <span>₹ per quintal</span>
      </figcaption>
      <svg
        viewBox="0 0 600 210"
        role="img"
        aria-label={`${dataStatus === 'DEMO' ? 'Synthetic demo' : 'Historical'} modal price trend from ${formatDatasetDate(firstDate)} to ${formatDatasetDate(lastDate)}, in rupees per quintal`}
        preserveAspectRatio="xMidYMid meet"
      >
        {[52, 108, 164].map((y) => (
          <line key={y} x1="88" x2="560" y1={y} y2={y} className="historical-chart-grid" />
        ))}
        <text x="82" y="46" textAnchor="end" className="historical-chart-axis">
          {formatPrice(maximum)}
        </text>
        <text x="82" y="168" textAnchor="end" className="historical-chart-axis">
          {formatPrice(minimum)}
        </text>
        <polyline points={line} className="historical-chart-line" />
        {points.map((point) => (
          <g key={point.date}>
            <circle cx={point.x} cy={point.y} r="5" className="historical-chart-point">
              <title>{`${formatDatasetDate(point.date)}: ${formatPrice(point.modalPrice)} per quintal`}</title>
            </circle>
            <text x={point.x} y="196" textAnchor="middle" className="historical-chart-date">
              {point.date.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  )
}

function ForecastApp({ onBack }) {
  const [cropId, setCropId] = useState('')
  const countryId = pilotLocation.countryId
  const stateId = pilotLocation.stateId
  const [districtId, setDistrictId] = useState('')
  const [marketId, setMarketId] = useState('')
  const [markets, setMarkets] = useState([])
  const [marketsState, setMarketsState] = useState('idle')
  const [marketsError, setMarketsError] = useState('')
  const [quantity, setQuantity] = useState('')
  const [quantityUnit, setQuantityUnit] = useState('kg')
  const [formError, setFormError] = useState('')
  const [lookupError, setLookupError] = useState('')
  const [resultState, setResultState] = useState('idle')
  const [priceRecords, setPriceRecords] = useState([])
  const [resultMessage, setResultMessage] = useState('')
  const [resultMarketStatus, setResultMarketStatus] = useState('')
  const [resultDataStatus, setResultDataStatus] = useState('')
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const marketRequestId = useRef(0)

  const country = getCountryById(countryId)
  const state = getStateById(countryId, stateId)
  const district = getDistrictById(countryId, stateId, districtId)
  const crop = getCropById(cropId)
  const districtOptions = optionsFrom(state?.districts ?? [])
  const marketOptions = markets.map((market) => ({
    value: market.id,
    label: market.dataStatus === 'DEMO'
      ? `${market.name} · DEMO synthetic test option`
      : `${market.name} · VERIFIED market listing`,
  }))
  const selectedMarket = marketOptions.find((market) => market.value === marketId)
  const selectedMarketRecord = markets.find((market) => market.id === marketId)

  async function loadMarketsForDistrict(nextCountryId, nextStateId, nextDistrictId) {
    const requestId = marketRequestId.current + 1
    marketRequestId.current = requestId
    setMarkets([])
    setMarketsError('')

    if (!nextCountryId || !nextStateId || !nextDistrictId) {
      setMarketsState('idle')
      return
    }

    setMarketsState('loading')
    try {
      const availableMarkets = await getMarketsForDistrict({
        countryId: nextCountryId,
        stateId: nextStateId,
        districtId: nextDistrictId,
      })
      if (marketRequestId.current !== requestId) return
      setMarkets(availableMarkets)
      setMarketsState(availableMarkets.length > 0 ? 'ready' : 'empty')
    } catch (error) {
      if (marketRequestId.current !== requestId) return
      setMarketsError(error instanceof Error ? error.message : 'An unexpected market lookup error occurred.')
      setMarketsState('error')
    }
  }

  const latestRecord = useMemo(() => {
    return [...priceRecords].sort((a, b) => new Date(b.date) - new Date(a.date))[0] ?? null
  }, [priceRecords])
  const datasetDateRange = priceRecords.length > 0
    ? `${formatDatasetDate(priceRecords[0].date)} to ${formatDatasetDate(priceRecords.at(-1).date)}`
    : 'Unavailable'
  const demoEstimate = resultDataStatus === 'DEMO' && submittedRequest
    ? calculateDemoEstimate(priceRecords, submittedRequest.quantity, submittedRequest.unit)
    : null

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const parsedQuantity = Number(quantity)
    if (!cropId) {
      setFormError('Choose a crop to continue.')
      return
    }
    if (!districtId || !district) {
      setFormError('Choose a district to check for available market records.')
      return
    }
    if (marketsState === 'loading') {
      setFormError('Markets are still loading. Wait a moment and try again.')
      return
    }
    if (!marketId) {
      setFormError(markets.length > 0
        ? 'Choose a market to check its price records.'
        : 'No configured markets available for this district. Choose another district to continue.')
      return
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setFormError('Enter a quantity greater than zero.')
      return
    }

    setResultState('loading')
    setLookupError('')
    setResultMessage('')
    setResultMarketStatus('')
    setResultDataStatus('')
    setPriceRecords([])
    const request = {
      cropId,
      countryId,
      stateId,
      districtId,
      marketId,
      quantity: parsedQuantity,
      unit: quantityUnit,
    }
    setSubmittedRequest(request)

    try {
      await new Promise((resolve) => window.setTimeout(resolve, MINIMUM_LOADING_FEEDBACK_MS))
      const historicalData = await getHistoricalMarketPrices(request)
      setPriceRecords(historicalData.records)
      setResultMessage(historicalData.message)
      setResultMarketStatus(historicalData.marketStatus)
      setResultDataStatus(historicalData.dataStatus ?? '')
      setResultState(historicalData.status)
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : 'An unexpected data lookup error occurred.')
      setResultState('error')
    }
  }

  const quantityError = formError === 'Enter a quantity greater than zero.'

  return (
    <div className="forecast-app">
      <header className="forecast-app-header">
        <button className="forecast-back-button" type="button" onClick={onBack}>
          <ArrowLeft size={20} aria-hidden="true" />
          <span>Back to AgriPrice AI</span>
        </button>
        <a className="forecast-app-brand" href="#forecast-app-top" aria-label="AgriPrice AI forecast">
          <span className="forecast-app-brand-mark"><Leaf size={18} weight="fill" /></span>
          <span>AgriPrice <strong>AI</strong></span>
        </a>
      </header>

      <main className="forecast-app-main" id="forecast-app-top">
        <div className="forecast-app-intro">
          <div className="forecast-app-eyebrow"><MapPin size={16} weight="fill" /> Farmer forecast tool</div>
          <h1 className="heading-3">Check crop prices before you sell</h1>
          <p className="body-3">Choose your crop and location to view matching historical market records. This prototype does not generate an AI price prediction.</p>
        </div>

        <div className="forecast-app-layout">
          <form className="forecast-form-card" onSubmit={handleSubmit} noValidate>
            <div className="forecast-form-heading">
              <span className="forecast-step-number">1</span>
              <div>
                <h2 className="title-2">Your crop and location</h2>
                <p className="body-6">Select the produce and market area you want to check.</p>
              </div>
            </div>

            <div className="forecast-form-fields">
              <SearchableSelect
                label="Crop"
                options={cropCatalog.map(({ id, name }) => ({ value: id, label: name }))}
                value={cropId}
                onChange={(value) => {
                  setCropId(value)
                  setFormError('')
                  setResultState('idle')
                  setPriceRecords([])
                  setResultMessage('')
                  setResultMarketStatus('')
                  setResultDataStatus('')
                }}
                placeholder="Search crops"
                emptyMessage="No matching crops"
              />
              <div className="forecast-location-fields">
                <FixedLocationField label="Country" value={country?.name ?? 'India'} />
                <FixedLocationField label="State" value={state?.name ?? 'Andhra Pradesh'} />
                <SearchableSelect
                  label="District"
                  options={districtOptions}
                  value={districtId}
                  onChange={(value) => {
                    setDistrictId(value)
                    setMarketId('')
                    void loadMarketsForDistrict(countryId, stateId, value)
                    setFormError('')
                    setResultState('idle')
                    setResultMessage('')
                    setResultMarketStatus('')
                    setResultDataStatus('')
                  }}
                  placeholder="Search districts"
                  disabled={!stateId}
                />
              </div>
              <div className="forecast-market-field" aria-busy={marketsState === 'loading'}>
                <SearchableSelect
                  label="Market or mandi"
                  options={marketOptions}
                  value={marketId}
                  onChange={(value) => {
                    setMarketId(value)
                    setFormError('')
                    setResultState('idle')
                    setResultMessage('')
                    setResultMarketStatus('')
                    setResultDataStatus('')
                  }}
                  placeholder={marketsState === 'loading'
                    ? 'Loading markets…'
                    : marketOptions.length
                      ? 'Search markets'
                      : districtId
                        ? 'No configured markets available'
                        : 'Select a district first'}
                  emptyMessage="No configured markets available for this district"
                  disabled={!districtId || marketsState !== 'ready' || marketOptions.length === 0}
                />
              </div>
              {districtId && marketsState === 'loading' && (
                <p className="forecast-market-note" role="status">Loading configured markets for {district?.name}…</p>
              )}
              {districtId && marketsState === 'empty' && (
                <p className="forecast-market-note" role="status">
                  No configured markets available for this district. Select another district to continue. Only verified or clearly labelled demo entries appear here.
                </p>
              )}
              {districtId && marketsState === 'error' && (
                <div className="forecast-market-error" role="alert">
                  <p>Could not load markets for {district?.name}: {marketsError}</p>
                  <button type="button" onClick={() => void loadMarketsForDistrict(countryId, stateId, districtId)}>Retry loading markets</button>
                </div>
              )}
              {selectedMarketRecord?.dataStatus === 'DEMO' && (
                <p className="forecast-market-note forecast-market-demo" role="status">
                  DEMO ONLY. This is a test option, not a real mandi. Synthetic sample records are available for the crop catalogue and are not actual prices.
                </p>
              )}
              {selectedMarketRecord?.dataStatus === 'VERIFIED' && (
                <p className="forecast-market-note" role="note">
                  VERIFIED identifies the market listing and its source, not price data. Any synthetic demonstration records are labelled DEMO separately.
                </p>
              )}
            </div>

            <div className="forecast-quantity-group">
              <label className="forecast-field-label" htmlFor="forecast-quantity">Quantity to sell</label>
              <div className="forecast-quantity-controls">
                <input
                  id="forecast-quantity"
                  aria-describedby={quantityError ? 'forecast-form-error' : undefined}
                  aria-invalid={quantityError}
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter quantity"
                  value={quantity}
                  onChange={(event) => {
                    setQuantity(event.target.value)
                    setFormError('')
                    setResultState('idle')
                    setResultMessage('')
                    setResultMarketStatus('')
                    setResultDataStatus('')
                  }}
                />
                <label className="sr-only" htmlFor="forecast-quantity-unit">Quantity unit</label>
                <select
                  id="forecast-quantity-unit"
                  value={quantityUnit}
                  onChange={(event) => {
                    setQuantityUnit(event.target.value)
                    setResultState('idle')
                    setResultMessage('')
                    setResultMarketStatus('')
                    setResultDataStatus('')
                  }}
                >
                  {quantityUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
                </select>
              </div>
            </div>

            {formError && <p className="forecast-form-error" id="forecast-form-error" role="alert">{formError}</p>}

            <button className="button-primary button-lg forecast-submit" type="submit" disabled={resultState === 'loading'}>
              {resultState === 'loading' ? 'Checking records…' : 'Get Price Forecast'}
              {resultState !== 'loading' && <ArrowRight size={20} weight="bold" aria-hidden="true" />}
            </button>
            {resultState === 'loading' && (
              <p className="forecast-inline-loading" role="status">Checking configured price data for {crop?.name ?? 'the selected crop'}…</p>
            )}
            {(resultState === 'ready' || resultState === 'unavailable' || resultState === 'error') && (
              <section className={`forecast-inline-result forecast-inline-result-${resultState}`} role={resultState === 'error' ? 'alert' : 'status'} aria-live="polite">
                <h3 className="title-3">
                  {resultState === 'ready'
                    ? resultDataStatus === 'DEMO' ? 'DEMO historical data found' : 'Historical market data found'
                    : resultState === 'unavailable'
                      ? 'Historical data unavailable'
                      : 'Forecast lookup failed'}
                </h3>
                <p className="body-6">
                  {resultState === 'error' ? lookupError : resultMessage}
                </p>
                {submittedRequest && (
                  <p className="caption-2">
                    {crop?.name} · {district?.name} · {selectedMarketRecord?.name} · {submittedRequest.quantity} {submittedRequest.unit}
                  </p>
                )}
              </section>
            )}
            <p className="forecast-form-footnote">No AI prediction is generated without a validated model and supporting data.</p>
          </form>

          <section className="forecast-result-card" aria-live="polite" aria-busy={resultState === 'loading'}>
            <div className="forecast-result-heading">
              <div className="forecast-result-icon"><Database size={20} weight="duotone" /></div>
              <div>
                <p className="caption-3">Market information</p>
                <h2 className="title-2">Price details</h2>
              </div>
            </div>

            <div className="forecast-data-notice">
              <span className="forecast-data-notice-dot" />
              <p><strong>Data status:</strong> Historical values appear only when the selected crop and market have matching records. DEMO records are synthetic prototype data, not actual prices or verified AGMARKNET or e-NAM data.</p>
            </div>

            {resultState === 'idle' && (
              <div className="forecast-empty-state">
                <span className="forecast-empty-icon"><Leaf size={24} weight="duotone" /></span>
                <h3 className="title-3">Your market details will appear here</h3>
                <p className="body-6">Select a crop and market to check whether historical records are configured.</p>
              </div>
            )}

            {resultState === 'loading' && (
              <div className="forecast-loading-state" role="status">
                <span className="forecast-skeleton forecast-skeleton-title" />
                <span className="forecast-skeleton" />
                <span className="forecast-skeleton forecast-skeleton-short" />
                <span className="caption-2">Checking available records…</span>
              </div>
            )}

            {resultState === 'unavailable' && (
              <>
                <div className="forecast-result-summary">
                  <div className="forecast-result-crop">
                    <span className="forecast-crop-symbol" aria-hidden="true">{crop?.icon}</span>
                    <div>
                      <p className="caption-2">Selected crop</p>
                      <h3 className="title-3">{crop?.name}</h3>
                    </div>
                  </div>
                  <div className="forecast-result-location">
                    <MapPin size={17} aria-hidden="true" />
                    <span>{[country?.name, state?.name, district?.name, selectedMarket?.label].filter(Boolean).join(' · ')}</span>
                  </div>
                </div>
                {selectedMarketRecord?.dataStatus === 'DEMO' && (
                  <p className="forecast-market-note forecast-market-demo" role="status">
                    DEMO market selection only. This entry is not a real mandi and is not connected to market price data.
                  </p>
                )}
                <div className="forecast-unavailable" role="status">
                  <WarningCircle size={22} weight="duotone" aria-hidden="true" />
                  <div>
                    <h3 className="title-3">
                      {resultDataStatus === 'DEMO' ? 'DEMO historical data unavailable' : 'Historical market data unavailable'}
                    </h3>
                    <p className="body-6">{resultMessage}</p>
                  </div>
                </div>
                <dl className="forecast-result-metadata">
                  <div><dt>Quantity</dt><dd>{quantity} {quantityUnit}</dd></div>
                  <div><dt>Market price</dt><dd>Unavailable</dd></div>
                  <div><dt>Latest record date</dt><dd>Unavailable</dd></div>
                  <div><dt>Market listing status</dt><dd>{resultMarketStatus === 'DEMO' ? 'DEMO option · not a real mandi' : 'VERIFIED listing'}</dd></div>
                  <div><dt>Market listing source</dt><dd>{selectedMarketRecord?.source ?? 'Unavailable'}</dd></div>
                  <div><dt>Price data status</dt><dd>{resultDataStatus || 'Unavailable'}</dd></div>
                  <div><dt>Historical price source</dt><dd>{resultDataStatus === 'DEMO' ? 'Synthetic prototype fixture' : resultMarketStatus === 'DEMO' ? 'No matching DEMO records' : 'No verified historical price records configured'}</dd></div>
                  <div><dt>Dataset date range</dt><dd>Unavailable</dd></div>
                </dl>
                <p className="forecast-history-heading"><Clock size={17} aria-hidden="true" /> Historical prices</p>
                <p className="forecast-history-empty">{resultMessage}</p>
              </>
            )}

            {resultState === 'error' && (
              <div className="forecast-error-state" role="alert">
                <WarningCircle size={22} weight="duotone" aria-hidden="true" />
                <div>
                  <h3 className="title-3">Market records could not be checked</h3>
                  <p className="body-6">{lookupError} Please try again. No price estimate has been generated.</p>
                </div>
              </div>
            )}

            {resultState === 'ready' && (
              <>
                <div className="forecast-result-summary">
                  <div className="forecast-result-crop">
                    <span className="forecast-crop-symbol" aria-hidden="true">{crop?.icon}</span>
                    <div>
                      <p className="caption-2">Selected crop</p>
                      <h3 className="title-3">{crop?.name}</h3>
                    </div>
                  </div>
                  <div className="forecast-result-location">
                    <MapPin size={17} aria-hidden="true" />
                    <span>{[country?.name, state?.name, district?.name, selectedMarket?.label].filter(Boolean).join(' · ')}</span>
                  </div>
                </div>
                {latestRecord && (
                  <div className={`forecast-latest-price${resultDataStatus === 'DEMO' ? ' forecast-latest-price-demo' : ''}`}>
                    <p className="caption-2">
                      {resultDataStatus === 'DEMO' ? 'Latest DEMO sample modal price · not verified' : 'Latest recorded modal price'}
                    </p>
                    <strong>{formatPrice(latestRecord.modalPrice)} <span>/ quintal</span></strong>
                  </div>
                )}
                <dl className="forecast-result-metadata">
                  <div><dt>Quantity</dt><dd>{quantity} {quantityUnit}</dd></div>
                  <div><dt>Market</dt><dd>{selectedMarket?.label ?? 'Selected district markets'}</dd></div>
                  <div><dt>Latest record date</dt><dd>{latestRecord ? formatDatasetDate(latestRecord.date) : 'Unavailable'}</dd></div>
                  <div><dt>Market listing status</dt><dd>{resultMarketStatus === 'DEMO' ? 'DEMO option · not a real mandi' : 'VERIFIED listing'}</dd></div>
                  <div><dt>Price data status</dt><dd>{resultDataStatus === 'DEMO' ? 'DEMO only · not verified' : 'VERIFIED prices'}</dd></div>
                  <div><dt>Market listing source</dt><dd>{selectedMarketRecord?.source ?? 'Unavailable'}</dd></div>
                  <div><dt>Price data source</dt><dd>{latestRecord?.source ?? 'Unavailable'}</dd></div>
                  <div><dt>Dataset date range</dt><dd>{datasetDateRange}</dd></div>
                </dl>
                {resultDataStatus === 'DEMO' && (
                  <div className="historical-demo-warning" role="note">
                    DEMO DATA — NOT ACTUAL MARKET PRICES. These synthetic prototype values are for interface testing only and are not verified AGMARKNET or e-NAM data.
                  </div>
                )}
                <HistoricalPriceChart records={priceRecords} dataStatus={resultDataStatus} />
                {demoEstimate && (
                  <div className="forecast-demo-estimate">
                    <h3 className="title-3">Transparent DEMO estimate</h3>
                    <dl>
                      <div><dt>Previous sample price</dt><dd>{formatPrice(demoEstimate.previousPrice)} / quintal</dd></div>
                      <div><dt>Latest sample price</dt><dd>{formatPrice(demoEstimate.latestPrice)} / quintal</dd></div>
                      <div><dt>Price trend</dt><dd>
                        {demoEstimate.recentChange > 0 ? 'Upward' : demoEstimate.recentChange < 0 ? 'Downward' : 'Unchanged'}
                        {' · '}{demoEstimate.recentChange >= 0 ? '+' : '−'}{formatPrice(Math.abs(demoEstimate.recentChange))} / quintal
                      </dd></div>
                      <div><dt>DEMO estimated price</dt><dd>{formatPrice(demoEstimate.estimatedPrice)} / quintal</dd></div>
                      <div><dt>Estimated selling value for {submittedRequest.quantity} {submittedRequest.unit}</dt><dd>{formatPrice(demoEstimate.estimatedSellingValue)}</dd></div>
                    </dl>
                    <p>
                      The estimate adds the latest change to the latest sample modal price. Selling value multiplies that estimate by quantity, converting kilograms at 100 kg per quintal. This is a transparent demonstration calculation, not an AI prediction or validated forecast.
                    </p>
                  </div>
                )}
                <div className="historical-sample-range" aria-label="Latest sample price range">
                  <div><span>{resultDataStatus === 'DEMO' ? 'Sample minimum' : 'Minimum price'}</span><strong>{formatPrice(latestRecord.minimumPrice)} / quintal</strong></div>
                  <div><span>{resultDataStatus === 'DEMO' ? 'Sample maximum' : 'Maximum price'}</span><strong>{formatPrice(latestRecord.maximumPrice)} / quintal</strong></div>
                </div>
                <p className="forecast-history-heading"><Clock size={17} aria-hidden="true" /> Historical price records</p>
                <div className="forecast-history-list">
                  {priceRecords.map((record) => (
                    <article className="forecast-history-row" key={`${record.marketId}-${record.date}`}>
                      <div>
                        <strong>{formatDatasetDate(record.date)}</strong>
                        <span>{record.source} · {record.dataStatus}</span>
                      </div>
                      <p>{formatPrice(record.modalPrice)} <span>/ quintal</span></p>
                    </article>
                  ))}
                </div>
                <div className="forecast-no-estimate">
                  <CheckCircle size={18} aria-hidden="true" />
                  <p>{resultDataStatus === 'DEMO'
                    ? 'The estimate above is derived only from synthetic DEMO records using the displayed calculation. No AI model is used.'
                    : 'Historical records are shown above. No AI price estimate is available.'}</p>
                </div>
              </>
            )}

            {resultState === 'error' && (
              <div className="forecast-error-state" role="alert">
                <WarningCircle size={22} weight="duotone" aria-hidden="true" />
                <div>
                  <h3 className="title-3">Market records could not be checked</h3>
                  <p className="body-6">The data lookup failed: {lookupError} No price estimate has been generated. Please try again.</p>
                  <button className="forecast-retry-button" type="button" onClick={handleSubmit}>Try again</button>
                </div>
              </div>
            )}

            {(resultState === 'ready' || resultState === 'unavailable') && submittedRequest && (
              <MandiComparison
                key={`${submittedRequest.cropId}-${submittedRequest.countryId}-${submittedRequest.stateId}-${submittedRequest.districtId}-${submittedRequest.marketId}-${submittedRequest.dataStatus ?? resultMarketStatus}`}
                cropId={submittedRequest.cropId}
                cropName={getCropById(submittedRequest.cropId)?.name ?? 'selected crop'}
                countryId={submittedRequest.countryId}
                stateId={submittedRequest.stateId}
                districtId={submittedRequest.districtId}
                districtName={getDistrictById(
                  submittedRequest.countryId,
                  submittedRequest.stateId,
                  submittedRequest.districtId,
                )?.name ?? 'selected district'}
                marketId={submittedRequest.marketId}
                quantity={submittedRequest.quantity}
                quantityUnit={submittedRequest.unit}
                dataStatus={resultDataStatus || 'DEMO'}
              />
            )}
          </section>
        </div>

        <p className="forecast-app-trust"><CheckCircle size={16} aria-hidden="true" /> DEMO history is synthetic. VERIFIED prices require a source and update date.</p>
      </main>
    </div>
  )
}

export default ForecastApp
