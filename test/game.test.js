import test from 'node:test';
import assert from 'node:assert/strict';
import { champions, closed, closest, ends, options, deadline, deal, defaultYear, enough, earned, joinLate, late as lateCount, lines, pages, roomFor, stat, ways } from '../public/game.js';
const make = (n, per) => [...Array(n)].map((_, i) => ({ id: 'p' + i, name: 'P' + i, goals: [...Array(per)].map((_, j) => ({ id: `p${i}g${j}`, text: 't' })) }));

test('3 by 3 for two, 4 by 4 for three or four, 5 by 5 for more, with one free square that moves but is never in the middle', () => {
  const spots = { 3: new Set(), 4: new Set(), 5: new Set() };
  for (const [n, per] of [[2, 3], [2, 4], [2, 5], [2, 8], [3, 3], [3, 4], [3, 5], [4, 5], [5, 3], [5, 5], [6, 5], [40, 8]]) for (let k = 0; k < 20; k++) {
    const P = make(n, per), d = deal(P), z = n > 4 ? 5 : n > 2 ? 4 : 3, squares = z * z - 1, others = (n - 1) * per;
    assert.equal(d.size, z);
    for (const p of P) {
      const c = d.cards[p.id], real = c.filter(x => x !== 'free'), count = id => real.filter(x => x === id).length, f = c.indexOf('free');
      assert.equal(c.length, z * z); assert.equal(real.length, squares);
      assert.ok([f % z, Math.floor(f / z)].some(x => x === 0 || x === z - 1)); spots[z].add(f);
      assert.ok(!real.some(x => p.goals.some(g => g.id === x)), 'never your own');
      assert.equal(new Set(real).size, Math.min(squares, others), 'uses everything before repeating'); assert.ok(real.every(x => count(x) <= Math.ceil(squares / others)));
      assert.ok(real.includes(d.fortunes[p.id]));
      if (per > (n > 2 ? 3 : 4)) for (const l of lines(z)) assert.equal(new Set(l.map(i => c[i])).size, z, 'no repeats in a line');
    }
  }
  assert.equal(spots[3].size, 8); assert.equal(spots[4].size, 12); assert.equal(spots[5].size, 16);
});
test('three people, unless the host says otherwise', () => {
  assert.ok(!enough({ players: make(2, 5) })); assert.ok(enough({ players: make(2, 5), min: 2 })); assert.ok(enough({ players: make(3, 3) })); assert.ok(!enough({ players: make(3, 5), min: 4 }));
});
test('a line is bingo, dated by its last stamp', () => {
  for (const n of [4, 6]) {
    const P = make(n, 6), d = deal(P), z = d.size, c = d.cards.p0, free = c.indexOf('free');
    assert.equal(stat(P[0], d, {}).away, z - 1); // through the free square
    const row = lines(z).find(l => !l.includes(free)).map(i => c[i]), w = Object.fromEntries(row.map((x, i) => [x, i + 5]));
    assert.equal(stat(P[0], d, w).bingo, z + 4); delete w[row[2]]; assert.equal(stat(P[0], d, w).bingo, Infinity);
  }
});
test('the year rolls over by itself', () => {
  for (const [y, m, want] of [[2026, 11, 2027], [2027, 0, 2027], [2027, 11, 2028], [2028, 0, 2028], [2031, 11, 2032]]) assert.equal(defaultYear(new Date(y, m, 31)), want);
});
test('the deadline is somebody’s midnight on 1 January, and never in the past', () => {
  const now = Date.UTC(2026, 11, 31, 9), h = 3600e3, utc = Date.UTC(2027, 0, 1);
  for (const off of [-14, -5, 0, 5, 12]) assert.equal(deadline(utc + off * h, 2027, now), utc + off * h);
  for (const bad of [utc + 20 * h, now - 1, 'x', undefined, NaN]) assert.equal(deadline(bad, 2027, now), null);
  assert.equal(deadline(Date.UTC(2026, 0, 1), 2026, now), null);
});
test('the wheel always stops on the winner, and is never empty', async () => {
  const { wheelNames } = await import('../public/game.js'), { target } = await import('../public/wheel.js');
  assert.equal(wheelNames([]).length, 6);
  assert.deepEqual(wheelNames(['Bo', 'bo', 'Al']), ['Bo', 'Al', 'Bo', 'Al', 'Bo', 'Al']); assert.equal(wheelNames(['A', 'B', 'C', 'D', 'E', 'F', 'G']).length, 7);
  let from = 0;
  for (let i = 0; i < 3000; i++) {
    const n = 6 + i % 11, win = i % n, to = target(from, win, n, Math.random());
    assert.ok(to - from >= 2160 && to - from < 2520);
    assert.equal(Math.floor((((-to % 360) + 360) % 360) / (360 / n)), win);
    from = to;
  }
});
test('all 22 tarot cards are drawn, read and dealt without early repeats', async () => {
  const { ARCANA, face } = await import('../public/tarot.js'), { READINGS } = await import('../public/words.js');
  assert.equal(ARCANA.length, 22); assert.equal(READINGS.length, 22); assert.equal(new Set(ARCANA.map(a => a[2])).size, 22);
  for (let i = 0; i < 22; i++) { assert.match(face(i), /<\/svg>$/); assert.ok(!/undefined|NaN/.test(face(i))); assert.ok(READINGS[i]); }
  const d = deal(make(22, 4)); assert.equal(new Set(Object.values(d.arcana)).size, 22);
});
test('all the words and pictures are there', async () => {
  const W = await import('../public/words.js'), G = await import('../public/games.js'), T = await import('../public/tea.js'), { shuffle } = await import('../public/game.js');
  assert.ok(W.FACTS.length >= 40 && new Set(W.FACTS.map(f => f[1])).size === W.FACTS.length && W.FACTS.every(f => f[1] && (!f[2] || /^\d+-\d+$/.test(f[2]))));
  for (const [about, fact] of W.FACTS) assert.match(fact, /^New Year/.test(about) ? /new year|resolution|31 December|1 January/i : /fortune|future|predict|tarot/i, 'says what it’s about: ' + fact);
  assert.ok(W.HINTS.length === 8 && Object.values(W.PRETEND).every(L => new Set(L).size === 8));
  assert.ok(G.LOST.every(x => x.length === 2) && G.CLUTTER.every(x => x.length === 1) && G.VISIONS.every(v => v[0].startsWith('<') && v[1]) && G.SENTENCES.length === 4);
  assert.ok(T.TEAS.length === 20 && T.TEAS.every(t => /^#[0-9a-f]{6}$/.test(t[1])) && T.SHAPES.length === 20 && T.SHAPES.every(x => /^an? /.test(x[0]) && x[1].startsWith('M') && x[2]));
  for (let k = 0; k < 50; k++) { const h = G.newHunt(shuffle); assert.equal(h.spots.length, 30); for (const w of h.want) assert.equal(h.spots.filter(s => s.l === w).length, 1); }
});
test('if nobody gets a line, the closest wins, then the most stamps', () => {
  const g = i => 'g' + i, card = (id, k) => ['free', ...[...Array(8)].map((_, i) => g(i + k))]; // 3 by 3, free square in the corner
  const s = { players: make(3, 5), deal: { size: 3, cards: { p0: card('p0', 0), p1: card('p1', 10), p2: card('p2', 20) }, fortunes: {} }, wins: {} };
  assert.equal(closest(s).length, 3, 'all level at the start');
  s.wins = { g0: 1 }; assert.deepEqual(closest(s).map(p => p.id), ['p0']); // one more along the top
  s.wins = { g0: 1, g10: 1 }; assert.equal(closest(s).length, 2); s.wins.g14 = 1; assert.deepEqual(closest(s).map(p => p.id), ['p1']);
  s.wins.g1 = 1; assert.deepEqual(closest(s), [], 'someone has a line, so no need');
});
test('the game ends a year after it started', () => {
  assert.equal(ends({ year: 2027, closes: Date.UTC(2027, 0, 1) }), Date.UTC(2028, 0, 1)); assert.equal(ends({ year: 2028, closes: Date.UTC(2027, 11, 31, 11) }), Date.UTC(2028, 11, 31, 11));
  assert.equal(ends({ year: 2027, closes: null }), Date.UTC(2028, 0, 1, 12));
});
test('predictions offer everyone the same four, from different people where possible', () => {
  for (const [n, per] of [[2, 3], [2, 5], [3, 3], [3, 5], [5, 5], [12, 5]]) {
    const s = { players: make(n, per) }, a = options(s, 'most'), b = options(s, 'want'), who = l => new Set(l.map(x => x.split('g')[0])).size;
    assert.ok(a.length === 4 && b.length === 4 && new Set(a).size === 4 && who(a) === Math.min(n, 4)); if (n * per >= 8) assert.ok(!a.some(x => b.includes(x)));
    assert.deepEqual(options({ players: [...s.players].reverse() }, 'most'), a); assert.deepEqual(options(s, 'first'), []); s.wins = {}; assert.ok(!closed(s, 'most')); s.wins[a[2]] = 5; assert.ok(closed(s, 'most')); if (n * per >= 8) assert.ok(!closed(s, 'want')); assert.deepEqual(options(s, 'nope'), []);
  }
});
test('every prize knows its winner', () => {
  const g = i => 'g' + i, card = k => ['free', ...[...Array(8)].map((_, i) => g(i + k))], P = ['a', 'b', 'c'].map((id, k) => ({ id, name: id, goals: [{ id: 'g' + k * 10 }, { id: 'g' + (k * 10 + 1) }] }));
  const s = { players: P, deal: { size: 3, cards: { a: card(0), b: card(10), c: card(20) }, fortunes: { a: 'g5', b: 'g15', c: 'g25' } }, wins: {} }, who = over => Object.fromEntries(Object.entries(champions(s, over)).map(([k, l]) => [k, l.map(p => p.id).join('')]));
  assert.deepEqual(who(false), { bingo: '', fortune: '', hero: '' }); s.wins = { g0: 4, g15: 9, g25: 7 };
  assert.deepEqual(who(false), { bingo: '', fortune: 'c', hero: 'a' }); assert.equal(who(true).bingo, 'abc', 'all level at the end');
  Object.assign(s.wins, { g10: 5, g11: 6, g1: 8 }); assert.deepEqual(who(true), { bingo: 'b', fortune: 'c', hero: 'ab' });
  s.wins.g1 = 6; assert.equal(who(false).bingo, 'ab', 'same moment, so they share it');
});
test('joining late changes nobody’s card', () => {
  for (const [n, per] of [[2, 5], [3, 5], [4, 5], [5, 5], [8, 5], [12, 8]]) for (let k = 0; k < 25; k++) {
    const P = make(n, per), s = { players: P, deal: deal(P), wins: {} }; if (k % 2) for (let i = 0; i < n; i++) s.wins[`p${i}g0`] = i + 1;
    if (!roomFor(s)) continue;
    const old = structuredClone(s), polls = ['most', 'want'].map(x => options(s, x)), was = P.map(p => stat(p, s.deal, s.wins));
    const late = ['y', 'z'].map(id => ({ id, name: id, late: true, goals: [0, 1, 2].map(j => ({ id: id + j, text: 't' })) })); for (const q of late) { s.players.push(q); joinLate(s, q); }
    for (const x of ['cards', 'fortunes', 'arcana']) for (const p of P.slice(0, n)) assert.deepEqual(s.deal[x][p.id], old.deal[x][p.id]);
    for (const q of late) for (const g of q.goals) s.wins[g.id] = 99; P.slice(0, n).forEach((p, i) => { assert.deepEqual(stat(p, s.deal, s.wins), was[i], 'bonuses aren’t part of bingo'); assert.equal(s.deal.extra[p.id].length, 2); });
    assert.equal(s.deal.extra.y.length, 1); if (n > 2) assert.equal(new Set(P.slice(0, n).map(p => s.deal.extra[p.id][0])).size, 3, 'all three get used');
    for (const q of late) { const c = s.deal.cards[q.id]; assert.equal(c.length, s.deal.size ** 2); assert.ok(c.includes('free') && c.includes(s.deal.fortunes[q.id]) && !c.some(x => /^[yz]/.test(x))); assert.equal(stat(q, s.deal, s.wins).hit, 0); if (n > 2) assert.equal(c.filter(x => x === s.deal.fortunes[q.id]).length, 1); }
    assert.deepEqual(Object.keys(s.deal.numbers), Object.keys(old.deal.numbers)); assert.deepEqual(['most', 'want'].map(x => options(s, x)), polls, 'the polls stay the same');
  }
});
test('latecomers write three, or five in a group of more than six', () => {
  for (const [n, k] of [[2, 3], [6, 3], [7, 5], [12, 5]]) { const s = { players: make(n, 5) }; assert.equal(lateCount(s), k); s.players.push({ id: 'z', late: true, goals: [] }); assert.equal(lateCount(s), k, 'other latecomers don’t change it'); }
});
test('a bonus or a line earns a new look', () => {
  const P = make(5, 5), s = { players: P, deal: deal(P), wins: {} }, p = P[0]; assert.equal(earned(s, p), 0);
  const q = { id: 'z', name: 'z', late: true, goals: [0, 1, 2].map(j => ({ id: 'z' + j })) }; P.push(q); joinLate(s, q); s.wins[s.deal.extra.p0[0]] = 1; assert.equal(earned(s, p), 1); assert.ok(ways(s, p).bonus); assert.equal(pages(s, p), 1);
  const c = s.deal.cards.p0, row = lines(5).find(l => !l.includes(c.indexOf('free'))).map(i => c[i]); for (const x of row) s.wins[x] = 1; assert.equal(earned(s, p), 2);
});
test('the whole of the little book can be read in any size of group, without a bonus, a line or a finished list', () => {
  for (const [n, per] of [[2, 5], [2, 8], [3, 4], [3, 5], [4, 5], [5, 5], [8, 5], [12, 8]]) for (let k = 0; k < 10; k++) {
    const P = make(n, per), s = { players: P, deal: deal(P), wins: {} }, p = P[0]; assert.equal(pages(s, p), 0);
    s.wins = { p0g0: 1, p0g1: 1, p0g2: 1 }; assert.equal(pages(s, p), 3); s.wins[s.deal.fortunes.p0] = 1;
    const c = s.deal.cards.p0; // friends do things, any way round, until there's enough
    for (const x of c.filter(x => x !== 'free')) { if (pages(s, p) >= 6) break; s.wins[x] = 1; }
    assert.ok(pages(s, p) >= 6); assert.ok(!ways(s, p).all && !ways(s, p).bonus);
  }
});
