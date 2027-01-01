import { DurableObject } from 'cloudflare:workers';
import { IDEAS, LOOKS } from '../public/words.js';
import { closed, deal, deadline, defaultYear, enough, ends, earned, joinLate, late, options, roomFor, shuffle, DECK, FEWEST, wheelNames } from '../public/game.js';

const SPIN_MS = 5400; // just under how long the page spins for
const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const ABC = '23456789abcdefghjkmnpqrstuvwxyz';
const rand = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % ABC.length]).join('');
const text = (v, max) => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '';
const PRIZES = ['bingo', 'fortune', 'hero'];

const list = env => env.LIST.get(env.LIST.idFromName('all'));
async function same(a, b) {
  const h = v => crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(v ?? '')));
  return crypto.subtle.timingSafeEqual(await h(a), await h(b));
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (pathname === '/api/groups' && req.method === 'POST') {
      const ip = req.headers.get('CF-Connecting-IP') || 'local';
      if (env.NEW_LIMIT && !(await env.NEW_LIMIT.limit({ key: ip })).success) return fail('Steady on, that’s a lot of games. Give it a minute.', 429);
      const b = await req.json().catch(() => null), name = text(b?.name, 40), auto = defaultYear();
      const year = Number.isInteger(b?.year) && Math.abs(b.year - auto) <= 2 ? b.year : auto;
      if (!name) return fail('Your bingo needs a name.');
      // TEST_CLOCK is only for local tests, so they needn't wait for New Year.
      const closes = env.TEST_CLOCK ? (Number.isInteger(b.closes) ? b.closes : null) : deadline(b.closes, year);
      const code = rand(12), host = rand(24);
      await env.GROUPS.get(env.GROUPS.idFromName(code)).create(name, host, year, closes);
      await list(env).add(code);
      return json({ code, host });
    }
    // The owner's page: every game, and a way to delete any of them. Needs the ADMIN_KEY secret.
    if (pathname === '/api/admin' && req.method === 'POST') {
      const ip = req.headers.get('CF-Connecting-IP') || 'local', b = await req.json().catch(() => null);
      if (!env.ADMIN_KEY || !(await same(b?.key, env.ADMIN_KEY))) {
        if (env.NEW_LIMIT && !(await env.NEW_LIMIT.limit({ key: 'admin ' + ip })).success) return fail('Too many goes. Give it a minute.', 429);
        return fail('That isn’t the right key.', 403);
      }
      const group = c => env.GROUPS.get(env.GROUPS.idFromName(c));
      if (b.op === 'delete' && /^[2-9a-z]{12}$/.test(b.code)) { await group(b.code).wipe(); await list(env).drop(b.code); }
      const games = await Promise.all((await list(env).all()).map(async c => ({ code: c, ...await group(c).brief() })));
      return json({ games: games.filter(g => g.name) });
    }
    const m = pathname.match(/^\/api\/g\/([2-9a-z]{12})(\/ws)?$/);
    if (m) return env.GROUPS.get(env.GROUPS.idFromName(m[1])).fetch(req);
    return fail('Not found.', 404);
  }
};

// Which games exist, so the owner can find and delete them. Only their codes.
export class List extends DurableObject {
  async add(code) { await this.ctx.storage.put(code, Date.now()); }
  async drop(code) { await this.ctx.storage.delete(code); }
  async all() { return [...await this.ctx.storage.list({ limit: 500 })].sort((a, b) => b[1] - a[1]).map(([c]) => c); }
}

