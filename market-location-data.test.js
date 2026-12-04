import assert from 'node:assert/strict'
import test from 'node:test'
import { getDistrictById, getStateById } from './src/data/locations.js'
import {
  demoMarketDirectory,
  districtMarketMapping,
  marketCatalogue,
  verifiedMarketDirectory,
} from './src/data/markets.js'
import { demoHistoricalMarketPrices } from './src/data/historicalDemoPrices.js'
import {
  getMandiComparisonData,
  getHistoricalMarketPrices,
  getMarketsForDistrict,
} from './src/data/marketPriceService.js'
import { cropCatalog } from './src/data/crops.js'

const location = {
  countryId: 'india',
  stateId: 'andhra-pradesh',
}
const demoMarketId = 'demo-anakapalli-market'

test('all Andhra Pradesh districts have a separate market mapping', async () => {
  const state = getStateById(location.countryId, location.stateId)

  assert.ok(state)
  assert.equal(state.districts.length, 28)
  assert.ok(state.districts.some(({ id, name }) => id === 'markapuram' && name === 'Markapuram'))
  assert.ok(state.districts.some(({ id, name }) => id === 'polavaram' && name === 'Polavaram'))
  assert.deepEqual(Object.keys(districtMarketMapping).sort(), state.districts.map(({ id }) => id).sort())
  assert.equal(new Set(marketCatalogue.map(({ id }) => id)).size, marketCatalogue.length)
  const normalizedMarketKeys = marketCatalogue.map(({ districtId, name }) => (
    `${districtId}:${name.trim().toLocaleLowerCase()}`
  ))
  assert.equal(new Set(normalizedMarketKeys).size, normalizedMarketKeys.length)
  assert.equal(marketCatalogue.length, 36)
  assert.equal(verifiedMarketDirectory.length, 35)
  assert.equal(demoMarketDirectory.length, 1)
  assert.equal(Object.values(districtMarketMapping).filter((marketIds) => marketIds.length > 0).length, 18)
  assert.equal(Object.values(districtMarketMapping).filter((marketIds) => marketIds.length === 0).length, 10)

  for (const market of marketCatalogue) {
    assert.ok(state.districts.some(({ id }) => id === market.districtId))
    assert.ok(market.id && market.name && market.stateId && market.stateName && market.source)
    assert.ok(['DEMO', 'VERIFIED'].includes(market.dataStatus))
  }

  for (const district of state.districts) {
    const markets = await getMarketsForDistrict({ ...location, districtId: district.id })
    assert.ok(Array.isArray(markets))
    assert.ok(markets.every((market) => market.districtId === district.id))
    const expectedMarketIds = {
      anakapalli: [demoMarketId, 'verified-enam-anakapalli-anakapalli'],
      ananthapuramu: [
        'verified-enam-ananthapuramu-ananthapuramu',
        'verified-enam-ananthapuramu-kalyandurg',
        'verified-enam-ananthapuramu-rayadurg-apmc',
      ],
      annamayya: [
        'verified-enam-annamayya-gurramkonda',
        'verified-enam-annamayya-kalikiri',
        'verified-enam-annamayya-madanapalle',
      ],
      bapatla: ['verified-enam-bapatla-parchur-apmc', 'verified-enam-bapatla-vemuru-bhattiprolu'],
      chittoor: ['verified-enam-chittoor-palamaner', 'verified-enam-chittoor-punganur'],
      'dr-br-ambedkar-konaseema': ['verified-enam-dr-br-ambedkar-konaseema-ravulapalem-apmc'],
      'east-godavari': ['verified-enam-east-godavari-gopalapuram'],
      eluru: ['verified-enam-eluru-denduluru', 'verified-enam-eluru-eluru'],
      guntur: [
        'verified-guntur-market-yard',
        'verified-enam-guntur-duggirala',
        'verified-enam-guntur-tadikonda-apmc',
        'verified-enam-guntur-tenali',
      ],
      kurnool: [
        'verified-enam-kurnool-adoni',
        'verified-enam-kurnool-kurnool',
        'verified-enam-kurnool-pattikonda',
        'verified-enam-kurnool-yemmiganur',
      ],
      ntr: ['verified-enam-ntr-jaggayyapet-apmc'],
      palnadu: [
        'verified-enam-palnadu-chilakaluripet-apmc',
        'verified-enam-palnadu-piduguralla',
        'verified-enam-palnadu-sattenapalle-apmc',
      ],
      'sri-potti-sriramulu-nellore': [
        'verified-podalakur-sub-market-yard',
        'verified-enam-sri-potti-sriramulu-nellore-rapur',
      ],
      'sri-sathya-sai': ['verified-enam-sri-sathya-sai-hindupur'],
      srikakulam: ['verified-enam-srikakulam-ichapuram-apmc'],
      tirupati: ['verified-tirupati-mango-market-yard'],
      vizianagaram: ['verified-enam-vizianagaram-bobbili-apmc', 'verified-enam-vizianagaram-vizianagaram-apmc'],
      'ysr-kadapa': ['verified-enam-ysr-kadapa-kadapa'],
    }
    assert.deepEqual(markets.map(({ id }) => id), expectedMarketIds[district.id] ?? [])
  }
})

