import { randomUUID } from 'node:crypto';

const port = Number(process.env.PORT || 4173);
const response = await fetch(`http://127.0.0.1:${port}/api/interpret`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Reading-Visitor': randomUUID() },
  body: JSON.stringify({
    question: 'I am writing a fictional story and keep revising the opening. How can I make progress this week?',
    topic: 'Personal Growth', timeframe: 'This week', spreadName: 'Three-Card Spread',
    cards: [
      { position: 'Earlier Pattern', name: 'Eight of Pentacles', orientation: 'upright' },
      { position: 'Current Focus', name: 'Two of Swords', orientation: 'reversed' },
      { position: 'Possible Direction', name: 'The Fool', orientation: 'upright' }
    ]
  })
});
console.log(JSON.stringify({ httpStatus: response.status, ...await response.json() }, null, 2));
if (!response.ok) process.exitCode = 1;
