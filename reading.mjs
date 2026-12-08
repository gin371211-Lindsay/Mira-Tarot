const element = id => document.getElementById(id);
const defaultPrimaryLabel = element('btn-start-draw').textContent;
const questionInput = element('question-input');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const topicPrompts = {
  Love: 'What can you ask directly or communicate more clearly?',
  Career: 'What reversible step could help you learn more about your options?',
  Education: 'What small change could make your next study session more focused?',
  Wealth: 'What spending pattern could you observe or record without judgment?',
  Health: 'Where could you make room for rest or seek trusted support?',
  Growth: 'What small habit could you practice and revisit?',
  Relationships: 'What boundary or conversation would help you show up more clearly?',
  Decisions: 'What matters most to you, and what information would help you compare your options?',
  General: 'What could you observe or try before deciding what comes next?'
};
const boundaries = {
  Love: 'Use this to reflect on your own needs and observations. Ask the other person directly about their perspective.',
  Wealth: 'Use this to reflect on habits and priorities. Financial decisions call for evidence and qualified guidance.',
  Health: 'Use this for general self-care reflection. A qualified health professional can help with symptoms or treatment questions.'
};

const selection = { category: 'specific', topic: 'General', timeframe: 'quarter', spread: 3 };
let session;
let resultTimer;

const hasTopic = () => selection.category === 'specific';
const recommendation = () => hasTopic()
  ? (['Relationships', 'Decisions'].includes(selection.topic) ? 5 : 3)
  : fortunes[selection.topic][2];

const localePreference = 'mira-ui-language';
let storedLocale;
try { storedLocale = localStorage.getItem(localePreference); } catch {}
const linkedLocale = new URLSearchParams(location.search).get('lang');
let locale = matchLocale(linkedLocale ?? '') ?? matchLocale(storedLocale ?? '') ??
  (navigator.languages ?? [navigator.language]).map(matchLocale).find(Boolean) ?? 'en';
const t = text => localizedText(locale, text);
const copy = key => UI_COPY[locale][key];
const cardName = card => localizedCard(locale, card);
const positionName = position => position.split(' · ').map(t).join(' · ');
const spreadName = count => t(spreads[count].name);
function lanLabel(language) {
  const configured = SUPPORTED_LANGUAGES.find(({ code }) => code === language);
  if (configured) return configured.label;
  try {
    return language ? new Intl.DisplayNames([locale], { type: 'language' }).of(language) : t('Unknown');
  } catch {
    return t('Unknown');
  }
}

function makeButton(label, action, classes = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = classes;
  button.textContent = label;
  button.onclick = action;
  return button;
}

function place(node, cell) {
  node.style.gridColumn = cell % 3 + 1;
  node.style.gridRow = Math.floor(cell / 3) + 1;
}

function markChoice(button, active) {
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', String(active));
}

function chooseCategory(category) {
  if (category === selection.category) return;
  selection.category = category;
  selection.topic = category === 'specific' ? 'General' : 'daily';
  selection.spread = recommendation();
  renderChoices();
}

const topicIcons = {
  Love: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z',
  Career: 'M4 8h16v12H4z M9 8V5h6v3 M4 13q8 4 16 0 M11 14h2',
  Education: 'm2 10 10-5 10 5-10 5-10-5Z M6 12v5q6 4 12 0v-5 M22 10v6',
  Wealth: 'M13 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z M16 10a5 5 0 1 1-6 6 M8 7v4',
  Health: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z M5 12h4l2-3 2 5 2-2h4',
  Growth: 'M11 3c0 5 3 8 8 8-5 0-8 3-8 8 0-5-3-8-8-8 5 0 8-3 8-8Z M18 4h4 M20 2v4',
  Relationships: 'M10 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M19 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z M2 19v-1a5 5 0 0 1 10 0v1 M14 15a5 5 0 0 1 8 4',
  Decisions: 'M12 3v18 M6 6h12l3 3-3 3H6L3 9l3-3Z',
  General: 'M19 16A8 8 0 0 1 8 5a8 8 0 1 0 11 11Z',
  daily: 'M12 4v3 M4 12h3 M17 12h3 M6 18h12 M8 15a4 4 0 1 1 8 0 M6 6l2 2 M18 6l-2 2',
  weekly: 'M4 6h16v14H4z M8 3v6 M16 3v6 M4 11h16 M8 15h3',
  monthly: 'M4 6h16v14H4z M8 3v6 M16 3v6 M4 11h16 M8 15h2 M12 15h2 M16 15h1',
  quarter: 'M12 3v18 M3 12h18 M19 12a7 7 0 1 1-7-7',
  half: 'M12 4a8 8 0 1 0 0 16Z M15 6a8 8 0 0 1 0 12',
  year: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M19 5l-2 2 M5 19l2-2 M19 19l-2-2'
};

