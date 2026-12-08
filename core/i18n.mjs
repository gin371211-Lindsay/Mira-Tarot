import { SUPPORTED_LANGUAGES } from './i18n-copy.mjs';
import { EXTRA_SHORT, DECK_NAMES, DAILY_MEANINGS } from './i18n-extra.mjs';

export function matchLocale(tag = '') {
  const normalized = tag.toLowerCase();
  if (/^zh(?:-|$)/.test(normalized)) {
    return /(?:^|-)(hant|tw|hk|mo)(?:-|$)/.test(normalized) ? 'zh-TW' : 'zh-CN';
  }
  const primary = normalized.split('-')[0];
  return SUPPORTED_LANGUAGES.find(({ code }) => code.toLowerCase().split('-')[0] === primary)?.code;
}

export function localizedText(locale, text) {
  return EXTRA_SHORT[locale]?.[text] ?? text;
}

export function localizedCard(locale, card) {
  return DECK_NAMES[locale]?.[card.id] ?? card.name;
}

export function localizedMeaning(locale, card) {
  const reversed = card.orientation === 'reversed';
  const localized = DAILY_MEANINGS[locale]?.[card.id]?.[Number(reversed)];
  if (localized) {
    // Minor-card snippets include a suit/rank prefix already shown in the card heading.
    const separator = localized.indexOf('：');
    return card.arcana === 'minor' && separator !== -1 ? localized.slice(separator + 1) : localized;
  }
  return reversed ? card.reversedMeaning : card.uprightMeaning;
}
