const ink = '#e6b3a5';
const path = d => `<path d="${d}"/>`;
const circle = (r, x = 0, y = 0) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const form = (art, x = 0, y = 0, scale = 1, rotation = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${art}</g>`;

const star = path('M0-27Q3-4 22 0Q3 4 0 27Q-3 4-22 0Q-3-4 0-27Z');
const crescent = path('M15-32A35 35 0 1 0 15 32C-12 22-12-22 15-32Z');
const cup = path('M-21-16H21Q18 7 0 8Q-18 7-21-16ZM-15-11Q-12 1-4 3M0 8V21M-13 23Q0 16 13 23Z');
const sword = path('M0-27L7-14L4 13H-4L-7-14ZM0-21V11M-11 13H11M-2 15V24H2V15M-4 26H4');
const wand = path('M-1 25L2-24M2-16Q-12-14-10-24Q0-24 2-16ZM2-8Q14-7 13-17Q4-17 2-8Z');
const coin = circle(21) + circle(17) + path('M0-14L8 11-13-5H13L-8 11Z');
const crown = path('M-32 10L-39-16-19-3 0-25 19-3 39-16 32 10ZM-30 16H30M-20 4L-23 1M20 4L23 1') + circle(3, 0, 1);
const eye = path('M-35 0Q0-35 35 0Q0 35-35 0Z') + circle(12) + circle(5);

function orbit(r, count, art, scale = 1) {
  return Array.from({ length: count }, (_, i) => {
    const angle = 360 * i / count;
    const radians = angle * Math.PI / 180;
    return form(art, +(r * Math.sin(radians)).toFixed(3), +(-r * Math.cos(radians)).toFixed(3), scale, angle);
  }).join('');
}

const branch = path('M1 37C-14 16-20-10-13-40M-9 22Q-26 22-29 8Q-16 8-9 22ZM-13 8Q0 2-4-10Q-15-7-13 8ZM-16-8Q-30-9-30-24Q-18-22-16-8ZM-15-20Q-3-23-6-36Q-14-33-15-20Z');
const vines = form(branch,-16,0) + form(branch,16,0,1,180);
const ray = path('M0-31V-44M0-49V-53');
const major = [
  form(star,0,-31,.62) + path('M-57 25Q-26 5-1 30Q25 55 58 23M-57 34Q-25 20-1 41Q27 62 58 32M-18 4Q-6-2 5 6M12 14Q22 10 34 11'),
  path('M-49 22H49V30H-49ZM-42 30L-47 55M42 30L47 55M-26-42Q-14-61 0-42Q14-23 26-42Q14-61 0-42Q-14-23-26-42Z') +
    form(wand,-37,0,.55,-22) + form(cup,-13,-2,.55) + form(sword,13,-2,.55) + form(coin,38,-2,.48),
  path('M-53-35H-32M-53 38H-32M-49-34V37M-36-34V37M32-35H53M32 38H53M36-34V37M49-34V37') + form(crescent,0,-20,.6) + form(eye,0,20,.64),
  vines + form(crown,0,-29,.69) + form(star,0,38,.38),
  form(crown,0,-17) + form(coin,0,33,.62) + path('M-49 44H49M-57 51H57'),
  form(circle(12)+path('M0 12V56H14V48H7V40H14'),-17,-17,.9,-25) + form(circle(12)+path('M0 12V56H14V48H7V40H14'),17,-17,.9,25),
  form(circle(25),-15) + form(circle(25),15) + form(star,0,0,.74) + form(vines,0,0,.84,90),
  circle(40,0,14) + circle(32,0,14) + form(orbit(21,8,path('M0-7V-10')),0,14) +
    path('M-55-3H55M-34-39L0-54 34-39 0-24ZM-39-20L0-32 39-20'),
  path('M-44 0Q-28-23 0 0Q28 23 44 0Q28-23 0 0Q-28 23-44 0Z') + form(branch,-31,22,.65,-37) + form(branch,31,22,.65,37) + form(star,0,-32,.51),
  path('M-15-28H15L23-16V27L14 36H-14L-23 27V-16ZM-12-28Q-12-46 0-46Q12-46 12-28ZM-16-16H16V25H-16ZM-17 42H17') + form(star,0,3,.52),
  circle(50) + circle(42) + circle(24) + orbit(35,8,path('M0-6V6')) + form(star,0,0,.82),
  path('M0-44V35M-26 40H26M-41-23H41M-35-23L-49 10H-21ZM35-23L21 10H49ZM-49 10Q-35 34-21 10M21 10Q35 34 49 10') + circle(5,0,-44),
  path('M-48-40Q0-60 48-40M0-48V14M-11 25A11 11 0 1 0 11 25A11 11 0 1 0-11 25ZM0 36V49') + form(eye,0,-14,.58),
  path('M0 50Q-7-11 40-38Q42 13 0 38Q-43 11-40-31Q-7-20 0 24M1 24L23-11M-4 23L-23-10') + form(star,0,-33,.62),
  form(cup,-26,-24,.84,28) + form(cup,27,26,.84,-15) + path('M-17-27C21-14-20 1 20 16M-14-33C28-17-14 4 23 12'),
  path('M-34-28Q-15-49 0-14Q15-49 34-28M-24-24Q0-30 24-24M-44 25Q-31-3-15 12L11 37Q21 56 39 39Q52 25 39 13Q31 5 22 15M-36 33Q-49 14-30 3Q-21-1-10 8'),
  path('M-27 48L-21-25-38-39H35L24-25 27 48ZM-33 49H33M5-53L-12-12 10-18-3 19 29-24 7-19 22-53M-15 25H-6V36H-15M10 6H18V17H10'),
  form(star,0,-10,1.65) + orbit(49,5,form(star,0,0,.45)) + path('M-41 47Q0 38 41 47M-30 53Q0 49 30 53'),
  form(crescent,0,-12,1.14) + form(star,33,-24,.48) + path('M-50 43Q-26 19 0 41Q26 61 50 43M-49 51Q-27 29 0 48Q26 65 49 51'),
  circle(25) + circle(18) + orbit(12,16,ray,.74) + circle(48),
  path('M-49 0L18-15 45-29V29L18 15-49 5ZM-35 4Q-38 23-24 29Q-14 31-12 21M19-15V15M37-23V23M-42-16L-54-24M-47 20L-58 25') + form(star,2,-35,.56),
  `<ellipse rx="36" ry="49"/><ellipse rx="30" ry="42"/>` + form(vines,0,0,1.3) + form(star,0,0,.83)
];

const suit = { wands: wand, cups: cup, swords: sword, pentacles: coin };

function minorMotif(card) {
  const motif = suit[card.suit];
  const number = card.number;
  if (number === 1) return form(motif,0,0,1.74) + orbit(45,8,star,.19);
  if (number <= 10) {
    const hasCenter = number >= 7 && number % 2 === 1;
    const count = number - Number(hasCenter);
    const ring = Array.from({ length: count }, (_, i) => {
      const angle = 2 * Math.PI * i / count - Math.PI / 2;
      return form(motif, +(41 * Math.cos(angle)).toFixed(2), +(47 * Math.sin(angle)).toFixed(2), number >= 6 ? .57 : .76);
    }).join('');
    return ring + form(hasCenter ? motif : star, 0, 0, .45);
  }
  const rank = [
    path('M-30-49H27V-24H-30ZM-30-49Q-36-54-39-48V-25Q-36-20-30-24M27-49Q36-54 39-48V-25Q35-20 27-24M-19-38H17'),
    path('M-28-25L-18-47 0-53 18-47 26-26 0-15ZM-17-42L-14-25M-8-46L-5-23M2-46L5-23M13-43L16-25'),
    form(crown,0,-35,.75) + form(star,0,-11,.28),
    form(crown,0,-34,.95) + path('M-26-17H26M-21-12H21')
  ];
  return rank[number - 11] + form(motif,0,25,1.13) + form(branch,-39,32,.47,12) + form(branch,39,32,.47,192);
}

const flourish = path('M0 23V12Q0 0 12 0H25M5 24V13Q5 5 13 5H25M9 24Q9 12 22 9Q15 15 19 20Q24 23 31 17M10 29Q18 24 14 18') + circle(1.9,14,14);
const corner = `<g>${flourish}</g>`;

export function svgCardFace(card) {
  const motif = card.arcana === 'major' ? major[card.number] : minorMotif(card);
  const name = card.name.toUpperCase();
  const safeName = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const fontSize = name.length > 20 ? 11 : 13;
  return `<svg viewBox="0 0 180 270" width="100%" height="100%" role="img" aria-label="${safeName}" xmlns="http://www.w3.org/2000/svg">
    <rect width="180" height="270" fill="#080609"/>
    <g fill="none" stroke="${ink}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">
      <rect x="7" y="7" width="166" height="256" rx="8"/>
      <rect x="11" y="11" width="158" height="248" rx="6" opacity=".6"/>
      ${form(corner, 11, 11)}${form(corner, 169, 11, 1, 90)}
      ${form(corner, 169, 259, 1, 180)}${form(corner, 11, 259, 1, 270)}
      ${form(star,90,47,.39)}<g class="tarot-motif">${form(motif,90,130)}</g>
      ${form(star,90,205,.26)}
      <path d="M35 205H72M108 205H145M41 238H139" opacity=".52"/>
    </g>
    <text x="90" y="228" text-anchor="middle" fill="${ink}" font-family="Georgia, serif"
      font-size="${fontSize}" letter-spacing=".55">${safeName}</text>
  </svg>`;
}