function addTopicIcon(button, key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('topic-icon');
  const outline = document.createElementNS(svg.namespaceURI, 'path');
  outline.setAttribute('d', topicIcons[key]);
  svg.append(outline);
  button.prepend(svg);
}

function renderChoices() {
  const specific = hasTopic();
  for (const button of element('category-group').querySelectorAll('button')) {
    markChoice(button, button.dataset.category === selection.category);
  }
  element('topic-group').replaceChildren(...Object.entries(specific ? topics : fortunes).map(([id, entry]) => {
    const button = makeButton(t(entry[0]), () => {
      selection.topic = id;
      selection.spread = recommendation();
      renderChoices();
      [...element('topic-group').children].find(child => child.dataset.topic === id)?.focus();
    }, 'pill');
    button.dataset.topic = id;
    addTopicIcon(button, id);
    markChoice(button, selection.topic === id);
    return button;
  }));
  element('timeframe-wrap').hidden = !specific;
  element('fixed-timeframe').hidden = specific;
  if (!specific) element('fixed-timeframe').textContent = t(fortunes[selection.topic][1]);
  const examples = specific ? topics[selection.topic].slice(2) : fortunes[selection.topic].slice(4);
  questionInput.placeholder = localizedText(locale, examples[0]) === examples[0] && locale !== 'en' ? copy('questionPlaceholder') : t(examples[0]);
  element('question-examples').replaceChildren(...examples.map(example => makeButton(t(example), () => {
    questionInput.value = t(example);
    updateQuestion();
    questionInput.focus();
  })));
  renderSpreads();
}

function renderSpreads() {
  element('spread-group').replaceChildren(...Object.entries(spreads).map(([key, spread]) => {
    const count = Number(key);
    const button = makeButton('', () => {
      selection.spread = count;
      renderSpreads();
      element('spread-group').querySelector('[data-spread="' + count + '"]').focus();
    }, 'pill');
    button.dataset.spread = key;
    markChoice(button, selection.spread === count);
    const diagram = document.createElement('span');
    diagram.className = 'mini-spread';
    diagram.setAttribute('aria-hidden', 'true');
    for (const cell of spread.cells) {
      const miniature = document.createElement('i');
      place(miniature, cell);
      diagram.append(miniature);
    }
    const label = document.createElement('span');
    label.textContent = t(spread.name);
    const caption = document.createElement('small');
    caption.textContent = count + ' ' + t(count === 1 ? 'Card' : 'Cards') + (recommendation() === count ? ' · ' + t('Recommended') : '');
    button.append(diagram, label, caption);
    return button;
  }));
}

function updateQuestion() {
  element('char-count').textContent = questionInput.value.length + '/300';
  element('timeframe-hint').textContent = exceedsTimeframe(questionInput.value)
    ? t('Try a timeframe of up to 24 months, or ask what you can reflect on today. This reading will use the timeframe shown above.') : '';
}

function renderTimeframes() {
  element('timeframe').replaceChildren(...timeframes.map(([value, label]) =>
    new Option(t(label), value, false, value === selection.timeframe)));
}
element('timeframe').onchange = event => { selection.timeframe = event.target.value; };
for (const button of element('category-group').querySelectorAll('button')) {
  button.onclick = () => chooseCategory(button.dataset.category);
}
questionInput.addEventListener('input', updateQuestion);

