import { DECK_78 } from './deck.mjs';

export function drawCards({ count = 1, allowReversed = true, rng = Math.random } = {}) {
  if (!Number.isInteger(count) || count < 1 || count > DECK_78.length) {
    throw new RangeError(`count must be an integer between 1 and ${DECK_78.length}`);
  }

  const deck = [...DECK_78];
  for (let index = deck.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [deck[index], deck[swapIndex]] = [deck[swapIndex], deck[index]];
  }

  return deck.slice(0, count).map(card => ({
    ...card,
    orientation: allowReversed && rng() < 0.5 ? 'reversed' : 'upright',
  }));
}

export function createSeededRng(seedString) {
  // FNV-1a over the seed's UTF-16 code units.
  let state = 0x811c9dc5;
  for (let index = 0; index < seedString.length; index++) {
    state = Math.imul(state ^ seedString.charCodeAt(index), 0x01000193);
  }

  // Mulberry32 produces a repeatable stream in [0, 1).
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x100000000;
  };
}

export function getDailyCard({
  dateStr = new Date().toISOString().slice(0, 10),
  salt = 'ai-tarot-daily-v1',
  allowReversed = true,
} = {}) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new RangeError('dateStr must be a calendar date in YYYY-MM-DD format');
  }
  const date = new Date(`${dateStr}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dateStr) {
    throw new RangeError('dateStr must be a calendar date in YYYY-MM-DD format');
  }

  return drawCards({ allowReversed, rng: createSeededRng(`${salt}:${dateStr}`) })[0];
}