export class Group extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.s = await ctx.storage.get('state'); });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async create(name, host, year, closes) {
    this.s = { name, host, year, closes, per: 5, players: [], wins: {}, seen: {}, prizes: {}, deal: null, listed: true };
    await this.ctx.storage.put('state', this.s);
    if (closes) await this.ctx.storage.setAlarm(closes);
  }

  // Deletes the whole game, for everyone, for good.
  async wipe() {
    this.live({ t: 'gone' });
    await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll();
    this.s = undefined;
    for (const ws of this.ctx.getWebSockets()) try { ws.close(1000, 'deleted'); } catch { }
  }

  // For the owner's page. No resolutions.
  brief() { return this.s ? { name: this.s.name, year: this.s.year, players: this.s.players.length } : {}; }

  // Midnight. Cloudflare wakes the group up even if nobody has the page open.
  async alarm() {
    if (!this.s?.closes) return;
    if (Date.now() < this.s.closes) return this.ctx.storage.setAlarm(this.s.closes);
    const before = structuredClone(this.s);
    this.midnight();
    try { await this.ctx.storage.put('state', this.s); } catch (e) { this.s = before; throw e; }
    this.tell();
  }

  // Deals once midnight has passed. If there aren't enough people yet, the next one to seal sets it off.
  midnight() {
    const s = this.s;
    if (s.closes && !s.deal && Date.now() >= s.closes && enough(s)) { s.deal = deal(s.players); s.seen = {}; }
  }

  tell() {
    const v = JSON.stringify(this.view());
    for (const ws of this.ctx.getWebSockets()) try { ws.send(v); } catch { }
  }

  // What everyone may see. Resolutions stay sealed until the cards are dealt, and tokens never leave.
  view() {
    const { name, year, closes, per, min = FEWEST, players, wins, seen, prizes, deal, guesses = {}, open = false } = this.s;
    return { now: Date.now(), name, year, closes, per, min, wins, seen, prizes, deal, guesses, open, players: players.map(p => ({ id: p.id, name: p.name, late: p.late, look: p.look, looks: p.looks, count: p.goals.length, goals: deal ? p.goals : [] })) };
  }

  async fetch(req) {
    if (!this.s) return fail('There’s no group at this link. Has a bit of it been chopped off?', 404);
    const code = new URL(req.url).pathname.split('/')[3];
    if (!this.s.listed) { await list(this.env).add(code); if (this.s) { this.s.listed = true; await this.ctx.storage.put('state', this.s); } } // games from before the list existed
    if (new URL(req.url).pathname.endsWith('/ws')) {
      if (req.headers.get('Upgrade') !== 'websocket') return fail('Expected a websocket.', 426);
      const [client, server] = Object.values(new WebSocketPair());
      this.ctx.acceptWebSocket(server);
      server.send(JSON.stringify(this.view()));
      return new Response(null, { status: 101, webSocket: client });
    }
    if (req.method === 'GET') return json(this.view());
    if (req.method !== 'POST') return fail('Not allowed.', 405);
    const b = await req.json().catch(() => null);
    if (!b || typeof b !== 'object') return fail('Bad request.');

    if (b.op === 'delete') {
      if (b.host !== this.s.host) return fail('Only the host can do that.', 403);
      await this.wipe(); await list(this.env).drop(code);
      return json({ gone: true });
    }
    const before = structuredClone(this.s);
    const r = this.apply(b);
    if (r.error) { this.s = before; return fail(r.error, r.status); }
    if (!r.readOnly) {
      try { await this.ctx.storage.put('state', this.s); } catch (e) { this.s = before; throw e; }
      this.tell();
    }
    return json({ ...r.data, state: this.view() });
  }

  apply(b) {
    const s = this.s, host = b.host === s.host, p = s.players.find(x => x.id === b.id);
    const mine = p && (p.token === b.token);
    const no = { error: 'Only the host can do that.', status: 403 };
    switch (b.op) {
      case 'mine':
        return mine ? { readOnly: true, data: { goals: p.goals } } : { error: 'You can only change these on the phone you wrote them on.', status: 403 };
      case 'seal': {
        if (s.deal && (!s.open || b.id)) return { error: 'The cards are already dealt. Ask your host to let you in.' };
        if (s.deal && (Date.now() >= ends(s) || !roomFor(s))) return { error: 'It’s too late to join this one.' };
        if (b.id && !mine) return { error: 'You can only change these on the phone you wrote them on.', status: 403 };
        const name = text(b.name, 24), per = s.deal ? late(s) : s.per, texts = (Array.isArray(b.goals) ? b.goals : []).slice(0, s.deal ? per : 8).map(g => text(g, 70)).filter(Boolean);
        if (!name) return { error: 'You’ve forgotten your name.' };
        // Doreen writes whatever's missing, avoiding anything the group already has. Hers can be swapped once after the deal.
        const made = new Set();
        if (b.fill === true) {
          const used = new Set([...texts, ...s.players.flatMap(x => x.goals.map(g => g.text))]);
          const spare = [...shuffle(IDEAS.filter(x => !used.has(x))), ...shuffle(IDEAS.filter(x => used.has(x) && !texts.includes(x)))];
          while (texts.length < per) { const t = spare.shift(); made.add(t); texts.push(t); }
        }
        if (s.players.some(x => x !== p && x.name.toLowerCase() === name.toLowerCase())) return { error: 'Someone’s already got that name. Stick an initial on it.' };
        if (texts.length < per) return { error: `You’re ${per - texts.length} short. Keep going.` };
        if (!p && s.players.length >= 40) return { error: 'That’s 40 people. How many friends have you got?' };
        const old = [...(p?.goals || [])]; // unchanged wording keeps its id, and so its stamp
        const goals = texts.map(t => { const i = old.findIndex(o => o.text === t); return i < 0 ? { id: rand(10), text: t, ...(made.has(t) && { made: true }) } : old.splice(i, 1)[0]; });
        for (const o of old) delete s.wins[o.id];
        if (p) { Object.assign(p, { name, goals }); this.midnight(); return { data: { id: p.id, token: p.token, goals } }; }
        const q = { id: rand(10), token: rand(24), name, goals };
        s.players.push(q);
        if (s.deal) { q.late = true; joinLate(s, q); } else this.midnight();
        return { data: { id: q.id, token: q.token, goals } };
      }
      case 'swap': { // after the deal: one of Doreen's for one of your own, once
        if (!mine) return { error: 'You can only change these on the phone you wrote them on.', status: 403 };
        const g = p.goals.find(x => x.id === b.goal), t = text(b.text, 70);
        if (!s.deal || !g?.made) return { error: 'That one’s staying as it is.' };
        if (s.wins[g.id]) return { error: 'You’ve already done that one.' };
        if (!t) return { error: 'You haven’t written anything.' };
        if (p.goals.some(x => x.text.toLowerCase() === t.toLowerCase())) return { error: 'You’ve already got that one.' };
        g.text = t; delete g.made; return {};
      }
      case 'remove':
        if (!host && !mine) return no;
        if (!p) return { error: 'They have already gone.' };
        if (s.deal) return { error: 'The cards are already dealt.' };
        s.players = s.players.filter(x => x !== p);
        for (const g of p.goals) delete s.wins[g.id];
        return {};
      case 'per':
        if (!host) return no;
        if (s.deal || !Number.isInteger(b.per) || b.per < 3 || b.per > 8) return { error: 'Choose between 3 and 8.' };
        s.per = b.per; return {};
      case 'min': // fewest people. Past midnight, lowering it can set off the deal
        if (!host) return no;
        if (s.deal || !Number.isInteger(b.min) || b.min < 2 || b.min > 10) return { error: 'Choose between 2 and 10.' };
        s.min = b.min; this.midnight(); return {};
      case 'deal':
        if (!host) return no;
        if (s.deal) return { error: 'The cards are already dealt.' };
        if (!enough(s)) return { error: 'There aren’t enough people yet.' };
        s.deal = deal(s.players); s.seen = {}; return {};
      case 'door': // after the deal: let people join late, or stop
        if (!host) return no;
        if (!s.deal) return { error: 'The cards aren’t dealt yet. Anyone can still join.' };
        if (b.open === true && (Date.now() >= ends(s) || !roomFor(s))) return { error: 'It’s too late for anyone else to join.' };
        s.open = b.open === true; return {};
      case 'reopen':
        if (!host) return no;
        s.open = false; for (const x of s.players) delete x.late;
        s.deal = null; s.seen = {}; s.guesses = {};
        if (s.closes && Date.now() >= s.closes) s.closes = null; // after midnight the host deals by hand
        return {};
      case 'reveal':
        if (!s.deal || !p) return { error: 'No fortune to turn yet.' };
        s.seen[p.id] = true; return {};
      case 'guess': { // a prediction. One go at each question
        if (!mine) return { error: 'You can only do that on the phone you joined with.', status: 403 };
        if (!s.deal || !options(s, b.q).includes(b.v)) return { error: 'You can’t pick that one.' };
        if (closed(s, b.q) || Date.now() >= ends(s)) return { error: 'Voting’s closed on that one.' };
        const g = (s.guesses ??= {})[p.id] ??= {}; g[b.q] ??= b.v; return {};
      }
      case 'look': // what your card looks like
        if (!mine) return { error: 'You can only do that on the phone you joined with.', status: 403 };
        if (!b.look) { delete p.look; return {}; }
        if (!Object.hasOwn(LOOKS, b.look) || !p.looks?.includes(b.look) && (p.looks?.length || 0) >= earned(s, p)) return { error: 'Not yet.' };
        if (!(p.looks ??= []).includes(b.look)) p.looks.push(b.look);
        p.look = b.look; return {};
      case 'mark': // honour system: the page only offers your own, but this doesn't check
        if (!s.deal || !s.players.some(x => x.goals.some(g => g.id === b.goal))) return { error: 'That resolution isn’t in play.' };
        if (b.done && s.closes && Date.now() < s.closes) return { error: `It’s not even ${s.year} yet. Nice try.` };
        if (Date.now() >= ends(s)) return { error: `${s.year} is over. No more stamps.` };
        if (b.done) s.wins[b.goal] ??= Date.now(); else delete s.wins[b.goal];
        return {};
      case 'rename': {
        if (!host) return no;
        const name = text(b.name, 40); if (!name) return { error: 'It needs a name.' };
        s.name = name; return {};
      }
      case 'prize':
        if (!host) return no;
        if (!PRIZES.includes(b.key)) return { error: 'Unknown prize.' };
        s.prizes[b.key] = text(b.text, 120); return {};
      default: return { error: 'Unknown action.' };
    }
  }

  // Live chatter: who is here, reactions and the wheel. None of it is stored.
  // Only pages that have said "hi" get these, so a page from before this existed isn't confused by them.
  live(m, not) {
    const t = JSON.stringify(m);
    for (const ws of this.ctx.getWebSockets()) if (ws !== not && ws.deserializeAttachment()?.v) try { ws.send(t); } catch { }
  }

  people(not) {
    const by = new Map();
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws !== not && ws.deserializeAttachment();
      if (a?.name && !(by.get(a.v)?.st === 'writing')) by.set(a.v, a);
    }
    return [...by.values()];
  }

  webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 800) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const a = ws.deserializeAttachment(), now = Date.now();
    if (m.t === 'hi') {
      const v = text(m.v, 16); if (!v) return;
      const pids = (Array.isArray(m.pids) ? m.pids : []).slice(0, 12).filter(i => this.s?.players.some(p => p.id === i));
      ws.serializeAttachment({ v, name: text(m.name, 24), pids, st: m.st === 'writing' ? 'writing' : 'looking', n: Math.min(8, Math.max(0, m.n | 0)) });
      return this.live({ t: 'here', people: this.people() });
    }
    if (!a?.name || !this.s) return;
    this.last ||= new WeakMap();
    if (m.t === 'react' && [0, 1, 2, 3].includes(m.k)) {
      if (now - (this.last.get(ws) || 0) < 250) return;
      this.last.set(ws, now);
      return this.live({ t: 'react', k: m.k, name: a.name });
    }
    if (m.t === 'tarot' && Number.isInteger(m.c) && m.c >= 0 && m.c < DECK) {
      if (now - (this.last.get(ws) || 0) < 1000) return;
      this.last.set(ws, now);
      return this.live({ t: 'tarot', c: m.c, name: a.name }, ws);
    }
    if (m.t === 'spin') {
      if (now - (this.spun || 0) < SPIN_MS) return ws.send('{"t":"busy"}');
      this.spun = now;
      let names = wheelNames([...this.s.players.map(p => p.name), ...this.people().map(p => p.name)]);
      if (names.length > 16) names = shuffle(names).slice(0, 16);
      return this.live({ t: 'spin', by: a.name, names, win: Math.floor(Math.random() * names.length), q: Math.random(), r: Math.random() });
    }
  }
  webSocketClose(ws) { try { ws.close(); } catch { } this.live({ t: 'here', people: this.people(ws) }, ws); }
  webSocketError(ws) { this.live({ t: 'here', people: this.people(ws) }, ws); }
}