function showView(view, focus) {
  for (const id of ['view-landing', 'view-pick', 'view-result']) {
    element(id).classList.toggle('hidden', id !== view);
  }
  focus?.focus();
}

const readingMessages = {
  daily_used: 'You’ve used today’s free reading. A new one will be waiting tomorrow.',
  daily_unavailable: 'Free readings are resting for today. Come back tomorrow, or draw a daily card.',
  monthly_unavailable: 'Personal readings are resting until next month. Your daily card is still here for you.',
  question_unavailable: 'Try a shorter, simpler question and draw again.',
  rate_unavailable: 'Give the cards a moment, then try again.',
  region_unavailable: 'Personal readings aren’t available in your region yet. Your daily card is still here for you.',
  unavailable: 'Mira couldn’t prepare a reading right now. You can still draw a daily card.'
};

const betaStorageKey = 'mira_beta_key';
const betaUrl = new URL(location.href);
const linkedBetaKey = betaUrl.searchParams.get('beta');
let betaKey = linkedBetaKey === 'off' ? '' : linkedBetaKey;
try {
  if (linkedBetaKey === 'off') localStorage.removeItem(betaStorageKey);
  else if (linkedBetaKey) localStorage.setItem(betaStorageKey, linkedBetaKey);
  else betaKey = localStorage.getItem(betaStorageKey);
} catch {}
if (linkedBetaKey !== null) {
  betaUrl.searchParams.delete('beta');
  try { history.replaceState(history.state, '', betaUrl); } catch {}
}

function readingHeaders(visitor) {
  return { 'X-Reading-Visitor': visitor, ...(betaKey ? { 'X-Beta-Key': betaKey } : {}) };
}

const quotaReached = code => code === 'daily_used' || code === 'daily_unavailable';
const readingDay = () => new Date().toISOString().slice(0, 10);
let quotaDay;
let quotaCode;

function guidanceOnly() {
  return quotaDay === readingDay();
}

function updatePrimaryAction() {
  element('btn-start-draw').textContent = guidanceOnly()
    ? t('Draw Guidance Card (Free)') : locale === 'en' ? defaultPrimaryLabel : copy('btnStartDraw');
}

function updateQuota(code) {
  if (quotaReached(code)) {
    quotaDay = readingDay();
    quotaCode = code;
  } else if (code === undefined) {
    quotaDay = undefined;
    quotaCode = undefined;
  }
  updatePrimaryAction();
}

function readingVisitor() {
  let visitor = localStorage.getItem('mira-reading-visitor');
  if (!visitor) {
    visitor = crypto.randomUUID();
    localStorage.setItem('mira-reading-visitor', visitor);
  }
  return visitor;
}

let availabilityMessage;

function showReadingAvailability(message) {
  availabilityMessage = message;
  const notice = element('reading-availability');
  notice.hidden = !message;
  notice.textContent = message ? t(message) : '';
}

let checkingReading = false;

async function checkReading(visitor) {
  const response = await fetch('/api/interpret', { headers: readingHeaders(visitor) });
  const allowance = await response.json();
  if (!response.ok || allowance.available !== true) {
    throw Object.hasOwn(readingMessages, allowance.code) ? allowance.code : 'unavailable';
  }
  return allowance;
}

async function refreshHomeQuota() {
  if (location.protocol === 'file:' || checkingReading) return;
  checkingReading = true;
  try {
    const visitor = localStorage.getItem('mira-reading-visitor');
    if (!visitor && !betaKey) return;
    await checkReading(visitor || readingVisitor());
    updateQuota();
    showReadingAvailability('');
  } catch (code) {
    if (quotaReached(code)) {
      updateQuota(code);
      showReadingAvailability(readingMessages[code]);
    }
  } finally {
    checkingReading = false;
  }
}

