import { useEffect, useMemo, useState } from 'react'
import { ArrowsLeftRight, Storefront, WarningCircle } from '@phosphor-icons/react'
import { getMandiComparisonData } from '../data/marketPriceService.js'
import { calculateGrossRevenue, calculateNetReturn } from '../data/priceCalculations.js'
import './MandiComparison.css'

const EMPTY_ITEMS = []
const EMPTY_COSTS = {}

const costFields = [
  { key: 'transport', label: 'Transportation cost' },
  { key: 'loading', label: 'Loading cost' },
  { key: 'unloading', label: 'Unloading cost' },
  { key: 'commission', label: 'Commission and other selling expenses' },
]

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}

function dateLabel(date) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function calculateMarketReturn(item, costs, quantity, quantityUnit) {
  const costValues = costFields.map(({ key }) => costs[item.market.id]?.[key])
  const costsAreComplete = costValues.every((value) => (
    value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0
  ))
  const grossRevenue = calculateGrossRevenue(item.record.modalPrice, quantity, quantityUnit)
  const netReturn = costsAreComplete
    ? calculateNetReturn(grossRevenue, costValues.map(Number))
    : null
  return { grossRevenue, netReturn }
}

function MarketCostInputs({ marketId, costs, onChange }) {
  const hasInvalidCost = costFields.some(({ key }) => {
    const value = costs[marketId]?.[key]
    return value !== undefined && value !== ''
      && (!Number.isFinite(Number(value)) || Number(value) < 0)
  })

  return (
    <>
      <div className="mandi-cost-fields">
        {costFields.map(({ key, label }) => (
          <label key={key}>
            <span>{label} (₹)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={costs[marketId]?.[key] ?? ''}
              onChange={(event) => onChange(marketId, key, event.target.value)}
              aria-label={`${label} for ${marketId}`}
              aria-invalid={Boolean(
                costs[marketId]?.[key] !== undefined
                && costs[marketId][key] !== ''
                && (!Number.isFinite(Number(costs[marketId][key])) || Number(costs[marketId][key]) < 0),
              )}
            />
          </label>
        ))}
      </div>
      {hasInvalidCost && <p className="mandi-cost-validation" role="alert">Selling costs must be valid amounts of ₹0 or more.</p>}
    </>
  )
}

