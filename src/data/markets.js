import { andhraPradeshCatalogue } from './andhraPradeshCatalogue.js'

export const marketCatalogue = andhraPradeshCatalogue.markets
export const verifiedMarketDirectory = marketCatalogue.filter((market) => market.dataStatus === 'VERIFIED')
export const demoMarketDirectory = marketCatalogue.filter((market) => market.dataStatus === 'DEMO')

export const districtMarketMapping = Object.fromEntries(
  andhraPradeshCatalogue.districts.map(({ id }) => [
    id,
    marketCatalogue.filter((market) => market.districtId === id).map((market) => market.id),
  ]),
)

export const locationMarketMapping = {
  [andhraPradeshCatalogue.countryId]: {
    [andhraPradeshCatalogue.stateId]: districtMarketMapping,
  },
}

export function getConfiguredMarkets({ countryId, stateId, districtId }) {
  const marketIds = locationMarketMapping[countryId]?.[stateId]?.[districtId] ?? []
  return marketIds.flatMap((id) => {
    const market = marketCatalogue.find((entry) => entry.id === id)
    if (!market || market.countryId !== countryId || market.stateId !== stateId || market.districtId !== districtId) {
      return []
    }

    return [market]
  })
}

export function getConfiguredMarketById(marketId) {
  return marketCatalogue.find((market) => market.id === marketId) ?? null
}
