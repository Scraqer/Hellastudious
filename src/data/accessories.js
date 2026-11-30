export const ACCESSORY_CATALOG = [
  { id: 'bow', name: 'Czerwona Kokardka', rarity: 'common', type: 'bow', color: '#f43f5e', accent: '#be123c' },
  { id: 'bell', name: 'Złoty Dzwoneczek', rarity: 'common', type: 'bell', color: '#fbbf24', accent: '#b45309' },
  { id: 'scarf', name: 'Niebieski Szalik', rarity: 'uncommon', type: 'scarf', color: '#38bdf8', accent: '#0284c7' },
  { id: 'glasses', name: 'Czarne Okulary', rarity: 'uncommon', type: 'glasses', color: '#111827', accent: '#4b5563' },
  { id: 'cap', name: 'Czapka z Daszkiem', rarity: 'rare', type: 'cap', color: '#ef4444', accent: '#991b1b' },
  { id: 'flower', name: 'Różowy Kwiatek', rarity: 'rare', type: 'flower', color: '#f472b6', accent: '#fde047' },
  { id: 'crown', name: 'Złota Korona', rarity: 'epic', type: 'crown', color: '#f59e0b', accent: '#fef08a' },
  { id: 'halo', name: 'Świetlista Aureola', rarity: 'legendary', type: 'halo', color: '#fde047', accent: '#ffffff' },
];

export function getAccessoryById(id) {
  return ACCESSORY_CATALOG.find((a) => a.id === id) || ACCESSORY_CATALOG[0];
}