async function start(mode, previous) {
  if (checkingReading && mode !== 'daily') return;
  clearTimeout(resultTimer);
  const isReading = mode === 'reading';
  const category = isReading ? selection.category : mode === 'daily' ? 'fortune' : 'specific';
  const topic = isReading ? selection.topic : mode === 'daily' ? 'daily' : 'General';
  const timeframe = isReading ? selection.timeframe : 'present';
  const count = isReading ? selection.spread : 1;
  const daily = mode === 'daily' || (category === 'fortune' && topic === 'daily');
  const question = isReading ? questionInput.value.trim() : '';
  let visitor = previous?.visitor;
  let testing = previous?.testing;
  if (!previous && !daily && location.protocol !== 'file:') {
    checkingReading = true;
    const startingSession = session;
    showReadingAvailability('Making space for your reading…');
    try {
      visitor = readingVisitor();
      const allowance = await checkReading(visitor);
      updateQuota();
      testing = allowance.testing === true;
      if (session !== startingSession) return;
    } catch (code) {
      updateQuota(code);
      showReadingAvailability(Object.hasOwn(readingMessages, code) ? readingMessages[code] : readingMessages.unavailable);
      showSavedReadingButton();
      return;
    } finally {
      checkingReading = false;
    }
  }
  showReadingAvailability('');
  const cards = daily && count === 1 ? [getDailyCard()] : drawCards({ count: mode === 'pick' ? 3 : count });
  session = {
    mode, category, topic, timeframe, count, daily, cards, selected: [], question, visitor, testing,
    positions: readingPositions(category, topic, timeframe, count)
  };
  if (!previous) countBetaEvent('draw_started');
  renderDraw(session);
}

function countBetaEvent(event) {
  if (location.protocol !== 'https:') return;
  fetch('/api/events?event=' + event, { method: 'POST', keepalive: true }).catch(() => {});
}

try {
  if (!sessionStorage.getItem('mira-visit-counted')) {
    sessionStorage.setItem('mira-visit-counted', '1');
    countBetaEvent('visit');
  }
} catch {
  // Browsing still works when session storage is restricted.
}

function renderDraw(current, refresh = false) {
  const { cards, count, mode, positions } = current;
  const grid = element('deck-grid');
  grid.className = 'placed-grid';
  grid.dataset.cardCount = cards.length;
  grid.replaceChildren();
  element('pick-title').textContent = current.daily ? copy('btnDaily') : mode === 'pick' ? copy('btnPick') : spreadName(count);
  const subtitle = element('pick-subtitle');
  subtitle.setAttribute('aria-live', 'polite');
  const selectText = step => t('Select {current} of {count} cards').replace('{current}', step).replace('{count}', count);
  subtitle.textContent = current.selected.length === count ? t('Your reading is ready.') : selectText(current.selected.length + 1);
  const shuffle = element('btn-shuffle');
  shuffle.hidden = current.daily;
  shuffle.disabled = current.selected.length > 0;
  const cells = mode === 'pick' ? spreads[3].cells : spreads[count].cells;
  for (const [index, card] of cards.entries()) {
    const position = positions[mode === 'pick' ? 0 : index];
    const wrapper = document.createElement('div');
    wrapper.className = 'position-slot';
    place(wrapper, cells[index]);
    const slot = makeButton('', () => reveal(), 'tarot-slot');
    slot.style.padding = '0';
    slot.setAttribute('aria-label', t('Reveal card') + ' ' + (index + 1) + ' · ' + positionName(position));
    slot.innerHTML = '<div class="tarot-inner" aria-hidden="true"><div class="tarot-face">' + svgCardBack(index) +
      '</div><div class="tarot-face tarot-front' + (card.orientation === 'reversed' ? ' reversed' : '') + '">' + svgCardFace({ ...card, name: cardName(card) }) + '</div></div>';
    const label = document.createElement('span');
    label.textContent = positionName(position);
    const revealed = current.selected.some(item => item.card.id === card.id);
    slot.disabled = revealed || current.selected.length === count;
    slot.classList.toggle('flipped', revealed);
    wrapper.append(slot, label);
    grid.append(wrapper);
    function reveal() {
      if (session !== current || current.selected.length >= count || slot.disabled) return;
      slot.disabled = true;
      slot.classList.add('flipped');
      shuffle.disabled = true;
      current.selected.push({ card, index: mode === 'pick' ? 0 : index });
      const completed = current.selected.length;
      if (completed < count) {
        subtitle.textContent = selectText(completed + 1);
        grid.querySelector('button:not(:disabled)')?.focus();
        return;
      }
      countBetaEvent('draw_completed');
      subtitle.textContent = t('Your reading is ready.');
      for (const button of grid.querySelectorAll('button')) button.disabled = true;
      resultTimer = setTimeout(() => {
        if (session === current) renderResult(current);
      }, reducedMotion.matches ? 0 : 550);
    }
  }
  if (!refresh) showView('view-pick', grid.querySelector('button'));
}

