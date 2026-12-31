// Reading the tea leaves. Pick a tea, drink it, swirl the cup and see what the leaves turn into.
// [name, colour in the cup, what Doreen makes of your choice]
export const TEAS = [
  ['Builder’s', '#a4541f', 'Proper. You could stand a spoon in that.'],
  ['Earl Grey', '#b9732f', 'Tastes like somebody’s aunt. I mean that nicely.'],
  ['Lady Grey', '#c4843c', 'She’s Earl’s wife. She does all the work.'],
  ['Peppermint', '#a9b23f', 'Good for the stomach. What have you eaten?'],
  ['Chamomile', '#dfb93f', 'If you nod off I’m still charging you.'],
  ['Green', '#a8ad4a', 'Ooh, somebody’s made a resolution.'],
  ['Jasmine', '#cfb04a', 'Smells like my airing cupboard. Lovely.'],
  ['Lapsang souchong', '#7c3a1c', 'It’s meant to smell like that. I’ve still rung the fire brigade.'],
  ['Darjeeling', '#c27a2c', 'The champagne of teas. You’re not having the good cup, mind.'],
  ['Assam', '#93401a', 'That’ll put hairs on your chest. Ask Maureen.'],
  ['Masala chai', '#c08a55', 'Lovely and warm. Keith had it once and had to lie down.'],
  ['Matcha', '#7fa043', 'I whisked it with the paint brush. I did rinse it.'],
  ['Hibiscus', '#c0274b', 'Don’t spill that. That’s the cream carpet.'],
  ['Rooibos', '#b5431f', 'Red bush, on the packet. Keith’s still giggling.'],
  ['Oolong', '#b5803a', 'Oo long will you be? I’ve got a two o’clock.'],
  ['Lemon and ginger', '#e0ae3c', 'Got a cold? Sit over there, then.'],
  ['Blackcurrant', '#7a2553', 'That’s squash, love. But it’s your money.'],
  ['Bubble tea', '#c79a72', 'There’s frogspawn in it. I’m not judging.'],
  ['Iced tea', '#cf8a3a', 'So you’ve let it go cold. On purpose.'],
  ['Doreen’s mystery bag', '#8a5a34', 'It fell down behind the cooker in 1998. Drink up.']];
