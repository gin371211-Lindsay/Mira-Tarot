export const spreads = {
  1: { name: 'Guidance Card', positions: ['Guidance'], cells: [1] },
  3: { name: 'Three-Card Spread', positions: ['Past', 'Present', 'Potential Future'], cells: [0, 1, 2] },
  4: { name: 'Four-Card Spread', positions: ['Situation', 'Challenge', 'Influence', 'Advice'], cells: [0, 1, 2, 4] },
  5: { name: 'Five-Card Spread', positions: ['Situation', 'Obstacle', 'Hidden Factor', 'Advice', 'Potential Outcome'], cells: [1, 3, 4, 5, 7] }
};

export const topics = {
  Love: ['Love & Romance', 'Connection', 'What should I understand about my current relationship?', 'What patterns should I reflect on in my love life?'],
  Career: ['Career & Work', 'Work priorities', 'What should I focus on in my career over the next three months?', 'What should I consider before changing jobs?'],
  Education: ['Education & Studies', 'Study habits', 'How can I improve my focus and study habits?', 'What challenges should I prepare for in my studies?'],
  Wealth: ['Wealth & Finance', 'Financial habits', 'What should I reflect on regarding my financial habits?', 'What spending habits reflect my priorities?'],
  Health: ['Health & Well-being', 'Self-care', 'What helps me make room for rest?', 'What support could help me feel more balanced?'],
  Growth: ['Personal Growth', 'Growth', 'What habit could support my personal growth?', 'What belief could I examine more closely?'],
  Relationships: ['Relationships', 'Relationship patterns', 'What boundary would support this relationship?', 'How can I communicate my needs more clearly?'],
  Decisions: ['Life Decisions', 'Decision-making', 'What trade-off should I look at more closely?', 'How can I compare my options thoughtfully?'],
  General: ['General', '', 'What deserves my attention right now?', 'What can I approach differently?']
};

export const fortunes = {
  daily: ['Daily Fortune', 'Today', 1, ['Today’s Guidance'], 'What deserves my attention today?', 'What small action could I try today?'],
  weekly: ['Weekly Fortune', 'The next 7 days', 3, ['Early Week — Theme', 'Midweek — Focus', 'Late Week — Reflection'], 'What could help me make room for what matters this week?', 'What habit can I practice this week?'],
  monthly: ['Monthly Fortune', 'This month', 4, ['Overall Energy', 'Career & Studies', 'Love & Relationships', 'Guidance'], 'What theme could I reflect on this month?', 'What priority could I revisit before the month ends?'],
  quarter: ['Next 3 Months', 'The next 3 months', 4, ['Month 1 — Theme', 'Month 2 — Theme', 'Month 3 — Theme', 'Overall Guidance'], 'What could I learn or practice over the next three months?', 'What pattern might be worth noticing over the next three months?'],
  half: ['Next 6 Months', 'The next 6 months', 5, ['Starting Point', 'Early Phase — Theme', 'Middle Phase — Theme', 'Later Phase — Possibilities', 'Overall Guidance'], 'What recurring theme could shape my choices over six months?', 'What long-term habit could I start exploring?'],
  year: ['Year Ahead', 'The next 12 months', 5, ['Starting Point', 'Early Year — Theme', 'Midyear — Focus', 'Later Year — Possibilities', 'Overall Guidance'], 'What values could guide me over the coming year?', 'What area of my life could benefit from steady attention?']
};

export const timeframes = [
  ['present', 'Present situation'], ['week', 'Within 1 week'], ['month', 'Within 1 month'],
  ['quarter', 'Within 3 months'], ['half', 'Within 6 months'], ['year', 'Within 12 months'],
  ['overview', 'Long-term overview — Up to 24 months']
];

const alternateFortune = {
  1: ['Guidance'], 3: ['Opening Theme', 'Focus', 'Guidance'],
  4: ['Opening Theme', 'Developing Theme', 'Later Possibilities', 'Overall Guidance'],
  5: ['Starting Point', 'Early Phase — Theme', 'Middle Phase — Focus', 'Later Possibilities', 'Overall Guidance']
};
const themedPositions = {
  1: ['Guidance'], 3: ['Earlier Pattern', 'Current Focus', 'Possible Direction'],
  4: ['Current Situation', 'Challenge', 'Influence', 'Practical Guidance'],
  5: ['Current Situation', 'Obstacle', 'Overlooked Factor', 'Practical Guidance', 'Possible Direction']
};

export function readingPositions(category, topic, timeframe, count) {
  if (category === 'fortune') {
    const [, , recommended, positions] = fortunes[topic];
    return count === recommended ? positions : alternateFortune[count];
  }
  const theme = topics[topic][1];
  if (timeframe === 'overview' && count > 1) {
    return alternateFortune[count].map(position => theme ? theme + ' · ' + position : position);
  }
  if (!theme) return spreads[count].positions;
  return themedPositions[count].map(position => theme + ' · ' + position);
}

export function exceedsTimeframe(question, now = new Date()) {
  const limitYear = now.getFullYear() + 2;
  const numberWords = { three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const durations = question.matchAll(/\b(\d+(?:\.\d+)?|three|four|five|six|seven|eight|nine|ten)\s*[- ]?\s*(years?|months?|weeks?|decades?)\b/gi);
  for (const [, quantity, unit] of durations) {
    const amount = Number(quantity) || numberWords[quantity.toLowerCase()];
    const months = unit.toLowerCase().startsWith('decade') ? amount * 120
      : unit.toLowerCase().startsWith('year') ? amount * 12
      : unit.toLowerCase().startsWith('week') ? amount * 7 / 30.44 : amount;
    if (months > 24) return true;
  }
  return [...question.matchAll(/\b(?:in|by|until)\s+(20\d{2})\b/gi)].some(([, year]) => Number(year) > limitYear);
}
