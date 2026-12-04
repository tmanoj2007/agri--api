import { getConfiguredMarketById, marketCatalogue } from './markets.js'
import { andhraPradeshCatalogue } from './andhraPradeshCatalogue.js'
import { cropCatalog } from './crops.js'

const dataSource = 'AgriPrice AI synthetic prototype fixture'
const configuredDemoMarket = getConfiguredMarketById('demo-anakapalli-market')
const configuredDistrict = andhraPradeshCatalogue.districts.find(
  ({ id }) => id === configuredDemoMarket.districtId,
)
const sharedLocation = {
  countryId: configuredDemoMarket.countryId,
  countryName: andhraPradeshCatalogue.countryName,
  stateId: configuredDemoMarket.stateId,
  stateName: configuredDemoMarket.stateName,
  districtId: configuredDemoMarket.districtId,
  districtName: configuredDistrict.name,
  marketId: configuredDemoMarket.id,
  marketName: configuredDemoMarket.name,
  unit: 'INR per quintal',
  source: dataSource,
  dataStatus: 'DEMO',
}

function createDemoRecords(cropId, cropName, prices) {
  return prices.map(([date, minimumPrice, maximumPrice, modalPrice]) => ({
    cropId,
    cropName,
    ...sharedLocation,
    date,
    minimumPrice,
    maximumPrice,
    modalPrice,
  }))
}

const existingDemoRecords = [
  ...createDemoRecords('tomato', 'Tomato', [
    ['2026-10-01', 1820, 2360, 2115],
    ['2026-10-08', 1940, 2490, 2235],
    ['2026-10-15', 1760, 2310, 2050],
    ['2026-10-22', 2010, 2580, 2340],
  ]),
  ...createDemoRecords('chilli', 'Chilli', [
    ['2026-10-01', 10840, 11920, 11460],
    ['2026-10-08', 11110, 12380, 11825],
    ['2026-10-15', 10490, 11760, 11240],
    ['2026-10-22', 11320, 12640, 12075],
  ]),
  ...createDemoRecords('paddy', 'Paddy', [
    ['2026-10-01', 2140, 2290, 2225],
    ['2026-10-08', 2180, 2340, 2270],
    ['2026-10-15', 2110, 2280, 2205],
    ['2026-10-22', 2200, 2370, 2305],
  ]),
]

const demoPriceBaselines = {
  tomato: 2340,
  chilli: 12075,
  paddy: 2305,
  maize: 2540,
  cotton: 6890,
  turmeric: 7810,
  onion: 1865,
  groundnut: 5680,
  mango: 3340,
  banana: 2185,
  'red-gram': 7120,
}
const sampleDates = ['2026-10-01', '2026-10-08', '2026-10-15', '2026-10-22']
const samplePriceChanges = [-48, 36, -22, 61]

function stableMarketOffset(marketId) {
  return [...marketId].reduce((total, character) => total + character.charCodeAt(0), 0) % 481 - 240
}

function createCatalogueDemoRecords(market, crop, marketIndex) {
  const baseline = demoPriceBaselines[crop.id]
  const marketOffset = stableMarketOffset(market.id) + marketIndex * 37

  return sampleDates.map((date, index) => {
    const modalPrice = baseline + marketOffset + samplePriceChanges[index]
    return {
      cropId: crop.id,
      cropName: crop.name,
      countryId: market.countryId,
      countryName: andhraPradeshCatalogue.countryName,
      stateId: market.stateId,
      stateName: market.stateName,
      districtId: market.districtId,
      districtName: andhraPradeshCatalogue.districts.find(({ id }) => id === market.districtId).name,
      marketId: market.id,
      marketName: market.name,
      unit: 'INR per quintal',
      source: `${dataSource} (illustrative values; not a market source)`,
      dataStatus: 'DEMO',
      date,
      minimumPrice: modalPrice - 115,
      maximumPrice: modalPrice + 135,
      modalPrice,
    }
  })
}

const existingDemoKeys = new Set(
  existingDemoRecords.map(({ cropId, marketId }) => `${cropId}:${marketId}`),
)

const catalogueDemoRecords = marketCatalogue.flatMap((market) => (
  cropCatalog.flatMap((crop) => (
    existingDemoKeys.has(`${crop.id}:${market.id}`)
      ? []
      : createCatalogueDemoRecords(
        market,
        crop,
        marketCatalogue.filter(({ districtId }) => districtId === market.districtId)
          .findIndex(({ id }) => id === market.id),
      )
  ))
))

export const demoHistoricalMarketPrices = [
  ...existingDemoRecords,
  ...catalogueDemoRecords,
]
