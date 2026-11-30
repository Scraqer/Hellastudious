import { RARITIES } from '../data/cats.js';

function pickWeightedItem(catalog) {
  const weighted = catalog.map((item) => ({
    item,
    weight: RARITIES[item.rarity].weight,
  }));

  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of weighted) {
    if (roll < entry.weight) return entry.item;
    roll -= entry.weight;
  }
  return catalog[0];
}

export function generateRollStrip(catalog, totalCards = 50, winIndex = 42) {
  const winner = pickWeightedItem(catalog);
  const strip = [];

  for (let i = 0; i < totalCards; i++) {
    strip.push(i === winIndex ? winner : pickWeightedItem(catalog));
  }

  return { strip, winner, winIndex };
}