test('Anakapalli exposes its DEMO fixture and separately sourced VERIFIED listing', async () => {
  const district = getDistrictById(location.countryId, location.stateId, 'anakapalli')
  const markets = await getMarketsForDistrict({ ...location, districtId: 'anakapalli' })
  const demoMarket = markets.find(({ dataStatus }) => dataStatus === 'DEMO')
  const verifiedMarket = markets.find(({ dataStatus }) => dataStatus === 'VERIFIED')

  assert.equal(district.name, 'Anakapalli')
  assert.equal(markets.length, 2)
  assert.equal(demoMarket.id, demoMarketId)
  assert.equal(demoMarket.countryId, location.countryId)
  assert.equal(demoMarket.stateId, location.stateId)
  assert.equal(demoMarket.stateName, 'Andhra Pradesh')
  assert.equal(demoMarket.districtId, district.id)
  assert.match(demoMarket.name, /DEMO/)
  assert.match(demoMarket.source, /prototype fixture/)
  assert.notEqual(demoMarket.name, district.name)
  assert.equal(verifiedMarket.id, 'verified-enam-anakapalli-anakapalli')
  assert.equal(verifiedMarket.name, 'Anakapalli')
  assert.equal(verifiedMarket.districtId, district.id)
  assert.equal(verifiedMarket.dataStatus, 'VERIFIED')
  assert.match(verifiedMarket.source, /sansad\.in/)
  assert.equal(verifiedMarketDirectory.length, 35)
  assert.ok(verifiedMarketDirectory.every(({ source }) => /https:\/\/.+/.test(source)))
})

test('every configured market and crop returns only matching historical records', async () => {
  const configuredMarkets = marketCatalogue
  assert.equal(demoHistoricalMarketPrices.length, 12)
  assert.deepEqual(
    demoMarketDirectory.map(({ id }) => id),
    configuredMarkets.filter(({ dataStatus }) => dataStatus === 'DEMO').map(({ id }) => id),
  )
  assert.deepEqual(
    verifiedMarketDirectory.map(({ id }) => id),
    configuredMarkets.filter(({ dataStatus }) => dataStatus === 'VERIFIED').map(({ id }) => id),
  )
  assert.ok(demoHistoricalMarketPrices.every((record) => {
    const market = configuredMarkets.find(({ id }) => id === record.marketId)
    return market
      && market.dataStatus === 'DEMO'
      && market.districtId === record.districtId
      && market.stateId === record.stateId
      && market.countryId === record.countryId
  }))

  const cropIds = ['tomato', 'chilli', 'paddy']
  let retrievedRecordCount = 0

  for (const market of configuredMarkets) {
    const marketDistrict = getDistrictById(location.countryId, location.stateId, market.districtId)
    assert.ok(marketDistrict)

    for (const cropId of cropIds) {
      const fixtureRecords = demoHistoricalMarketPrices.filter((record) => (
        record.cropId === cropId
        && record.districtId === market.districtId
        && record.marketId === market.id
      ))
      assert.equal(fixtureRecords.length, market.dataStatus === 'DEMO' ? 4 : 0)

      const result = await getHistoricalMarketPrices({
        ...location,
        districtId: market.districtId,
        marketId: market.id,
        cropId,
        quantity: 6,
        unit: 'kg',
      })

      assert.equal(result.status, fixtureRecords.length > 0 ? 'ready' : 'unavailable')
      assert.equal(result.dataStatus, market.dataStatus)
      assert.deepEqual(
        result.records.map(({ marketId, districtId }) => ({ marketId, districtId })),
        fixtureRecords.map(({ marketId, districtId }) => ({ marketId, districtId })),
      )
      if (fixtureRecords.length === 0) continue
      retrievedRecordCount += result.records.length
    }
  }

  assert.equal(retrievedRecordCount, demoHistoricalMarketPrices.length)
})

