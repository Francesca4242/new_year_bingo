// Reading the tea leaves. Pick a tea, drink it, swirl the cup and see what the leaves turn into.
// [name, colour in the cup]
export const TEAS = [
  ['Builder’s', '#a4541f'],
  ['Earl Grey', '#b9732f'],
  ['Lady Grey', '#c4843c'],
  ['Peppermint', '#a9b23f'],
  ['Chamomile', '#dfb93f'],
  ['Green', '#a8ad4a'],
  ['Jasmine', '#cfb04a'],
  ['Lapsang souchong', '#7c3a1c'],
  ['Darjeeling', '#c27a2c'],
  ['Assam', '#93401a'],
  ['Masala chai', '#c08a55'],
  ['Matcha', '#7fa043'],
  ['Hibiscus', '#c0274b'],
  ['Rooibos', '#b5431f'],
  ['Oolong', '#b5803a'],
  ['Lemon and ginger', '#e0ae3c'],
  ['Blackcurrant', '#7a2553'],
  ['Bubble tea', '#c79a72'],
  ['Iced tea', '#cf8a3a'],
  ['Doreen’s mystery bag', '#8a5a34']];
// [what it is, its outline in a 100 by 100 box, what it means]
const eyes = (a, b, y, r = 5) => [a, b].map(x => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`).join('');
export const SHAPES = [
  ['a cat', `M15 45L12 6 36 22H64L88 6 85 45Q90 92 50 94 10 92 15 45z${eyes(34, 66, 48, 7)}M42 64h16l-8 11z`, 'You’ll be sat on.'],
  ['a heart', 'M50 92C-14 50 8 8 34 12 46 14 50 30 50 30S54 14 66 12C92 8 114 50 50 92z', 'Somebody loves you.'],
  ['a star', 'M50 3L62 37 98 38 69 59 80 95 50 73 20 95 31 59 2 38 38 37z', 'You’ll be brilliant.'],
  ['a moon', 'M64 4A47 47 0 1 0 95 72 40 40 0 0 1 64 4z', 'Get an early night.'],
  ['a key', 'M26 6a22 22 0 1 0 .1 0zM26 18a10 10 0 1 1-.1 0zM45 35L94 84 84 94 76 86 67 95 57 85 66 76 35 45z', 'A door will open.'],
  ['a fish', `M3 50Q34 12 68 42L97 20 90 50 97 80 68 58Q34 88 3 50z${eyes(24, 24, 45)}`, 'Something’s a bit fishy.'],
  ['an umbrella', 'M3 52Q8 10 50 6 92 10 97 52 84 42 73 52 63 42 55 49V82Q55 97 40 97 25 97 25 82H34Q34 88 40 88 46 88 46 82V49Q37 42 27 52 16 42 3 52z', 'It’s going to rain.'],
  ['a boat', 'M46 4H53V62H96L80 92H20L4 62H46zM59 12L90 55H59zM40 20V55H14z', 'You’re going on a trip.'],
  ['a mushroom', 'M5 54Q8 8 50 6 92 8 95 54zM36 58H64L71 95H29z', 'Something’s growing on you.'],
  ['a lightning bolt', 'M60 2L18 56H43L32 98 84 38H55z', 'You’ll have a big idea.'],
  ['an anchor', 'M50 2a13 13 0 1 0 .1 0zM50 9a6 6 0 1 1-.1 0zM44 27H56V35H76V46H56V84Q78 80 80 63L70 65 86 43 99 65 90 64Q86 97 50 99 14 97 10 64L1 65 14 43 30 65 20 63Q22 80 44 84V46H24V35H44z', 'Stay where you are.'],
  ['a crown', 'M8 88L3 24 30 48 50 8 70 48 97 24 92 88z', 'You’ll be in charge.'],
  ['a house', 'M50 4L98 48H85V95H60V64H40V95H15V48H2z', 'Tidy that cupboard.'],
  ['a rabbit', `M34 44Q18 4 31 3 44 5 46 40H54Q56 5 69 3 82 4 66 44 86 56 80 76 70 97 50 97 30 97 20 76 14 56 34 44z${eyes(38, 62, 64)}M45 76h10l-5 7z`, 'Everything speeds up.'],
  ['a snake', 'M8 84Q8 66 30 66H64Q74 66 74 58T64 50H34Q12 50 12 31T34 12H68L84 5 98 16 84 28H36Q28 28 28 32T36 36H66Q92 36 92 58T66 80H28Q24 80 22 92z', 'Somebody’s fibbing.'],
  ['an octopus', `M20 44Q20 4 50 4T80 44Q80 56 73 62 94 66 97 88 84 74 68 74 78 86 69 99 64 82 55 78V98H45V78Q36 82 31 99 22 86 32 74 16 74 3 88 6 66 27 62 20 56 20 44z${eyes(38, 62, 38, 7)}`, 'You’ve got too much on.'],
  ['a duck', `M22 28a18 18 0 0 1 36 0Q54 42 64 46L97 36Q96 88 56 90H42Q12 88 16 58 18 46 26 42L3 38 3 30z${eyes(38, 38, 27, 4)}`, 'Calm on top, legs going like mad.'],
  ['a Christmas tree', 'M50 2L80 36H67L90 62H72L97 86H57V99H43V86H3L28 62H10L33 36H20z', 'It’ll still be up in March.'],
  ['a dinosaur', `M3 30Q5 10 26 11 42 14 40 34L42 52Q54 32 72 44 84 52 86 68L99 86Q84 90 77 80V97H64V82H51V97H38V80Q22 68 27 40L5 38z${eyes(22, 22, 22, 4)}`, 'Someone old will text you.'],
  ['a cactus', 'M40 97V71H28Q12 71 12 54V34H26V52Q26 57 30 57H40V16Q40 3 50 3T60 16V47H70Q74 47 74 43V26H88V44Q88 61 72 61H60V97z', 'Stop being so prickly.']];

const OUTER = 128, INNER = 112;
// A cup is one drink: its tea, its leaves and what they'll turn into. The canvas is kept out of the page's HTML so redraws don't disturb it.
export function brew(t, avoid = []) {
  const c = document.createElement('canvas'), fresh = SHAPES.map((_, i) => i).filter(i => !avoid.includes(i)), L = fresh.length ? fresh : [...SHAPES.keys()];
  c.width = c.height = 600; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Your teacup, seen from above');
  const x = c.getContext('2d'), shape = L[Math.floor(Math.random() * L.length)], p = new Path2D(SHAPES[shape][1]), leaves = [], R = Math.random;
  x.setTransform(1, 0, 0, 1, 0, 0);
  for (let n = 0; leaves.length < 620 && n < 40000; n++) {
    const u = R() * 100, v = R() * 100; if (!x.isPointInPath(p, u, v, 'evenodd')) continue;
    leaves.push({ tx: 150 + (u - 50) * 1.5, ty: 150 + (v - 50) * 1.5, a: R() * 7, r: Math.sqrt(R()) * 98, rot: R() * 7, l: 2 + R() * 2.6, w: 1 + R(), s: ['#2b1710', '#43261a', '#5c3a22', '#35301a'][Math.floor(R() * 4)], d: .6 + R() * .8 });
  }
  for (let i = 0; i < 26; i++) { const a = R() * 7, r = 84 + R() * 22; leaves.push({ tx: 150 + Math.cos(a) * r, ty: 150 + Math.sin(a) * r, a: R() * 7, r: R() * 98, rot: R() * 7, l: 2.5, w: 1.2, s: '#43261a', d: 1 }); }
  return { t, shape, c, x, leaves, full: 1, spin: 0, turned: 0, last: null, k: 0, stage: 'sip' };
}
export function paint(cup) {
  const { x } = cup, full = cup.full, k = cup.k * cup.k * (3 - 2 * cup.k);
  const disc = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(150, 150, r, 0, 7); x.fill(); };
  x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 300, 300);
  disc(149, '#2b1210'); disc(146, '#fffaf0'); x.strokeStyle = '#a3202f'; x.lineWidth = 3; x.beginPath(); x.arc(150, 150, 139, 0, 7); x.stroke();
  disc(OUTER + 3, '#2b1210'); disc(OUTER, '#fffaf0'); disc(INNER + 2, '#d8c6a4'); disc(INNER, '#f6ead0');
  if (cup.stage !== 'sip') for (const l of cup.leaves) {
    const a = l.a + cup.spin * l.d, X = (150 + Math.cos(a) * l.r) * (1 - k) + l.tx * k, Y = (150 + Math.sin(a) * l.r) * (1 - k) + l.ty * k;
    x.fillStyle = l.s; x.beginPath(); x.ellipse(X, Y, l.l, l.w, l.rot + cup.spin * (1 - k), 0, 7); x.fill();
  }
  if (full) { x.globalAlpha = .55 + full * .4; disc(INNER * full, TEAS[cup.t][1]); x.globalAlpha = .35; x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(150, 150, Math.max(0, INNER * full - 12), 3.6, 4.5); x.stroke(); x.globalAlpha = 1; }
}
