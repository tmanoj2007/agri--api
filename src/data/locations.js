import { andhraPradeshCatalogue, pilotLocation } from './andhraPradeshCatalogue.js'

export const locationCatalog = [
  {
    id: andhraPradeshCatalogue.countryId,
    name: andhraPradeshCatalogue.countryName,
    states: [
      {
        id: andhraPradeshCatalogue.stateId,
        name: andhraPradeshCatalogue.stateName,
        pilotRegion: true,
        districts: andhraPradeshCatalogue.districts,
      },
    ],
  },
]

export { pilotLocation }

export function getCountryById(countryId) {
  return locationCatalog.find((country) => country.id === countryId) ?? null
}

export function getStateById(countryId, stateId) {
  return getCountryById(countryId)?.states.find((state) => state.id === stateId) ?? null
}

export function getDistrictById(countryId, stateId, districtId) {
  return getStateById(countryId, stateId)?.districts.find((district) => district.id === districtId) ?? null
}
