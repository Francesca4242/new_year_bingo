import { champions, closed, closest, bonuses, earned, ends, late, options, pages, shuffle, stat, defaultYear, enough, wheelNames } from './game.js';
import { geraldCard, strut, doreen, head, back, face, ARCANA, loaf } from './tarot.js';
import { STORY, EGGS, BATH, GAMES, pick, HINTS, IDEAS, PRIZES, PRETEND, WHO, READINGS, TIMES, FACTS, GUESSES, LOOKS, SECRETS } from './words.js';
import { LOST, CLUTTER, CHARGES, SENTENCES, VISIONS, thing, newHunt, duckling, BOOK, keith, bathroom } from './games.js';
import { TEAS, SHAPES, brew, paint } from './tea.js';
import { wheelSvg, wheelFrame, target, ease, SPIN_MS } from './wheel.js';
window.started = true; // tells boot.js all the files arrived
try { sessionStorage.removeItem('rb-retry'); } catch { }

// One rule: every screen fits the phone without scrolling, and has one main button.
const $ = i => document.getElementById(i), e = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const code = location.pathname.match(/^\/g\/([2-9a-z]{12})\/?$/)?.[1], link = `${location.origin}/g/${code}`;
let G = null, view = '', who = null, ws, tries = 0, people = null;
// Saved on this phone: games opened, host keys, and the keys for anyone who wrote resolutions here.
const groups = load('rb-groups', {});
const here = () => groups[code] ||= { mine: {} };
const keep = () => { if (G) Object.assign(here(), { name: G.name, year: G.year }); store('rb-groups', groups); };
const host = () => here().host;
if (code) { const h = location.hash.match(/^#host=([2-9a-z]{24})$/); if (h) { here().host = h[1]; keep(); history.replaceState(null, '', location.pathname); } }
// ---- Having it as an app ----
// Android shares what's saved with the browser. An iPhone app starts empty, so while the instructions are up
// the address carries this phone's games, and the app picks them up the first time it opens.
const iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
const isApp = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
if (iPhone) document.querySelector('link[rel=manifest]')?.remove(); // so the app opens on this address, not the front page
let installer = null; addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); installer = ev; });
const packed = () => { const o = Object.fromEntries(Object.entries(groups).filter(([c, g]) => g.name && (!code || c === code)).slice(-6)); return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); };
{
  const m = location.hash.match(/^#app=([\w-]+)$/);
  if (m) try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    for (const [c, g] of Object.entries(o)) if (/^[2-9a-z]{12}$/.test(c) && g && typeof g === 'object' && typeof g.name === 'string') groups[c] = { ...g, ...groups[c], mine: { ...g.mine, ...groups[c]?.mine } };
    store('rb-groups', groups); store('rb-met', true);
  } catch { }
  if (m) history.replaceState(null, '', location.pathname);
}
const meId = () => (G.players.find(p => here().mine[p.id]) || G.players.find(p => p.id === here().twin))?.id;
const myName = () => G.players.find(p => p.id === meId())?.name || here().name2 || '';
const naming = () => !here().name2 && !meId();
const goals = () => Object.fromEntries(G.players.flatMap(p => p.goals.map(g => [g.id, { ...g, pid: p.id, name: p.name }])));

let mt; const msg = t => { $('msg').textContent = t; $('msg').hidden = false; clearTimeout(mt); mt = setTimeout(() => $('msg').hidden = true, 3500); };
const pop = h => { $('msg').hidden = true; $('dlg').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); }, shut = () => $('dlg').open && $('dlg').close();
async function post(url, body) {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json();
    if (!r.ok) { msg(j.error || 'That didn’t work. Try again.'); return null; }
    return j;
  } catch { msg('No signal. Try again.'); return null; }
}
const send = async (op, o = {}) => { const r = await post('/api/g/' + code, { op, host: host(), ...o }); if (r) got(r.state); return r; };
// Copying is blocked inside some apps, so there's an older way too, and the link is always on show to copy by hand.
async function copy(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { }
  const box = $('link'); if (!box) return false;
  box.focus(); box.setSelectionRange(0, t.length);
  try { return document.execCommand('copy'); } catch { return false; }
}
const OK = '<button data-a="shut">OK</button>', NO = '<button class="q" data-a="shut">Cancel</button>';
const B = (a, t, q = '', v = '') => `<button class="${q}" data-a="${a}" data-v="${e(v)}">${t}</button>`;
const screen = (top, mid, foot = '', cls = '') => `<div class="top">${top}</div><div class="mid ${cls}">${mid}</div>${foot ? `<div class="foot">${foot}</div>` : ''}`;
const ring = (pct, inner, busy = '') => `<div class="ring ${busy}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="arc" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="${Math.max(0, Math.min(100, pct))} 100"/>${busy ? '<circle class="orbiter" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="7 93"/>' : ''}</svg><div>${inner}</div></div>`;
// Doreen is the caller: she says the one line on each screen. Tap her for her story.
const say = (t, i = '') => `<div class="say"><button type="button" class="face" data-a="story" aria-label="Meet Mystic Doreen">${i}${head}</button><div class="bub">${t}</div></div>`;
const told = (t, ...a) => screen(say(t), ...a);
const CUPPA = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 9H4q0 11 9 12M30 9h6q0 11-9 12" fill="none" stroke="#2b1210" stroke-width="2.5"/><path d="M10 5h20q1 19-10 21Q9 24 10 5z" fill="#ffd36b" stroke="#2b1210" stroke-width="2.5"/><path d="M20 26v6M12 35h16" stroke="#2b1210" stroke-width="4"/></svg>';
const win = k => G.prizes[k] || '';
const prizeBar = () => win('bingo') ? `<button type="button" class="prize" data-a="prizes">${CUPPA}<span><small>First to get bingo wins</small><b>${e(win('bingo'))}</b></span></button>` : host() ? `<button type="button" class="prize" data-a="prize" data-v="bingo">${CUPPA}<span><b>Choose the prize</b></span></button>` : '';
const balls = '<div class="balls" aria-hidden="true"><b>B</b><b>I</b><b>N</b><b>G</b><b>O</b></div>';

// ---- Things Doreen has lost ----
// Small, faint, and only ever in an empty bit of curtain: if there's no room, it isn't there.
const found = load('rb-found', []), nook = Math.random();
let placing;
const spot = () => code ? G && !naming() && !draft && !(G.deal && $('app').querySelector('.pack,.three')) ? view || 'wait' : '' : !setup && allGames().length ? 'home' : '';
// Runs whenever the screen changes. It can't be tapped until everything has stopped moving and it's in a clear space.
function hide() {
  const box = $('egg'); box.style.pointerEvents = 'none'; if (box.firstChild?.dataset.v !== spot()) box.innerHTML = '';
  clearTimeout(placing); placing = setTimeout(place, 700);
}
function place() {
  if ($('dlg').open) return placing = setTimeout(place, 700);
  const box = $('egg'), k = spot(), x = EGGS.find(x => x[0] === k); document.body.classList.toggle('paws', found.length >= EGGS.length);
  if (!x || found.includes(k)) return box.innerHTML = '';
  const m = $('app').getBoundingClientRect(), nth = (nook * 7 + EGGS.indexOf(x) * .37) % 1;
  const empty = (l, t, n) => [0, .5, 1].every(a => [0, .5, 1].every(b => document.elementFromPoint(l + a * n, t + b * n)?.matches('#app,.top,.mid,.foot,.tiles,.pair,.ticks,#crowd,.tabs')));
  const old = box.firstChild; if (old && (old.dataset.lit || empty(old.offsetLeft, old.offsetTop, old.offsetWidth))) return box.style.pointerEvents = '';
  let at; // a big enough gap, or a smaller one, or failing that up on the lights
  for (const n of [34, 24]) {
    const free = []; for (let t = m.top + 2; t < m.bottom - n; t += 8) for (let l = m.left + 2; l < m.right - n - 2; l += 11) if (empty(l, t, n)) free.push([l, t, n]);
    if (free.length) { at = free[Math.floor(nth * free.length)]; break; }
  }
  const [l, t, n] = at || [m.left + m.width * (.2 + nth * .4), $('lights').getBoundingClientRect().bottom - 24, 24];
  box.innerHTML = `<button data-a="egg" data-v="${k}" ${at ? '' : 'data-lit="1"'} aria-label="Something Doreen lost" style="left:${l}px;top:${t}px;width:${n}px;height:${n}px">${thing(LOST[x[1]][1])}</button>`;
  box.style.pointerEvents = ''; box.querySelector('svg').style.rotate = `${Math.round(nook * 60 - 30)}deg`;
}
addEventListener('resize', () => { $('egg').innerHTML = ''; hide(); });

// Keith's bathroom: two things to start with, one more for each resolution you've done, and Gerald moves in when you've done the lot.
const didIt = () => G?.players.find(p => p.id === meId())?.goals.filter(g => G.wins[g.id]).length || 0;
const fittings = () => { const n = didIt(), all = G?.deal && n && n === G.players.find(p => p.id === meId())?.goals.length; return { n, all, has: [...BATH.slice(0, n + 2).map(b => b[0]), ...(all ? ['gerald'] : [])] }; };

