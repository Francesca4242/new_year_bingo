import test from 'node:test';
import assert from 'node:assert/strict';
import { deadline, deal, defaultYear, enough, lines, stat } from '../public/game.js';
const make = (n, per) => [...Array(n)].map((_, i) => ({ id: 'p' + i, name: 'P' + i, goals: [...Array(per)].map((_, j) => ({ id: `p${i}g${j}`, text: 't' })) }));

test('cards are 4 by 4, with one free square that moves about but is never in the middle', () => {
  const spots = new Set();
  for (const [n, per] of [[3, 4], [3, 5], [2, 8], [4, 5], [5, 5], [40, 8]]) for (let k = 0; k < 20; k++) {
    const P = make(n, per), d = deal(P), others = (n - 1) * per;
    for (const p of P) {
      const c = d.cards[p.id], real = c.filter(x => x !== 'free'), count = id => real.filter(x => x === id).length;
      assert.equal(c.length, 16); assert.equal(real.length, 15);
      assert.ok(![5, 6, 9, 10].includes(c.indexOf('free'))); spots.add(c.indexOf('free'));
      assert.ok(!real.some(x => p.goals.some(g => g.id === x)), 'never your own');
      assert.equal(new Set(real).size, Math.min(15, others), 'uses everything before repeating'); assert.ok(real.every(x => count(x) <= 2));
      assert.equal(count(d.fortunes[p.id]), 1, 'the lucky square is only on once');
      for (const l of lines(4)) assert.equal(new Set(l.map(i => c[i])).size, 4, 'no repeats in a line');
    }
  }
  assert.equal(spots.size, 12);
});
test('two people can play if the host says so', () => {
  assert.ok(!enough({ players: make(2, 5) })); assert.ok(enough({ players: make(2, 5), min: 2 })); assert.ok(enough({ players: make(3, 3) })); assert.ok(!enough({ players: make(3, 5), min: 4 }));
  for (const per of [3, 4, 5, 8]) for (let k = 0; k < 20; k++) {
    const P = make(2, per), d = deal(P), c = d.cards.p0, real = c.filter(x => x !== 'free');
    assert.equal(c.length, 16); assert.equal(new Set(real).size, per); assert.ok(real.every(x => x.startsWith('p1')));
    if (per > 3) assert.ok(stat(P[0], d, {}).away >= 2, 'never one resolution from a line'); assert.ok(d.fortunes.p0);
  }
});
test('a line is bingo, dated by its last stamp', () => {
  const P = make(4, 6), d = deal(P), c = d.cards.p0, free = c.indexOf('free');
  assert.equal(stat(P[0], d, {}).away, 3); // through the free square
  const row = lines(4).find(l => !l.includes(free)).map(i => c[i]), w = Object.fromEntries(row.map((x, i) => [x, i + 5]));
  assert.equal(stat(P[0], d, w).bingo, 8); delete w[row[2]]; assert.equal(stat(P[0], d, w).bingo, Infinity);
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
  assert.ok(W.HINTS.length === 8 && Object.values(W.PRETEND).every(L => new Set(L).size === 8));
  assert.ok(G.LOST.every(x => x.length === 2) && G.CLUTTER.every(x => x.length === 1) && G.VISIONS.every(v => v[0].startsWith('<') && v[1]) && G.SENTENCES.length === 4);
  assert.ok(T.TEAS.length === 20 && T.TEAS.every(t => /^#[0-9a-f]{6}$/.test(t[1])) && T.SHAPES.length === 20 && T.SHAPES.every(x => /^an? /.test(x[0]) && x[1].startsWith('M') && x[2]));
  for (let k = 0; k < 50; k++) { const h = G.newHunt(shuffle); assert.equal(h.spots.length, 30); for (const w of h.want) assert.equal(h.spots.filter(s => s.l === w).length, 1); }
});