function keywordOf(card) {
  return (card.orientation === 'reversed' ? card.reversedKeywords : card.uprightKeywords)[0].toLowerCase();
}

function overview(current, entries) {
  const fortune = current.category === 'fortune';
  const question = current.question;
  const broad = current.timeframe === 'overview' && !fortune;
  const first = entries[0];
  const last = entries.at(-1);
  const middle = entries.slice(1, -1).map(({ card }) => keywordOf(card));
  const frame = question && exceedsTimeframe(question) ? 'Bring the question back to the timeframe shown above. '
    : question ? 'Using your question as a focus, notice where this theme relates to something you can observe or influence. ' : '';
  const bridge = entries.length === 1
    ? 'Use ' + keywordOf(first.card) + ' as a lens for noticing what matters in this situation.'
    : 'Start by considering ' + keywordOf(first.card) + ' in “' + current.positions[first.index] +
      '.” Before acting on “' + current.positions[last.index] + '” through the lens of ' + keywordOf(last.card) +
      (middle.length ? ', check how ' + middle.join(', ') + ' might affect what is realistic for you.' : ', consider how the current situation could change.');
  return frame + bridge + ' ' + (broad ? 'Look for recurring themes and values over time. ' : '') +
    (fortune ? 'Treat each phase as a prompt to revisit, leaving room for changing circumstances. ' : '') +
    topicPrompts[fortune ? 'General' : current.topic] + ' ' + (boundaries[current.topic] ?? '');
}

function celestialMark(glyph) {
  const mark = document.createElement('span');
  mark.className = 'celestial-mark';
  mark.setAttribute('aria-hidden', 'true');
  mark.textContent = glyph;
  return mark;
}

function addShareButton(container, entries) {
  if (!navigator.share && !navigator.clipboard) return;
  const status = document.createElement('small');
  status.setAttribute('role', 'status');
  const button = makeButton(copy('btnShare'), async () => {
    const cards = entries.map(({ card }) => cardName(card) + ' · ' +
      copy(card.orientation === 'reversed' ? 'reversed' : 'upright'));
    const text = ['Mira', ...cards].join('\n');
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        status.textContent = t('Reading copied');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') status.textContent = t('Couldn’t share this reading.');
    }
  }, 'btn-secondary reading-share');
  container.append(button, status);
}

