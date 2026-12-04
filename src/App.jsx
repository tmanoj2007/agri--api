import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Calculator,
  CheckCircle,
  Clock,
  CurrencyInr,
  Database,
  Globe,
  Info,
  Leaf,
  MapPin,
  List,
  ShieldCheck,
  Storefront,
  TrendUp,
  X,
} from '@phosphor-icons/react'
import ForecastApp from './components/ForecastApp.jsx'
import SearchableSelect from './components/SearchableSelect.jsx'
import FixedLocationField from './components/FixedLocationField.jsx'
import { cropCatalog, getCropById } from './data/crops.js'
import { getDemoPreview } from './data/demoPreviewData.js'
import { getConfiguredMarkets } from './data/markets.js'
import { getDistrictById, getStateById, pilotLocation } from './data/locations.js'

function TaglineReveal() {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      ref.current.querySelectorAll('span').forEach((word) => word.classList.add('active'))
      return
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('active')
      })
    }, { rootMargin: '0px 0px -20% 0px', threshold: 0.7 })

    ref.current.querySelectorAll('span').forEach((word) => observer.observe(word))
    return () => observer.disconnect()
  }, [])

  const words = 'Clear crop prices and honest estimates help a farmer plan the next sale with confidence.'.split(' ')

  return (
    <section className="reveal-section" ref={ref} aria-label="Core benefit">
      <p className="heading-3 reveal-copy">
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>{word}{' '}</span>
        ))}
      </p>
    </section>
  )
}

