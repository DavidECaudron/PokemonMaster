/** Value of a Common card. Every tier above it is worth twice the tier below. */
const BASE_VALUE = 100;

/**
 * Rarity names (lowercase) grouped from lowest to highest tier.
 * The index in this list is the tier: value = BASE_VALUE * 2 ** tier.
 * Anything not listed here (or a missing rarity) counts as Common.
 */
const TIERS: readonly (readonly string[])[] = [
  ['none', 'common'],                                                   // 100
  ['uncommon'],                                                         // 200
  ['rare'],                                                             // 400
  ['holo rare', 'rare holo', 'double rare', 'holo rare v',
   'ace spec rare', 'amazing rare', 'radiant rare'],                    // 800
  ['holo rare vmax', 'holo rare vstar', 'ultra rare',
   'shiny rare', 'shiny rare v', 'shiny rare vmax'],                    // 1,600
  ['illustration rare'],                                                // 3,200
  ['special illustration rare'],                                        // 6,400
  ['hyper rare', 'secret rare'],                                        // 12,800
];

function normalise(rarity?: string | null): string {
  return (rarity ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function rarityTier(rarity?: string | null): number {
  const key = normalise(rarity);
  return Math.max(0, TIERS.findIndex(names => names.includes(key)));
}

export function rarityLabel(rarity?: string | null): string {
  const key = normalise(rarity);
  return key && key !== 'none' ? (rarity as string).trim() : 'Common';
}

/** Credits you get for selling one copy of the card. */
export function cardValue(card: { rarity?: string | null }): number {
  return BASE_VALUE * 2 ** rarityTier(card.rarity);
}