export const SIPS = ['Lovely. Keep going.', 'Mind the biscuit at the bottom.', 'All gone! Now swirl the cup round with your finger.'];
// [what it is, its outline in a 100 by 100 box, what it means]
const eyes = (a, b, y, r = 5) => [a, b].map(x => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`).join('');
export const SHAPES = [
  ['a cat', `M15 45L12 6 36 22H64L88 6 85 45Q90 92 50 94 10 92 15 45z${eyes(34, 66, 48, 7)}M42 64h16l-8 11z`, 'You’ll be sat on this year. Try to enjoy it.'],
  ['a heart', 'M50 92C-14 50 8 8 34 12 46 14 50 30 50 30S54 14 66 12C92 8 114 50 50 92z', 'Somebody’s soft on you. Look at who always saves you a seat.'],
  ['a star', 'M50 3L62 37 98 38 69 59 80 95 50 73 20 95 31 59 2 38 38 37z', 'You’ll be brilliant at something. Bad luck, it’s parking.'],
  ['a moon', 'M64 4A47 47 0 1 0 95 72 40 40 0 0 1 64 4z', 'Get an early night. You look like my sofa.'],
  ['a key', 'M26 6a22 22 0 1 0 .1 0zM26 18a10 10 0 1 1-.1 0zM45 35L94 84 84 94 76 86 67 95 57 85 66 76 35 45z', 'A door’s going to open. Probably the oven. Stand back.'],
  ['a fish', `M3 50Q34 12 68 42L97 20 90 50 97 80 68 58Q34 88 3 50z${eyes(24, 24, 45)}`, 'Something smells funny, and you’ll be the one who has to say so.'],
  ['an umbrella', 'M3 52Q8 10 50 6 92 10 97 52 84 42 73 52 63 42 55 49V82Q55 97 40 97 25 97 25 82H34Q34 88 40 88 46 88 46 82V49Q37 42 27 52 16 42 3 52z', 'Rain. That’s not a prediction, love, that’s just Tuesday.'],
  ['a boat', 'M46 4H53V62H96L80 92H20L4 62H46zM59 12L90 55H59zM40 20V55H14z', 'You’re going on a trip. Take a cardigan, they lie about the weather.'],
  ['a mushroom', 'M5 54Q8 8 50 6 92 8 95 54zM36 58H64L71 95H29z', 'Something’s growing on you. Give it a wash first.'],
  ['a lightning bolt', 'M60 2L18 56H43L32 98 84 38H55z', 'A big idea’s coming. Write it down, because you’ll be in the bath.'],
  ['an anchor', 'M50 2a13 13 0 1 0 .1 0zM50 9a6 6 0 1 1-.1 0zM44 27H56V35H76V46H56V84Q78 80 80 63L70 65 86 43 99 65 90 64Q86 97 50 99 14 97 10 64L1 65 14 43 30 65 20 63Q22 80 44 84V46H24V35H44z', 'Stay where you are for a bit. I’ve just hoovered, anyway.'],
  ['a crown', 'M8 88L3 24 30 48 50 8 70 48 97 24 92 88z', 'You’re going to be in charge. Remember who gave you a biscuit.'],
  ['a house', 'M50 4L98 48H85V95H60V64H40V95H15V48H2z', 'You’ll be sorting out the home. It’s that cupboard, isn’t it?'],
  ['a rabbit', `M34 44Q18 4 31 3 44 5 46 40H54Q56 5 69 3 82 4 66 44 86 56 80 76 70 97 50 97 30 97 20 76 14 56 34 44z${eyes(38, 62, 64)}M45 76h10l-5 7z`, 'Everything’s about to speed up. Tie your laces.'],
  ['a snake', 'M8 84Q8 66 30 66H64Q74 66 74 58T64 50H34Q12 50 12 31T34 12H68L84 5 98 16 84 28H36Q28 28 28 32T36 36H66Q92 36 92 58T66 80H28Q24 80 22 92z', 'Somebody’s not being straight with you. Is it about the biscuits?'],
  ['an octopus', `M20 44Q20 4 50 4T80 44Q80 56 73 62 94 66 97 88 84 74 68 74 78 86 69 99 64 82 55 78V98H45V78Q36 82 31 99 22 86 32 74 16 74 3 88 6 66 27 62 20 56 20 44z${eyes(38, 62, 38, 7)}`, 'You’ve said yes to too many things. Drop six of them.'],
  ['a duck', `M22 28a18 18 0 0 1 36 0Q54 42 64 46L97 36Q96 88 56 90H42Q12 88 16 58 18 46 26 42L3 38 3 30z${eyes(38, 38, 27, 4)}`, 'Calm on top, legs going like mad. That’s you, that is.'],
  ['a Christmas tree', 'M50 2L80 36H67L90 62H72L97 86H57V99H43V86H3L28 62H10L33 36H20z', 'You’ll still have yours up in March. I’m not cross.'],
  ['a dinosaur', `M3 30Q5 10 26 11 42 14 40 34L42 52Q54 32 72 44 84 52 86 68L99 86Q84 90 77 80V97H64V82H51V97H38V80Q22 68 27 40L5 38z${eyes(22, 22, 22, 4)}`, 'Someone from your past’s about to text. Leave it on read.'],
  ['a cactus', 'M40 97V71H28Q12 71 12 54V34H26V52Q26 57 30 57H40V16Q40 3 50 3T60 16V47H70Q74 47 74 43V26H88V44Q88 61 72 61H60V97z', 'You’ve been a bit prickly. You were right, but still.']];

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
  return { t, shape, c, x, leaves, sips: 0, spin: 0, turned: 0, last: null, k: 0, stage: 'sip', opts: [], guess: null };
}
export function paint(cup) {
  const { x } = cup, full = [1, .82, .58, 0][cup.sips], k = cup.k * cup.k * (3 - 2 * cup.k);
  const disc = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(150, 150, r, 0, 7); x.fill(); };
  x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 300, 300);
  disc(149, '#2b1210'); disc(146, '#fffaf0'); x.strokeStyle = '#a3202f'; x.lineWidth = 3; x.beginPath(); x.arc(150, 150, 139, 0, 7); x.stroke();
  disc(OUTER + 3, '#2b1210'); disc(OUTER, '#fffaf0'); disc(INNER + 2, '#d8c6a4'); disc(INNER, '#f6ead0');
  if (cup.stage !== 'sip' || cup.sips) for (const l of cup.leaves) {
    const a = l.a + cup.spin * l.d, X = (150 + Math.cos(a) * l.r) * (1 - k) + l.tx * k, Y = (150 + Math.sin(a) * l.r) * (1 - k) + l.ty * k;
    x.fillStyle = l.s; x.beginPath(); x.ellipse(X, Y, l.l, l.w, l.rot + cup.spin * (1 - k), 0, 7); x.fill();
  }
  if (full) { x.globalAlpha = .55 + full * .4; disc(INNER * full, TEAS[cup.t][1]); x.globalAlpha = .35; x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(150, 150, INNER * full - 12, 3.6, 4.5); x.stroke(); x.globalAlpha = 1; }
}