function MandiComparison({
  cropId,
  cropName,
  countryId,
  stateId,
  districtId,
  districtName,
  marketId,
  quantity,
  quantityUnit,
  dataStatus,
}) {
  const requestKey = JSON.stringify([cropId, countryId, stateId, districtId, marketId, dataStatus])
  const [comparisonResult, setComparisonResult] = useState(null)
  const [costState, setCostState] = useState({ requestKey: '', values: {} })
  const comparisonState = comparisonResult?.requestKey === requestKey
    ? comparisonResult.status
    : 'loading'
  const comparisonItems = comparisonResult?.requestKey === requestKey
    ? comparisonResult.items
    : EMPTY_ITEMS
  const comparisonError = comparisonResult?.requestKey === requestKey
    ? comparisonResult.error
    : ''
  const costs = costState.requestKey === requestKey ? costState.values : EMPTY_COSTS

  useEffect(() => {
    let active = true

    getMandiComparisonData({
      cropId,
      countryId,
      stateId,
      districtId,
      marketId,
      dataStatus,
    })
      .then((items) => {
        if (!active) return
        setComparisonResult({
          requestKey,
          status: items.length > 0 ? 'ready' : 'unavailable',
          items,
          error: '',
        })
      })
      .catch((error) => {
        if (!active) return
        setComparisonResult({
          requestKey,
          status: 'error',
          items: [],
          error: error instanceof Error ? error.message : 'An unexpected comparison error occurred.',
        })
      })

    return () => { active = false }
  }, [cropId, countryId, stateId, districtId, marketId, dataStatus, requestKey])

  const marketReturns = useMemo(() => comparisonItems.map((item) => ({
    marketId: item.market.id,
    ...calculateMarketReturn(item, costs, quantity, quantityUnit),
  })), [comparisonItems, costs, quantity, quantityUnit])
  const allCostsValid = marketReturns.length >= 2 && marketReturns.every(({ netReturn }) => netReturn !== null)
  const highestReturn = allCostsValid
    ? Math.max(...marketReturns.map(({ netReturn }) => netReturn))
    : null
  const comparisonDate = comparisonItems[0]?.record.date
  const statusLabel = dataStatus === 'DEMO' ? 'DEMO comparison only' : 'Verified data comparison'
  const selectedMarketPrice = comparisonItems.find(({ market }) => market.id === marketId)?.record.modalPrice

  function updateCost(marketId, key, value) {
    setCostState((current) => {
      const currentCosts = current.requestKey === requestKey ? current.values : {}
      return {
        requestKey,
        values: {
          ...currentCosts,
          [marketId]: {
            ...currentCosts[marketId],
            [key]: value,
          },
        },
      }
    })
  }

  return (
    <section className="mandi-comparison" aria-labelledby="mandi-comparison-title" aria-busy={comparisonState === 'loading'}>
      <header className="mandi-comparison-header">
        <div className="mandi-comparison-heading">
          <span className="mandi-comparison-icon"><ArrowsLeftRight size={20} weight="bold" /></span>
          <div>
            <p className="caption-3">Selling cost comparison</p>
            <h3 className="title-2" id="mandi-comparison-title">Compare Mandis</h3>
          </div>
        </div>
        <span className={`mandi-status-badge${dataStatus === 'DEMO' ? ' is-demo' : ''}`}>{statusLabel}</span>
      </header>

      <p className="mandi-comparison-intro">
        Compare {cropName} market records for {comparisonDate ? dateLabel(comparisonDate) : 'the selected location'}.
        Enter your own selling costs. No transport distances or costs are assumed.
      </p>

      {dataStatus === 'DEMO' && (
        <p className="mandi-demo-warning" role="note">
          DEMO DATA — NOT ACTUAL MARKET PRICES. These synthetic values are for testing only and are not verified AGMARKNET or e-NAM data.
        </p>
      )}

      {comparisonState === 'loading' && (
        <div className="mandi-comparison-loading" role="status">
          <span />
          <span />
          <span />
          <p>Loading comparable market records…</p>
        </div>
      )}

      {comparisonState === 'error' && (
        <div className="mandi-comparison-message is-error" role="alert">
          <WarningCircle size={20} aria-hidden="true" />
          <p>Market comparison could not be loaded: {comparisonError}</p>
        </div>
      )}

      {comparisonState === 'unavailable' && (
        <div className="mandi-comparison-message" role="status">
          <Storefront size={20} aria-hidden="true" />
          <p>
            No comparable {dataStatus === 'DEMO' ? 'DEMO' : 'verified'} historical price records are configured for {cropName} in {districtName || 'this district'}.
            A configured market listing does not guarantee price history. No price is shown as zero or estimated.
          </p>
        </div>
      )}

      {comparisonState === 'ready' && (
        <>
          {comparisonItems.length < 2 && (
            <div className="mandi-comparison-message" role="status">
              <Storefront size={20} aria-hidden="true" />
              <p>
                Only {comparisonItems.length} configured market has matching {dataStatus === 'DEMO' ? 'DEMO' : 'verified'} records for this crop and date.
                At least two comparable markets are needed for a side by side comparison.
              </p>
            </div>
          )}

          {comparisonItems.length >= 2 && !allCostsValid && (
            <p className="mandi-cost-hint" role="status">
              Enter transportation, loading, unloading, and commission costs for every market to compare net returns.
            </p>
          )}

          <div className="mandi-comparison-table-wrap">
            <table className="mandi-comparison-table">
              <thead>
                <tr>
                  <th scope="col">Market</th>
                  <th scope="col">Location</th>
                  <th scope="col">Modal price</th>
                  <th scope="col">Price difference vs selected</th>
                  <th scope="col">Min / max</th>
                  <th scope="col">Price date</th>
                  <th scope="col">Source and status</th>
                  <th scope="col">Selling costs</th>
                  <th scope="col">Gross revenue / net return</th>
                </tr>
              </thead>
              <tbody>
                {comparisonItems.map((item) => {
                  const { grossRevenue, netReturn } = marketReturns.find(({ marketId }) => marketId === item.market.id)
                  const isHighest = allCostsValid && netReturn === highestReturn
                  const priceDifference = item.record.modalPrice - selectedMarketPrice
                  return (
                    <tr className={isHighest ? 'is-highest' : ''} key={item.market.id}>
                      <th scope="row">
                        {item.market.name}
                        <span className="mandi-row-status">
                          {item.market.dataStatus === 'DEMO' ? 'DEMO option, not a real mandi' : 'VERIFIED market listing'}
                        </span>
                      </th>
                      <td>{item.record.districtName}, {item.record.stateName}</td>
                      <td>{formatCurrency(item.record.modalPrice)} / quintal</td>
                      <td>{item.market.id === marketId ? 'Selected market' : `${priceDifference >= 0 ? '+' : '−'}${formatCurrency(Math.abs(priceDifference))} / quintal`}</td>
                      <td>{formatCurrency(item.record.minimumPrice)} / {formatCurrency(item.record.maximumPrice)}</td>
                      <td>{dateLabel(item.record.date)}</td>
                      <td>{item.record.source}<span className="mandi-row-status">{item.record.dataStatus}</span></td>
                      <td><MarketCostInputs marketId={item.market.id} costs={costs} onChange={updateCost} /></td>
                      <td>
                        {formatCurrency(grossRevenue)} gross
                        <br />
                        {netReturn === null ? 'Enter all costs' : formatCurrency(netReturn)}
                        {isHighest && <span className="mandi-best-return">Highest net return</span>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mandi-comparison-cards">
            {comparisonItems.map((item) => {
              const { grossRevenue, netReturn } = marketReturns.find(({ marketId }) => marketId === item.market.id)
              const isHighest = allCostsValid && netReturn === highestReturn
              const priceDifference = item.record.modalPrice - selectedMarketPrice
              return (
                <article className={`mandi-market-card${isHighest ? ' is-highest' : ''}`} key={item.market.id}>
                  <div className="mandi-market-card-heading">
                    <div>
                      <p className="caption-2">{item.record.districtName}, {item.record.stateName}</p>
                      <h4 className="title-3">{item.market.name}</h4>
                      <p className="mandi-listing-status">
                        {item.market.dataStatus === 'DEMO' ? 'DEMO option, not a real mandi' : 'VERIFIED market listing'}
                      </p>
                    </div>
                    <span className={`mandi-status-badge${item.record.dataStatus === 'DEMO' ? ' is-demo' : ''}`}>{item.record.dataStatus}</span>
                  </div>
                  <dl className="mandi-market-prices">
                    <div><dt>Modal price</dt><dd>{formatCurrency(item.record.modalPrice)} / quintal</dd></div>
                    <div><dt>Price difference</dt><dd>{item.market.id === marketId ? 'Selected market' : `${priceDifference >= 0 ? '+' : '−'}${formatCurrency(Math.abs(priceDifference))} / quintal`}</dd></div>
                    <div><dt>Minimum</dt><dd>{formatCurrency(item.record.minimumPrice)}</dd></div>
                    <div><dt>Maximum</dt><dd>{formatCurrency(item.record.maximumPrice)}</dd></div>
                    <div><dt>Price date</dt><dd>{dateLabel(item.record.date)}</dd></div>
                    <div className="mandi-market-source"><dt>Source</dt><dd>{item.record.source}</dd></div>
                  </dl>
                  <MarketCostInputs marketId={item.market.id} costs={costs} onChange={updateCost} />
                  <div className="mandi-net-return">
                    <span>Gross revenue for {quantity} {quantityUnit}</span>
                    <strong>{formatCurrency(grossRevenue)}</strong>
                    <span>Estimated net return after entered costs</span>
                    <strong>{netReturn === null ? 'Enter all costs' : formatCurrency(netReturn)}</strong>
                    {isHighest && <span className="mandi-best-return">Highest comparable net return</span>}
                  </div>
                </article>
              )
            })}
          </div>

          <p className="mandi-calculation-note">
            Gross revenue = modal price per quintal × quantity in quintals. Kilograms are converted at 100 kg per quintal. Net return = gross revenue − transportation, loading, unloading, and commission costs you enter. Unentered expenses are not included.
          </p>
        </>
      )}
    </section>
  )
}

export default MandiComparison
