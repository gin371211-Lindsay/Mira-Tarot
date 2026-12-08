import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DECK_78 } from '../core/deck.mjs';
import { svgCardFace } from '../card-art.mjs';

test('all 78 cards have distinct, self-contained art with no external media', () => {
  const rendered = DECK_78.map(svgCardFace);
  assert.equal(new Set(rendered).size, 78);
  for (const svg of rendered) {
    assert.match(svg, /<svg[^>]+viewBox="0 0 180 270"/);
    assert.doesNotMatch(svg, /undefined|NaN|<image|href=/i);
    assert.match(svg, /<text[^>]+>/);
  }
});

test('the Pages builder uses the vector source and excludes archived JPEG paths', () => {
  const builder = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
  assert.match(builder, /'card-art\.mjs'/);
  assert.match(builder, /inline\(artwork\)/);
  assert.doesNotMatch(builder, /data:image\/jpeg|art-test\/web|muse-card-art/);
});