function App() {
  const [activeScreen, setActiveScreen] = useState('landing')
  const landingScrollPosition = useRef(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cropId, setCropId] = useState('tomato')
  const countryId = pilotLocation.countryId
  const stateId = pilotLocation.stateId
  const selectedState = getStateById(countryId, stateId)
  const [districtId, setDistrictId] = useState('guntur')
  const selectedDistrict = getDistrictById(countryId, stateId, districtId)
  const [marketId, setMarketId] = useState('')
  const selectedDistrictMarkets = getConfiguredMarkets({ countryId, stateId, districtId })
  const marketOptions = selectedDistrictMarkets.map((market) => ({
    value: market.id,
    label: market.dataStatus === 'DEMO'
      ? `${market.name} · DEMO synthetic test option`
      : `${market.name} · VERIFIED market listing`,
  }))
  const selectedCrop = getCropById(cropId)
  const demoPreview = getDemoPreview(cropId)
  const [bestMarket, alternativeMarket] = demoPreview?.markets ?? []
  const estimatedNet = (market) => market.price - market.transportCost - market.sellingCost
  const cropOptions = cropCatalog.map(({ id, name }) => ({ value: id, label: name }))

  useEffect(() => {
    window.scrollTo(0, activeScreen === 'forecast' ? 0 : landingScrollPosition.current)
  }, [activeScreen])

  const openForecast = () => {
    landingScrollPosition.current = window.scrollY
    setActiveScreen('forecast')
  }

  if (activeScreen === 'forecast') {
    return <ForecastApp onBack={() => setActiveScreen('landing')} />
  }

  return (
    <div className="page-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <nav className="nav-wrap" aria-label="Main navigation">
          <a className="brand" href="#top" aria-label="AgriPrice AI home">
            <span className="brand-mark"><Leaf size={20} weight="fill" /></span>
            <span>AgriPrice <strong>AI</strong></span>
          </a>

          <div className="desktop-nav">
            <a href="#forecast">Forecast</a>
            <a href="#how-it-works">How it works</a>
            <a href="#trust">Data trust</a>
          </div>

          <div className="nav-actions">
            <div className="language-select" aria-label="Interface language">
              <Globe size={16} aria-hidden="true" />
              <span>English demo</span>
            </div>
            <button className="nav-menu" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((open) => !open)}>
              {menuOpen ? <X size={22} /> : <List size={22} />}
              <span className="sr-only">Toggle menu</span>
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="mobile-menu" id="mobile-menu">
            <a href="#forecast" onClick={() => setMenuOpen(false)}>Forecast</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#trust" onClick={() => setMenuOpen(false)}>Data trust</a>
            <button type="button" onClick={() => { setMenuOpen(false); openForecast() }}>Check Crop Price Forecast</button>
          </div>
        )}
      </header>

      <main id="main-content">
        <section className="hero-section" id="top">
          <div className="hero-copy">
            <div className="eyebrow"><Leaf size={16} weight="fill" /> Andhra Pradesh market information prototype</div>
            <h1 className="heading-1 hero-heading">Check crop market records <span>before you sell.</span></h1>
            <p className="body-2 hero-subhead">Review available historical records and clearly labelled sample data for Andhra Pradesh crops. No live prices or AI prediction are generated.</p>
            <button className="button-primary button-lg" type="button" onClick={openForecast}>
              Check Crop Price Forecast <ArrowRight size={20} weight="bold" />
            </button>
            <p className="caption-2 hero-proof">English demo · No account required</p>
          </div>

          <div className="hero-visual" id="forecast">
            <img
              className="hero-farm-image"
              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=82"
              alt="Green fields in a rural farming landscape"
              fetchPriority="high"
            />
            <div className="forecast-card">
              <div className="forecast-topline">
                <div className="app-brand"><span className="brand-mark"><Leaf size={18} weight="fill" /></span><span>AgriPrice <strong>AI</strong></span></div>
                <span className="sample-label"><span /> Sample data</span>
              </div>
              <div className="forecast-card-head">
                <div>
                  <p className="caption-3">Your market overview</p>
                  <h2 className="title-2">{selectedDistrict?.name ?? 'Choose a district'}</h2>
                </div>
                <span className="market-date">DEMO PREVIEW</span>
              </div>

              <div className="crop-picker">
                <span className="crop-icon-preview" aria-hidden="true">{selectedCrop.icon}</span>
                <SearchableSelect
                  label="Choose a crop"
                  options={cropOptions}
                  value={cropId}
                  onChange={setCropId}
                  placeholder="Search crops"
                  emptyMessage="No crops found"
                />
              </div>

              <div className="forecast-controls">
                <FixedLocationField label="Country" value="India" />
                <FixedLocationField label="State" value="Andhra Pradesh" />
                <SearchableSelect
                  label="District"
                  options={(selectedState?.districts ?? []).map(({ id, name }) => ({ value: id, label: name }))}
                  value={districtId}
                  onChange={(nextDistrictId) => {
                    setDistrictId(nextDistrictId)
                    setMarketId('')
                  }}
                  placeholder="Search districts"
                  disabled={!selectedState?.districts.length}
                />
                <SearchableSelect
                  label="Market or mandi"
                  options={marketOptions}
                  value={marketId}
                  onChange={setMarketId}
                  placeholder={marketOptions.length
                    ? 'Search configured markets'
                    : 'No configured markets available for this district'}
                  emptyMessage="No configured markets available for this district"
                  disabled={!districtId || marketOptions.length === 0}
                />
              </div>
              <p className="location-data-note" role="status">
                {selectedDistrictMarkets.length === 0
                  ? 'No configured markets available for this district.'
                  : selectedDistrictMarkets.some((market) => market.dataStatus === 'VERIFIED')
                    ? `Verified market options are configured for ${selectedDistrict?.name}.`
                    : `Configured market options are available for ${selectedDistrict?.name}.`}
                {selectedDistrictMarkets.some((market) => market.dataStatus === 'DEMO') && ' DEMO options are not real mandis.'}
                {' '}The demonstration values below are not linked to this location.
              </p>

              {demoPreview ? (
                <>
                  <div className="price-panel">
                    <div className="price-panel-heading">
                      <div>
                        <p className="body-6">Illustrative price range</p>
                        <p className="price-value">₹{demoPreview.priceRange.minimum.toLocaleString('en-IN')} to ₹{demoPreview.priceRange.maximum.toLocaleString('en-IN')}</p>
                        <p className="caption-2">per {selectedCrop.unit} · sample only</p>
                      </div>
                      <span className="price-icon"><TrendUp size={22} weight="bold" /></span>
                    </div>
                  </div>

                  <div className="mandi-heading">
                    <div><h3>Illustrative mandi comparison</h3><span>Sample price per {selectedCrop.unit}</span></div>
                    <span className="caption-3">DEMO</span>
                  </div>
                  <div className="mandi-list" aria-label="Illustrative demo mandi comparison">
                    {[bestMarket, alternativeMarket].map((market, index) => (
                      <article className={`mandi-row ${index === 0 ? 'featured' : ''}`} key={market.name}>
                        <span className="mandi-icon"><Storefront size={18} /></span>
                        <div className="mandi-name"><strong>{market.name}</strong><small>Illustrative data only</small></div>
                        <div className="mandi-price"><b>₹{market.price.toLocaleString('en-IN')}</b>{index === 0 && <small className="mandi-difference">+₹{(market.price - alternativeMarket.price).toLocaleString('en-IN')} / {selectedCrop.unit}</small>}</div>
                        <div className="mandi-net"><small>Sample net</small><b>₹{estimatedNet(market).toLocaleString('en-IN')}</b></div>
                      </article>
                    ))}
                  </div>

                  <div className="net-row">
                    <div>
                      <p className="caption-3">Illustrative net per {selectedCrop.unit}</p>
                      <p className="net-value">₹{estimatedNet(bestMarket).toLocaleString('en-IN')}</p>
                      <p className="net-note">Sample price less sample selling costs</p>
                    </div>
                    <span className="net-calculation"><Calculator size={17} /> Demo calculation</span>
                  </div>
                </>
              ) : (
                <div className="data-unavailable" role="status">
                  <Database size={22} />
                  <div>
                    <strong>Market data is not available for {selectedCrop.name} yet.</strong>
                    <p>No verified market record is connected for this crop. No price estimate is shown.</p>
                  </div>
                </div>
              )}
              <p className="demo-disclaimer"><Info size={14} /> Sample Demo Data · Not Live Market Prices · Not linked to the selected district</p>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Prototype status">
          <span><ShieldCheck size={20} /> Prototype in pilot preparation</span>
          <span><CheckCircle size={20} /> English demo interface</span>
          <span><Info size={20} /> No live prices or AI prediction</span>
        </section>

        <section className="problem-section section-pad">
          <div className="section-intro">
            <p className="eyebrow-text">The selling decision</p>
            <h2 className="heading-2">From scattered market information to a clear next step</h2>
          </div>
          <div className="problem-grid">
            <article className="problem-card">
              <p className="caption-3">The challenge</p>
              <h3 className="heading-5">Market information can be difficult to verify</h3>
              <p className="body-6">Farmers need to know whether a price is historical, sample data, or connected to a verified source.</p>
            </article>
            <article className="solution-card">
              <p className="caption-3">In this prototype</p>
              <h3 className="heading-5">See the available records and their status</h3>
              <p className="body-6">Review synthetic history where configured, see when data is unavailable, and try a return calculation using costs you enter.</p>
            </article>
          </div>
        </section>

        <section className="benefits-section section-pad" aria-labelledby="benefits-title">
          <div className="section-intro centered">
            <p className="eyebrow-text">Practical benefits</p>
            <h2 className="heading-2" id="benefits-title">Know more before you sell</h2>
          </div>
          <div className="benefit-grid">
            <article className="benefit-card">
              <span className="benefit-icon"><TrendUp size={24} weight="bold" /></span>
              <h3 className="heading-5">Review sample price history</h3>
              <p className="body-6">View four clearly labelled synthetic records for any catalogue crop and configured district market. DEMO values are not actual prices.</p>
            </article>
            <article className="benefit-card">
              <span className="benefit-icon"><Storefront size={24} weight="bold" /></span>
              <h3 className="heading-5">Check configured markets</h3>
              <p className="body-6">Market listings are shown separately from price records. A listing does not mean that prices are available.</p>
            </article>
            <article className="benefit-card">
              <span className="benefit-icon"><CurrencyInr size={24} weight="bold" /></span>
              <h3 className="heading-5">Try an illustrative return</h3>
              <p className="body-6">Enter selling costs to see a calculation from the displayed sample price. It is not a profit guarantee.</p>
            </article>
          </div>
        </section>

        <TaglineReveal />

        <section className="how-section section-pad" id="how-it-works">
          <div className="section-intro">
            <p className="eyebrow-text">How it works</p>
            <h2 className="heading-2">Three steps to check available records</h2>
          </div>
          <div className="steps-grid">
            {[['1', 'Choose your crop', 'Select from the catalogue of 11 crops. Synthetic DEMO records are available for every configured market option.'], ['2', 'Check market data', 'Select a district and market. Review the separate market listing status and price data status.'], ['3', 'Try a cost calculation', 'Enter your own selling costs to calculate an illustrative gross revenue and net return from the displayed sample price.']].map(([number, title, text]) => (
              <article className="step-card" key={number}>
                <span className="step-number">{number}</span>
                <h3 className="heading-5">{title}</h3>
                <p className="body-6">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="coverage-section section-pad">
          <div className="coverage-copy">
            <p className="eyebrow-text">Built around local choices</p>
            <h2 className="heading-2">Designed for Andhra Pradesh farmers</h2>
            <p className="body-3">The catalogue covers 28 Andhra Pradesh districts and 11 crops, with 35 source-backed VERIFIED market listings and 11 clearly labelled DEMO options. Ten districts have a DEMO-only selection rather than a sourced real market name. Synthetic history is available for all catalogue crops and configured options. No verified price history is connected.</p>
            <div className="language-row">
              <span>English demo interface</span>
            </div>
          </div>
          <div className="coverage-card">
            <div className="crop-image-grid">
              <img src="https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=700&q=82" alt="Fresh tomatoes growing in an agricultural field" />
              <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=82" alt="Paddy and green agricultural fields" />
            </div>
            <div className="coverage-item"><MapPin size={22} /><div><p className="title-3">Pilot region</p><p className="body-6">Andhra Pradesh. District and market data will be added after verification.</p></div></div>
            <div className="coverage-item"><Leaf size={22} /><div><p className="title-3">Crops</p><p className="body-6">11 catalogue crops</p></div></div>
          </div>
        </section>

        <section className="trust-section section-pad" id="trust">
          <div className="trust-heading">
            <p className="eyebrow-text">Clear and transparent</p>
            <h2 className="heading-2">Know what the estimate means</h2>
          </div>
          <div className="trust-grid">
            <article><Database size={24} /><h3 className="heading-5">Data source</h3><p className="body-6">Synthetic history is labelled DEMO. Market listings marked VERIFIED have a source for their identity, but no verified price records are connected.</p></article>
            <article><Clock size={24} /><h3 className="heading-5">Update time</h3><p className="body-6">The app uses static prototype data. It does not fetch live prices or update market records.</p></article>
            <article><ShieldCheck size={24} /><h3 className="heading-5">Forecast limits</h3><p className="body-6">No AI forecast is generated. Sample calculations are not guaranteed prices, profit, or financial advice.</p></article>
          </div>
        </section>

        <section className="faq-section section-pad">
          <div className="section-intro centered">
            <p className="eyebrow-text">Common questions</p>
            <h2 className="heading-2">A clear answer before you act</h2>
          </div>
          <div className="faq-list">
            {[
              ['Is this a guaranteed crop price?', 'No. The app does not generate an AI prediction or guarantee prices. Its historical DEMO records are synthetic and are not actual market prices.'],
              ['Where does the market data come from?', 'The Anakapalli price history is a synthetic prototype fixture. VERIFIED market listings cite official sources for their identity, but no verified price records are connected.'],
              ['Are prices updated live?', 'No. The app uses static prototype data and does not connect to a live AGMARKNET or e-NAM price feed.'],
              ['Which crops have historical records?', 'All 11 catalogue crops have four synthetic DEMO records for each configured market option. They are illustrative only and are not actual market prices.'],
              ['Can I use it in Telugu or Hindi?', 'Not in this demo. The current interface is English only.'],
              ['Do I need to register?', 'No account or registration is required to use this local prototype.'],
              ['Does it include transport costs?', 'You can enter transportation and other selling costs yourself. The calculation uses only the costs you enter.'],
              ['Is the preview live market data?', 'No. Every sample number in this preview is demonstration data, not a current mandi price.'],
            ].map(([question, answer]) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </section>

        <section className="final-cta section-pad">
          <div>
            <p className="eyebrow-text">Start with the basics</p>
            <h2 className="heading-2">Check available market records before your next trip</h2>
            <p className="body-3">No account is needed to explore this prototype. DEMO values are synthetic and are not live prices.</p>
          </div>
          <button className="button-primary button-lg" type="button" onClick={openForecast}>
            Check Crop Price Forecast <ArrowRight size={20} weight="bold" />
          </button>
        </section>
      </main>

      <footer>
        <a className="brand" href="#top"><span className="brand-mark"><Leaf size={20} weight="fill" /></span><span>AgriPrice <strong>AI</strong></span></a>
        <p className="caption-2">Privacy and terms pages are not yet available in this prototype.</p>
        <p className="caption-2">Prototype · No live prices or AI forecast</p>
      </footer>
    </div>
  )
}

export default App
