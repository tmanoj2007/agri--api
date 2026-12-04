export const demoPreviewData = {
  tomato: {
    priceRange: { minimum: 2430, maximum: 2870 },
    markets: [
      { name: 'Sample mandi A', price: 2870, transportCost: 125, sellingCost: 35 },
      { name: 'Sample mandi B', price: 2720, transportCost: 210, sellingCost: 35 },
    ],
  },
  chilli: {
    priceRange: { minimum: 11840, maximum: 12760 },
    markets: [
      { name: 'Sample mandi A', price: 12760, transportCost: 125, sellingCost: 95 },
      { name: 'Sample mandi B', price: 12140, transportCost: 210, sellingCost: 95 },
    ],
  },
  paddy: {
    priceRange: { minimum: 2180, maximum: 2360 },
    markets: [
      { name: 'Sample mandi A', price: 2360, transportCost: 125, sellingCost: 35 },
      { name: 'Sample mandi B', price: 2280, transportCost: 210, sellingCost: 35 },
    ],
  },
}

export function getDemoPreview(cropId) {
  return demoPreviewData[cropId] ?? null
}
