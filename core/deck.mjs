const major = [
  ['The Fool', 'beginnings, curiosity', 'recklessness, hesitation', 'Take a small step into unfamiliar territory.', 'Check the risks before you leap, or name the fear keeping you still.'],
  ['The Magician', 'initiative, resourcefulness', 'manipulation, scattered effort', 'Put one tool you already have to work.', 'Notice where persuasion or distraction is getting ahead of action.'],
  ['The High Priestess', 'intuition, mystery', 'secrecy, self-doubt', 'Make time to hear what your first impressions are telling you.', 'Check whether missing information is feeding your uncertainty.'],
  ['The Empress', 'nurture, abundance', 'neglect, dependence', 'Give something you want to grow the care it needs today.', 'Notice where caring for others has crowded out your own needs.'],
  ['The Emperor', 'structure, authority', 'rigidity, control', 'Set a clear boundary or create a routine that supports your goal.', 'Review a rule that has outlasted its purpose.'],
  ['The Hierophant', 'tradition, mentorship', 'conformity, questioning', 'Learn how a trusted teacher or tradition approaches this problem.', 'Decide which inherited expectations still serve you.'],
  ['The Lovers', 'union, values', 'discord, misalignment', 'Make a choice that reflects the values you want to share.', 'Name the disagreement or conflicting values before committing.'],
  ['The Chariot', 'direction, resolve', 'drift, overcontrol', 'Choose one destination and direct your effort toward it.', 'Check whether pushing harder is making it harder to steer.'],
  ['Strength', 'courage, patience', 'insecurity, reactivity', 'Try a patient response in a situation that tests your resolve.', 'Notice what triggers a defensive response and give yourself time before acting.'],
  ['The Hermit', 'solitude, reflection', 'isolation, withdrawal', 'Set aside quiet time to consider what you need.', 'Check whether time alone is helping you reflect or cutting you off from support.'],
  ['Wheel of Fortune', 'change, cycles', 'resistance, setbacks', 'Notice what has shifted and adapt the part of your plan you can control.', 'Look for a repeating pattern you can interrupt.'],
  ['Justice', 'fairness, accountability', 'bias, avoidance', 'Weigh the evidence and take responsibility for your part.', 'Consider whose perspective or contribution has been overlooked.'],
  ['The Hanged Man', 'pause, perspective', 'stalling, resistance', 'Pause long enough to see the situation from another angle.', 'Decide whether more waiting will actually change the decision.'],
  ['Death', 'endings, transition', 'attachment, stagnation', 'Make space for change by acknowledging what has ended.', 'Name what makes an old pattern hard to release.'],
  ['Temperance', 'balance, moderation', 'excess, friction', 'Combine competing needs in a way you can sustain.', 'Adjust one habit that has tipped too far in either direction.'],
  ['The Devil', 'attachment, temptation', 'release, awareness', 'Identify a habit that gives short-term relief at a longer-term cost.', 'Try one practical step toward loosening a constraint.'],
  ['The Tower', 'upheaval, revelation', 'avoidance, instability', 'Reassess an assumption that recent events have challenged.', 'Address a visible weakness before more pressure builds.'],
  ['The Star', 'hope, renewal', 'discouragement, doubt', 'Find a small source of encouragement you can return to.', 'Choose an achievable next step while confidence rebuilds.'],
  ['The Moon', 'uncertainty, imagination', 'clarity, fear', 'Hold several possibilities open while the facts are unclear.', 'Test one fear against something you can observe directly.'],
  ['The Sun', 'joy, clarity', 'muted joy, overconfidence', 'Share or celebrate something that is going well.', 'Make room for a modest pleasure without demanding that everything go well.'],
  ['Judgement', 'reckoning, renewal', 'self-criticism, reluctance', 'Use what you have learned to make a deliberate fresh choice.', 'Review a past mistake for a lesson you can act on.'],
  ['The World', 'completion, integration', 'unfinished work, delay', 'Mark what you have completed and carry the lessons forward.', 'Find the remaining loose end and decide how to close it.'],
];

