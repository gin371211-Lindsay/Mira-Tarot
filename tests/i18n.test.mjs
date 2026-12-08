import test from 'node:test';
import assert from 'node:assert/strict';
import { DECK_78 } from '../core/deck.mjs';
import { SUPPORTED_LANGUAGES, UI_COPY } from '../core/i18n-copy.mjs';
import { DECK_NAMES, DAILY_MEANINGS } from '../core/i18n-extra.mjs';
import { matchLocale } from '../core/i18n.mjs';

test('browser locale matching distinguishes both Chinese scripts and maps regional variants', () => {
  for (const [given, expected] of Object.entries({
    'zh-Hant-HK': 'zh-TW', 'zh-SG': 'zh-CN', 'pt-PT': 'pt-BR', 'es-MX': 'es', 'en-GB': 'en',
    'ja-JP': 'ja', 'ko-KR': 'ko', 'id-ID': 'id', 'fr-FR': undefined
  })) assert.equal(matchLocale(given), expected);
});

test('all eight UI dictionaries are complete and each non-English deck entry has a label and both meanings', () => {
  for (const { code } of SUPPORTED_LANGUAGES) {
    for (const key of Object.keys(UI_COPY.en)) assert.ok(UI_COPY[code][key]?.trim(), code + ':' + key);
    if (code === 'en') continue;
    for (const { id } of DECK_78) {
      assert.ok(DECK_NAMES[code]?.[id]?.trim(), code + ':' + id);
      const meaning = DAILY_MEANINGS[code]?.[id];
      assert.ok(meaning?.length === 2 && meaning.every(value => value.trim()), code + ':' + id);
    }
  }
});