test('a configured market without records returns an explicit unavailable result', async () => {
  const result = await getHistoricalMarketPrices({
    ...location,
    districtId: 'anakapalli',
    marketId: demoMarketId,
    cropId: 'maize',
    quantity: 6,
    unit: 'kg',
  })

  assert.equal(result.status, 'unavailable')
  assert.deepEqual(result.records, [])
  assert.match(result.message, /no matching DEMO records/)
})

test('verified market listings do not imply verified historical price records', async () => {
  for (const [districtId, marketId] of [
    ['guntur', 'verified-guntur-market-yard'],
    ['sri-potti-sriramulu-nellore', 'verified-podalakur-sub-market-yard'],
  ]) {
    for (const cropId of ['tomato', 'chilli', 'paddy']) {
      const result = await getHistoricalMarketPrices({
        ...location,
        districtId,
        marketId,
        cropId,
        quantity: 6,
        unit: 'kg',
      })

      assert.equal(result.status, 'unavailable')
      assert.equal(result.dataStatus, 'VERIFIED')
      assert.deepEqual(result.records, [])
      assert.match(result.message, /no verified market records are configured/)
    }
  }
})

test('Annamayya VERIFIED markets pass selection and return honest Tomato history state', async () => {
  const expectedMarkets = [
    ['verified-enam-annamayya-gurramkonda', 'Gurramkonda'],
    ['verified-enam-annamayya-kalikiri', 'Kalikiri'],
    ['verified-enam-annamayya-madanapalle', 'Madanapalle'],
  ]
  const configuredMarkets = await getMarketsForDistrict({
    ...location,
    districtId: 'annamayya',
  })

  assert.deepEqual(
    configuredMarkets.map(({ id, name }) => [id, name]),
    expectedMarkets,
  )

  for (const [marketId, marketName] of expectedMarkets) {
    const market = configuredMarkets.find(({ id }) => id === marketId)
    assert.equal(market.districtId, 'annamayya')
    assert.equal(market.dataStatus, 'VERIFIED')
    assert.match(market.source, /sansad\.in/)

    const result = await getHistoricalMarketPrices({
      ...location,
      districtId: 'annamayya',
      marketId,
      cropId: 'tomato',
      quantity: 6,
      unit: 'kg',
    })

    assert.equal(result.status, 'unavailable', `${marketName} has no configured Tomato price history`)
    assert.equal(result.dataStatus, 'VERIFIED')
    assert.deepEqual(result.records, [])
    assert.match(result.message, /no verified market records are configured/)
  }
})

test('all catalog crops retrieve records only where a matching dataset exists', async () => {
  assert.equal(cropCatalog.length, 11)

  for (const crop of cropCatalog) {
    for (const market of marketCatalogue) {
      const result = await getHistoricalMarketPrices({
        ...location,
        districtId: market.districtId,
        marketId: market.id,
        cropId: crop.id,
        quantity: 6,
        unit: 'kg',
      })
      const hasDemoHistory = market.id === demoMarketId
        && ['tomato', 'chilli', 'paddy'].includes(crop.id)

      assert.equal(result.status, hasDemoHistory ? 'ready' : 'unavailable')
      assert.equal(result.records.length, hasDemoHistory ? 4 : 0)
    }
  }
})

test('mandi comparison never invents alternatives or price records', async () => {
  const demoComparison = await getMandiComparisonData({
    ...location,
    districtId: 'anakapalli',
    marketId: demoMarketId,
    cropId: 'chilli',
    dataStatus: 'DEMO',
  })

  assert.equal(demoComparison.length, 1)
  assert.equal(demoComparison[0].market.id, demoMarketId)
  assert.equal(demoComparison[0].record.dataStatus, 'DEMO')

  const verifiedComparison = await getMandiComparisonData({
    ...location,
    districtId: 'guntur',
    marketId: 'verified-guntur-market-yard',
    cropId: 'chilli',
    dataStatus: 'VERIFIED',
  })

  assert.deepEqual(verifiedComparison, [])
})

test('districts without configured markets remain unavailable and mismatched market IDs are rejected', async () => {
  assert.deepEqual(
    await getMarketsForDistrict({ ...location, districtId: 'krishna' }),
    [],
  )

  await assert.rejects(
    getHistoricalMarketPrices({
      ...location,
      districtId: 'krishna',
      marketId: demoMarketId,
      cropId: 'tomato',
      quantity: 6,
      unit: 'kg',
    }),
    /not configured for this district/,
  )
})