// ---- Before a game ----
let setup = null; // starting a game: its name, the prize, then you
const STEPS = [['name', 'What’s your bingo called?', 'Your friends will see this.', 40], ['prize', 'What does the winner get?', 'First to get bingo wins it.', 120], ['me', 'And what’s your name?', '', 24]];
// Doreen says hello, once on each phone: after Start a game, or after joining from a link.
let met = load('rb-met', false);
const hello = () => screen(`<div class="bub down"><h1>I’m Doreen. Welcome to resolution bingo!</h1><p>Write your New Year’s resolutions. Your bingo card is full of your friends’. When they do one, you get a stamp. Get a line and you win!</p></div>`, `<div class="tarot">${doreen}</div>`, `<div class="kin"><figure>${thing(LOST[4][1])}<figcaption><b>Gerald</b>My cat</figcaption></figure><figure>${keith}<figcaption><b>Keith</b>My husband</figcaption></figure></div>${B('met', 'Hello, Doreen')}`);
const allGames = () => Object.entries(groups).filter(([, g]) => g.name).reverse();
const home = () => {
  if (setup && !met) return hello();
  if (setup) { const { i } = setup, [k, t, p, max] = STEPS[i]; return ask('start', say(`<h1><label for="nm">${t}</label></h1>${p ? `<p>${p}</p>` : ''}`), max, ['e.g. ' + pick(GAMES), 'e.g. ' + PRIZES.bingo[1][0], 'Your name'][i], i < 2 ? 'Next' : 'Start', `<div class="pair">${tx('stepback', 'Back')}${k === 'prize' ? tx('prizeidea', 'Give me an idea') + tx('skip', 'Skip') : ''}</div>`, setup[k]); }
  const L = allGames();
  return screen(`${balls}<h1>New Year, New Bingo</h1><p><b>Resolution bingo with your friends.</b> Your card is full of their New Year’s resolutions.</p>`, `<button class="tarot" data-a="story" aria-label="Meet Mystic Doreen">${doreen}</button>`,
    `${B('start', 'Start a game')}${L.length ? B('games', L.length > 1 ? 'My games' : `Open ${e(L[0][1].name)}`, 'q', L.length > 1 ? '' : L[0][0]) : ''}<div class="pair">${B('how', 'How to play', 'txt')}${isApp() ? '' : B('getapp', 'Get the app', 'txt')}</div>`);
};
const tx = (a, t) => `<button type="button" class="txt" data-a="${a}" data-v="">${t}</button>`;
const ask = (id, top, max, hint, go, extra = '', val = '') => `<form id="${id}" class="ask">${top}<input id="nm" maxlength="${max}" autocomplete="off" placeholder="${e(hint)}" value="${e(val)}"><button>${go}</button>${extra}</form>`;
const atHome = () => { $('app').innerHTML = home(); $('nm')?.focus(); hide(); };
const how = () => pop(`<h2>How to play</h2><ol class="how"><li><b>1</b><span>Write ${G?.per || 5} resolutions.</span></li><li><b>2</b><span>${!G || G.closes ? 'At midnight you' : 'You'} get a bingo card. It’s your friends’ resolutions.</span></li><li><b>3</b><span>Done one of yours? Tap it. It’s stamped on your friends’ cards.</span></li><li><b>4</b><span>First to get a full line wins${G && win('bingo') ? `: ${e(win('bingo'))}` : ''}. No line by the end of the year? Closest wins.</span></li></ol><p class="newphone">New phone? Open the game link and type the same name.</p>${OK}`);

// ---- Writing, one at a time ----
let draft = null, sealing = false;
const want = () => G.deal ? late(G) : G.per; // latecomers write fewer
function write() {
  const i = draft.i, n = want();
  return `<form id="w" class="ask">${say(`<small>${i + 1} of ${n}</small><h1><label for="g">In ${e(G.year)} I will…</label></h1>`, `<svg class="arcs" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle class="arc" cx="60" cy="60" r="55" pathLength="100" stroke-dasharray="${(i + 1) / n * 100} 100"/></svg>`)}<input id="g" maxlength="70" autocomplete="off" enterkeyhint="${i + 1 < n ? 'next' : 'done'}" placeholder="${HINTS[i]}" value="${e(draft.goals[i])}"><button>${i + 1 < n ? 'Next' : 'Finish'}</button><div class="pair">${i ? B('prev', 'Back', 'txt').replace('<button', '<button type="button"') : ''}${B('idea', 'Give me an idea', 'txt').replace('<button', '<button type="button"')}</div><p class="tip">About five words is best.${soon() ? '<br>Finish before midnight, or keep this page open.' : ''}</p></form>`;
}
const hold = (step = 0) => { if ($('g')) draft.goals[draft.i] = $('g').value; draft.i += step; if (!draft.id) { here().draft = draft; keep(); } };
const wrote = () => draft.goals.filter(g => g?.trim()).length;
async function seal(fill) { // fill: Doreen writes whatever's missing
  if (sealing) return; sealing = true;
  const d = draft, id = d.id, r = await send('seal', { id, token: here().mine[id], name: myName(), goals: d.goals.filter(g => g?.trim()), fill });
  sealing = false;
  if (r) { here().mine[r.id] = r.token; here().list = r.goals.map(g => g.text); draft = null; delete here().draft; keep(); view = ''; draw(); if (!id && !fill && !G.deal) act.funfact(); confetti(12); }
  else if (!id && G.players.some(p => p.name.toLowerCase() === myName().toLowerCase())) { delete here().name2; hold(); draw(); }
}

// A new host gets the link first, so friends can start writing straight away.
const ready = () => told('<h1>Your bingo’s ready!</h1><p>Send your friends the link, then write your resolutions.</p>', prizeBar() + '<ul id="crowd" aria-label="Who’s here"></ul>', B('invite', 'Invite friends') + B('begin', 'Write my resolutions', 'q'), 'col');
// Changing them, any time until the cards are dealt. Tap one, change it, saved.
let list = null;
const edit = () => told(`<h1>Tap one to change it</h1><p>You can do this until ${soon() ? atTime().replace('at ', '') : 'the cards are dealt'}.</p>`, `<ul class="ticks">${Array.from({ length: Math.max(G.per, list.length) }, (_, i) => `<li><button data-a="change" data-v="${i}"><span>${e(list[i]) || '<em>Add one</em>'}</span><u>Change</u></button></li>`).join('')}</ul>`, B('go', 'Done'));
async function change(i, t) {
  const L = [...list]; L[i] = t; const n = G.per - L.filter(Boolean).length;
  if (n > 0) { list = L; shut(); draw(); return msg(`Now add ${n} more.`); } // the host asked for more since
  const id = meId(), r = await send('seal', { id, token: here().mine[id], name: myName(), goals: L.filter(Boolean) });
  if (r) { list = here().list = L.filter(Boolean); keep(); shut(); draw(); msg('Saved.'); }
}

// ---- Waiting ----
let skew = 0;
const left = () => G?.closes ? G.closes - Date.now() - skew : Infinity;
const pad = n => String(n).padStart(2, '0');
const clock = () => { const s = Math.max(0, Math.ceil(left() / 1000)), h = Math.floor(s / 3600); return h > 47 ? `${Math.ceil(h / 24)} days` : `${h}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const early = () => !!G.closes && left() > 0; // dealt before the year has started
const soon = () => left() > 0 && left() < Infinity;
const dayPct = () => 100 - left() / 864000;
const atTime = () => { const d = new Date(G.closes); return d.getHours() || d.getMinutes() ? `at ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'at midnight'; };
const pretend = () => Object.keys(PRETEND).find(n => !G.players.some(p => p.name === n));
function wait() {
  const n = G.players.length, short = !enough(G), need = G.min - n;
  const mid = short ? ring(n / (n + need) * 100, `<b>${n} of ${n + need}</b><small>players</small>`, 'busy') : soon() ? ring(dayPct(), `<b id="clock" role="timer">${clock()}</b><small>to go</small>`, 'busy') : ring(100, `<b>Ready</b><small>${n} players</small>`, 'busy');
  return told(`<h1>You’re in!</h1><p>${short ? `I need ${need} more ${need > 1 ? 'people' : 'person'}.` : soon() ? `I’ll deal the cards ${atTime()}.` : host() ? 'Everyone here?' : 'I’ll deal when your host says so.'}</p>`,
    prizeBar() + mid + '<ul id="crowd" aria-label="Who’s here"></ul>',
    `${!short && !soon() && host() ? B('deal', 'Deal the cards') + B('invite', 'Invite friends', 'q') : B('invite', 'Invite friends')}<div class="pair">${here().mine[meId()] ? B('edit', 'Edit my list', 'q') : ''}${B('go', 'Ask Doreen', 'q', 'play')}</div>${short && host() && pretend() ? B('pretend', 'Just testing? Add a pretend pal', 'txt') : ''}`, 'col');
}
// Everyone who has finished, plus anyone with the page open who hasn't.
function crowd() {
  const P = people || [], on = new Set(P.flatMap(p => p.pids)), out = G.players.map(p => ({ name: p.name, in: true, on: on.has(p.id) || p.id === meId() }));
  for (const p of P) if (!p.pids.length && !out.some(o => o.name.toLowerCase() === p.name.toLowerCase())) out.push({ name: p.name, n: p.n, on: true });
  return out;
}
let shown = new Set();
function room() {
  if (!$('crowd')) return;
  const C = crowd(), box = $('crowd'), at = box.scrollTop;
  box.className = C.length > 4 ? 'many' : ''; // more than fit in a row: smaller, so everyone's on show
  const S = C.length > 10 ? C.slice(0, 9) : C; // the rest are a tap away
  box.innerHTML = S.map(c => `<li class="${c.in ? 'in' : 'busy'}${shown.has(c.name + c.in) ? '' : ' new'}"><i>${e([...c.name][0]?.toUpperCase())}</i><span>${e(c.name)}</span><small>${c.in ? 'Done' : `${Math.min(c.n, G.per)} of ${G.per}`}</small></li>`).join('') + (S.length < C.length ? `<li><button data-a="everyone">+${C.length - S.length} more</button></li>` : '');
  box.scrollTop = at;
  shown = new Set(C.map(c => c.name + c.in)); hide();
}
function tick() {
  if (!G?.closes || G.deal) { $('last').hidden = true; return; }
  const ms = left(), s = Math.ceil(ms / 1000);
  if ($('clock')) { $('clock').textContent = clock(); document.querySelector('.arc')?.setAttribute('stroke-dasharray', `${Math.max(0, dayPct())} 100`); }
  $('last').hidden = !(s > 0 && s <= 10); $('last').textContent = s;
  if (ms <= 5000 && ms > 0 && $('ef') && !$('ef').late) { $('ef').late = true; if ($('ei').value.trim()) $('ef').requestSubmit(); } // halfway through changing one: save it
  // Five seconds left and still writing: fill the gaps so nobody misses the deal.
  if (ms <= 5000 && ms > 0 && draft && myName() && !draft.late) { hold(); draft.late = true; seal(true); }
  if (s === 0 || s === -1) draw();
}
setInterval(tick, 1000);

