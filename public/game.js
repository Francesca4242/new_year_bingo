// Game rules, shared by the browser and the Worker.
// From July onwards people are planning next year; before that, this one. Never needs editing.
export const defaultYear = (d = new Date()) => d.getFullYear() + (d.getMonth() > 5 ? 1 : 0);
// Midnight is the host's own midnight, so any time zone's version of 1 January is fine. Null means no deadline.
export function deadline(closes, year, now = Date.now()) {
  const h = 3600e3, utc = Date.UTC(year, 0, 1);
  return Number.isInteger(closes) && closes > now && closes >= utc - 14 * h && closes <= utc + 12 * h ? closes : null;
}
// Names on the wheel. A small group goes round more than once, so there are always at least six slices.
export function wheelNames(names) {
  const seen = new Set(), out = [];
  for (const n of names) if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  if (!out.length) out.push('Nobody');
  const one = [...out]; while (out.length < 6) out.push(...one);
  return out;
}
export const sizeFor = people => people > 4 ? 5 : people > 2 ? 4 : 3; // If people do about half their list, somebody usually gets a line by the autumn. Squares along a side. One is free, the rest are resolutions
export const FEWEST = 3; // people. The host can choose 2 to 10. In a small group resolutions go on a card more than once
export const enough = s => s.players.length >= (s.min || FEWEST);

export function lines(n) {
  const L = [], r = [...Array(n).keys()];
  for (const i of r) L.push(r.map(j => i * n + j), r.map(j => j * n + i));
  L.push(r.map(i => i * n + i), r.map(i => i * n + n - 1 - i));
  return L;
}