const minor = {
  wands: [
    ['spark, inspiration', 'false start, delay', 'Try a small experiment with an idea that excites you.', 'Check what resources or motivation the idea still needs.'],
    ['planning, possibility', 'indecision, caution', 'Compare possible directions before committing your energy.', 'Name the uncertainty keeping you from choosing a direction.'],
    ['expansion, foresight', 'obstacles, delays', 'Look ahead for opportunities your first steps have opened.', 'Revise an expectation that depends on factors outside your control.'],
    ['celebration, belonging', 'tension, instability', 'Recognize a milestone with the people who helped reach it.', 'Ask what would make a shared space feel more welcoming.'],
    ['competition, friction', 'avoidance, escalation', 'Use disagreement to uncover ideas you have overlooked.', 'Choose which conflict deserves your energy and which you can let pass.'],
    ['recognition, progress', 'self-doubt, pressure', 'Accept recognition and acknowledge who contributed to the result.', 'Define progress in a way that does not depend on applause.'],
    ['conviction, defense', 'overwhelm, defensiveness', 'Stand up for a priority that matters to you.', 'Check whether every challenge really needs defending against.'],
    ['momentum, messages', 'delays, haste', 'Act promptly on the opportunity you are ready for.', 'Verify the details before responding under pressure.'],
    ['resilience, persistence', 'fatigue, guardedness', 'Protect your energy for the final part of a difficult effort.', 'Notice where vigilance has become exhausting and ask for support.'],
    ['burden, responsibility', 'overload, delegation', 'Take stock of what your commitments require this week.', 'Share, simplify, or drop one task you can no longer carry.'],
    ['discovery, enthusiasm', 'distraction, uncertainty', 'Explore what interests you with a low-stakes trial.', 'Pick one idea to explore before chasing the next.'],
    ['adventure, boldness', 'impulsivity, restlessness', 'Direct your energy toward an action you can follow through on.', 'Give an exciting impulse time to settle before committing.'],
    ['confidence, warmth', 'insecurity, jealousy', 'Express your strengths and invite others to contribute theirs.', 'Notice where comparison is keeping you from showing up confidently.'],
    ['vision, leadership', 'impatience, domination', 'Give people a clear direction and room to take initiative.', 'Ask whether your pace leaves others enough room to contribute.'],
  ],
  cups: [
    ['openness, compassion', 'blocked feelings, depletion', 'Make space for a new feeling or connection.', 'Give yourself time to recover before offering more emotional energy.'],
    ['partnership, reciprocity', 'imbalance, distance', 'Look for an exchange in which both people feel heard.', 'Name what each person needs for the relationship to feel more balanced.'],
    ['friendship, celebration', 'exclusion, excess', 'Reach out to people with whom you enjoy sharing good news.', 'Notice whether a group dynamic is leaving someone outside.'],
    ['contemplation, apathy', 'reengagement, restlessness', 'Consider what you need before accepting the next offer.', 'Revisit an opportunity you may have dismissed too quickly.'],
    ['loss, grief', 'acceptance, recovery', 'Give yourself time to acknowledge a disappointment.', 'Notice one thing still available to you as you begin to move forward.'],
    ['nostalgia, kindness', 'idealization, attachment', 'Recall a past kindness you can bring into the present.', 'Compare the memory with the circumstances you face today.'],
    ['possibilities, imagination', 'confusion, focus', 'List your options and check which ones are feasible.', 'Choose one realistic possibility to investigate first.'],
    ['departure, search', 'avoidance, indecision', 'Consider leaving a situation that no longer meets your needs.', 'Ask what is keeping you in a situation you have considered leaving.'],
    ['satisfaction, gratitude', 'dissatisfaction, indulgence', 'Take time to enjoy something you worked to achieve.', 'Identify the need that another quick reward may leave unmet.'],
    ['harmony, belonging', 'disconnect, expectations', 'Make time for people and practices that give you a sense of belonging.', 'Check whether expectations of harmony are suppressing a needed conversation.'],
    ['sensitivity, creativity', 'insecurity, emotional overwhelm', 'Follow a creative impulse or share a feeling with someone you trust.', 'Give a strong feeling time to settle before you interpret it.'],
    ['romance, invitation', 'idealization, inconsistency', 'Make an offer that reflects both your feelings and what you can deliver.', 'Check whether actions support an appealing promise.'],
    ['empathy, intuition', 'overextension, neglect', 'Listen with care while staying aware of your own needs.', 'Set one boundary that makes care sustainable.'],
    ['composure, compassion', 'suppression, volatility', 'Acknowledge what you feel and choose a considered response.', 'Give a recurring emotion a safe place to be expressed.'],
  ],
  swords: [
    ['clarity, insight', 'confusion, miscommunication', 'State what you understand in a clear, specific sentence.', 'Check the assumptions behind a conclusion before sharing it.'],
    ['stalemate, deliberation', 'overload, avoidance', 'Identify which missing fact would help you choose.', 'Reduce the decision to the options you can realistically act on.'],
    ['heartache, truth', 'healing, lingering pain', 'Acknowledge a painful truth and give yourself time to respond.', 'Consider what support would help with pain that keeps returning.'],
    ['rest, recovery', 'burnout, restlessness', 'Schedule a pause before taking on another challenge.', 'Check whether you have recovered enough to resume your usual pace.'],
    ['conflict, hollow victory', 'resentment, reconciliation', 'Consider what winning this disagreement would cost.', 'Decide whether an honest conversation could repair lingering tension.'],
    ['transition, passage', 'resistance, unfinished business', 'Identify the practical steps that can ease a transition.', 'Address an unresolved issue that keeps following you.'],
    ['strategy, discretion', 'evasion, disclosure', 'Think through when discretion is appropriate and who needs to know.', 'Clarify a point you have avoided or correct a misleading impression.'],
    ['restriction, helplessness', 'release, new perspective', 'Separate concrete constraints from assumptions about your options.', 'Test a small choice that has become available to you.'],
    ['worry, rumination', 'relief, reaching out', 'Write down a recurring worry and identify a single action within reach.', 'Share a persistent concern with someone who can help you consider it.'],
    ['ending, closure', 'recovery, resistance', 'Acknowledge a clear ending and give yourself room to regroup.', 'Notice which parts of the situation are already beginning to improve.'],
    ['curiosity, vigilance', 'gossip, haste', 'Ask a precise question before forming an opinion.', 'Verify the source before you pass information along.'],
    ['decisiveness, ambition', 'rashness, impatience', 'Use your momentum to advance a well-defined priority.', 'Slow down enough to consider who will be affected by the action.'],
    ['discernment, candor', 'harshness, guardedness', 'State a clear boundary and explain the facts behind it.', 'Check your tone before offering criticism.'],
    ['reason, judgment', 'rigidity, misuse of authority', 'Apply clear and consistent criteria to the decision.', 'Invite another perspective where rules or authority have hardened your judgment.'],
  ],
  pentacles: [
    ['opportunity, resources', 'missed opportunity, uncertainty', 'Take one practical step to develop a promising resource.', 'Check whether the opportunity has the time, money, or support it needs.'],
    ['adaptability, priorities', 'imbalance, overload', 'Reorder your commitments to match your available time.', 'Reduce or defer one commitment when the current load is unsustainable.'],
    ['teamwork, craftsmanship', 'misalignment, uneven effort', 'Agree on how each contributor can use their strengths.', 'Clarify responsibilities and the standard for shared work.'],
    ['security, conservation', 'possessiveness, scarcity', 'Decide which resources are worth holding in reserve.', 'Consider where holding on too tightly limits a worthwhile choice.'],
    ['hardship, isolation', 'recovery, support', 'Identify someone or somewhere you can turn to for practical help.', 'Follow up on a source of support that is becoming available.'],
    ['generosity, reciprocity', 'strings attached, imbalance', 'Offer help in a way that respects what the other person wants.', 'Ask what obligations come with an offer before accepting it.'],
    ['patience, assessment', 'impatience, poor returns', 'Review what your effort has produced and what still needs time.', 'Decide whether continued effort is likely to improve the outcome.'],
    ['practice, skill', 'perfectionism, repetition', 'Use focused practice to improve one part of your craft.', 'Set a clear stopping point or change how you practice.'],
    ['independence, comfort', 'overwork, dependence', 'Enjoy a comfort your steady effort has made possible.', 'Look at what maintaining your current standard costs you.'],
    ['legacy, stability', 'instability, obligations', 'Consider what your current decisions will pass on to others.', 'Clarify the obligations behind a shared resource or tradition.'],
    ['study, practical goals', 'procrastination, inexperience', 'Turn something you want to learn into a concrete first exercise.', 'Make the next step small enough to start today.'],
    ['steadiness, responsibility', 'stagnation, inflexibility', 'Keep a manageable commitment through steady work.', 'Update a routine that has stopped serving its purpose.'],
    ['practical care, resourcefulness', 'neglect, overcommitment', 'Use available resources to make daily life more manageable.', 'Reserve time or resources for your own needs as well.'],
    ['stability, stewardship', 'materialism, inflexibility', 'Manage what you have with long-term responsibilities in mind.', 'Review a decision where protecting resources has become the only consideration.'],
  ],
};