// ---- The bingo ----
let dabs = new Set(), tearing = false;
const dealId = () => Object.keys(G.deal.numbers).slice(0, 3).join('') + G.deal.fortunes[G.players[0].id];
const pack = () => told('<h1>Here’s your bingo card!</h1>', `<button class="pack${tearing ? ' tear' : ''}" data-a="open" aria-label="Open your bingo card"><span class="flap"></span><span class="body"><b>BINGO</b><em>${e(myName())}</em></span></button>`, B('open', 'Open it'));
// Tarot picks the gold square: one card, chosen by you, which comes true.
let lucky = null;
function luck(me) {
  if (lucky === null) return told('<h1>Pick a card</h1><p>It’ll show your lucky square.</p>', `<div class="three">${[0, 1, 2].map(i => `<button class="tarot" data-a="lucky" data-v="${i}" aria-label="Card ${i + 1}">${back}</button>`).join('')}</div>`);
  const g = goals()[G.deal.fortunes[me]];
  return told(`<h1>${e(g.name)}: ${e(g.text)}</h1><p>That’s your lucky square.${win('fortune') ? ` First to come true wins: ${e(win('fortune'))}` : ' It’s coming true.'}</p>`, `<div class="tarot flip">${face(lucky)}</div>`, B('seen', 'See my card'));
}
const away = s => s.full ? 'Full house!' : s.bingo < Infinity ? 'Bingo!' : `${s.away} more for bingo`;
const over = () => G.deal && Date.now() + skew >= ends(G), lastBit = () => Object.keys(G.wins).length && Date.now() + skew > ends(G) - 31 * 864e5 && !G.players.some(p => stat(p, G.deal, G.wins).bingo < Infinity);
const winners = () => champions(G, true).bingo;
const youOr = p => p.id === meId() ? 'You' : p.name, victor = () => { const w = winners(); return `${names(w.map(youOr))} ${w.length > 1 || w[0]?.id === meId() ? 'win' : 'wins'}!`; };
const PAPER = ['#ffd6de', '#fff1ad', '#d3efcf', '#d2e5fb', '#f9dcb8', '#e8d9f6'], INK = ['#1f5fd0', '#c21f5b', '#147a55', '#7a2fb0', '#c4510f'];
const topper = l => l === 'cat' ? `<i class="topper">${loaf}</i>` : l === 'tiles' ? `<i class="topper">${duckling}</i>` : '';
const spare = p => Math.min(Object.keys(LOOKS).length, earned(G, p)) - (p.looks?.length || 0); // looks you've earned but not picked
const canLook = () => { const p = G.deal && G.players.find(p => p.id === meId()); return !!p && !!here().mine[p.id] && !over() && (!!p.looks?.length || spare(p) > 0); };
// Latecomers' resolutions: beside the card, stamped like the rest, but not part of bingo.
const extras = id => G.deal.extra?.[id] || [], has = (id, v) => G.deal.cards[id]?.includes(v) || extras(id).includes(v);
function bonus(p) {
  const X = extras(p.id), A = goals(), n = X.filter(i => G.wins[i]).length; if (!X.length) return '';
  return `<button class="bonus${n === X.length ? ' on' : ''}" data-a="${X.length > 1 ? 'bonuses' : 'sq'}" data-v="${X.length > 1 ? p.id : X[0]}"><i>${n === X.length ? '✓' : ''}</i><span><small>Bonus${X.length > 1 ? 'es' : ''}</small>${X.length > 1 ? `${n} of ${X.length} done` : `<b>${e(A[X[0]].name)}</b> ${e(A[X[0]].text)}`}</span></button>`;
}
const missed = () => host() ? 'You haven’t got a card. Let yourself in: Menu, then Host settings.' : 'You haven’t got a card. Ask your host to let you in.';
function card() {
  const me = meId(); if (me && here().opened !== dealId()) return pack(); if (me && here().luck !== dealId()) return luck(me);
  const D = G.deal, P = [...G.players].sort((a, b) => (b.id === me) - (a.id === me)), p = P.find(x => x.id === who) || P[0], A = goals(), s = stat(p, D, G.wins), ix = G.players.indexOf(p); who = p.id;
  return screen(`<div class="tabs" role="group" aria-label="Whose card">${P.map(x => `<button data-a="who" data-v="${x.id}" aria-pressed="${x.id === p.id}">${x.id === me ? 'Me' : e(x.name)}</button>`).join('')}</div>${say(`<h1>${over() ? e(victor()) : p.id === me ? away(s) : `${e(p.name)}: ${away(s)}`}</h1>${over() ? `<p>${closest(G).length ? 'Nobody got a line, so closest wins.' : 'First to get bingo.'}</p>` : !me ? `<p>${missed()}</p>` : p.id !== me || s.full ? '' : lastBit() ? '<p>No line by New Year? Closest wins.</p>' : early() ? '<p>Stamps start on 1 January.</p>' : '<p>You get a stamp when a friend does one.</p>'}${win('bingo') ? `<button class="wins" data-a="prizes">${CUPPA}<span>${e(win('bingo'))}</span></button>` : ''}`)}`,
    `<div class="ticket n${D.size}${p.look ? ` l-${p.look}` : ''}" style="--n:${D.size};--paper:${PAPER[ix % 6]};--dab:${INK[ix % 5]}">${D.cards[p.id].map(x => x === 'free' ? '<div class="sq on free"><span>Free</span></div>' : `<button class="sq${G.wins[x] ? ' on' : ''}${dabs.has(x) ? ' dab' : ''}${D.fortunes[p.id] === x ? ' gold' : ''}" data-a="sq" data-v="${x}"><b>${e(A[x].name)}</b><span>${e(A[x].text)}</span></button>`).join('')}${topper(p.look)}</div>`, bonus(p) + (win('bingo') ? '' : prizeBar()), 'fit');
}
const mine = () => {
  const p = G.players.find(x => x.id === meId()), swappable = g => g.made && !G.wins[g.id] && here().mine[p.id];
  return p ? told(`<h1>${early() ? 'Tick these off from 1 January' : 'Tap the ones you’ve done'}</h1>${early() ? '' : `<p>They’ll be ${p.late ? 'bonuses' : 'stamped'} on your friends’ cards.</p>`}${p.goals.some(swappable) ? '<p>Swap any of mine for your own, once.</p>' : ''}${win('hero') ? `<p>Do the most and win: ${e(win('hero'))}</p>` : ''}`, `<ul class="ticks">${p.goals.map(g => `<li><button data-a="mark" data-v="${g.id}" aria-pressed="${!!G.wins[g.id]}"><i>${G.wins[g.id] ? '✓' : ''}</i><span>${e(g.text)}</span></button>${swappable(g) ? B('swap', 'Swap', 'q', g.id) : ''}</li>`).join('')}</ul>`) : told(`<h1>You missed the deal</h1><p>${missed()}</p>`, `<div class="tarot">${back}</div>`);
};