export function shuffle(a, rnd = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const DECK = 22; // tarot cards in the pack
// Lays out a card: the free square anywhere round the outside, and no resolution twice in one line if it can be helped.
function layout(ids, size, rnd) {
  const L = lines(size), outside = [...Array(size * size).keys()].filter(i => [i % size, Math.floor(i / size)].some(x => x === 0 || x === size - 1));
  const any = n => Math.floor(rnd() * n), cost = c => L.reduce((n, l) => n + size - new Set(l.map(i => c[i])).size, 0);
  let best, least = Infinity;
  for (let k = 0; k < 12 && least; k++) {
    const c = shuffle(ids, rnd); c.splice(outside[any(outside.length)], 0, 'free');
    let now = cost(c);
    for (let j = 0; j < 500 && now; j++) { // swap two squares, keep it if it's no worse
      const a = any(c.length), b = any(c.length); if (c[a] === 'free' || c[b] === 'free') continue;
      [c[a], c[b]] = [c[b], c[a]]; const then = cost(c);
      if (then <= now) now = then; else [c[a], c[b]] = [c[b], c[a]];
    }
    if (now < least) { least = now; best = c; }
  }
  return best;
}
// Fills each card with other people's goals, evening out how often each goal and each friend appears.
export function deal(players, rnd = Math.random) {
  const size = sizeFor(players.length), used = {}, cards = {}, fortunes = {}, numbers = {}, arcana = {}, taken = new Set(), deck = shuffle([...Array(DECK).keys()], rnd);
  shuffle(players.flatMap(p => p.goals.map(g => g.id)), rnd).forEach((id, i) => numbers[id] = i + 1);
  shuffle(players, rnd).forEach((p, i) => {
    const all = players.flatMap(q => q.id === p.id ? [] : q.goals.map(g => ({ id: g.id, o: q.id })));
    let left = []; const from = {}, picked = [];
    const score = g => (used[g.id] || 0) + (from[g.o] || 0);
    while (picked.length < size * size - 1) {
      if (!left.length) left = shuffle(all, rnd); // everything is on once: go round again
      left.sort((a, b) => score(a) - score(b));
      const g = left.shift();
      used[g.id] = (used[g.id] || 0) + 1; from[g.o] = (from[g.o] || 0) + 1; picked.push(g.id);
    }
    const once = shuffle(picked.filter(x => picked.indexOf(x) === picked.lastIndexOf(x)), rnd), f = once.find(x => !taken.has(x)) || once[0] || picked[0];
    taken.add(f); fortunes[p.id] = f; arcana[p.id] = deck[i % DECK];
    cards[p.id] = layout(picked, size, rnd);
  });
  return { size, cards, fortunes, numbers, arcana };
}

// Someone joining after the deal. Nobody's card changes. The new person gets a card of their own, made from what's still
// to be done, and their resolutions are dealt out as bonuses: one each, at random, beside the card and not part of bingo.
export const late = s => s.players.filter(p => !p.late).length > 6 ? 5 : 3; // how many resolutions a latecomer writes
const todo = s => s.players.filter(p => !p.late).flatMap(p => p.goals.map(g => ({ id: g.id, o: p.id }))).filter(g => !s.wins[g.id]);
export const roomFor = s => todo(s).length * 2 >= s.deal.size ** 2;
export function joinLate(s, q, rnd = Math.random) {
  const d = s.deal, all = todo(s).filter(g => g.o !== q.id), from = {}, picked = []; let left = [];
  while (picked.length < d.size ** 2 - 1) { // nothing done yet, so nobody arrives with a line
    if (!left.length) left = shuffle(all, rnd);
    left.sort((a, b) => (from[a.o] || 0) - (from[b.o] || 0));
    const g = left.shift(); from[g.o] = (from[g.o] || 0) + 1; picked.push(g.id);
  }
  const taken = Object.values(d.fortunes), once = shuffle(picked.filter(x => picked.indexOf(x) === picked.lastIndexOf(x)), rnd), extra = d.extra ??= {};
  d.cards[q.id] = layout(picked, d.size, rnd); d.fortunes[q.id] = once.find(x => !taken.includes(x)) || once[0] || picked[0];
  d.arcana[q.id] = [...Array(DECK).keys()].find(i => !Object.values(d.arcana).includes(i)) ?? Math.floor(rnd() * DECK);
  let turn = []; for (const p of shuffle(s.players.filter(p => p.id !== q.id), rnd)) { if (!turn.length) turn = shuffle(q.goals, rnd); (extra[p.id] ??= []).push(turn.pop().id); }
}

export function stat(p, d, wins) {
  const c = d.cards[p.id] || [], at = x => x === 'free' ? 0 : wins[x] ?? Infinity;
  const L = lines(d.size).map(l => ({ t: Math.max(...l.map(i => at(c[i]))), miss: new Set(l.map(i => c[i]).filter(x => at(x) === Infinity)).size, got: l.filter(i => c[i] && at(c[i]) < Infinity).length }));
  const real = c.filter(x => x !== 'free');
  return {
    p, bingo: Math.min(...L.map(l => l.t)), row: Math.max(...L.map(l => l.got)), away: Math.min(...L.map(l => l.miss)),
    full: real.length > 0 && real.every(x => wins[x]), hit: real.filter(x => wins[x]).length, of: real.length,
    fort: at(d.fortunes[p.id]), own: p.goals.filter(g => wins[g.id]).length
  };
}

// The game ends a year after its midnight. With no deadline, that's noon UTC on 1 January, when the year is over nearly everywhere.
export function ends(s) {
  if (!s.closes) return Date.UTC(s.year + 1, 0, 1, 12);
  const d = new Date(s.closes); d.setUTCFullYear(d.getUTCFullYear() + 1); return d.getTime();
}
// If nobody got a line, whoever needs the fewest for one wins. If that's a tie, whoever has the most stamps. Still a tie, they share it.
export function closest(s) {
  const a = s.players.map(p => stat(p, s.deal, s.wins)); if (!a.length || a.some(x => x.bingo < Infinity)) return [];
  const near = Math.min(...a.map(x => x.away)), b = a.filter(x => x.away === near), most = Math.max(...b.map(x => x.hit));
  return b.filter(x => x.hit === most).map(x => x.p);
}
// What people can pick from in a prediction. Everyone in the group gets the same four resolutions, from as many people as possible.
export function options(s, q) {
  const by = s.players.filter(p => !p.late).sort((a, b) => a.id < b.id ? -1 : 1).map(p => p.goals.map(g => g.id).sort()), all = [];
  for (let i = 0; i < 8; i++) for (const l of by) if (l[i]) all.push(l[i]);
  return q === 'most' ? all.slice(0, 4) : q === 'want' ? (all.length >= 8 ? all.slice(4, 8) : all.slice(-4)) : [];
}
export const closed = (s, q) => options(s, q).some(id => s.wins[id]); // one of them's been done, so no more votes
// Who's won each prize. The most of your own list is only settled when the year ends, so until then it's who's ahead.
export function champions(s, over) {
  const a = s.players.map(p => stat(p, s.deal, s.wins)), first = k => { const t = Math.min(...a.map(x => x[k])); return t < Infinity ? a.filter(x => x[k] === t).map(x => x.p) : []; };
  const line = first('bingo'), most = Math.max(...a.map(x => x.own));
  return { bingo: line.length ? line : over ? closest(s) : [], fortune: first('fort'), hero: most ? a.filter(x => x.own === most).map(x => x.p) : [] };
}
// Little extras, none of which help you win.
export const bonuses = (s, p) => (s.deal?.extra?.[p.id] || []).filter(i => s.wins[i]).length;
export const earned = (s, p) => s.deal ? bonuses(s, p) + (stat(p, s.deal, s.wins).bingo < Infinity) : 0; // new looks for your card: one for each bonus, one for a line
// Nine ways to open a page of Doreen's little book, and any six of them open it all. So nobody needs a bonus, a win or a
// finished list to read the end, however many people are playing.
export function ways(s, p) {
  const x = stat(p, s.deal, s.wins); return { one: x.own > 0, two: x.own > 1, three: x.own > 2, row: x.row > 2, five: x.hit > 4, line: x.bingo < Infinity, all: x.own === p.goals.length, lucky: x.fort < Infinity, bonus: bonuses(s, p) > 0 };
}
export const pages = (s, p) => Object.values(ways(s, p)).filter(Boolean).length;