function renderResult(current, refresh = false) {
  const layout = element('result-layout');
  const container = element('result-cards-container');
  layout.replaceChildren();
  container.replaceChildren();
  const entries = [...current.selected].sort((a, b) => a.index - b.index);
  const specific = current.category === 'specific';
  const topicLabel = specific ? topics[current.topic][0] : fortunes[current.topic][0];
  const timeframeLabel = specific ? timeframes.find(([value]) => value === current.timeframe)[1] : fortunes[current.topic][1];
  const context = element('result-context');
  context.textContent = t(topicLabel) + ' · ' + t(timeframeLabel) + ' · ' + spreadName(current.count);
  context.tabIndex = -1;
  const theme = specific ? topics[current.topic][1] : '';
  for (const { card, index } of entries) {
    const position = current.positions[index];
    const reversed = card.orientation === 'reversed';
    const image = document.createElement('div');
    image.className = 'position-slot';
    place(image, spreads[current.count].cells[index]);
    image.innerHTML = '<div class="result-svg-box ' + (reversed ? 'reversed' : '') + '">' + svgCardFace({ ...card, name: cardName(card) }) + '</div>';
    layout.append(image);
    const item = document.createElement('article');
    item.className = 'result-card-hero';
    const detail = document.createElement('div');
    const label = document.createElement('p');
    label.className = 'result-card-label';
    const prefix = theme ? theme + ' · ' : '';
    const positionLabel = prefix && position.startsWith(prefix) ? position.slice(prefix.length) : position;
    label.append(positionName(positionLabel), celestialMark('✧'), reversed ? copy('reversed') : copy('upright'));
    const title = document.createElement('h2');
    title.textContent = cardName(card);
    const analysis = document.createElement('p');
    analysis.className = 'card-analysis';
    detail.append(label, title, analysis);
    item.append(detail);
    container.append(item);
  }
  const reflection = element('reflection-prompt-box');
  const heading = document.createElement('h2');
  const text = document.createElement('p');
  text.setAttribute('role', 'status');
  reflection.replaceChildren(heading, text);
  const analyses = [...container.querySelectorAll('.card-analysis')];
  if (!refresh) showView('view-result', context);

  if (current.daily || location.protocol === 'file:') {
    heading.textContent = t(current.daily ? 'Daily Guidance' : 'A Sample Reading');
    if (current.daily) {
      text.textContent = locale === 'en' ? overview(current, entries) : t('Local deck guidance');
    } else {
      text.append(t('You’re viewing a sample.') + ' ', localhostLink());
    }
    analyses.forEach((node, index) => { node.textContent = localizedMeaning(locale, entries[index].card); });
    addShareButton(reflection, entries);
    return;
  }

  heading.textContent = t('Your Reading with Mira');
  text.textContent = copy('loadingInterpretation');
  current.languageSettings ??= { outputLanguage: locale, followQuestionLanguage: element('follow-question-language').checked };
  const input = {
    ...current.languageSettings,
    question: current.question,
    topic: topicLabel,
    timeframe: timeframeLabel,
    spreadName: spreads[current.count].name,
    cards: entries.map(({ card, index }) => ({
      position: current.positions[index], name: card.name, orientation: card.orientation
    }))
  };

  async function loadReading() {
    const day = new Date().toISOString().slice(0, 10);
    const encoded = new TextEncoder().encode(JSON.stringify(input));
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoded))).join('.');
    const cached = savedReading();
    if (!current.testing && cached?.hash === hash) return cached.result;

    const response = await fetch('/api/interpret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...readingHeaders(current.visitor) },
      body: JSON.stringify(input)
    });
    const result = await response.json().catch(() => null);
    if (!result) throw { code: 'invalid_response', status: response.status };
    if (!response.ok) throw { code: result.code, status: response.status, debug: result.debug };
    if (!Array.isArray(result.cards) || result.cards.length !== entries.length ||
        ![...result.cards, result.overall, result.advice].every(value => typeof value === 'string' && value.trim())) {
      throw { code: 'invalid_response', status: response.status };
    }
    try {
      localStorage.setItem('mira-reading-result', JSON.stringify({ day, hash, result, snapshot: {
        mode: current.mode, category: current.category, topic: current.topic, timeframe: current.timeframe,
        count: current.count, positions: current.positions, selected: entries
      } }));
    } catch {
      // The server still enforces the daily limit when browser storage is full.
    }
    return result;
  }

  const reading = current.reading ??= loadReading();
  reading.then(result => {
    if (session !== current || !heading.isConnected) return;
    const source = document.createElement('p');
    source.className = 'reading-source';
    source.textContent = t('AI-generated reflection') + ' · ' + copy('generatedInLang').trim() + ' ' + lanLabel(result.language ?? (current.languageSettings.followQuestionLanguage ? undefined : current.languageSettings.outputLanguage));
    for (const content of [text, ...analyses]) content.lang = result.language ?? '';
    heading.before(source);
    heading.replaceChildren(celestialMark('✦'), locale === 'en' ? 'The Celestial Synthesis' : copy('overallTitle'));
    text.textContent = result.overall;
    analyses.forEach((node, index) => { node.textContent = result.cards[index]; });
    const adviceHeading = document.createElement('h3');
    adviceHeading.replaceChildren(celestialMark('☽'), locale === 'en' ? 'Counsel & Direction' : copy('adviceTitle'));
    const advice = document.createElement('p');
    advice.textContent = result.advice;
    advice.lang = result.language ?? '';
    reflection.append(adviceHeading, advice);
    addShareButton(reflection, entries);
    showSavedReadingButton();
  }).catch(err => {
    if (session !== current || !heading.isConnected) return;
    const code = typeof err === 'string' ? err : err?.code;
    const exhausted = quotaReached(code);
    heading.textContent = t(exhausted ? 'Daily Limit Reached'
      : code === 'region_unavailable' ? 'Reading Unavailable in Your Region' : 'Reading Error');
    if (exhausted) {
      updateQuota(code);
      reflection.append(makeButton(t('Draw Today’s Free Guidance (1 Card)'), () => start('daily'), 'btn-secondary'));
    }
    text.textContent = typeof code === 'string' && Object.hasOwn(readingMessages, code)
      ? t(readingMessages[code]) : t(readingMessages.unavailable);
    if (current.testing || err?.debug) {
      const debugLine = document.createElement('p');
      debugLine.className = 'reading-help';
      debugLine.style.cssText = 'margin-top:8px;font-family:monospace;font-size:12px;';
      const parts = [err?.status ? `HTTP ${err.status}: ${code || 'unavailable'}` : 'client_request_failed'];
      if (err?.debug?.upstreamStatus) parts.push(`upstream ${err.debug.upstreamStatus}`);
      if (err?.debug?.model) parts.push(err.debug.model);
      if (err?.debug?.upstreamError) parts.push(err.debug.upstreamError);
      debugLine.textContent = parts.join(' · ');
      reflection.append(debugLine);
    }
    const saved = savedReading();
    if (saved?.day === new Date().toISOString().slice(0, 10)) reflection.append(savedReadingButton(saved));
  });
}

