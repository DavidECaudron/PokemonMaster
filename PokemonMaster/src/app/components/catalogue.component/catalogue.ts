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
    // Sword & Shield
  { id: 'swsh12',
    name: 'Silver Tempest',
    era: 'Sword & Shield',
    code: 'SWSH12',
    price: 300,
    pokemon: 'lugia',
    color: '#a7bbf1',
    dark: '#405592',
    paper: '#e1e7fa' },
  {
    id: 'swsh7',
    name: 'Evolving Skies',
    era: 'Sword & Shield',
    code: 'SWSH07',
    price: 450,
    pokemon: 'rayquaza',
    color: '#78b9d8',
    dark: '#245078',
    paper: '#d9edf5'
  },
  {
    id: 'swsh12.5',
    name: 'Crown Zenith',
    era: 'Sword & Shield',
    code: 'SWSH12.5',
    price: 400,
    pokemon: 'arceus',
    color: '#e8c76b',
    dark: '#8b6423',
    paper: '#f8edc9'
  },
  {
    id: 'swsh9',
    name: 'Brilliant Stars',
    era: 'Sword & Shield',
    code: 'SWSH09',
    price: 350,
    pokemon: 'charizard',
    color: '#ed9b59',
    dark: '#963d24',
    paper: '#f8dfc7'
  },
  {
    id: 'swsh11',
    name: 'Lost Origin',
    era: 'Sword & Shield',
    code: 'SWSH11',
    price: 350,
    pokemon: 'giratina',
    color: '#a18acb',
    dark: '#50356f',
    paper: '#e8def5'
  },

  // Scarlet & Violet
  { id: 'sv03.5',
    name: 'Pokémon 151',
    era: 'Scarlet & Violet',
    code: 'SV3.5',
    price: 400,
    pokemon: 'mew',
    color: '#f296b8',
    dark: '#952c63',
    paper: '#f8dce8'
  },
  { id: 'sv06',
    name: 'Twilight Masquerade',
    era: 'Scarlet & Violet',
    code: 'SV06', price: 300,
    pokemon: 'ogerpon',
    color: '#a7d68c',
    dark: '#2f664a',
    paper: '#e0efd2'
  },
  { id: 'sv08',
    name: 'Surging Sparks',
    era: 'Scarlet & Violet',
    code: 'SV08',
    price: 350,
    pokemon: 'pikachu',
    color: '#ffc94b',
    dark: '#a84b08',
    paper: '#ffebad' },
  {
    id: 'sv10',
    name: 'Destined Rivals',
    era: 'Scarlet & Violet',
    code: 'SV10',
    price: 400,
    pokemon: 'mewtwo',
    color: '#e35b57',
    dark: '#812d36',
    paper: '#f6dada'
  },
  {
    id: 'sv09',
    name: 'Journey Together',
    era: 'Scarlet & Violet',
    code: 'SV09',
    price: 350,
    pokemon: 'n',
    color: '#7fa8d8',
    dark: '#354d80',
    paper: '#dce8f8'
  },
  {
    id: 'sv03',
    name: 'Obsidian Flames',
    era: 'Scarlet & Violet',
    code: 'SV03',
    price: 350,
    pokemon: 'charizard',
    color: '#e67c50',
    dark: '#85331f',
    paper: '#f7dfd1'
  },
  {
    id: 'sv05',
    name: 'Temporal Forces',
    era: 'Scarlet & Violet',
    code: 'SV05',
    price: 300,
    pokemon: 'walking-wake',
    color: '#83b9a9',
    dark: '#315f54',
    paper: '#dceee8'
  },];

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