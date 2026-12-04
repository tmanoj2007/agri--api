export function calculateDemoEstimate(records, quantity, quantityUnit) {
  const sortedRecords = [...records]
    .filter((record) => record.dataStatus === 'DEMO')
    .sort((left, right) => left.date.localeCompare(right.date))
  if (sortedRecords.length < 2) return null

  const previousRecord = sortedRecords.at(-2)
  const latestRecord = sortedRecords.at(-1)
  const recentChange = latestRecord.modalPrice - previousRecord.modalPrice
  const estimatedPrice = latestRecord.modalPrice + recentChange
  const quantityInQuintals = quantityUnit === 'kg' ? quantity / 100 : quantity

  return {
    latestPrice: latestRecord.modalPrice,
    previousPrice: previousRecord.modalPrice,
    recentChange,
    estimatedPrice,
    estimatedSellingValue: estimatedPrice * quantityInQuintals,
  }
}

export function calculateGrossRevenue(pricePerQuintal, quantity, quantityUnit) {
  if (!Number.isFinite(pricePerQuintal) || !Number.isFinite(quantity) || quantity <= 0) return null
  const quantityInQuintals = quantityUnit === 'kg' ? quantity / 100 : quantity
  return pricePerQuintal * quantityInQuintals
}

export function calculateNetReturn(grossRevenue, sellingCosts) {
  if (!Number.isFinite(grossRevenue)) return null
  if (!sellingCosts.every((cost) => Number.isFinite(cost) && cost >= 0)) return null
  return grossRevenue - sellingCosts.reduce((total, cost) => total + cost, 0)
}