function savedReading() {
  try {
    const saved = JSON.parse(localStorage.getItem('mira-reading-result') || 'null');
    return saved?.snapshot && saved.result ? saved : null;
  } catch {
    return null;
  }
}

function savedReadingButton(saved) {
  const today = saved.day === new Date().toISOString().slice(0, 10);
  return makeButton(t(today ? 'Revisit Today’s Reading' : 'Revisit Your Saved Reading'), () => {
    session = { ...saved.snapshot, question: '', reading: Promise.resolve({ language: 'en', ...saved.result }) };
    renderResult(session);
  }, 'btn-secondary');
}

function showSavedReadingButton() {
  const saved = savedReading();
  if (!saved) return;
  const button = savedReadingButton(saved);
  button.id = 'btn-saved-reading';
  const previous = element('btn-saved-reading');
  if (previous) previous.replaceWith(button);
  else element('btn-daily-card').after(button);
}

function localhostLink() {
  const link = document.createElement('a');
  link.href = 'http://localhost:4173/';
  link.textContent = t('Open Mira for a Personal Reading');
  return link;
}

if (location.protocol === 'file:') {
  const notice = document.createElement('p');
  notice.className = 'reading-help local-preview-notice';
  notice.id = 'sample-notice';
  element('btn-start-draw').before(notice);
}

const followOption = document.createElement('label');
followOption.className = 'reading-help language-follow';
const followInput = document.createElement('input');
followInput.type = 'checkbox';
followInput.id = 'follow-question-language';
const followLabel = document.createElement('span');
followOption.append(followInput, followLabel);
element('question-input').after(followOption);

const languageSelect = document.createElement('select');
languageSelect.id = 'site-language';
for (const { code, label, htmlLang } of SUPPORTED_LANGUAGES) {
  const option = new Option(label, code);
  option.lang = htmlLang;
  languageSelect.add(option);
}
document.querySelector('.header').append(languageSelect);

