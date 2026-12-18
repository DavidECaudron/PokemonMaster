export interface Pack {
  id: string;
  name: string;
  era: 'Scarlet & Violet' | 'Sword & Shield';
  code: string;
  price: number;
  pokemon: string;
  color: string;
  dark: string;
  paper: string;
}

export interface TradingCard {
  id: string;
  name: string;
  image?: string;
  set: string;
  /** TCGdex rarity name, e.g. "Common" or "Special illustration rare". Used to price the card. */
  rarity?: string;
}

export interface CollectedCard extends TradingCard {
  quantity: number;
}

export const packs: Pack[] = [
  { id: 'sv08', name: 'Surging Sparks', era: 'Scarlet & Violet', code: 'SV08', price: 350, pokemon: 'pikachu', color: '#ffc94b', dark: '#a84b08', paper: '#ffebad' },
  { id: 'sv03.5', name: 'Pokémon 151', era: 'Scarlet & Violet', code: 'SV3.5', price: 400, pokemon: 'mew', color: '#f296b8', dark: '#952c63', paper: '#f8dce8' },
  { id: 'sv06', name: 'Twilight Masquerade', era: 'Scarlet & Violet', code: 'SV06', price: 300, pokemon: 'ogerpon', color: '#a7d68c', dark: '#2f664a', paper: '#e0efd2' },
  { id: 'swsh12', name: 'Silver Tempest', era: 'Sword & Shield', code: 'SWSH12', price: 300, pokemon: 'lugia', color: '#a7bbf1', dark: '#405592', paper: '#e1e7fa' },
];

function isCard(value: unknown): value is Omit<TradingCard, 'set' | 'rarity'> {
  return typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string' &&
    (!('image' in value) || typeof value.image === 'string');
}

// The set endpoint only returns brief cards, so rarity has to come from each card's own record.
async function fetchRarity(id: string): Promise<string | undefined> {
  const response = await fetch(`https://api.tcgdex.net/v2/en/cards/${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Could not load the card');
  const data: unknown = await response.json();
  return typeof data === 'object' && data !== null && 'rarity' in data && typeof data.rarity === 'string'
    ? data.rarity
    : undefined;
}

export async function pullCards(pack: Pack): Promise<TradingCard[]> {
  const response = await fetch(`https://api.tcgdex.net/v2/en/sets/${pack.id}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Could not load the set');
  const data: unknown = await response.json();
  if (typeof data !== 'object' || data === null || !('cards' in data) || !Array.isArray(data.cards)) {
    throw new Error('Invalid set');
  }
  const pool = data.cards.filter(isCard).filter(card => card.image);
  if (pool.length < 5) throw new Error('Not enough cards');
  const picked = Array.from({ length: 5 }, () => {
    const [card] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    return card;
  });
  return Promise.all(picked.map(async card => ({
    ...card,
    set: pack.name,
    rarity: await fetchRarity(card.id),
  })));
}