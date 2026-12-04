import { getConfiguredMarketById } from './markets.js'
import { andhraPradeshCatalogue } from './andhraPradeshCatalogue.js'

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

export const demoHistoricalMarketPrices = [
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