const ranks = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight',
  'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];

function makeCard(arcana, suit, number, name, slug, content) {
  const [upright, reversed, uprightMeaning, reversedMeaning] = content;
  return Object.freeze({
    id: `${suit}-${String(number).padStart(2, '0')}-${slug}`,
    name,
    arcana,
    suit,
    number,
    uprightKeywords: Object.freeze(upright.split(', ')),
    reversedKeywords: Object.freeze(reversed.split(', ')),
    uprightMeaning,
    reversedMeaning,
  });
}

export const DECK_78 = Object.freeze([
  ...major.map(([name, ...content], number) =>
    makeCard('major', 'major', number, name, name.toLowerCase().replaceAll(' ', '-'), content)),
  ...Object.entries(minor).flatMap(([suit, cards]) => {
    const suitName = suit[0].toUpperCase() + suit.slice(1);
    return cards.map((content, index) => {
      const rank = ranks[index];
      const number = index + 1;
      const slug = number >= 2 && number <= 10 ? String(number) : rank.toLowerCase();
      return makeCard('minor', suit, number, `${rank} of ${suitName}`, slug, content);
    });
  }),
]);

const cardsById = new Map(DECK_78.map(card => [card.id, card]));

export function getCardById(id) {
  return cardsById.get(id);
}

const isNonemptyString = value => typeof value === 'string' && value.trim().length > 0;
const isKeywordList = value => Array.isArray(value) && value.length > 0 &&
  Array.from(value).every(isNonemptyString);

export function validateDeck(deck) {
  if (!Array.isArray(deck) || deck.length !== DECK_78.length) return false;

  const seenIds = new Set();
  for (const card of deck) {
    const expected = getCardById(card?.id);
    if (!expected || seenIds.has(card.id) ||
        card.name !== expected.name || card.arcana !== expected.arcana ||
        card.suit !== expected.suit || card.number !== expected.number ||
        !isKeywordList(card.uprightKeywords) || !isKeywordList(card.reversedKeywords) ||
        !isNonemptyString(card.uprightMeaning) || !isNonemptyString(card.reversedMeaning)) {
      return false;
    }
    seenIds.add(card.id);
  }
  return true;
}
