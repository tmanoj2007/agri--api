import { getConfiguredMarkets } from './markets.js'
import { demoHistoricalMarketPrices } from './historicalDemoPrices.js'

const verifiedMarketPriceRecords = []

export async function getMarketsForDistrict({ countryId, stateId, districtId }) {
  return getConfiguredMarkets({ countryId, stateId, districtId })
}

export async function getMandiComparisonData({
  cropId,
  countryId,
  stateId,
  districtId,
  marketId,
  dataStatus,
}) {
  const configuredMarkets = getConfiguredMarkets({ countryId, stateId, districtId })
  if (!configuredMarkets.some((market) => market.id === marketId)) {
    throw new Error('The selected market is not configured for this district.')
  }

  const marketData = configuredMarkets.map((market) => {
    const records = dataStatus === 'DEMO'
      ? demoHistoricalMarketPrices.filter((record) => (
        record.cropId === cropId
        && record.countryId === countryId
        && record.stateId === stateId
        && record.districtId === districtId
        && record.marketId === market.id
        && record.dataStatus === 'DEMO'
        && record.unit === 'INR per quintal'
        && Number.isFinite(record.minimumPrice)
        && Number.isFinite(record.maximumPrice)
        && Number.isFinite(record.modalPrice)
      ))
      : verifiedMarketPriceRecords.filter((record) => (
        record.dataStatus === 'VERIFIED'
        && isCompleteMarketRecord(record)
        && record.cropId === cropId
        && record.countryId === countryId
        && record.stateId === stateId
        && record.districtId === districtId
        && record.marketId === market.id
        && record.unit === 'INR per quintal'
      ))

    return { market, records }
  }).filter(({ records }) => records.length > 0)

  if (marketData.length === 0) return []

  const commonDates = marketData.reduce((dates, { records }, index) => {
    const recordDates = new Set(records.map((record) => record.date))
    return index === 0
      ? recordDates
      : new Set([...dates].filter((date) => recordDates.has(date)))
  }, new Set())
  const comparisonDate = [...commonDates].sort().at(-1)
  if (!comparisonDate) return []

  return marketData.map(({ market, records }) => ({
    market,
    record: records.find((record) => record.date === comparisonDate),
  }))
}

function isCompleteMarketRecord(record) {
  return record.verified === true
    && record.date
    && record.unit
    && Number.isFinite(record.minimumPrice)
    && Number.isFinite(record.maximumPrice)
    && Number.isFinite(record.modalPrice)
    && record.source
    && record.lastUpdated
}

export async function getHistoricalMarketPrices({
  cropId,
  countryId,
  stateId,
  districtId,
  marketId,
  quantity,
  unit,
}) {
  const selectedMarket = getConfiguredMarkets({ countryId, stateId, districtId })
    .find((market) => market.id === marketId)

  if (!selectedMarket) {
    throw new Error('The selected market is not configured for this district. Choose a configured market and try again.')
  }
  const verifiedRecords = selectedMarket.dataStatus === 'VERIFIED'
    ? verifiedMarketPriceRecords.filter((record) => (
      record.dataStatus === 'VERIFIED'
      && isCompleteMarketRecord(record)
      && record.cropId === cropId
      && record.countryId === countryId
      && record.stateId === stateId
      && record.districtId === districtId
      && record.marketId === marketId
    ))
    : []
  const demoRecords = demoHistoricalMarketPrices.filter((record) => (
      record.cropId === cropId
      && record.countryId === countryId
      && record.stateId === stateId
      && record.districtId === districtId
      && record.marketId === marketId
      && record.dataStatus === 'DEMO'
      && record.unit === 'INR per quintal'
      && Number.isFinite(record.minimumPrice)
      && Number.isFinite(record.maximumPrice)
      && Number.isFinite(record.modalPrice)
      && record.date
    ))
  const records = (verifiedRecords.length > 0 ? verifiedRecords : demoRecords)
    .sort((a, b) => a.date.localeCompare(b.date))
  const dataStatus = records[0]?.dataStatus ?? null
  const usingDemoFallback = dataStatus === 'DEMO' && selectedMarket.dataStatus === 'VERIFIED'

  return {
    status: records.length > 0 ? 'ready' : 'unavailable',
    records,
    marketStatus: selectedMarket.dataStatus,
    dataStatus,
    quantity,
    unit,
    message: records.length > 0
      ? dataStatus === 'VERIFIED'
        ? 'Verified historical market records are available.'
        : usingDemoFallback
          ? 'DEMO DATA — NOT ACTUAL MARKET PRICES. No verified price history is configured for this selection; synthetic sample records are shown for demonstration only.'
          : 'DEMO DATA — NOT ACTUAL MARKET PRICES. Synthetic sample records are shown for demonstration only.'
      : selectedMarket.dataStatus === 'VERIFIED'
        ? 'Historical data unavailable: no verified or matching DEMO records are configured for this selection.'
        : 'Historical data unavailable: no matching DEMO records are configured for this crop and market.',
  }
}
