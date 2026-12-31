import test from 'node:test';
import assert from 'node:assert/strict';
import { deadline, deal, defaultYear, need, smallestPool, stat } from '../public/game.js';
const make = (n, per) => [...Array(n)].map((_, i) => ({ id: 'p' + i, name: 'P' + i, goals: [...Array(per)].map((_, j) => ({ id: `p${i}g${j}`, text: 't' })) }));

test('cards are full, unique, and never hold your own resolutions', () => {
  for (const [n, per, size] of [[3, 4, 3], [2, 8, 3], [5, 5, 3], [5, 5, 4], [40, 8, 4]]) for (let k = 0; k < 20; k++) {
    const P = make(n, per), d = deal(P, size);
    assert.ok(smallestPool(P) >= need(size));
    for (const p of P) {
      const c = d.cards[p.id];
      assert.equal(c.length, size * size); assert.equal(new Set(c).size, c.length);
      assert.ok(!c.some(x => p.goals.some(g => g.id === x))); assert.ok(c.includes(d.fortunes[p.id]));
    }
  }
});
test('a line is bingo, dated by its last stamp', () => {
  const P = make(4, 4), d = deal(P, 3), c = d.cards.p0;
  assert.equal(stat(P[0], d, {}).away, 2);
  assert.equal(stat(P[0], d, { [c[3]]: 5, [c[5]]: 9 }).bingo, 9);
  assert.equal(stat(P[0], d, { [c[0]]: 5, [c[1]]: 9 }).bingo, Infinity);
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
  const d = deal(make(22, 4), 3); assert.equal(new Set(Object.values(d.arcana)).size, 22);
});
test('all the words and pictures are there', async () => {
  const W = await import('../public/words.js'), G = await import('../public/games.js'), T = await import('../public/tea.js'), { shuffle } = await import('../public/game.js');
  assert.ok(W.FACTS.length >= 40 && new Set(W.FACTS.map(f => f[1])).size === W.FACTS.length && W.FACTS.every(f => f[1] && (!f[2] || /^\d+-\d+$/.test(f[2]))));
  assert.ok(W.HINTS.length === 8 && Object.values(W.PRETEND).every(L => new Set(L).size === 8));
  assert.ok(G.LOST.every(x => x.length === 2) && G.CLUTTER.every(x => x.length === 1) && G.VISIONS.every(v => v[0].startsWith('<') && v[1]) && G.SENTENCES.length === 4);
  assert.ok(T.TEAS.length === 20 && T.TEAS.every(t => /^#[0-9a-f]{6}$/.test(t[1])) && T.SHAPES.length === 20 && T.SHAPES.every(x => /^an? /.test(x[0]) && x[1].startsWith('M') && x[2]));
  for (let k = 0; k < 50; k++) { const h = G.newHunt(shuffle); assert.equal(h.spots.length, 30); for (const w of h.want) assert.equal(h.spots.filter(s => s.l === w).length, 1); }
});