const copySelectors = {
  '.badge': 'brandSub',
  '#view-landing h1': 'heroTitle',
  '#view-landing > .subtitle': 'heroSub',
  '#topic-heading': 'categoryLabel',
  '[data-category="specific"]': 'categorySpecific',
  '[data-category="fortune"]': 'categoryFortune',
  'label[for="timeframe"]': 'timeframeLabel',
  '#timeframe-wrap p': 'timeframeHelp',
  '#spread-heading': 'spreadLabel',
  'label[for="question-input"] span:first-child': 'questionLabel',
  '#btn-start-draw': 'btnStartDraw',
  '#btn-pick': 'btnPick',
  '#btn-daily-card': 'btnDaily',
  '#btn-shuffle': 'btnShuffle',
  '#btn-back-home': 'btnBackHome',
  '#btn-result-back-home': 'btnBackHome',
  '#btn-new-reading': 'btnNewReading'
};
const copyNodes = Object.entries(copySelectors).map(([selector, key]) => {
  const node = document.querySelector(selector);
  return [node, key, node.textContent];
});
const extraNodes = [...document.querySelectorAll('main details summary, main details p:not(:last-child), main details a, .privacy-note, .disclosure, #view-result > div:not([id]) strong')].map(node => [node, node.textContent.trim()]);
const purchase = document.querySelector('#view-result > div:not([id])');
const purchaseCopy = [...purchase.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());

function applyLanguage() {
  document.documentElement.lang = locale;
  languageSelect.value = locale;
  languageSelect.setAttribute('aria-label', t('Language'));
  element('category-group').setAttribute('aria-label', copy('categoryLabel'));
  followLabel.textContent = copy('followQuestionLang');
  for (const [node, key, original] of copyNodes) node.textContent = locale === 'en' ? original : copy(key);
  for (const [node, original] of extraNodes) node.textContent = t(original.replace(/\s+/g, ' '));
  if (purchaseCopy) purchaseCopy.textContent = t('A glimpse of what’s to come. Nothing to purchase today.');
  const sample = element('sample-notice');
  if (sample) sample.replaceChildren(t('You’re browsing a sample of Mira.') + ' ', localhostLink());
  renderTimeframes();
  renderChoices();
  updateQuestion();
  updatePrimaryAction();
  showReadingAvailability(availabilityMessage);
  showSavedReadingButton();
  if (session && !element('view-pick').classList.contains('hidden')) renderDraw(session, true);
  if (session && !element('view-result').classList.contains('hidden')) renderResult(session, true);
}

languageSelect.onchange = () => {
  locale = languageSelect.value;
  try {
    localStorage.setItem(localePreference, locale);
    if (location.protocol !== 'file:' && linkedLocale) {
      const url = new URL(location.href);
      url.searchParams.set('lang', locale);
      history.replaceState(null, '', url);
    }
  } catch {}
  applyLanguage();
};
applyLanguage();
let homeQuotaRefresh = refreshHomeQuota();

function home() {
  clearTimeout(resultTimer);
  session = undefined;
  questionInput.value = '';
  updatePrimaryAction();
  showReadingAvailability(guidanceOnly() ? readingMessages[quotaCode] : '');
  showSavedReadingButton();
  updateQuestion();
  showView('view-landing', element('btn-start-draw'));
  homeQuotaRefresh = refreshHomeQuota();
}

element('btn-start-draw').onclick = async () => {
  await homeQuotaRefresh;
  if (!element('view-landing').classList.contains('hidden')) {
    start(guidanceOnly() ? 'daily' : 'reading');
  }
};
element('btn-daily-card').onclick = () => start('daily');
element('btn-pick').onclick = () => start('pick');
element('btn-shuffle').onclick = () => start(session.mode, session);
element('btn-back-home').onclick = home;
element('btn-result-back-home').onclick = home;
element('btn-new-reading').onclick = home;
