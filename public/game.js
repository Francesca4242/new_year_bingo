// Game rules, shared by the browser and the Worker.
// From July onwards people are planning next year; before that, this one. Never needs editing.
export const defaultYear = (d = new Date()) => d.getFullYear() + (d.getMonth() > 5 ? 1 : 0);
// Midnight is the host's own midnight, so any time zone's version of 1 January is fine. Null means no deadline.
export function deadline(closes, year, now = Date.now()) {
  const h = 3600e3, utc = Date.UTC(year, 0, 1);
  return Number.isInteger(closes) && closes > now && closes >= utc - 14 * h && closes <= utc + 12 * h ? closes : null;
}
// Names on the wheel: everyone in the group, topped up with Doreen's lot so it is never empty.
const LOCALS = ['Keith', 'Maureen', 'Gerald', 'Pat', 'Big Sandra', 'The boiler man'];
export function wheelNames(names) {
  const seen = new Set(), out = [];
  for (const n of names) if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  for (const n of LOCALS) if (out.length < 6 && !seen.has(n.toLowerCase())) out.push(n);
  return out;
}
export const need = size => size === 3 ? 8 : size * size; // 3x3 has a free centre
export const pool = (players, p) => players.reduce((n, q) => n + (q.id === p.id ? 0 : q.count ?? q.goals.length), 0);
export const smallestPool = players => players.length < 2 ? 0 : Math.min(...players.map(p => pool(players, p)));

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
// Fills each card with other people's goals, evening out how often each goal and each friend appears.
export function deal(players, size, rnd = Math.random) {
  const used = {}, cards = {}, fortunes = {}, numbers = {}, arcana = {}, taken = new Set(), deck = shuffle([...Array(DECK).keys()], rnd);
  shuffle(players.flatMap(p => p.goals.map(g => g.id)), rnd).forEach((id, i) => numbers[id] = i + 1);
  shuffle(players, rnd).forEach((p, i) => {
    const left = shuffle(players.flatMap(q => q.id === p.id ? [] : q.goals.map(g => ({ id: g.id, o: q.id }))), rnd);
    const from = {}, picked = [];
    const score = g => (used[g.id] || 0) + (from[g.o] || 0);
    while (picked.length < need(size)) {
      left.sort((a, b) => score(a) - score(b));
      const g = left.shift();
      used[g.id] = (used[g.id] || 0) + 1; from[g.o] = (from[g.o] || 0) + 1; picked.push(g.id);
    }
    const c = shuffle(picked, rnd), f = c.find(x => !taken.has(x)) || c[0];
    taken.add(f); fortunes[p.id] = f; arcana[p.id] = deck[i % DECK];
    if (size === 3) c.splice(4, 0, 'free');
    cards[p.id] = c;
  });
  return { size, cards, fortunes, numbers, arcana };
}

export function stat(p, d, wins) {
  const c = d.cards[p.id] || [], at = x => x === 'free' ? 0 : wins[x] ?? Infinity;
  const L = lines(d.size).map(l => ({ t: Math.max(...l.map(i => at(c[i]))), miss: l.filter(i => at(c[i]) === Infinity).length }));
  const real = c.filter(x => x !== 'free');
  return {
    p, bingo: Math.min(...L.map(l => l.t)), away: Math.min(...L.map(l => l.miss)),
    full: real.length > 0 && real.every(x => wins[x]), hit: real.filter(x => wins[x]).length, of: real.length,
    fort: at(d.fortunes[p.id]), own: p.goals.filter(g => wins[g.id]).length
  };
}
