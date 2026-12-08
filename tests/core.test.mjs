import assert from 'node:assert/strict';
import test from 'node:test';
import { DECK_78, getCardById, validateDeck } from '../core/deck.mjs';
import { createSeededRng, drawCards, getDailyCard } from '../core/draw.mjs';

test('the frozen deck contains 78 unique cards and all five groups', () => {
  assert.ok(Object.isFrozen(DECK_78));
  assert.equal(DECK_78.length, 78);
  assert.equal(new Set(DECK_78.map(card => card.id)).size, 78);
  assert.equal(DECK_78.filter(card => card.arcana === 'major').length, 22);
  assert.equal(DECK_78.filter(card => card.arcana === 'minor').length, 56);
  for (const suit of ['wands', 'cups', 'swords', 'pentacles']) {
    assert.equal(DECK_78.filter(card => card.suit === suit).length, 14);
  }
  assert.equal(getCardById('major-00-the-fool').name, 'The Fool');
  assert.equal(getCardById('cups-01-ace').name, 'Ace of Cups');
  assert.equal(getCardById('unknown'), undefined);
  assert.ok(validateDeck(DECK_78));
});

test('deck validation rejects duplicate identities and invalid card fields', () => {
  const [first, second, ...rest] = DECK_78;
  assert.equal(validateDeck([first, first, ...rest]), false);
  assert.equal(validateDeck([{ ...first, reversedKeywords: [] }, second, ...rest]), false);
  assert.equal(validateDeck([{ ...first, suit: 'cups' }, second, ...rest]), false);
});

test('drawing the full deck returns every ID once without changing the source deck', () => {
  const originalIds = DECK_78.map(card => card.id);
  const drawn = drawCards({ count: 78, rng: createSeededRng('full-deck') });
  assert.equal(drawn.length, 78);
  assert.deepEqual(new Set(drawn.map(card => card.id)), new Set(originalIds));
  assert.deepEqual(DECK_78.map(card => card.id), originalIds);
  assert.ok(DECK_78.every(card => !Object.hasOwn(card, 'orientation')));
});

test('draw rejects counts outside 1–78 and nonintegers', () => {
  for (const count of [-1, 0, 79, 1.5, NaN, '2']) {
    assert.throws(() => drawCards({ count }), RangeError);
  }
});

test('daily card is deterministic and the two tested dates yield different cards', () => {
  const first = getDailyCard({ dateStr: '2026-12-03' });
  assert.deepEqual(getDailyCard({ dateStr: '2026-12-03' }), first);
  assert.notEqual(getDailyCard({ dateStr: '2026-12-04' }).id, first.id);
});

test('daily card validates calendar dates and defaults to the current UTC date', () => {
  assert.throws(() => getDailyCard({ dateStr: '2026-02-29' }), RangeError);
  assert.throws(() => getDailyCard({ dateStr: '2026-12-3' }), RangeError);
  assert.doesNotThrow(() => getDailyCard({ dateStr: '2024-02-29' }));

  const before = new Date().toISOString().slice(0, 10);
  const daily = getDailyCard();
  const after = new Date().toISOString().slice(0, 10);
  assert.ok([before, after].some(dateStr => {
    const expected = getDailyCard({ dateStr });
    return daily.id === expected.id && daily.orientation === expected.orientation;
  }));
});

test('orientation follows the RNG and disabling reversals always yields upright', () => {
  assert.equal(drawCards({ rng: () => 0 })[0].orientation, 'reversed');
  assert.equal(drawCards({ rng: () => 0.5 })[0].orientation, 'upright');
  const drawn = drawCards({ count: 78, allowReversed: false, rng: () => 0 });
  assert.ok(drawn.every(card => card.orientation === 'upright'));
  assert.equal(getDailyCard({ dateStr: '2026-12-03', allowReversed: false }).orientation, 'upright');
});
