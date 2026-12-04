export const cropCatalog = [
  { id: 'tomato', name: 'Tomato', icon: '🍅', unit: 'quintal' },
  { id: 'chilli', name: 'Chilli', icon: '🌶️', unit: 'quintal' },
  { id: 'paddy', name: 'Paddy', icon: '🌾', unit: 'quintal' },
  { id: 'maize', name: 'Maize', icon: '🌽', unit: 'quintal' },
  { id: 'cotton', name: 'Cotton', icon: '☁️', unit: 'quintal' },
  { id: 'turmeric', name: 'Turmeric', icon: '🫚', unit: 'quintal' },
  { id: 'onion', name: 'Onion', icon: '🧅', unit: 'quintal' },
  { id: 'groundnut', name: 'Groundnut', icon: '🥜', unit: 'quintal' },
  { id: 'mango', name: 'Mango', icon: '🥭', unit: 'quintal' },
  { id: 'banana', name: 'Banana', icon: '🍌', unit: 'quintal' },
  { id: 'red-gram', name: 'Red Gram', icon: '🫘', unit: 'quintal' },
]

export function getCropById(cropId) {
  return cropCatalog.find((crop) => crop.id === cropId) ?? null
}