// ---- Things to play ----
const PLAY = ['play', 'wheel', 'tarot', 'orb', 'tea', 'find', 'trial'];
const CUP = '<path d="M4 48h46q-6 8-23 8T4 48z" fill="#dba94a" stroke="#2b1210" stroke-width="2.5"/><path d="M8 22h38q0 26-19 26T8 22z" fill="#fffaf0" stroke="#2b1210" stroke-width="2.5"/><path d="M46 27q12-2 10 7-2 8-14 7" fill="none" stroke="#2b1210" stroke-width="4"/><path d="M11 25h32q0 4-2 8H13q-2-4-2-8z" fill="#a4541f"/><path d="M19 16q-5-5 0-11M29 16q-5-5 0-11" fill="none" stroke="#a3202f" stroke-width="3" stroke-linecap="round"/>';
// Doreen's little book: easy to miss, and that's fine. A dot means there's a new page.
const open1 = () => { const p = G?.deal && G.players.find(p => p.id === meId()); return p ? Math.min(SECRETS.length, pages(G, p)) : 0; }, unread = () => open1() > (here().read || 0);
const play = () => told(`<h1>What do you want to know?</h1>${open1() ? `<button class="book" data-a="book" aria-label="Doreen’s little book">${BOOK}${unread() ? '<i class="dot"></i>' : ''}</button>` : ''}`, `<div class="tiles">${[['wheel', 'Who’ll win?', `<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" fill="#dba94a"/>${wheelSvg(Array(8).fill(''), e)}</svg>`], ['orb', 'Will it happen?', thing(LOST[7][1])], ['tarot', 'How’s my year?', back], ['tea', 'What’s coming?', thing(CUP)]].map(([v, t, art]) => `<button data-a="go" data-v="${v}">${art}<b>${t}</b></button>`).join('')}</div>`, G.deal ? `<div class="pair">${B('guesses', 'Predictions', 'q')}${B('funfact', 'Fun fact', 'q')}</div>` : B('funfact', 'Tell me a fun fact', 'q'));

let spin = null, angle = 0, said = null;
const wheel = () => told('<h1 id="ask"></h1>', `<div class="sqr" data-a="spin">${wheelFrame}</div>`, `<button id="spinbtn" data-a="spin">Spin</button>`, 'fit');
function paintWheel() {
  if (!$('spin')) return;
  const N = spin ? spin.names : wheelNames([...G.players.map(p => p.name), ...(people || []).map(p => p.name)]).slice(0, 16), busy = spin && !spin.done;
  $('spin').innerHTML = wheelSvg(N, e); $('spin').setAttribute('transform', `rotate(${angle} 150 150)`);
  $('spinbtn').disabled = !!busy; $('spinbtn').textContent = busy ? 'Round it goes' : said ? 'Spin again' : 'Spin';
  $('ask').innerHTML = said ? `Who’ll ${e(said.q)}${said.who ? ` <em>${e(said.who)}!</em>` : ''}` : 'Who’ll win the bingo?';
}
function turning() {
  if (!spin || spin.done) return;
  const t = calm() ? 1 : Math.min(1, (performance.now() - spin.at) / SPIN_MS);
  angle = spin.from + (spin.to - spin.from) * ease(t); $('spin')?.setAttribute('transform', `rotate(${angle} 150 150)`);
  if (t < 1) return requestAnimationFrame(turning);
  spin.done = true; said.who = spin.names[spin.win]; paintWheel();
}

let cards = null, flipped = false;
function tarot() {
  cards ||= { c: shuffle([...ARCANA.keys()]).slice(0, 3), i: 0, up: false };
  const { c, i, up } = cards;
  return told(`<h1>${TIMES[i]}</h1><p>${up ? READINGS[c[i]] : 'Tap the card.'}</p>`, up ? `<div class="tarot${flipped ? ' flip' : ''}">${face(c[i])}</div>` : `<button class="tarot" data-a="flip" aria-label="Turn the card over">${back}</button>`, up ? B('nextcard', i < 2 ? 'Next card' : 'Start again') : B('flip', 'Turn it over'));
}

let orb = null;
// What the ball is asked: this square, or one of yours still to come. Before the deal, one of your own.
function about(id) {
  const me = meId();
  if (!G.deal) { const L = here().list || []; return L.length ? { q: 'Will you do it?', t: pick(L) } : { q: 'Will you do yours?', t: '' }; }
  const A = goals(), g = A[id] || A[pick((me ? G.deal.cards[me] : Object.keys(A)).filter(x => x !== 'free' && !G.wins[x]))];
  return g ? { q: `Will ${g.pid === me ? 'you' : g.name} do it?`, t: g.text } : { q: 'What happens next?', t: '' };
}
// Mist is a canvas over the picture, and rubbing takes it off. Kept outside the page's HTML so redraws don't put it back.
function newOrb(id) {
  const c = document.createElement('canvas'); c.width = c.height = 300; c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'); x.fillStyle = '#b9d8d2'; x.fillRect(0, 0, 300, 300);
  for (let i = 0; i < 70; i++) { x.fillStyle = ['#ffffff40', '#8cc4bd50', '#c9b6dd48'][i % 3]; x.beginPath(); x.arc(Math.random() * 300, Math.random() * 300, 20 + Math.random() * 50, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'destination-out'; x.lineWidth = 58; x.lineCap = 'round';
  orb = { ...about(id), v: shuffle([...VISIONS.keys()]).find(i => i !== orb?.v), c, x, seen: new Set(), last: null, done: false };
}
const ball = () => { orb || newOrb(); return told(`<h1>${orb.done ? VISIONS[orb.v][1] : e(orb.q)}</h1><p>${orb.t ? e(orb.t) : ''}</p>`, `<div class="sqr"><div class="orb" id="orb">${thing(VISIONS[orb.v][0])}</div></div>`, orb.done ? B('reorb', 'Ask another') : B('wipe', 'Rub the ball', 'q'), 'fit'); };
function rub(ev) {
  if (!orb || orb.done || !orb.c.isConnected || (ev.pointerType === 'mouse' && !ev.buttons)) { if (orb) orb.last = null; return; }
  const b = orb.c.getBoundingClientRect(), p = [(ev.clientX - b.left) / b.width * 300, (ev.clientY - b.top) / b.height * 300];
  if (p.some(n => n < -20 || n > 320)) { orb.last = null; return; }
  const from = orb.last || p, { x } = orb; x.beginPath(); x.moveTo(...from); x.lineTo(p[0] + .1, p[1]); x.stroke(); orb.last = p;
  for (let t = 0; t <= 1; t += .1) { const cx = from[0] + (p[0] - from[0]) * t, cy = from[1] + (p[1] - from[1]) * t; for (let i = 15; i < 300; i += 30) for (let k = 15; k < 300; k += 30) if (Math.hypot(i - cx, k - cy) < 32 && Math.hypot(i - 150, k - 150) < 140) orb.seen.add(i + ',' + k); }
  if (orb.seen.size > 38) { orb.done = true; draw(); }
}

let cup = null;
function tea() {
  if (!cup) return told('<h1>Pick a tea</h1>', `<div class="teas">${TEAS.map(([n, col], i) => `<button data-a="pour" data-v="${i}"><i style="background:${col}"></i><span>${n}</span></button>`).join('')}</div>`);
  const S = SHAPES[cup.shape], T = { sip: ['Drink up', 'Tap the cup.'], swirl: ['Now swirl it', 'Round and round with your finger.'], settle: ['Ooh…', '&nbsp;'], done: [`It’s ${S[0]}!`, S[2]] }[cup.stage];
  return told(`<h1>${T[0]}</h1><p>${T[1]}</p>`, `<div class="sqr" id="cup" ${cup.stage === 'sip' ? 'data-a="sip"' : ''}></div>`, { sip: B('sip', 'Drink it'), swirl: B('swirl', 'Swirl it for me', 'q'), settle: '<button disabled>Reading the leaves</button>', done: B('recup', 'Another cup') }[cup.stage], 'fit');
}
function animate(ms, step, done) { const t0 = performance.now(), c = cup; requestAnimationFrame(function go(t) { if (cup !== c) return; const p = calm() ? 1 : Math.min(1, Math.max(0, t - t0) / ms); step(p); paint(c); p < 1 ? requestAnimationFrame(go) : done(); }); }
function drink() { if (cup.stage !== 'sip' || cup.going) return; cup.going = true; animate(1400, p => { cup.full = 1 - p; }, () => { cup.full = 0; cup.stage = 'swirl'; draw(); }); }
function settle() { if (cup?.stage !== 'swirl') return; cup.stage = 'settle'; draw(); const from = cup.spin; animate(2200, p => { cup.spin = from + (1 - (1 - p) ** 3) * 5; cup.k = Math.max(0, p * 1.5 - .5); }, () => { cup.stage = 'done'; const L = here().cups ||= []; if (!L.includes(cup.shape)) L.push(cup.shape); keep(); draw(); }); }
function stir(ev) {
  const c = cup; if (!c || c.stage !== 'swirl' || !c.c.isConnected || (ev.pointerType === 'mouse' && !ev.buttons)) { if (c) c.last = null; return; }
  const b = c.c.getBoundingClientRect(), X = ev.clientX - b.left - b.width / 2, Y = ev.clientY - b.top - b.height / 2;
  if (Math.hypot(X, Y) > b.width * .62) { c.last = null; return; }
  const a = Math.atan2(Y, X);
  if (c.last !== null) { let d = a - c.last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; d = Math.max(-.9, Math.min(.9, d)); c.spin += d; c.turned += Math.abs(d); paint(c); }
  c.last = a; if (c.turned > 9) settle();
}
for (const t of ['pointerdown', 'pointermove']) document.addEventListener(t, ev => { rub(ev); stir(ev); });
document.addEventListener('pointerup', () => { if (orb) orb.last = null; if (cup) cup.last = null; });

let from = 'play'; // where Back goes
let hunt = null;
function find() {
  hunt ||= newHunt(shuffle); const h = hunt, last = h.got === 5, hint = Date.now() - h.at > 9000;
  if (h.end) return told('<h1>They were on my head!</h1>', `<div class="bighead">${head}</div>`, B('hunt', 'Play again'));
  return screen(`<div class="hi"><button class="face${last && hint ? ' hint' : ''}" data-a="onhead" aria-label="Doreen’s head">${head}</button><h1>Find ${last ? 'my glasses' : LOST[h.want[h.got]][0]}</h1></div><div class="dots" aria-label="${h.got} of 6 found">${[...Array(6)].map((_, i) => `<i class="${i < h.got ? 'on' : ''}"></i>`).join('')}</div>`,
    `<div class="sqr"><div class="shelves">${h.spots.map((s, i) => s.l !== undefined && h.want.slice(0, h.got).includes(s.l) ? '<span></span>' : `<button data-a="grab" data-v="${i}" class="${hint && !last && s.l === h.want[h.got] ? 'hint' : ''}${h.bad === i ? ' bad' : ''}" style="--x:${s.x}px;--r:${s.r}deg" aria-label="Thing ${i + 1}">${thing(s.l === undefined ? CLUTTER[s.c][0] : LOST[s.l][1])}</button>`).join('')}</div></div>`, '', 'fit');
}
setInterval(() => { if (view === 'find' && hunt && !hunt.end && !hunt.told && Date.now() - hunt.at > 9000) { hunt.told = true; draw(); } }, 1000); // stuck? it starts to wobble

const today = `${new Date().getMonth() + 1}-${new Date().getDate()}`;
// Today's fact first, then New Year ones with the fortune telling ones spread evenly among them.
const newYear = i => /^New Year/.test(FACTS[i][0]), spread = a => shuffle(a).map((i, n) => [i, (n + .5) / a.length]), all = [...FACTS.keys()];
const deck = [...spread(all.filter(newYear)), ...spread(all.filter(i => !newYear(i)))].sort((a, b) => (FACTS[b[0]][2] === today) - (FACTS[a[0]][2] === today) || a[1] - b[1]).map(x => x[0]);
let court = null;
function trial() {
  court ||= { q: shuffle([...CHARGES.keys()]).slice(0, 3), i: 0, g: 0 };
  const c = court; if (c.i === 3) { const [, t, w] = SENTENCES[c.g]; return told(`<h1>${t}</h1><p>${w}</p>`, `<div class="dock">${keith}</div>`, B('court', 'Try him again')); }
  return told(`<h1>My husband’s on trial</h1><p>${CHARGES[c.q[c.i]]}</p>`, `<div class="dock">${keith}</div>`, `<div class="pair">${B('judge', 'Guilty', '', 1)}${B('judge', 'Let him off', 'q', 0)}</div>`);
}
const V = { card, mine, play, wheel, tarot, orb: ball, tea, find, trial };

// ---- Drawing the page ----
const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L12 4l9 7.5M6 10v9.5h4.5V14h3v5.5H18V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DOWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
function draw() {
  if (!G) return;
  const me = meId(), sub = PLAY.includes(view) && view !== 'play';
  if (draft && (G.deal && (!G.open || draft.id) || me && !draft.id)) draft = null;
  if ((!G.deal || G.open && !over()) && !me && !draft && here().name2) draft = here().draft || { i: 0, goals: [] };
  if (draft && !draft.id) draft.i = Math.min(draft.i, want() - 1);
  const asking = naming(), busy = asking || draft;
  if (busy) view = ''; else if (G.deal && !V[view] || !G.deal && view && view !== 'edit' && !PLAY.includes(view)) view = G.deal ? 'card' : '';
  const back1 = sub || !G.deal && view, fresh = draft && met && here().fresh;
  $('bar').innerHTML = `${back1 ? B('go', '‹ Back', 'txt', sub ? from : '') : `<a class="home" href="/" aria-label="Main screen">${HOUSE}</a>${!busy && allGames().length > 1 ? `<button class="sw" data-a="games" aria-label="${e(G.name)}. Switch game"><span class="logo">${e(G.name)}</span>${DOWN}</button>` : `<span class="logo">${e(G.name)}</span>`}`}${busy ? '' : `<button class="gear" data-a="menu" aria-label="Menu">${GEAR}</button>`}`;
  $('nav').hidden = !G.deal || busy;
  $('nav').innerHTML = [['card', me ? 'My card' : 'Cards'], ['mine', 'I did one!'], ['play', `Ask Doreen${unread() ? '<i class="dot"></i>' : ''}`]].map(([k, t]) => `<button data-a="go" data-v="${k}" ${view === k || k === 'play' && sub ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  const key = asking ? 'name' : draft && !met ? 'hello' : fresh ? '' : draft ? 'w' + draft.i + want() : '';
  if (key && $('app').dataset.k === key) return hi(); // never redraw over somebody typing
  $('app').dataset.k = key; const f = document.activeElement?.dataset, a = f?.a, v = f?.v, sl = document.querySelector('.tabs')?.scrollLeft;
  $('app').innerHTML = asking ? ask('join', `${balls}<p>You’re invited to play resolution bingo</p><h2 class="gname">${e(G.name)}</h2>${prizeBar()}${say(`<h1><label for="nm">What’s your name?</label></h1>`)}`, 24, 'Your name', 'Join') : draft ? !met ? hello() : fresh ? ready() : write() : view === 'edit' ? edit() : view ? V[view]() : wait();
  if (key) $(asking ? 'nm' : 'g')?.focus({ preventScroll: true });
  if (sl) { const t = document.querySelector('.tabs'); if (t) t.scrollLeft = sl; }
  if (G.deal) $('last').hidden = true;
  if (!$('crowd')) shown.clear();
  room(); paintWheel(); hi(); hide();
  if ($('orb') && !orb.done) $('orb').append(orb.c);
  if ($('cup')) { $('cup').append(cup.c); paint(cup); }
  if (a && !key) [...document.querySelectorAll('[data-a]')].find(b => b.dataset.a === a && b.dataset.v === v)?.focus({ preventScroll: true });
}
// ---- While you were away ----
// This phone remembers which resolutions it knew were done. Coming back, Doreen says what's new, if anything is.
let wasAway = true;
const opened = () => G?.deal && here().opened === dealId();
const caughtUp = () => { if (opened()) { here().known = { deal: dealId(), ids: Object.keys(G.wins) }; keep(); } };
function roundup() {
  if (!G || document.hidden) return;
  if ($('dlg').open) return $('dlg').addEventListener('close', () => setTimeout(roundup, 300), { once: true });
  wasAway = false; const k = here().known; if (!opened()) return;
  caughtUp(); if (k?.deal !== dealId()) return;
  const me = meId(), A = goals(), fresh = Object.keys(G.wins).filter(i => !k.ids.includes(i) && A[i] && A[i].pid !== me).sort((x, y) => G.wins[y] - G.wins[x]); if (!fresh.length) return;
  const was = Object.fromEntries(Object.entries(G.wins).filter(([i]) => !fresh.includes(i))), mine = i => !!has(me, i), now = G.players.map(p => stat(p, G.deal, G.wins)), I = now.find(x => x.p.id === me);
  const won = now.filter(x => x.bingo < Infinity && stat(x.p, G.deal, was).bingo === Infinity).sort((a, b) => a.bingo - b.bingo), first = won.length && !G.players.some(p => stat(p, G.deal, was).bingo < Infinity);
  const stamps = fresh.filter(mine).reduce((n, i) => n + [...G.deal.cards[me] || [], ...extras(me)].filter(x => x === i).length, 0), near = now.filter(x => x.p.id !== me && x.away === 1).map(x => x.p.name), who = p => p.id === me ? 'You' : p.name;
  const list = [...fresh].sort((x, y) => mine(y) - mine(x)), room = innerHeight < 640 ? 2 : 4;
  const top = first ? won.filter(x => x.bingo === won[0].bingo) : won, rest = won.filter(x => !top.includes(x)); // the prize goes beside whoever was first
  const news = won.length ? `<p class="big">${e(names(top.map(x => who(x.p))))} got bingo${rest.length ? ' first' : ''}!</p>${first && win('bingo') ? `<div class="won">${CUPPA}<b>${e(win('bingo'))}</b></div>` : ''}${rest.length ? `<p>${e(names(rest.map(x => who(x.p))))} got bingo too.</p>` : ''}`
    : `<p><b>${I && I.bingo === Infinity && I.away === 1 ? 'You need just 1 more for bingo!' : near.length ? `Watch out. ${e(names(near.slice(0, 2)))} ${near.length > 1 ? 'need' : 'needs'} just 1 more.` : I && I.bingo === Infinity ? `You need ${I.away} more for bingo.` : ''}</b></p>`;
  pop(`<div class="c"><h2>While you were away</h2><p>${stamps ? `You got ${stamps > 1 ? `${stamps} new stamps` : 'a new stamp'}!` : 'No stamps for you, but look who’s been busy.'}</p><ul class="news">${list.slice(0, room).map(i => `<li class="${mine(i) ? 'on' : ''}"><i></i><span><b>${e(A[i].name)}</b> ${e(A[i].text)}</span></li>`).join('')}</ul>${list.length > room ? `<p>and ${list.length - room} more</p>` : ''}${news}${B('tocard', 'See my card')}</div>`);
  if (stamps || won.length) confetti(won.length ? 40 : 12);
}
// ---- Predictions ----
// Three quick questions once the cards are out. They pop up once by themselves, then live under Ask Doreen.
const myGuess = () => G.guesses?.[meId()] || {}, toGuess = () => here().mine[meId()] && !over() ? GUESSES.filter(([q]) => !myGuess()[q] && !closed(G, q)) : [];
const choice = v => { const g = goals()[v]; return g ? `<small>${e(g.name)}</small>${e(g.text)}` : ''; };
function askNext() {
  const T = toGuess(); if (!T.length) return results();
  const [q, t] = T[0], O = options(G, q), n = Object.keys(myGuess()).length;
  pop(`<div class="c">${n + T.length > 1 ? `<small>${n + 1} of ${n + T.length}</small>` : ''}<h2>${t}</h2><div class="picks">${O.map(v => `<button class="q" data-a="guess" data-v="${q}:${v}"><span>${choice(v)}</span></button>`).join('')}</div>${B('notnow', 'Not now', 'txt')}</div>`);
}
function results() {
  const V = Object.values(G.guesses || {});
  pop(`<div class="c"><h2>Predictions</h2><ul class="calls">${GUESSES.map(([q, , t]) => {
    const n = {}; for (const g of V) if (g[q] && choice(g[q])) n[g[q]] = (n[g[q]] || 0) + 1;
    const all = Object.values(n).reduce((x, y) => x + y, 0), top = Math.max(0, ...Object.values(n)), L = Object.keys(n).filter(v => n[v] === top), my = myGuess()[q];
    const what = !all ? 'No votes yet' : L.length > 1 && !L.includes(my) || L.length > 2 ? 'It’s a tie' : L.length > 1 ? choice(my) : choice(L[0]);
    const end = L.length === 1 && G.wins[L[0]] ? 'It’s done!' : closed(G, q) ? 'Voting’s closed' : '';
    return `<li><small>${t}</small><b>${what}</b><small>${all ? `${L.length > 1 ? `Tied on ${top}` : `${top} of ${all}`} ${all === 1 || L.length > 1 && top === 1 ? 'vote' : 'votes'}` : ''}${end ? `${all ? ' · ' : ''}<b>${end}</b>` : ''}</small></li>`;
  }).join('')}</ul>${OK}</div>`);
}
// A bonus came true, or you got a line: a new look for your card. Offered once, then it's in the menu.
const whenClear = f => $('dlg').open ? $('dlg').addEventListener('close', () => setTimeout(whenClear, 300, f), { once: true }) : f();
function perk() {
  if (!G || document.hidden || !opened() || here().luck !== dealId() || !canLook()) return; const p = G.players.find(p => p.id === meId()), n = earned(G, p);
  if (spare(p) < 1 || n <= (here().styled || 0)) return; here().styled = n; keep(); act.look('new'); confetti(20);
}
// One thing at a time: the result of the year, or what you missed, or the questions.
function greet() {
  if (!G || document.hidden) return; const id = G.deal && dealId();
  if (opened() && over() && here().ended !== id && !$('dlg').open) {
    here().ended = id; keep(); caughtUp(); wasAway = false;
    pop(`<div class="c">${balls}<h1>That’s ${G.year} done!</h1><p class="big">${e(victor())}</p><p>${closest(G).length ? 'Nobody got a line, so closest wins.' : 'First to get bingo.'}</p>${win('bingo') ? `<div class="won">${CUPPA}<b>${e(win('bingo'))}</b></div>` : ''}${OK}</div>`); return confetti(40);
  }
  roundup(); whenClear(perk);
  if (opened() && here().luck === id && !$('dlg').open && here().asked !== id && toGuess().length) { here().asked = id; keep(); askNext(); }
}

async function comeBack() { // back from another app: get the latest, then say what changed
  try { const r = await fetch('/api/g/' + code); if (r.ok) got(await r.json()); } catch { return; }
  greet();
}

function got(s) {
  skew = s.now - Date.now(); delete s.now;
  if (JSON.stringify(s) === JSON.stringify(G)) return;
  const old = G; G = s; document.title = `${G.name} · New Year, New Bingo`; keep();
  dabs = new Set(old?.deal && s.deal ? Object.keys(s.wins).filter(i => !old.wins[i]) : []);
  const dealt = old && !old.deal && s.deal; if (dealt && $('ef')) shut(); if (dealt && PLAY.includes(view)) pop(`<div class="c">${balls}<h2>The cards are out!</h2>${B('tocard', 'Open mine')}</div>`);
  draw(); dabs.clear();
  if (dealt) confetti(40);
  if (old?.deal && s.deal && !sealing) { const n = s.players.filter(p => p.late && p.id !== meId() && !old.players.some(o => o.id === p.id)); if (n.length) msg(`${names(n.map(p => p.name))} joined!`); }
  if (!old?.deal || !s.deal || JSON.stringify(old.deal) !== JSON.stringify(s.deal)) return;
  if (wasAway || document.hidden) return; // the round-up will cover it
  caughtUp();
  const fresh = Object.keys(s.wins).filter(i => !old.wins[i]); if (!fresh.length) return;
  const st = w => G.players.map(p => stat(p, G.deal, w)), b = st(old.wins), a = st(s.wins), who = f => a.filter((x, i) => f(x, b[i])).map(x => x.p.name), g = goals()[fresh[0]];
  const line = who((x, y) => x.bingo < Infinity && y.bingo === Infinity), full = who((x, y) => x.full && !y.full), luck = G.players.filter(p => fresh.includes(G.deal.fortunes[p.id])).map(p => p.name);
  if (line.length || full.length) { const k = full.length ? full : line; pop(`<div class="c">${balls}<h1>${full.length ? 'Full house!' : 'Bingo!'}</h1><p class="big">${e(names(k))}</p><p>${e(g.name)}: ${e(g.text)}</p>${win('bingo') && !b.some(x => x.bingo < Infinity) && line.length ? `<div class="won">${CUPPA}<b>${e(win('bingo'))}</b></div>` : ''}${OK}</div>`); confetti(40); }
  else if (luck.length && win('fortune') && !Object.values(G.deal.fortunes).some(i => old.wins[i])) { pop(`<div class="c"><h2>Lucky square!</h2><p class="big">${e(names(luck))}</p><p>${e(g.name)}: ${e(g.text)}</p><div class="won">${CUPPA}<b>${e(win('fortune'))}</b></div>${OK}</div>`); confetti(40); }
  else msg(luck.length ? `★ ${names(luck)}’s lucky square came true!` : `${extras(meId()).includes(g.id) ? 'Bonus! ' : has(meId(), g.id) ? 'Stamp! ' : ''}${g.name} did it: ${g.text}`);
  setTimeout(whenClear, 1500, perk);
}
function confetti(n) { if (!calm()) for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#a3202f', '#dba94a', '#0e5c5e', '#fffaf0'][i % 4]};animation-delay:${Math.random() * .8}s`; ($('dlg').open ? $('dlg') : document.body).append(c); setTimeout(() => c.remove(), 4000); } }

// ---- The menu: everything you hardly ever need ----
const menu = () => pop(`<div class="menu">${allGames().length > 1 ? B('games', 'Switch game', 'q') : B('home', 'Main screen', 'q')}${B('invite', 'Invite friends', 'q')}${B('prizes', 'Prizes', 'q')}${!G.deal && here().mine[meId()] ? B('edit', 'Edit my list', 'q') : ''}${B('how', 'How to play', 'q')}${here().twin && here().twin === meId() && !here().mine[meId()] ? B('notme', `I’m not ${e(myName())}`, 'q') : ''}${canLook() ? B('look', 'Change my card', 'q') : ''}${G.deal && meId() ? B('bath', 'Keith’s bathroom', 'q') : ''}${isApp() ? '' : B('getapp', 'Get the app', 'q')}${host() ? B('hosting', 'Host settings', 'q') : ''}${B('shut', 'Close')}</div>`);
const hosting = () => pop(`<h2>Host settings</h2><div class="menu">${B('rename', 'Change the name', 'q')}${G.deal ? (over() ? '' : `<div class="step"><span>Let latecomers in<small>${G.open ? `Same link. They write ${late(G)} and get a card.` : 'Nobody else’s card changes.'}</small></span><div class="yn">${[['Yes', 1], ['No', 0]].map(([t, v]) => `<button data-a="door" data-v="${v}" aria-pressed="${!!G.open === !!v}">${t}</button>`).join('')}</div></div>`) + B('again', 'Reopen the room<small>Back to waiting, then deal new cards.</small>', 'q') : `<div class="step"><span>Resolutions each</span><button data-a="per" data-v="-1" aria-label="Fewer" ${G.per <= 3 ? 'disabled' : ''}>−</button><b>${G.per}</b><button data-a="per" data-v="1" aria-label="More" ${G.per >= 8 ? 'disabled' : ''}>+</button></div><div class="step"><span>Fewest people<small>3 is best</small></span><button data-a="min" data-v="-1" aria-label="Fewer" ${G.min <= 2 ? 'disabled' : ''}>−</button><b>${G.min}</b><button data-a="min" data-v="1" aria-label="More" ${G.min >= 10 ? 'disabled' : ''}>+</button></div>${pretend() ? B('pretend', 'Add a pretend friend', 'q') : ''}${G.players.length ? B('people', 'Remove someone', 'q') : ''}${!enough(G) ? '' : B('deal', soon() ? 'Deal the cards now' : 'Deal the cards', 'q')}`}${B('hostlink', 'Use another phone<small>Do this now, in case you lose this phone.</small>', 'q')}${B('del', 'Delete this game', 'q')}${B('shut', 'Close')}</div>`);
const prizes = () => { const C = G.deal ? champions(G, over()) : {}, won = k => C[k]?.length ? `<small class="champ">${k === 'hero' && !over() ? 'Ahead so far' : 'Won by'}: <b>${e(names(C[k].map(p => p.id === meId() ? 'you' : p.name)))}</b></small>` : ''; pop(`<h2>Prizes</h2><div class="menu">${Object.entries(PRIZES).map(([k, [t]]) => `<${host() ? `button data-a="prize" data-v="${k}"` : 'div'} class="pz"><small>${t}</small><b>${e(G.prizes[k] || (host() ? 'Tap to choose' : 'Nothing yet'))}</b>${won(k)}</${host() ? 'button' : 'div'}>`).join('')}${B('shut', 'Close')}</div>`); };

let lastHi = '', seen = new Set();
const vid = load('rb-vid', null) || Math.random().toString(36).slice(2, 12); store('rb-vid', vid);
const shout = m => ws?.readyState === 1 && ws.send(JSON.stringify(m));
function hi() { const n = myName(); if (!n || !G) return; const m = { t: 'hi', v: vid, name: n, pids: G.players.filter(p => here().mine[p.id] || p.id === here().twin).map(p => p.id), st: draft ? 'writing' : 'looking', n: draft ? wrote() : 0 }, j = JSON.stringify(m); if (j !== lastHi && shout(m) !== false) lastHi = j; }
function live(m) {
  if (m.t === 'gone') return gone();
  if (m.t === 'here') { const first = !people; people = m.people; for (const p of people) if (!seen.has(p.v)) { seen.add(p.v); if (!first && p.v !== vid && !draft) msg(`${p.name} is here!`); } room(); if (!spin) paintWheel(); }
  if (m.t === 'spin') { spin = { ...m, from: angle, to: target(angle, m.win, m.names.length, m.r), at: performance.now(), done: false }; said = { q: WHO[Math.max(0, Math.floor(m.q * 1.5 * WHO.length - WHO.length / 2))], who: null }; paintWheel(); if (view !== 'wheel' && !draft) msg(`${m.by} is spinning the wheel.`); requestAnimationFrame(turning); }
}

const SHARE = '<svg viewBox="0 0 24 24" class="ico" aria-label="Share"><path d="M12 15V3m-4 4l4-4 4 4M7 10H5v11h14V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const act = {
  async getapp() {
    if (installer) { shut(); const i = installer; installer = null; i.prompt(); return; }
    const L = iPhone ? [`Tap Share ${SHARE} in Safari. It might be behind the ••• button.`, 'Tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'] : ['Open your browser’s menu, usually ⋮ in the corner.', 'Tap <b>Add to Home screen</b> or <b>Install</b>.'];
    pop(`<div class="c"><img class="appicon" src="/icon-192.png" alt="" width="84" height="84"><h2>Get the app</h2><ol class="how">${L.map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('')}</ol>${OK}</div>`);
    if (iPhone && Object.keys(groups).length) { history.replaceState(history.state, '', location.pathname + '#app=' + packed()); $('dlg').addEventListener('close', () => history.replaceState(history.state, '', location.pathname), { once: true }); }
  },
  // Her life story, a pop-up at a time. The last one leads to the hidden game.
  story(v) { const i = +v || 0, [t, w, art] = STORY[i], last = i === STORY.length - 1; pop(`<div class="c"><div class="pic">${{ head, cat: thing(LOST[4][1]), ball: thing(LOST[7][1]), keys: thing(LOST[2][1]), keith }[art]}</div><h2>${t}</h2><p>${w}</p>${art === 'keys' && found.length ? `<p><b>You’ve found ${found.length} of ${EGGS.length} so far.</b></p>` : ''}${art === 'keys' && G && myName() && !draft ? B('hunting', 'Help me look', 'q') : ''}${last ? (G && meId() ? B('bath', 'See the bathroom') : '') + (G && myName() && !draft ? B('trial', 'Put him on trial', 'q') : '') : B('story', 'Go on…', '', i + 1)}${B('shut', 'Close', 'txt')}</div>`); },
  trial() { shut(); court = null; from = 'play'; view = 'trial'; draw(); },
  funfact() { pop(`<div class="c"><div class="pic">${head}</div><h2>${FACTS[deck[0]][0]}</h2><p class="ff">${FACTS[deck[0]][1]}</p>${B('shut', 'Ooh')}${B('funfact', 'Another one', 'txt')}</div>`); deck.push(deck.shift()); },
  shut, how, menu, prizes, hosting,
  start() { setup = { i: 0 }; atHome(); },
  stepback() { setup[STEPS[setup.i][0]] = $('nm').value; if (setup.i) setup.i--; else setup = null; atHome(); },
  skip() { setup.prize = ''; setup.i++; atHome(); }, prizeidea() { $('nm').value = pick(PRIZES.bingo[1].filter(x => x !== $('nm').value)); $('nm').focus(); },
  rename: () => pop(`<form id="rf"><h2><label for="rn">What’s your bingo called?</label></h2><input id="rn" maxlength="40" autocomplete="off" value="${e(G.name)}"><button>Save</button></form>`),
  del: () => pop(`<h2>Delete ${e(G.name)}?</h2><p>It goes for everyone, for good.</p>${B('del2', 'Delete it')}${NO}`),
  async del2() { if (await post('/api/g/' + code, { op: 'delete', host: host() })) gone(); },
  met() { met = true; store('rb-met', true); G ? draw() : atHome(); },
  apage(v) { page = Math.max(0, page + +v); adminPage(); }, adel: c => pop(`<h2>Delete ${e(games.find(g => g.code === c).name)}?</h2><p>It goes for everyone, for good.</p>${B('adel2', 'Delete it', '', c)}${NO}`), async adel2(c) { shut(); await admin('delete', c); },
  lucky() { lucky = pick([...ARCANA.keys()]); draw(); confetti(12); }, seen() { here().luck = dealId(); lucky = null; keep(); draw(); },
  wonder(v) { shut(); newOrb(v); from = 'card'; view = 'orb'; draw(); },
  hunting() { shut(); hunt = null; from = 'play'; view = 'find'; draw(); },
  home: () => location.href = '/',
  games(v) {
    if (v) return v === code ? shut() : location.href = '/g/' + v;
    pop(`<h2>${code ? 'Switch game' : 'My games'}</h2><div class="menu">${allGames().map(([c, g]) => `<button class="q${c === code ? ' now' : ''}" data-a="games" data-v="${c}">${e(g.name)}<small>${c === code ? 'You’re here' : e(g.year)}</small></button>`).join('')}${code ? B('home', 'Main screen', 'q') : ''}${B('shut', 'Close')}</div>`);
  },
  go(v) { from = 'play'; if (!PLAY.includes(v) || v === 'play') { hunt = court = orb = cup = cards = null; } if (v === 'card') who = null; view = v; draw(); },
  tocard() { shut(); view = 'card'; who = null; draw(); },
  prev() { hold(-1); draw(); }, idea() { $('g').value = pick(IDEAS.filter(x => !draft.goals.includes(x))); hold(); hi(); $('g').focus(); },
  swap: v => pop(`<form id="sf" data-g="${v}"><h2><label for="st">In ${e(G.year)} I will…</label></h2><p>Doreen wrote “${e(goals()[v].text)}”. You can only swap it once.</p><input id="st" maxlength="70" autocomplete="off" placeholder="${pick(HINTS)}"><button>Swap it</button><button type="button" class="txt" data-a="shut">Cancel</button></form>`),
  invite() {
    const words = `Come and play ${G.name}! It’s New Year’s resolution bingo. ${link}`;
    pop(`<div class="c"><h2>Invite friends</h2><p>Send them this link.</p><input id="link" readonly aria-label="Your invite link" value="${link}"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(words)}" target="_blank" rel="noopener">Send on WhatsApp</a>${B('copylink', 'Copy the link', 'q')}${navigator.share ? B('sharelink', 'More ways to send', 'q') : ''}${B('shut', 'Close', 'txt')}</div>`);
  },
  async copylink() { const ok = await copy(link), b = document.querySelector('[data-a=copylink]'); if (b) b.textContent = ok ? 'Copied! Now paste it' : 'Hold the link to copy it'; },
  async sharelink() { try { await navigator.share({ url: link }); } catch (x) { if (x.name !== 'AbortError') act.copylink(); } },
  deal() { if (!soon()) return act.deal2(); pop(`<h2>Deal the cards now?</h2><p>Nobody else can join after this. Leave it and I’ll do it ${atTime()}.</p>${B('deal2', 'Deal now')}${NO}`); },
  async deal2() { shut(); await send('deal'); },
  async pretend() { const n = pretend(); if (n && await send('seal', { name: n, goals: PRETEND[n].slice(0, G.per) })) { shut(); msg(`${n} is in!`); } },
  async edit() { const id = meId(), r = await send('mine', { id, token: here().mine[id] }); if (r) { shut(); list = r.goals.map(g => g.text); view = 'edit'; draw(); } },
  begin() { delete here().fresh; keep(); draw(); },
  change: i => pop(`<form id="ef" data-i="${i}"><h2><label for="ei">In ${e(G.year)} I will…</label></h2><input id="ei" maxlength="70" autocomplete="off" placeholder="${HINTS[i]}" value="${e(list[i])}"><button>Save</button><button type="button" class="txt" data-a="shut">Cancel</button></form>`),
  async min(v) { if (await send('min', { min: G.min + +v })) G.deal ? shut() : hosting(); },
  egg(k) {
    const x = EGGS.find(x => x[0] === k); if (!x || found.includes(k)) return;
    found.push(k); store('rb-found', found); $('egg').innerHTML = ''; hide(); msg(`${x[2]} ${found.length} of ${EGGS.length}.`);
    if (found.length === EGGS.length) setTimeout(() => confetti(40) || pop(`<div class="c"><div class="gcard">${geraldCard}</div><h2>You found the lot!</h2><p>Gerald likes you. He doesn’t like anyone. Your stamps are now his gold paw prints.</p>${OK}</div>`), 2500);
  },
  guesses: askNext, notnow: shut,
  async guess(v) { const [q, x] = v.split(':'); if (await send('guess', { id: meId(), token: here().mine[meId()], q, v: x })) { askNext(); if (!toGuess().length) confetti(12); } else if (closed(G, q)) askNext(); },
  bath(stamped) { // `stamped` is what to say first when you've just done one
    const { n, all, has } = fittings(), next = typeof stamped === 'string' && stamped && BATH[n + 1];
    pop(`<div class="c">${next ? `<h2>Well done!</h2><p>${e(stamped)}</p>` : `<h2>${all ? 'He’s finished it!' : 'Keith’s bathroom'}</h2>`}<div id="room">${bathroom(has, null, next?.[0])}</div><p id="say">${next ? `<b>${all ? 'Keith’s finished his bathroom! Gerald’s moved in.' : `Keith’s bathroom has ${next[1]} now. Tap it!`}</b>` : all ? 'Only took him since 2011. Gerald’s moved in.' : 'Do a resolution and he gets something new.'}</p>${B('shut', 'Close')}</div>`);
  },
  fitting(k) {
    const off = $('room').querySelector(`[data-v=${k}]`).classList.contains('go'); $('room').innerHTML = bathroom(fittings().has, off ? null : k);
    $('say').textContent = k === 'gerald' ? 'He’s not getting out.' : BATH.find(b => b[0] === k)[2]; $('room').querySelector(`[data-v=${k}]`).focus({ preventScroll: true });
  },
  everyone() { const C = crowd(); pop(`<h2>${C.length} people</h2><ul class="all10">${C.map(c => `<li><b>${e(c.name)}</b><span>${c.in ? 'Done' : `${Math.min(c.n, G.per)} of ${G.per}`}</span></li>`).join('')}</ul>${OK}`); },
  gerald: () => msg(pick(['Gerald nods at you.', 'Gerald doesn’t do autographs.', 'Purr.', 'Gerald knows what you did.', 'Gerald would like some ham.'])),
  async per(v) { if (await send('per', { per: G.per + +v })) hosting(); },
  people: () => pop(`<h2>Remove someone</h2><div class="menu">${G.players.map(p => B('remove', e(p.name), 'q', p.id)).join('')}${B('shut', 'Close')}</div>`),
  remove: v => pop(`<h2>Remove ${e(G.players.find(p => p.id === v)?.name)}?</h2>${B('remove2', 'Remove', '', v)}${NO}`),
  async remove2(v) { shut(); const mine = here().mine[v]; if (await send('remove', { id: v, token: mine })) { delete here().mine[v]; keep(); draw(); } },
  async door(v) { if (!!G.open === (v === '1') || await send('door', { open: v === '1' })) hosting(); },
  notme() { const h = here(); for (const k of ['twin', 'name2', 'opened', 'luck', 'known', 'asked', 'ended', 'styled', 'read']) delete h[k]; who = null; view = ''; keep(); shut(); draw(); },
  again: () => pop(`<h2>Reopen the room?</h2><p>Everyone goes back to the waiting room and more people can join. When you’re ready, deal new cards.</p><p>The cards you have now will go. Anything already done stays done.</p>${B('again2', 'Yes, reopen it')}${NO}`), async again2() { shut(); view = ''; await send('reopen'); },
  hostlink: () => copy(`${link}#host=${host()}`).then(ok => ok ? msg('Copied. Send it to yourself, nobody else.') : pop(`<h2>Copy this</h2><p>Send it to yourself, nobody else.</p><p class="sel">${link}#host=${host()}</p>${OK}`)),
  prize: k => pop(`<form id="pf" data-k="${k}"><h2><label for="pz">${PRIZES[k][0]}</label></h2><input id="pz" maxlength="120" autocomplete="off" placeholder="They win…" value="${e(G.prizes[k])}"><button>Save</button><button type="button" class="txt" data-a="pidea" data-v="${k}">Give me an idea</button></form>`), pidea(k) { $('pz').value = pick(PRIZES[k][1].filter(x => x !== $('pz').value)); },
  who(v) { who = v; draw(); },
  async open() { if (tearing) return; tearing = true; document.querySelector('.pack')?.classList.add('tear'); await new Promise(r => setTimeout(r, calm() ? 0 : 900)); tearing = false; here().opened = dealId(); caughtUp(); who = meId(); keep(); draw(); },
  look(v) {
    const p = G.players.find(p => p.id === meId()), fresh = v === 'new', more = spare(p) > 0, L = Object.entries(LOOKS).filter(([k]) => more || p.looks?.includes(k));
    pop(`<div class="c"><h2>${!fresh ? 'Change my card' : bonuses(G, p) ? 'Your bonus came true!' : 'You got a line!'}</h2><p>${more ? `Pick a${p.looks?.length ? 'nother' : ''} new look for your card.` : 'Each bonus that comes true gets you another.'}</p><div class="looks">${L.map(([k, [t]]) => `<button class="q" data-a="look1" data-v="${k}"${p.look === k ? ' aria-pressed="true"' : ''}><span class="mini l-${k}" aria-hidden="true"><i class="sq"></i><i class="sq on"></i><i class="sq on"></i><i class="sq"></i></span>${t}</button>`).join('')}</div>${p.look && !fresh ? B('look1', 'Back to normal', 'txt') : B('nolook', 'Not now', 'txt')}</div>`);
  },
  async look1(v) { const id = meId(); if (!await send('look', { id, token: here().mine[id], look: v })) return; shut(); view = 'card'; who = id; draw(); if (v) { msg(LOOKS[v][1]); confetti(12); } },
  nolook() { shut(); msg('It’s in the menu if you change your mind.'); },
  book(v) {
    const n = open1(), i = Math.min(n - 1, v === '' || v === undefined ? (unread() ? here().read || 0 : 0) : +v); if (n < 1) return; here().read = Math.max(here().read || 0, i + 1); keep();
    const more = i + 1 < n; pop(`<div class="c"><div class="pic">${BOOK}</div><small>Page ${i + 1} of ${SECRETS.length}</small><h2>${SECRETS[i][0]}</h2><p>${SECRETS[i][1]}</p>${more ? B('book', 'Next page', '', i + 1) : ''}<div class="pair">${B('diary', 'Peek at my diary', 'txt', i)}${B('shut', 'Close', 'txt')}</div></div>`); draw();
  },
  diary(v) { const [, , when, t] = SECRETS[v]; if (+v >= open1()) return; pop(`<div class="c diary"><small>${when}</small><p>${t}</p>${B('book', 'Back to the book', '', v)}</div>`); },
  bonuses(v) { const A = goals(); pop(`<h2>Bonuses</h2><p>From people who joined late.</p><ul class="news long">${extras(v).map(i => `<li class="${G.wins[i] ? 'on' : ''}"><i></i><span><b>${e(A[i].name)}</b> ${e(A[i].text)}</span></li>`).join('')}</ul>${OK}`); },
  sq(v) { const g = goals()[v], w = G.wins[v], gold = G.deal.fortunes[who] === v, i = g.pid === meId(); pop(`<div class="c"><small>${e(g.name)} will</small><h2>${e(g.text)}</h2>${gold ? '<p>★ Your lucky square</p>' : ''}${w ? '<p><b>Done!</b></p>' : early() || i || PRETEND[g.name] ? '' : `<p>When ${e(g.name)} does it, you get a ${extras(who).includes(v) ? 'bonus stamp, and a new look for your card. It doesn’t count towards bingo' : 'stamp'}.</p>`}${!early() && (i || PRETEND[g.name]) ? B('mark', w ? 'Not done after all' : i ? 'I did it!' : 'They did it!', w ? 'q' : '', v) : ''}${w ? '' : B('wonder', i ? 'Will I do it?' : 'Will they do it?', 'q', v)}${B('shut', 'Close', 'txt')}</div>`); },
  // You tick your own, and it lands on whoever has it on their card.
  async mark(v) {
    shut(); const done = !G.wins[v]; if (!await send('mark', { goal: v, done }) || !done || $('dlg').open || goals()[v]?.pid !== meId()) return;
    const on = G.players.filter(p => p.id !== meId() && has(p.id, v)).map(p => p.name);
    act.bath(on.length ? `Stamped on ${on.length > 3 ? `${on.length} cards` : `${names(on)}’s card${on.length > 1 ? 's' : ''}`}.` : 'It’s not on anyone’s card, but it still counts.'); confetti(12);
  },
  spin: () => $('spinbtn')?.disabled || shout({ t: 'spin' }),
  flip() { if (cards.up) return; cards.up = flipped = true; draw(); flipped = false; }, nextcard() { if (cards.i < 2) { cards.i++; cards.up = false; } else cards = null; draw(); },
  wipe() { orb.done = true; draw(); }, reorb() { newOrb(); draw(); },
  pour(v) { cup = brew(+v, here().cups); draw(); }, sip: drink, swirl: settle, recup() { cup = null; draw(); },
  grab(v) { const h = hunt, s = h.spots[v]; h.bad = undefined; if (h.got < 5 && s.l === h.want[h.got]) { h.got++; h.at = Date.now(); h.told = false; } else h.bad = +v; draw(); h.bad = undefined; },
  onhead() { if (hunt.got < 5) return; hunt.end = Date.now(); draw(); confetti(20); }, hunt() { hunt = null; draw(); },
  court() { court = null; draw(); },
  judge(v) { if (Date.now() - (court.t || 0) < 400) return; court.t = Date.now(); court.g += +v; court.i++; draw(); }
};
// The phone's own Back button goes back a step in the game, rather than leaving it.
const deep = () => $('dlg').open || setup || G && !naming() && (draft && draft.i > 0 || PLAY.includes(view) && (view !== 'play' || !G.deal) || view === 'edit');
const guard = () => { if (deep() && !history.state?.in) history.pushState({ in: 1 }, ''); };
addEventListener('popstate', () => {
  if ($('dlg').open) shut(); else if (setup) act.stepback(); else if (deep()) { if (draft) act.prev(); else act.go(view === 'play' || view === 'edit' ? '' : from); }
  guard();
});
const busy = new Set();
document.addEventListener('click', async ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const k = b.dataset.a + b.dataset.v; if (busy.has(k)) return; busy.add(k); try { await act[b.dataset.a](b.dataset.v); } finally { busy.delete(k); guard(); } });
$('dlg').addEventListener('click', ev => { if (ev.target === $('dlg')) shut(); }); // tap outside to close
const shake = el => { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); el.focus(); };
document.addEventListener('submit', async ev => {
  ev.preventDefault(); setTimeout(guard); const id = ev.target.id, n = $('nm')?.value.trim().replace(/\s+/g, ' ');
  if (id === 'pf') { if (await send('prize', { key: ev.target.dataset.k, text: $('pz').value })) prizes(); return; }
  if (id === 'w') { if (!$('g').value.trim()) return shake($('g')); hold(); hi(); if (draft.i + 1 < want()) { hold(1); return draw(); } const gap = [...Array(want()).keys()].find(i => !draft.goals[i]?.trim()); if (gap !== undefined) { draft.i = gap; return draw(); } return seal(); }
  if (id === 'sf') { const t = $('st').value.trim().replace(/\s+/g, ' '); if (!t) return shake($('st')); if (busy.has('sf')) return; busy.add('sf'); try { const me = meId(); if (await send('swap', { id: me, token: here().mine[me], goal: ev.target.dataset.g, text: t })) { shut(); msg('Swapped. It’s changed on your friends’ cards too.'); } } finally { busy.delete('sf'); } return; }
  if (id === 'ef') { const t = $('ei').value.trim().replace(/\s+/g, ' '); if (!t) return shake($('ei')); if (busy.has('ef')) return; busy.add('ef'); try { await change(+ev.target.dataset.i, t); } finally { busy.delete('ef'); } return; }
  if (id === 'rf') { if (await send('rename', { name: $('rn').value })) shut(); return; }
  if (id === 'start' && STEPS[setup.i][0] !== 'me') { if (!n && !setup.i) return shake($('nm')); setup[STEPS[setup.i][0]] = n; setup.i++; return atHome(); }
  if (!n) return shake($('nm'));
  if (id === 'join') {
    const p = G.players.find(p => p.name.toLowerCase() === n.toLowerCase());
    if (p) return pop(`<h2>There’s already a ${e(p.name)}. Is that you?</h2>${B('isme', 'Yes, that’s me', '', p.id)}${B('shut', 'No, I’ll change my name', 'q')}`);
    here().name2 = n; keep(); return draw();
  }
  if (busy.has('start')) return; busy.add('start'); const y = defaultYear(), { name, prize } = setup, r = await post('/api/groups', { name, year: y, closes: +new Date(y, 0, 1) }); busy.delete('start');
  if (r) { if (prize) await post('/api/g/' + r.code, { op: 'prize', host: r.host, key: 'bingo', text: prize }); groups[r.code] = { name, year: y, host: r.host, mine: {}, name2: n, fresh: true }; store('rb-groups', groups); location.href = '/g/' + r.code; }
});
act.isme = v => { shut(); here().twin = v; here().name2 = G.players.find(p => p.id === v).name; keep(); draw(); };
document.addEventListener('input', () => { if (draft && $('g')) { hold(); hi(); } });
const sorry = (t, h = 'Can’t find that game') => { $('app').innerHTML = told(`<h1>${h}</h1><p>${e(t)}</p>`, `<div class="tarot">${back}</div>`, '<a class="btn" href="/">Start again</a>'); };

