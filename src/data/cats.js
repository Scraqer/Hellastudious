export const RARITIES = {
  common: { id: 'common', label: 'Common', color: '#9ca3af', weight: 45 },
  uncommon: { id: 'uncommon', label: 'Uncommon', color: '#38bdf8', weight: 28 },
  rare: { id: 'rare', label: 'Rare', color: '#818cf8', weight: 16 },
  epic: { id: 'epic', label: 'Epic', color: '#c084fc', weight: 8 },
  legendary: { id: 'legendary', label: 'Legendary', color: '#f59e0b', weight: 3 },
};

export const CAT_CATALOG = [
  { id: 'black', name: 'Czarny Mruczek', rarity: 'common', body: '#374151', side: '#1f2937', ear: '#f472b6' },
  { id: 'orange', name: 'Rudy Tygrys', rarity: 'common', body: '#f59e0b', side: '#d97706', ear: '#fed7aa' },
  { id: 'brown', name: 'Czekoladowy Miś', rarity: 'uncommon', body: '#78350f', side: '#451a03', ear: '#d6d3d1' },
  { id: 'cream', name: 'Kremowy Puszek', rarity: 'uncommon', body: '#fed7aa', side: '#fdba74', ear: '#fff7ed' },
  { id: 'calico', name: 'Łatek Kaliko', rarity: 'rare', body: '#fde68a', side: '#64748b', ear: '#fca5a5' },
  { id: 'grey', name: 'Szary Dymek', rarity: 'rare', body: '#94a3b8', side: '#64748b', ear: '#e2e8f0' },
  { id: 'siamese', name: 'Syjamski Książę', rarity: 'epic', body: '#f5deb3', side: '#5c4033', ear: '#3e2723' },
  { id: 'pink', name: 'Różowy Cukierek', rarity: 'legendary', body: '#fbcfe8', side: '#f472b6', ear: '#fdf2f8' },
];

export function getCatById(id) {
  return CAT_CATALOG.find((c) => c.id === id) || CAT_CATALOG[0];
}