// The host deleted it: forget it on this phone too.
function gone() { delete groups[code]; store('rb-groups', groups); dead = true; ws?.close(); clearTimeout(timer); G = null; draft = null; shut(); $('nav').hidden = $('last').hidden = true; $('bar').innerHTML = '<a class="logo" href="/">New Year, New Bingo</a>'; sorry('It’s been deleted.', 'That game’s gone'); }
// The owner's page. The key comes in the link once, then stays on this phone.
let games = null, page = 0;
async function admin(op, c) {
  const h = location.hash.match(/^#([2-9a-z]{32})$/); if (h) { store('rb-admin', h[1]); history.replaceState(null, '', '/admin'); }
  const r = await post('/api/admin', { key: load('rb-admin', ''), op, code: c }); if (!r) return games || sorry('Open it with your private link.', 'This page is locked');
  games = r.games; if (c) { delete groups[c]; store('rb-groups', groups); } adminPage();
}
function adminPage() {
  const n = 5, last = Math.max(0, Math.ceil(games.length / n) - 1); page = Math.min(page, last);
  $('app').innerHTML = told(`<h1>${games.length ? `${games.length} game${games.length > 1 ? 's' : ''}` : 'No games'}</h1><p>Only you can see this page.</p>`, `<ul class="ticks all">${games.slice(page * n, page * n + n).map(g => `<li><a href="/g/${g.code}"><b>${e(g.name)}</b><small>${e(g.year)}, ${g.players} player${g.players === 1 ? '' : 's'}</small></a><button data-a="adel" data-v="${g.code}">Delete</button></li>`).join('')}</ul>`, last ? `<div class="pair">${B('apage', 'Newer', 'q', -1)}${B('apage', 'Older', 'q', 1)}</div>` : '');
}
let timer, beat, dead = false;
function connect() {
  clearTimeout(timer);
  if (dead || ws && ws.readyState < 2) return;
  const s = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/g/${code}/ws`);
  let alive = Date.now(); clearInterval(beat);
  beat = setInterval(() => { if (Date.now() - alive > 70000) return s.close(); if (s.readyState === 1) s.send('ping'); }, 30000);
  s.onmessage = m => { alive = Date.now(); tries = 0; if (m.data === 'pong') return; const j = JSON.parse(m.data); if (j.t) return live(j); got(j); hi(); };
  let opened = false;
  s.onopen = () => { opened = true; lastHi = ''; hi(); };
  s.onclose = () => { if (!opened && !dead) fetch('/api/g/' + code).then(r => r.status === 404 && gone()).catch(() => { }); if (ws === s && !dead) { ws = null; timer = setTimeout(connect, Math.min(30000, 1000 * 2 ** tries++)); } };
}
$('gerald').innerHTML = strut;
// Once you've found everything, Gerald strolls along the lights now and then, and your stamps are his.
const stroll = () => { if (found.length < EGGS.length || document.hidden || calm()) return; const c = $('gerald'); c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); };
$('gerald').addEventListener('animationend', ev => { if (ev.target === $('gerald')) ev.target.hidden = true; });
setTimeout(stroll, 3000); setInterval(stroll, 60000);
if (!code) {
  if (location.pathname === '/admin') admin(); else if (location.pathname !== '/') sorry('That page doesn’t exist.');
  else { atHome(); Promise.all(Object.keys(groups).map(c => fetch('/api/g/' + c).then(r => { if (r.status === 404) delete groups[c]; else if (!r.ok) return; else return r.json().then(j => { groups[c].name = j.name; }); }).catch(() => { }))).then(() => { store('rb-groups', groups); if (!setup) atHome(); }); } // drop deleted games
}
else try {
  const r = await fetch('/api/g/' + code), j = await r.json();
  if (r.ok) { const n = here().name2?.toLowerCase(), p = j.players.find(p => p.name.toLowerCase() === n); if (p && !here().mine[p.id]) here().twin = p.id; got(j); connect(); greet(); document.addEventListener('visibilitychange', () => { if (document.hidden) wasAway = true; else { connect(); comeBack(); } }); } else { if (r.status === 404) { delete groups[code]; store('rb-groups', groups); } sorry('Check you’ve got the whole link.'); }
} catch (x) { console.error(x); sorry('No signal. Try again in a minute.'); }
