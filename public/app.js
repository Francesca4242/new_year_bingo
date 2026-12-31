import { shuffle, stat, defaultYear, smallestPool, wheelNames } from './game.js';
import { hero, doreen, head, back, face, ARCANA } from './tarot.js';
import { TEAS, SIPS, SHAPES, brew, paint } from './tea.js';
import { VISIONS, LOST, CLUTTER, CHARGES, SENTENCES, thing, newHunt, keith } from './games.js';
import { LODGERS, pick, TOPICS, SPOTS, READINGS, VERDICTS, SEALED, UNDO, SHUFFLE, EMPTY, REACT, WON, CALLS, FACTS, WHO, HINTS, ARRIVE, LEFT } from './doreen.js';
import { wheelSvg, wheelFrame, target, ease, SPIN_MS } from './wheel.js';
window.started = true; // tells boot.js all the files arrived
try { sessionStorage.removeItem('rb-retry'); } catch { }
const $ = i => document.getElementById(i), e = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

const IDEAS = ['Run 5k without stopping or crying', 'Read 12 books, big print allowed', 'Cook a proper three-course dinner for friends', 'Go to a country I’ve never been to', 'Swim in the sea, UK, no wetsuit', 'A whole month with no takeaway', 'Finally go to the dentist', 'See a sunrise on purpose', 'Finish the online course I paid for', 'Host a dinner party', 'Go to a gig on my own', 'Grow a vegetable and eat it', 'Beat a child at chess', 'Post ten actual letters', 'Learn one song on the ukulele', 'Put up the shelf', 'Try a sport I’ve never done', 'Delete 5,000 photos', 'Use the bread maker', 'Learn to do a cartwheel'];
const PRIZES = {
  bingo: ['First bingo', 'First one to get a line.', ['Picks the theme for next New Year’s Eve and doesn’t have to bring anything', 'Everyone else cooks them dinner', 'The ugliest ornament we can find in a charity shop. It has to go on display', 'The pot. Everyone chucks a fiver in tonight']],
  fortune: ['Best fortune', 'First one whose tarot fortune comes true.', ['Writes everyone one extra resolution next year, and they have to do it', 'Gets called “Your Mysticness” for all of January', 'Picks every film for a year and nobody can moan', 'A mystery present, wrapped tonight, probably from the kitchen', 'Someone has to sing to them on the group call']],
  hero: ['Resolution hero', 'Did the most of their own by the end of the year.', ['A toast and a short speech at midnight. Short', 'One favour from everybody, no questions asked', 'Whoever comes last makes them breakfast', 'Whoever comes last writes them an apology by hand', 'Picks the next day out, even if it’s the tram museum']]
};

const code = location.pathname.match(/^\/g\/([2-9a-z]{12})\/?$/)?.[1];
const link = `${location.origin}/g/${code}`;
let G = null, view = 'cards', who = null, turning = null, draft = null, ws, tries = 0;
// Saved on this phone: groups opened, host keys, and the keys of anyone who sealed resolutions here.
let groups = load('rb-groups', {});
const here = () => groups[code] ||= { mine: {} };
const keep = () => { if (G) Object.assign(here(), { name: G.name, year: G.year }); store('rb-groups', groups); };
const host = () => here().host;
if (code) {
  const h = location.hash.match(/^#host=([2-9a-z]{24})$/);
  if (h) { here().host = h[1]; keep(); history.replaceState(null, '', location.pathname); }
}
const goals = () => Object.fromEntries(G.players.flatMap(p => p.goals.map(g => [g.id, { ...g, pid: p.id, name: p.name, n: G.deal?.numbers[g.id] }])));
const stats = (w = G.wins) => G.players.map(p => stat(p, G.deal, w));

let mt; const msg = t => { $('msg').textContent = t; $('msg').hidden = false; clearTimeout(mt); mt = setTimeout(() => $('msg').hidden = true, 5000); };
const pop = h => { $('dlg').innerHTML = h; if (!$('dlg').open) $('dlg').showModal(); }, shut = () => $('dlg').open && $('dlg').close();
const X = '<button type="button" class="q" data-a="shut">Cancel</button>';
async function post(url, body) {
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json();
    if (!r.ok) { msg(j.error || 'That didn’t work. Try again.'); return null; }
    return j;
  } catch { msg('No connection. Try again in a moment.'); return null; }
}
const send = async (op, o = {}) => { const r = await post('/api/g/' + code, { op, host: host(), ...o }); if (r) got(r.state); return r; };
async function copy(t, ok = 'Copied. Paste it into your group chat.') { try { await navigator.clipboard.writeText(t); msg(ok); } catch { pop(`<h2>Copy this</h2><p style="white-space:pre-wrap;user-select:all;overflow-wrap:anywhere">${e(t)}</p><button data-a="shut">Close</button>`); } }

const prizes = L => `<h2 style="margin-top:36px">Prizes</h2><p>There are three, so you can’t all give up in February.</p><div class="pz">${Object.entries(PRIZES).map(([k, [t, d]]) => `<section class="pap"><h3>${t}</h3><p class="sm">${d}</p><p><b>${e(G.prizes[k] || 'Nothing yet. Tight.')}</b></p>${L ? `<p>${L[k].length ? (k === 'hero' ? 'Leading: ' : 'Won by ') + e(names(L[k].map(s => s.p.name))) : 'Nobody’s won it yet'}</p>` : ''}${host() ? `<button class="q" data-a="prize" data-v="${k}">${G.prizes[k] ? 'Change' : 'Choose a prize'}</button>` : ''}</section>`).join('')}</div>`;

// Works through a shuffled list, so no fact repeats until they have all been seen.
const today = `${new Date().getMonth() + 1}-${new Date().getDate()}`;
let deck = shuffle([...FACTS.keys()]).sort((a, b) => (FACTS[b][3] === today) - (FACTS[a][3] === today));
const factBody = () => { const [t, f, d] = FACTS[deck[0]]; return `<small>${t}</small><p class="say">${f}</p><p><i>Doreen says: ${d}</i></p>`; };
const facts = () => `<section class="pap facts"><h2>Doreen’s little book of facts</h2><div id="fact" aria-live="polite">${factBody()}</div><button class="q" data-a="fact">Tell me another</button></section>`;
// Countdown to midnight, on the server's clock so everyone's agrees.
let skew = 0, filled = false;
const left = () => G?.closes ? G.closes - Date.now() - skew : Infinity;
const pad = n => String(n).padStart(2, '0');
const clock = () => { const s = Math.max(0, Math.ceil(left() / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24; return `${d ? d + (d > 1 ? ' days ' : ' day ') : ''}${pad(h)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const localTime = () => { const d = new Date(G.closes); return d.getHours() || d.getMinutes() ? ` (${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} where you are)` : ''; };
const timer12 = () => left() > 0 && left() < Infinity ? `<div class="clock"><small>Doreen deals at midnight${localTime()}</small><b id="clock" role="timer">${clock()}</b></div>` : '';
function tick() {
  if (!G?.closes || G.deal) { $('last').hidden = true; return; }
  const ms = left(), s = Math.ceil(ms / 1000);
  if ($('clock')) $('clock').textContent = clock();
  $('last').hidden = !(s > 0 && s <= 10); $('last').textContent = s;
  if (ms <= 5000 && ms > 0 && draft && !filled) { filled = true; timesUp(); }
  if (s === 0 || s === -1) draw();
}
setInterval(tick, 1000);
// Five seconds to go and still typing: Doreen fills the gaps and seals it for you.
function timesUp() {
  pull();
  if (!draft.name.trim()) return msg('Put your name in! Quick!');
  const spare = shuffle(IDEAS.filter(x => !draft.goals.includes(x))), boxes = [...document.querySelectorAll('.g')].slice(0, G.per);
  const gaps = boxes.filter(x => !x.value.trim()); gaps.forEach(x => x.value = spare.pop());
  sealing = gaps.length ? `Time’s up! Doreen filled in ${gaps.length} for you. Good luck with that` : 'Time’s up! Sealed in the nick of time';
  $('f').requestSubmit();
}
let sealing = '';
// A practice card, because it makes sense the moment you press the button and not before.
let demo = 0;
const SAMPLE = [['Bev', 'Learn to swim'], ['Priya', 'Visit Wales'], ['Dave', 'Fix the gate'], ['Dave', 'Run 10k'], 0, ['Priya', 'Bake bread'], ['Bev', 'Read 5 books'], ['Dave', 'Eat a sprout'], ['Priya', 'Ring Mum']];
const demoBody = () => `<div class="mini" aria-label="Example bingo card">${SAMPLE.map((c, i) => c ? `<div class="${(i === 3 && demo > 0) || (i === 5 && demo > 1) ? 'on' : ''}"><small>${c[0]}</small>${c[1]}</div>` : '<div class="on free">Free</div>').join('')}</div>
  <div><p class="say">${['This is your card. It’s all other people’s.', 'Stamp! Dave did the work, you get the square.', 'Bingo! And you never left the sofa.'][demo]}</p><p>${['It’s March. Dave finally runs his 10k.', 'One more in that row and you’ve got a line.', 'A full line in any direction wins. Meanwhile yours are on everybody else’s cards, so they’re all nagging you.'][demo]}</p><button type="button" data-a="demo">${['Dave ran it. Stamp my card', 'Priya baked bread. Stamp it', 'Show me again'][demo]}</button></div>`;
const nye = () => new Date().getMonth() === 11 && new Date().getDate() === 31;
const explain = (y, n, auto) => `<section class="pap explain"><h2>How my bingo works</h2><p class="sig">${head}<b>Explained by Doreen, slowly, for Keith</b></p><ol class="when"><li><b>${nye() ? 'Tonight' : 'First'}</b><span>Everyone writes down ${n} things they’ll do in ${e(y)}. You’ve got all year to do them, so don’t start running now.</span></li><li><b>${auto ? 'Midnight' : 'The deal'}</b><span>They’re mixed up and everyone gets a bingo card made of other people’s.</span></li><li><b>All year</b><span>Someone does one of theirs? They press Done, and it’s stamped on every card that’s got it.</span></li><li><b>A line</b><span>First to fill one shouts bingo and wins. There are prizes for the best fortune and the busiest person too.</span></li></ol><h3>Have a go</h3><div id="demo" class="demo">${demoBody()}</div></section>`;
// Doreen's on every page, telling you what to do next.
const says = (t, id = '') => `<div class="bubble">${head}<p><b>Doreen, your bingo caller</b><span ${id}>${t}</span></p></div>`;
const landing = () => `<div class="two"><div class="lead"><p class="tag">Your host for the evening: Mystic Doreen</p><h1>Bingo, but with your friends’ resolutions</h1><p>“Hello love. I’m Doreen and I’ll be running your bingo night. You lot write your resolutions, I mix them up and deal everyone a card full of other people’s. Every time a friend does one, you get a stamp. You’ve got all year.”</p>
  <form id="new"><label for="gn">Name your group</label><input id="gn" maxlength="40" autocomplete="off" placeholder="The Thursday lot"><label for="gy">Resolutions for</label><select id="gy">${[-1, 0, 1].map(i => defaultYear() + i).filter(y => y >= new Date().getFullYear()).map(y => `<option ${y === defaultYear() ? 'selected' : ''}>${y}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button>Start a group</button></div></form>
  ${Object.keys(groups).length ? `<h2 style="margin-top:28px">Your groups</h2><ul>${Object.entries(groups).map(([c, g]) => `<li class="r"><a style="color:inherit;padding:8px 0" href="/g/${e(c)}">${e(g.name || 'Unnamed group')}${g.year ? ' ' + e(g.year) : ''}</a></li>`).join('')}</ul>` : ''}</div><div class="tarot">${doreen}</div></div>${explain(defaultYear(), 5, true)}${facts()}`;

// ---- The live room ----
const REACTS = [['🥂', 'Cheers'], ['😂', 'Ha!'], ['👻', 'Ooooh'], ['🌭', 'Sausage roll']];
let people = null, spin = null, angle = 0, said = null, sealedNow = false;
const vid = load('rb-vid', null) || Math.random().toString(36).slice(2, 12); store('rb-vid', vid);
const met = new Set();
const mineIds = () => G.players.filter(p => here().mine[p.id]).map(p => p.id);
const myName = () => here().name2 || G.players.find(p => here().mine[p.id])?.name || '';
const twin = () => mineIds().length ? null : G.players.find(p => p.name.toLowerCase() === myName().toLowerCase()); // same name, other phone
const meId = () => mineIds()[0] || twin()?.id;
const count = () => draft ? draft.goals.filter(g => g?.trim()).length : 0;
let lastHi = '';
function hi(force) {
  if (!G || ws?.readyState !== 1) return;
  const m = JSON.stringify({ t: 'hi', v: vid, name: myName(), pids: mineIds(), st: draft ? 'writing' : 'looking', n: count() });
  if (force || m !== lastHi) { lastHi = m; ws.send(m); }
}
const shout = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); else msg('Lost the connection. Give it a second.'); };
function live(m) {
  if (m.t === 'here') {
    const first = !people; people = m.people;
    for (const p of people) { const k = p.v; if (!met.has(k)) { met.add(k); if (!first && p.v !== vid) msg(`${p.name} ${pick(ARRIVE)}.`); } }
    room();
  }
  if (m.t === 'react') float(REACTS[m.k][0], m.name);
  if (m.t === 'tarot' && !$('dlg').open) msg(`${m.name}’s in the back with Doreen and just turned over ${ARCANA[m.c]?.[0]}.`);
  if (m.t === 'busy') msg('It’s already going round. Patience.');
  if (m.t === 'spin') {
    spin = { ...m, from: angle, to: target(angle, m.win, m.names.length, m.r), at: performance.now(), done: false };
    said = { q: WHO[Math.floor(m.q * WHO.length)], by: m.by, who: null };
    paintWheel(); requestAnimationFrame(turn);
  }
}
function turn() {
  if (!spin || spin.done) return;
  const t = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(1, (performance.now() - spin.at) / SPIN_MS);
  angle = spin.from + (spin.to - spin.from) * ease(t);
  $('spin')?.setAttribute('transform', `rotate(${angle} 150 150)`);
  if (t < 1) return requestAnimationFrame(turn);
  spin.done = true; said.who = spin.names[spin.win]; paintWheel();
}
function paintWheel() {
  if (!$('spin')) return;
  const N = spin ? spin.names : wheelNames([...G.players.map(p => p.name), ...(people || []).map(p => p.name)]).slice(0, 16), busy = spin && !spin.done;
  $('spin').innerHTML = wheelSvg(N, e); $('spin').setAttribute('transform', `rotate(${angle} 150 150)`);
  $('spinbtn').disabled = !!busy; $('spinbtn').textContent = busy ? 'Round it goes' : said ? 'Spin again' : 'Spin the wheel';
  $('ask').textContent = said ? `Who’s most likely to ${said.q}` : 'Tap the wheel. It’s only for a laugh.';
  $('verdict').textContent = said?.who ? said.who : busy ? `${said.by} gave it a shove` : '';
  $('verdict').className = said?.who ? 'say pop' : 'say';
}
const wheelBox = () => `<section class="wheelbox" aria-label="Doreen’s wheel"><p id="ask"></p><div data-a="spin">${wheelFrame}</div><p id="verdict" class="say" aria-live="polite"></p><button id="spinbtn" data-a="spin">Spin the wheel</button><div id="tray" role="group" aria-label="Send everyone a reaction">${REACTS.map(([m, t], i) => `<button data-a="react" data-v="${i}" aria-label="${t}" title="${t}">${m}</button>`).join('')}</div></section>`;
const ballFor = (name, cls, sub) => `<li class="${cls}"><span class="num">${e([...name][0]?.toUpperCase())}</span><b>${e(name)}</b><small>${sub}</small></li>`;
// Everyone sealed, plus anyone who has the page open and hasn't sealed yet.
function crowd() {
  const P = people || [], on = new Set(P.flatMap(p => p.pids)), out = G.players.map(p => ({ name: p.name, st: 'in', on: on.has(p.id), id: p.id }));
  for (const p of P) if (!p.pids.length || p.st === 'writing') { const same = out.find(o => p.pids.includes(o.id)); if (same) { if (p.pids.length === 1) same.edit = true; } else if (!out.some(o => o.name.toLowerCase() === p.name.toLowerCase() && o.on)) out.push({ name: p.name, st: p.st, n: p.n, on: true }); }
  return out;
}
const doing = c => c.st === 'in' ? (c.on ? 'Sealed' : 'Popped out') : c.st === 'writing' ? `Writing, ${Math.min(c.n, G.per)} of ${G.per}` : 'Dithering';
let shown = new Set();
function room() {
  const C = crowd();
  for (const id of ['strip', 'already']) if ($(id)) {
    const was = shown; $(id).innerHTML = C.map(c => ballFor(c.name, `${c.st}${c.on ? '' : ' off'}${was.has(c.name + c.st) ? '' : ' new'}`, doing(c))).join('');
  }
  shown = new Set(C.map(c => c.name + c.st));
  if ($('already-h')) $('already-h').textContent = C.length ? 'In already' : 'You’re the first one here';
  if ($('peek')) { const o = C.filter(c => c.st === 'writing' && c.name !== draft?.name && c.name !== myName()); $('peek').textContent = o.length ? names(o.slice(0, 3).map(c => `${c.name} (${Math.min(c.n, G.per)} of ${G.per})`)) + (o.length > 1 ? ' are' : ' is') + ' writing too' : G.players.length ? `${G.players.length} sealed so far` : 'You’re the first one writing'; }
  if (!spin || spin.done) { if (spin && $('spin') && !said?.who) paintWheel(); else if (!spin) paintWheel(); }
}
let line = 0;
function natter() {
  if (!$('natter')) return;
  const C = crowd(), w = C.filter(c => c.st === 'writing' && c.name !== myName()), d = C.filter(c => c.st === 'looking' && c.name !== myName()), m = left(), L = [...LEFT];
  if (w.length) { const c = pick(w); L.splice(0, 3, `${c.name}’s on number ${Math.min(c.n + 1, G.per)} and pulling a face.`, `Come on, ${c.name}, it’s not an exam.`); }
  if (d.length) L.unshift(`${pick(d).name}’s just stood there. Somebody give them a pen.`);
  if (m > 0 && m < 3600e3) L.unshift(`${Math.ceil(m / 60000)} minutes, everyone. Chop chop.`);
  if (C.length > 2) L.push(`I make that ${C.length} of you. Keith’s only done four chairs.`);
  $('natter').textContent = L[line++ % L.length];
}
setInterval(natter, 7000);
function float(em, name) {
  const d = document.createElement('div'); d.className = 'float'; d.style.left = 8 + Math.random() * 74 + '%';
  const a = document.createElement('span'), b = document.createElement('small'); a.textContent = em; b.textContent = name; d.append(a, b); d.setAttribute('aria-hidden', 'true');
  document.body.append(d); setTimeout(() => d.remove(), 3200);
}

// First thing anyone sees when they tap the link.
const intro = () => `<section id="intro" data-deal="${!!G.deal}" class="two"><div class="tarot">${doreen}</div><div class="lead"><p class="tag">Your bingo caller</p><h1>Hello love, I’m Doreen</h1>
  <p><b>I’m running your bingo night.</b> I’ll tell you what to do and when. That’s Gerald. Don’t touch Gerald.</p>
  <p><b>${e(G.name)}</b> ${G.deal ? 'have already had their cards dealt, but you can come in and be nosy.' : `${host() ? 'is all set up. Get yourself in first, then invite the others.' : 'want you in on their New Year bingo.'} Write down ${G.per} things you’ll do in ${e(G.year)}. ${G.closes ? 'At midnight' : 'When everyone’s in,'} I’ll deal you a bingo card made of <b>your friends’</b>. When one of them does something, you get a stamp.`}</p>
  <form id="in"><label for="who">What do they call you?</label><input id="who" maxlength="24" autocomplete="off" placeholder="Your name, or whatever they call you"><div class="row" style="margin-top:14px"><button>Come in, love</button></div></form>
  <h3 id="already-h" style="margin-top:22px"></h3><ul id="already" class="strip"></ul></div></section>${how()}`;

// Keith, Maureen and Gerald will make up the numbers if there aren't enough of you.
const spare = () => Object.keys(LODGERS).find(n => !G.players.some(p => p.name.toLowerCase() === n.toLowerCase()));
const sitIn = () => host() && spare() ? `<button class="q" data-a="lodger">Let ${spare()} play too</button>` : '';
function lobby() {
  const m = smallestPool(G.players), short = m < 8, mine = here().mine, tw = twin(), mineIn = mineIds().length > 0 || !!tw, k = Math.ceil(8 / G.per) + 1, soon = left() > 0 && left() < Infinity, first = G.players.find(p => mine[p.id]) || tw;
  const state = left() <= 0 ? 'Midnight’s been and gone and there still aren’t enough of you. The cards go out the second there are.' : short ? (G.players.length < k ? `You need at least ${k} people for this and you’ve got ${G.players.length}. ${host() ? 'Text someone, or let Keith make up the numbers.' : 'Text someone.'}` : 'Not quite enough to go round. Get one more person in, or write a few more each.') : G.closes ? 'That’s enough people to play. Everyone else has until midnight.' : host() ? 'Wait till everyone’s in. Yes, even the one who’s always late.' : 'I’ll deal when my assistant gives me the nod. Get a drink.';
  return `${mineIn ? `<div class="waiting">${says(mineIn ? `That’s you done. I’ll deal the cards ${soon ? 'at midnight' : 'when everyone’s in'}. You just sit there and look pretty.` : `First job: press the gold button and write your ${G.per} resolutions. I’ll do the rest.`, 'id="natter"')}<div class="lead"><div class="inrow"><div class="env${sealedNow ? ' fresh' : ''}" aria-hidden="true"><svg viewBox="0 0 120 80"><rect x="2" y="2" width="116" height="76" rx="4" fill="#f4e4c1" stroke="#2b1210" stroke-width="3"/><path d="M3 4l57 42L117 4" fill="none" stroke="#2b1210" stroke-width="3"/><g class="wax"><circle cx="60" cy="46" r="17" fill="#a3202f" stroke="#2b1210" stroke-width="3"/><path d="M60 35l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#dba94a"/></g></svg></div><h1>You’re in, ${e(first.name)}</h1></div>${tw ? `<p>There’s already a ${e(tw.name)} sealed on another phone. If that’s you, you’re sorted. If it isn’t, press “Add someone else” further down.</p>` : ''}</div>
  ${wheelBox()}${timer12()}<ul id="strip" class="strip" aria-label="Who’s here"></ul><p class="sm">${state}</p><div class="row centre lead"><button data-a="invite">Get more people in</button>${short ? sitIn() : ''}</div></div>` : `<div class="stage">${says(mineIn ? `That’s you done. I’ll deal the cards ${soon ? 'at midnight' : 'when everyone’s in'}. You just sit there and look pretty.` : `First job: press the gold button and write your ${G.per} resolutions. I’ll do the rest.`, 'id="natter"')}<div class="lead"><h1>${e(G.name)}: right then, ${e(G.year)}</h1><p>Write down ${G.per} things you’re going to do. Nobody can see them until the cards are dealt, except me, and I’ve said I won’t look.</p>
  ${timer12()}<div class="row" style="margin:16px 0"><button data-a="add">Write my resolutions</button><button class="q" data-a="invite">Invite friends</button></div>
  <p class="sm">${state}</p><ul id="strip" class="strip" aria-label="Who’s here"></ul></div>${wheelBox()}</div>`}
  <section class="pap room invite"><div><h2>Bored of waiting?</h2><p>I do tarot, the crystal ball and the wheel. I could also do with a hand finding my teeth. Knock any time, all year.</p><button data-a="go" data-v="side">Request my services</button></div><div class="tarot" aria-hidden="true">${back}</div></section>
  <div class="two top"><section class="pap"><h2>Sealed so far: ${G.players.length}</h2><ul>${G.players.map(p => `<li class="r"><span><b>${e(p.name)}</b><br><small>${p.count} sealed</small></span><span class="row">${mine[p.id] ? `<button class="q" data-a="edit" data-v="${e(p.id)}">Change mine</button>` : ''}${host() || mine[p.id] ? `<button class="q" data-a="ask-remove" data-v="${e(p.id)}">Remove</button>` : ''}</span></li>`).join('') || `<li class="r"><span>${EMPTY} Be the first.</span></li>`}</ul>
  ${mineIn ? '<p><button class="q" data-a="add">Add someone else on this phone</button></p>' : ''}</section>
  ${host() ? `<section class="pap"><h2>You’re my assistant</h2><p>You chase people up and choose the prizes. I do the bingo. Everyone else can’t see this bit.</p><div class="row sp" style="margin-top:12px"><b>Resolutions each</b><span class="step"><button data-a="per" data-v="-1" aria-label="Fewer" ${G.per <= 3 ? 'disabled' : ''}>−</button><b>${G.per}</b><button data-a="per" data-v="1" aria-label="More" ${G.per >= 8 ? 'disabled' : ''}>+</button></span></div><div class="row" style="margin-top:16px"><button ${soon ? 'class="q"' : ''} data-a="deal" ${short ? 'disabled' : ''}>${soon ? 'Deal early' : 'Shuffle and deal'}</button><button class="q" data-a="hostlink">Copy my host link</button></div>${sitIn() ? `<p class="sm" style="margin-top:18px">Only two of you, or just trying it out? My lot will sit in. You can take them off again before the deal.</p><p>${sitIn()}</p>` : ''}<p class="sm">The host link is just for you. Anyone who has it can boss everyone about.</p></section>` : `<section class="pap"><h2>What happens next</h2><p>${mineIn ? `You’ve done your bit. ${soon ? 'Come back at midnight' : 'Come back once the cards are dealt'} and there’ll be a bingo pack here with your name on it.` : 'Write yours, then come back for your bingo pack.'}</p><p>It’s this same link all year, so don’t lose it.</p><p><button class="q" data-a="copylink">Copy the link</button></p></section>`}</div>
  ${how()}${facts()}${prizes()}`;
}
const how = () => explain(G.year, G.per, !!G.closes);
function form() {
  const n = Math.max(G.per, draft.goals.length);
  return `<section class="pap" style="max-width:640px;margin:auto">${says(`Write ${G.per}, then press the button at the bottom. Nobody sees them till I deal.`)}<h1 style="font-size:34px">What will you do in ${e(G.year)}?</h1><p>You’ve got all year. Pick things people can actually check. “Run 10k” is good. “Be more mindful” is not, and Doreen will sigh at you.</p>${left() > 0 && left() < Infinity ? `${timer12()}<p class="sm">Any gaps at midnight and Doreen fills them in for you. Keep this page open.</p>` : ''}<p id="peek" class="peek"></p><form id="f"><label for="nm">Your name</label><input id="nm" placeholder="Your name" maxlength="24" autocomplete="off" value="${e(draft.name)}">
  ${[...Array(n)].map((_, i) => `<label for="g${i}">Resolution ${i + 1}</label><input id="g${i}" class="g" placeholder="${HINTS[i]}" maxlength="70" autocomplete="off" value="${e(draft.goals[i])}">`).join('')}<div class="row" style="margin-top:20px"><button>That’s me done, seal them</button><button type="button" class="q" data-a="idea">Give me an idea</button><button type="button" class="q" data-a="cancel">Cancel</button></div></form></section>`;
}
// The same card always gives the same person the same reading.
const reading = p => { const L = READINGS[G.deal.arcana[p.id]]; return L[p.id.charCodeAt(0) % L.length]; };
const burst = () => `<span class="burst" aria-hidden="true">${[...Array(14)].map((_, i) => `<i style="--a:${i * 360 / 14}deg;--d:${120 + i % 3 * 45}px"></i>`).join('')}</span>`;
const PAPER = ['#ffd6de', '#fff1ad', '#d3efcf', '#d2e5fb', '#f9dcb8', '#e8d9f6'], INK = ['#1f5fd0', '#c21f5b', '#147a55', '#7a2fb0', '#c4510f'];
const serial = id => String([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9000, 7) + 1000);
let dabs = new Set(), tearing = false;
const dealId = () => Object.keys(G.deal.numbers).slice(0, 3).join('') + G.deal.fortunes[G.players[0].id];
const unopened = () => meId() && G.deal.cards[meId()] && here().opened !== dealId();
// Your bingo pack: sealed till you tear it open.
const pack = p => `<div class="mid"><h1>Your bingo pack’s here</h1>${says('I packed this one for you myself. Tear it open, love. No swapsies.')}<button class="pack${tearing ? ' tear' : ''}" data-a="open" aria-label="Tear open your bingo pack"><span class="flap"></span><span class="body"><b>BINGO</b><i>pack</i><em>${e(p.name)}</em><small>Contains 1 card, 1 fortune and traces of cat</small></span></button><p class="say">Tap to tear it open</p></div>`;
const board = () => { const N = Object.entries(G.deal.numbers).sort((a, b) => a[1] - b[1]), c = N.filter(([i]) => G.wins[i]).length; return `<section class="board"><h2>Numbers called: ${c} of ${N.length}</h2><div>${N.map(([i, n]) => `<span class="${G.wins[i] ? 'lit' : ''}">${n}</span>`).join('')}</div></section>`; };
function cards() {
  const P = G.players, D = G.deal, p = P.find(x => x.id === who) || P.find(x => x.id === meId()) || P[0]; who = p.id;
  if (unopened()) return pack(P.find(x => x.id === meId()));
  const ix = P.indexOf(p), mineToo = p.id === meId();
  const flip = turning === p.id, A = goals(), s = stat(p, D, G.wins), f = D.fortunes[p.id], fg = A[f], seen = G.seen[p.id];
  return `<div class="tabs" role="group" aria-label="Whose card">${P.map(x => `<button data-a="who" data-v="${e(x.id)}" aria-pressed="${x.id === who}">${e(x.name)}</button>`).join('')}</div>${says(s.full ? 'Every square! I’ve only seen that twice, and one of them was me.' : s.bingo < Infinity ? `That’s a line for ${e(p.name)}. Shout it, I’m a bit deaf.` : mineToo ? `Eyes down. This is your card. When a friend does one of these, I stamp it. ${s.away} more for a line.` : `You’re being nosy. This is ${e(p.name)}’s card, not yours.`)}
  <div class="two top"><div><div class="card ticket n${D.size}" style="--paper:${PAPER[ix % 6]};--dab:${INK[ix % 5]}"><div class="bingo" aria-hidden="true">${[...'BINGO'].map(c => `<span>${c}</span>`).join('')}</div><div class="hd"><h2>${e(p.name)}’s card</h2><b>${status(s)}</b></div><div class="grid" style="--n:${D.size}">${D.cards[p.id].map(x => x === 'free' ? `<div class="sq free on"><span>Free ${e(G.year)}</span></div>` : `<button class="sq${G.wins[x] ? ' on' : ''}${dabs.has(x) ? ' dab' : ''}${seen && x === f ? ' f' : ''}" data-a="sq" data-v="${e(x)}"><em>${A[x].n}</em><span>${e(A[x].text)}</span><i>${e(A[x].name)}</i></button>`).join('')}</div><div class="foot"><span>No. ${serial(p.id)}</span><span>${D.size} in a row wins</span></div></div>${mineToo ? '<p class="sm note">Looking for yours? They’re on everybody else’s cards. When you’ve done one, go to <b>Done it</b> and own up.</p>' : ''}</div>
  <div class="mid">${seen ? `<div class="tarot${flip ? ' flip' : ''}">${face(D.arcana[p.id])}${flip ? burst() : ''}</div><p style="margin-top:18px">${reading(p)}</p><p>Anyway, I’m getting ${e(fg.name)}. I’m getting:</p><p class="say">“${e(fg.text)}”</p><p>${G.wins[f] ? 'It came true! Told you. Tips go in the jar.' : `That’s the gold square, number ${fg.n}. If it’s the first fortune to come true, there’s a prize in it. Go and nag them.`}</p>` : `<button class="tarot" data-a="reveal" data-v="${e(p.id)}" aria-label="Turn over ${e(p.name)}’s fortune">${back}</button><p style="margin-top:18px" class="say">Tap to turn ${e(p.name)}’s fortune</p>`}
  <div class="row"><button data-a="ask">Ask if it’ll happen</button><button class="q" data-a="go" data-v="tarot">Have a tarot reading</button><button class="q" data-a="copycard">Copy card as text</button></div></div></div><section class="pap"><h2>What now?</h2><p>Go and live your life. When you do one of yours, come back to this link and press <b>Done it</b>. Everyone with that square gets a stamp.</p><p>It runs all year, so save the link somewhere you’ll find it in August.</p><button class="q" data-a="copylink">Copy the link</button></section>${facts()}`;
}
const done = () => `<h1>Go on, who’s done one?</h1>${says('Done one of yours? Press Done and I’ll stamp every card that’s got it. You can do it for other people too, if they’re being modest.')}${board()}<div class="two top" style="gap:0 24px">${[...G.players].sort((a, b) => (b.id === meId()) - (a.id === meId())).map(p => `<section class="pap"><div class="row sp"><h2>${p.id === meId() ? `Yours, ${e(p.name)}` : e(p.name)}</h2><b>${p.goals.filter(g => G.wins[g.id]).length} of ${p.goals.length}</b></div><ul>${p.goals.map(g => `<li class="r"><span class="num">${G.deal.numbers[g.id]}</span><span style="flex:1;overflow-wrap:anywhere" class="${G.wins[g.id] ? 'done' : ''}">${e(g.text)}</span><button ${G.wins[g.id] ? 'class="q"' : ''} data-a="mark" data-v="${e(g.id)}" style="flex:none" aria-label="${G.wins[g.id] ? 'Undo' : 'Mark done'}: ${e(g.text)}">${G.wins[g.id] ? 'Undo' : 'Done'}</button></li>`).join('')}</ul></section>`).join('')}</div>`;
const status = s => s.full ? 'Full house' : s.bingo < Infinity ? 'Bingo' : s.away + ' more for a line';
const order = () => stats().sort((a, b) => (a.bingo === b.bingo ? 0 : a.bingo - b.bingo) || a.away - b.away || b.hit - a.hit);
function standings() {
  const T = order(), first = k => { const t = Math.min(...T.map(s => s[k])); return t < Infinity ? T.filter(s => s[k] === t) : []; }, mx = Math.max(...T.map(s => s.own));
  return `<h1>${T[0].bingo < Infinity ? 'Somebody’s only gone and done it' : 'No bingo yet. Pull your fingers out'}</h1>${says('This is who’s winning. I keep score, so there’s no point arguing.')}<section class="pap"><ul style="margin:0">${T.map((s, i) => `<li style="padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><div class="row sp"><h3>${e(s.p.name)}</h3><b>${status(s)}</b></div><div class="bar"><b style="width:${s.hit / s.of * 100}%"></b></div><small>${s.hit} of ${s.of} squares stamped, ${s.own} of ${s.p.goals.length} of their own done</small></li>`).join('')}</ul></section>${prizes({ bingo: first('bingo'), fortune: first('fort'), hero: mx ? T.filter(s => s.own === mx) : [] })}
  <div class="row" style="margin-top:26px"><button data-a="copytable">Copy standings as text</button><button class="q" data-a="invite">Copy group link</button>${host() ? '<button class="q" data-a="hostlink">Copy my host link</button><button class="q" data-a="ask-reopen">Add people or deal again</button>' : ''}</div>`;
}
const wheel = () => `${out()}<div class="mid"><h1>Doreen’s wheel</h1></div>${says('Nothing to do with the bingo. I got it off a man at the Legion and I like it.')}${wheelBox()}`;
// Doreen's back room: a tarot reading whenever you fancy one, before or after the deal. Kept on this phone only.
let justTurned = -1;
const newSpread = (n, topic) => { here().tarot = { topic, c: shuffle([...ARCANA.keys()]).slice(0, n), up: [], l: [Math.random(), Math.random(), Math.random()], w: Math.random() }; };
const at = (L, x) => L[Math.floor(x * L.length)];
function tarot() {
  const t = here().tarot, all = t && t.up.length === t.c.length;
  if (!t) return `${out()}<div class="mid"><h1>Doreen’s tarot table</h1></div>${says('Shut the door, there’s a draught. I read tarot in here all year round, so come back whenever you like. It’s got nothing to do with who wins.')}
  <section class="pap room"><fieldset><legend>What do you want to know about?</legend>${TOPICS.map(([n], i) => `<label class="chip"><input type="radio" name="topic" value="${i}" ${i ? '' : 'checked'}><span>${n}</span></label>`).join('')}</fieldset><div class="row"><button data-a="spread" data-v="1">Draw one card</button><button data-a="spread" data-v="3">Draw three cards</button></div><p class="sm">One card’s a quick answer. Three gives you what’s been, what’s going on and what’s coming.</p></section><div class="fan" aria-hidden="true">${[...Array(7)].map((_, i) => `<div style="--i:${i - 3}">${back}</div>`).join('')}</div>`;
  return `${out()}<div class="mid"><h1>${all ? 'There you are, then' : 'Pick it up, it won’t bite'}</h1></div>${all ? '' : says(t.up.length ? 'Go on, next one.' : t.c.length > 1 ? 'Tap a card to turn it over. Start wherever you like, I’m not fussy.' : 'Tap the card to turn it over.')}
  <div class="spread s${t.c.length}">${t.c.map((c, i) => `<div>${t.c.length > 1 ? `<h3>${SPOTS[i]}</h3>` : ''}${t.up.includes(i) ? `<div class="tarot${justTurned === i ? ' flip' : ''}">${face(c)}${justTurned === i ? burst() : ''}</div><p>${at(READINGS[c], t.l[i])}</p>` : `<button class="tarot" data-a="turn" data-v="${i}" aria-label="Turn over card ${i + 1}">${back}</button>`}</div>`).join('')}</div>
  ${all ? `<div class="room">${says(at(TOPICS[t.topic][1], t.w))}</div><div class="row centre"><button data-a="respread">Draw again</button><button class="q" data-a="copytarot">Copy my reading</button><button class="q" data-a="leave">Ask about something else</button></div>` : ''}`;
}
// ---- Doreen's services. Silly things behind one tab, so the bingo itself stays simple. ----
const SIDE = ['side', 'tea', 'orb', 'tarot', 'wheel', 'find', 'trial'];
const out = () => '<button class="q backto" data-a="go" data-v="side">← What else does Doreen do?</button>';
const side = () => `<h1>Request Doreen’s services</h1>${says('Open all year, day or night. None of it counts towards the bingo, so you can’t break anything. Pick what you fancy.')}
  <div class="tiles">${[['wheel', 'Wheel of fortune', 'It points at one of you. Everyone sees it.', `<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="142" fill="#dba94a"/>${wheelSvg(['', '', '', '', '', '', '', ''], e)}</svg>`], ['tarot', 'Tarot reading', 'One card or three. Gerald’s in some of them.', back], ['orb', 'Crystal ball', 'Ask it something, then give it a rub.', thing(LOST[7][1])], ['tea', 'Tea leaves', `Pick from ${TEAS.length} teas, drink up, see what’s left.`, thing(CUP)], ['find', 'Help Doreen find things', 'She’s lost five of them. Possibly six.', thing(LOST[4][1])], ['trial', 'Keith on trial', 'You’re the judge. He did it.', keith]].map(([v, t, d, art]) => `<button class="tile" data-a="go" data-v="${v}"><span class="art">${art}</span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>`;

let hunt = null, court = null, orb = null, cup = null;
const CUP = '<path d="M4 48h46q-6 8-23 8T4 48z" fill="#dba94a" stroke="#2b1210" stroke-width="2.5"/><path d="M8 22h38q0 26-19 26T8 22z" fill="#fffaf0" stroke="#2b1210" stroke-width="2.5"/><path d="M46 27q12-2 10 7-2 8-14 7" fill="none" stroke="#2b1210" stroke-width="4"/><path d="M11 25h32q0 4-2 8H13q-2-4-2-8z" fill="#a4541f"/><path d="M19 16q-5-5 0-11M29 16q-5-5 0-11" fill="none" stroke="#a3202f" stroke-width="3" stroke-linecap="round"/>';
const short1 = s => s.replace(/^an? /, '');
function tea() {
  const c = cup, got = (here().cups || []).length;
  if (!c) return `${out()}<h1>Tea leaves</h1>${says('Kettle’s on. What are you having? Drink it, swirl it, and I’ll read what’s left in the bottom.')}<p class="mid"><button data-a="pour" data-v="${pick([...TEAS.keys()])}">You choose, Doreen</button></p><div class="teas">${TEAS.map(([n, col], i) => `<button class="tea" data-a="pour" data-v="${i}"><i style="background:${col}"></i>${n}</button>`).join('')}</div>${got ? `<p class="mid">Shapes you’ve found so far: <b>${got} of ${SHAPES.length}</b></p>` : ''}`;
  const S = SHAPES[c.shape], line = { sip: c.sips ? SIPS[c.sips - 1] : TEAS[c.t][2], swirl: SIPS[2], settle: 'Hold on. Something’s coming.', guess: 'There! What does that look like to you?', done: `${c.guess === c.shape ? `Well spotted, it’s ${S[0]}.` : `${short1(SHAPES[c.guess]?.[0] || '')[0]?.toUpperCase()}${short1(SHAPES[c.guess]?.[0] || '').slice(1)}? Clean your glasses. It’s ${S[0]}.`} ${S[2]}` }[c.stage];
  return `${out()}${says(e(line))}<div class="cup" id="cup" ${c.stage === 'sip' ? 'data-a="sip"' : ''}></div><div class="row centre">${{ sip: `<button data-a="sip">${['Have a sip', 'And another', 'Finish it off'][c.sips]}</button>`, swirl: '<button class="q" data-a="swirl">Swirl it for me</button>', settle: '', guess: c.opts.map(i => `<button data-a="see" data-v="${i}">${SHAPES[i][0][0].toUpperCase() + SHAPES[i][0].slice(1)}</button>`).join(''), done: '<button data-a="recup">Have another cup</button>' }[c.stage]}</div>${c.stage === 'done' ? `<p class="mid">Shapes you’ve found: <b>${got} of ${SHAPES.length}</b>${got === SHAPES.length ? '. That’s all of them! You must be bursting.' : ''}</p>` : `<p class="mid sm">${e(TEAS[c.t][0])}</p>`}`;
}
function settle() {
  const c = cup; if (!c || c.stage !== 'swirl') return;
  c.stage = 'settle'; draw();
  const t0 = performance.now(), from = c.spin, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  requestAnimationFrame(function go(t) {
    if (cup !== c) return;
    const p = calm ? 1 : Math.min(1, Math.max(0, t - t0) / 2200); c.spin = from + (1 - (1 - p) ** 3) * 5; c.k = Math.max(0, p * 1.5 - .5); paint(c);
    if (p < 1) return requestAnimationFrame(go);
    c.stage = 'guess'; c.opts = shuffle([c.shape, ...shuffle([...SHAPES.keys()].filter(i => i !== c.shape)).slice(0, 2)]); draw();
  });
}
// Dragging a finger round the cup swirls it.
function stir(ev) {
  const c = cup; if (!c || c.stage !== 'swirl' || !c.c.isConnected || (ev.pointerType === 'mouse' && !ev.buttons)) { if (c) c.last = null; return; }
  const b = c.c.getBoundingClientRect(), X = ev.clientX - b.left - b.width / 2, Y = ev.clientY - b.top - b.height / 2;
  if (Math.hypot(X, Y) > b.width * .62) { c.last = null; return; }
  const a = Math.atan2(Y, X);
  if (c.last !== null) { let d = a - c.last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; d = Math.max(-.9, Math.min(.9, d)); c.spin += d; c.turned += Math.abs(d); paint(c); }
  c.last = a; if (c.turned > 11) settle();
}
for (const t of ['pointerdown', 'pointermove']) document.addEventListener(t, stir);
document.addEventListener('pointerup', () => { if (cup) cup.last = null; });
// The crystal ball. Mist is a canvas over the picture; rubbing it takes the mist off. It's kept out of the page's HTML so redraws don't put the mist back.
function newOrb(q) {
  const c = document.createElement('canvas'); c.width = c.height = 300; c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'); x.fillStyle = '#b9d8d2'; x.fillRect(0, 0, 300, 300);
  for (let i = 0; i < 70; i++) { x.fillStyle = ['#ffffff40', '#8cc4bd50', '#c9b6dd48'][i % 3]; x.beginPath(); x.arc(Math.random() * 300, Math.random() * 300, 20 + Math.random() * 50, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'destination-out'; x.lineWidth = 58; x.lineCap = 'round';
  const pick2 = shuffle([...VISIONS.keys()]).find(i => i !== orb?.v);
  orb = { q, v: pick2, c, x, seen: new Set(), last: null, done: false };
}
function rub(ev) {
  if (!orb || orb.done || !orb.c.isConnected || (ev.pointerType === 'mouse' && !ev.buttons)) { if (orb) orb.last = null; return; }
  const b = orb.c.getBoundingClientRect(), p = [(ev.clientX - b.left) / b.width * 300, (ev.clientY - b.top) / b.height * 300];
  if (p.some(n => n < -20 || n > 320)) { orb.last = null; return; }
  const from = orb.last || p, { x } = orb; x.beginPath(); x.moveTo(...from); x.lineTo(p[0] + .1, p[1]); x.stroke(); orb.last = p;
  for (let t = 0; t <= 1; t += .1) { const cx = from[0] + (p[0] - from[0]) * t, cy = from[1] + (p[1] - from[1]) * t; for (let i = 15; i < 300; i += 30) for (let k = 15; k < 300; k += 30) if (Math.hypot(i - cx, k - cy) < 32 && Math.hypot(i - 150, k - 150) < 140) orb.seen.add(i + ',' + k); }
  if (orb.seen.size > 42) { orb.done = true; draw(); }
}
for (const t of ['pointerdown', 'pointermove']) document.addEventListener(t, rub);
document.addEventListener('pointerup', () => { if (orb) orb.last = null; });
function ball() {
  if (!orb) return `${out()}<h1>Crystal ball</h1>${says('Think of a question. Yes or no’s best, it’s not a library. Type it if you like, I won’t tell anyone.')}<section class="pap room"><form id="oq"><label for="oqi">Your question (or leave it blank)</label><input id="oqi" maxlength="90" autocomplete="off" placeholder="Will I actually go to the gym?"><div class="row" style="margin-top:14px"><button>Get the ball out</button></div></form></section>`;
  return `${out()}<h1>Crystal ball</h1>${says(orb.done ? VISIONS[orb.v][1] : 'It’s all steamed up. Give it a good rub with your finger.')}${orb.q ? `<p class="mid"><b>You asked:</b> ${e(orb.q)}</p>` : ''}<div class="orbit"><div class="orb" id="orb">${thing(VISIONS[orb.v][0])}</div><div class="foot2"></div></div><div class="row centre">${orb.done ? '<button data-a="reorb">Ask something else</button>' : '<button class="q" data-a="wipe">Wipe it for me</button>'}</div>`;
}
function find() {
  const h = hunt, last = h && h.got === h.want.length;
  if (!h) return `${out()}<h1>Help Doreen find things</h1>${says('I can’t find a thing in this house. I’ll say what I’m after, you tap it on the shelves. If you get stuck, ask for a hint.')}<div class="row centre"><button data-a="hunt">Go on then, I’ll help</button></div>`;
  if (h.end) { const t = Math.round((h.end - h.start) / 1000), best = here().find; return `${out()}<h1>They were on her head</h1>${says('Well, how was I meant to see them? I didn’t have my glasses on.')}<section class="pap room mid"><p>You found everything in</p><p class="say">${t} second${t === 1 ? '' : 's'}</p><p>${t <= best ? 'That’s your best yet.' : `Your best is ${best}.`} ${t < 25 ? 'Do you live here?' : t < 60 ? 'Quicker than Keith, and he put half of it there.' : 'Never mind. She’s been looking since Thursday.'}</p><div class="row centre"><button data-a="hunt">She’s lost them again</button></div></section>`; }
  return `${out()}<div class="bubble hunt"><button class="headbtn${last && h.hint ? ' hint' : ''}" data-a="onhead" aria-label="Doreen’s head">${head}</button><p aria-live="polite"><b>${last ? 'Last one' : `Number ${h.got + 1} of 5`}</b><span>${e(h.say)}</span><strong>${last ? 'Where are my glasses?' : `Find ${LOST[h.want[h.got]][0]}.`}</strong></p></div>
  <div class="shelves">${h.spots.map((s, i) => { const gone = s.l !== undefined && h.want.slice(0, h.got).includes(s.l); return gone ? '<span></span>' : `<button data-a="grab" data-v="${i}" class="${h.hint && !last && s.l === h.want[h.got] ? 'hint' : ''}" style="--x:${s.x}px;--r:${s.r}deg" aria-label="Thing ${i + 1}">${thing(s.l === undefined ? CLUTTER[s.c][0] : LOST[s.l][1])}</button>`; }).join('')}</div>
  <div class="row centre"><button class="q" data-a="hint">Give me a hint</button></div>`;
}
function trial() {
  const c = court;
  if (!c) return `${out()}<h1>Keith on trial</h1><div class="dock">${keith}</div>${says('Right. I’m married to this. I’ll tell you what he’s done and you tell me if he’s guilty. Take your time, he’s not going anywhere.')}<div class="row centre"><button data-a="court">Start the trial</button></div>`;
  if (c.i === 5) { const [, t, w] = SENTENCES.filter(x => c.g >= x[0]).pop(); return `${out()}<h1>${t}</h1><div class="dock">${keith}</div>${says(w)}<p class="mid">You found him guilty ${c.g} time${c.g === 1 ? '' : 's'} out of 5.</p><div class="row centre"><button data-a="court">He’s done more</button><button class="q" data-a="copytrial">Copy the verdict</button></div>`; }
  const [did, yes, no] = CHARGES[c.q[c.i]];
  return `${out()}<h1>Keith on trial</h1><div class="dock${c.a === null ? '' : c.a ? ' guilty' : ' off'}">${keith}${c.a === null ? '' : `<b>${c.a ? 'Guilty' : 'Let off'}</b>`}</div><p class="mid"><b>Crime ${c.i + 1} of 5</b></p>${says(e(c.a === null ? did : c.a ? yes : no))}<div class="row centre">${c.a === null ? '<button data-a="judge" data-v="1">Guilty</button><button class="q" data-a="judge" data-v="0">Let him off</button>' : `<button data-a="nextcrime">${c.i === 4 ? 'Hear the sentence' : 'What else has he done?'}</button>`}</div>`;
}
const V = { tea, orb: ball, side, find, trial, tarot, cards, done, standings, wheel };
function draw() {
  if (draft) return; // never redraw over somebody typing
  if (!myName()) { // new here: meet Doreen first
    $('nav').hidden = true;
    if ($('intro')?.dataset.deal !== String(!!G.deal)) { const v = $('who')?.value || ''; $('app').innerHTML = intro(); $('who').value = v; shown.clear(); }
    return room();
  }
  $('nav').hidden = false;
  $('nav').innerHTML = (G.deal ? [['cards', 'Cards'], ['done', 'Done it'], ['standings', 'Scores'], ['side', 'Ask Doreen']] : [['cards', 'Waiting room'], ['side', 'Ask Doreen']]).map(([k, t]) => `<button data-a="go" data-v="${k}" ${view === k || k === 'side' && SIDE.includes(view) ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  const f = document.activeElement?.dataset, a = f?.a, v = f?.v, sl = document.querySelector('.tabs')?.scrollLeft;
  $('app').innerHTML = G.deal || SIDE.includes(view) ? V[view]() : lobby();
  const t = document.querySelector('.tabs'); if (t && sl) t.scrollLeft = sl;
  if ($('cup')) { $('cup').append(cup.c); paint(cup); }
  if ($('orb') && !orb.done) $('orb').append(orb.c);
  if (!$('strip')) shown.clear();
  room(); if ($('spin')) paintWheel(); hi();
  if (a) [...document.querySelectorAll('header [data-a],main [data-a]')].find(b => b.dataset.a === a && b.dataset.v === v)?.focus({ preventScroll: true });
}
function got(s) {
  skew = s.now - Date.now(); delete s.now;
  if (JSON.stringify(s) === JSON.stringify(G)) return;
  const old = G; dabs = new Set(old?.deal && s.deal ? Object.keys(s.wins).filter(i => !old.wins[i]) : []); G = s; document.title = `${G.name} · New Year, New Bingo`; keep(); draw(); dabs.clear();
  if (old && !old.deal && s.deal && s.closes && left() <= 0 && left() > -60000) {
    pop(`<div class="mid"><span class="num big">12</span><h1>Eyes down! Happy New Year!</h1>${says('I’ve dealt the cards and there’s a pack with your name on it. No changing your mind now.')}<p><i>Give someone a kiss. Not Keith.</i></p><div class="row"><button data-a="topack">Where’s my pack?</button></div></div>`); confetti();
  }
  else if (old && !old.deal && s.deal && SIDE.includes(view)) pop(`<div class="mid"><h1>The cards are out!</h1>${says('Put that down, love. I’ve dealt, and there’s a bingo pack with your name on it.')}<div class="row"><button data-a="topack">Where’s my pack?</button></div></div>`);
  if (!old?.deal || !s.deal || JSON.stringify(old.deal) !== JSON.stringify(s.deal)) return;
  const fresh = Object.keys(s.wins).filter(i => !old.wins[i]);
  if (fresh.length === 1) call(fresh[0], old.wins); else if (fresh.length) msg(`${fresh.length} more done while you were out.`);
}
// Everyone with the page open hears the caller.
function call(id, before) {
  const g = goals()[id], D = G.deal, b = stats(before), a = stats(), who = L => L.map(s => s.p.name), has = L => e(names(L)) + (L.length > 1 ? ' have ' : ' has ');
  const nb = who(a.filter((s, i) => s.bingo < Infinity && b[i].bingo === Infinity)), fh = who(a.filter((s, i) => s.full && !b[i].full)), ft = G.players.filter(p => D.fortunes[p.id] === id).map(p => p.name), on = G.players.filter(p => D.cards[p.id].includes(id)).map(p => p.name);
  pop(`<div class="mid"><span class="num big">${g.n}</span><h1>${nb.length ? 'Bingo!' : fh.length ? 'Full house!' : CALLS[g.n] || 'Eyes down'}</h1><p><b>${e(g.name)}</b> only went and did it: ${e(g.text)}</p><p class="sig mid">${head}<b>Doreen’s calling it</b></p>${nb.length ? `<p class="say">${has(nb)} a line</p>` : ''}${fh.length ? `<p class="say">${has(fh)} a full card</p>` : ''}${ft.length ? `<p><b>A fortune came true</b> for ${e(names(ft))}.</p>` : ''}<p>${on.length ? `That’s a stamp for ${e(names(on))}.` : 'It wasn’t on anybody’s card, which is a shame, but it still counts for Resolution hero.'}</p><p><i>${pick(nb.length || fh.length ? WON : REACT)}</i></p><div class="row"><button data-a="shut">Carry on</button></div></div>`);
  if (nb.length || fh.length || ft.length) confetti();
}
function confetti() {
  for (let i = 0; i < 40; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#a3202f', '#dba94a', '#0e5c5e', '#fffaf0'][i % 4]};animation-delay:${Math.random()}s`; $('dlg').append(c); setTimeout(() => c.remove(), 4000); }
}
const pull = () => { if (draft && $('f')) { draft.name = $('nm').value; draft.goals = [...document.querySelectorAll('.g')].map(x => x.value); } };
const write = d => { draft = d; filled = false; sealing = ''; $('nav').hidden = true; $('app').innerHTML = form(); (d.name ? $('g0') : $('nm')).focus(); room(); hi(); scrollTo(0, 0); };
const mark = id => { const d = !G.wins[id]; return send('mark', { goal: id, done: d }).then(r => { if (r && !d) msg(pick(UNDO)); }); };
const act = {
  shut, fact() { deck.push(deck.shift()); $('fact').innerHTML = factBody(); }, add: () => write({ name: mineIds().length ? '' : myName(), goals: [] }), cancel() { draft = null; draw(); }, spin: () => $('spinbtn')?.disabled || shout({ t: 'spin' }), demo() { demo = (demo + 1) % 3; $('demo').innerHTML = demoBody(); }, copylink: () => copy(link, 'Copied. Put it somewhere sensible.'),
  spread(v) { newSpread(+v, +document.querySelector('[name=topic]:checked').value); keep(); draw(); scrollTo(0, 0); },
  turn(v) { const t = here().tarot; if (t.up.includes(+v)) return; t.up.push(+v); justTurned = +v; keep(); draw(); justTurned = -1; if (t.up.length === t.c.length) shout({ t: 'tarot', c: t.c[+v] }); },
  respread() { newSpread(here().tarot.c.length, here().tarot.topic); keep(); draw(); scrollTo(0, 0); },
  leave() { delete here().tarot; keep(); draw(); scrollTo(0, 0); },
  copytarot() { const t = here().tarot; copy(`Mystic Doreen’s read my cards.\n${t.c.map((c, i) => `${t.c.length > 1 ? SPOTS[i] + ': ' : ''}${at(READINGS[c], t.l[i])}`).join('\n')}\n${at(TOPICS[t.topic][1], t.w)}`, 'Copied. Show someone.'); },
  async open() { if (tearing) return; tearing = true; document.querySelector('.pack')?.classList.add('tear'); await new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 900)); tearing = false; here().opened = dealId(); who = meId(); keep(); draw(); scrollTo(0, 0); }, react: v => shout({ t: 'react', k: +v }),
  async edit(v) { const r = await send('mine', { id: v, token: here().mine[v] }); if (r) write({ id: v, name: G.players.find(p => p.id === v).name, goals: r.goals.map(g => g.text) }); },
  async lodger() { const n = spare(); if (n && await send('seal', { name: n, goals: LODGERS[n].slice(0, Math.max(G.per, 3)) })) msg({ Keith: 'Keith’s in. He’s promised to finish the bathroom.', Maureen: 'Maureen’s in. I’ll sit over here.', Gerald: 'Gerald’s in. He walked across the form.' }[n]); },
  pour(v) { cup = brew(+v, here().cups); draw(); scrollTo(0, 0); }, sip() { if (cup.stage !== 'sip') return; cup.sips++; if (cup.sips === 3) cup.stage = 'swirl'; draw(); }, swirl: () => settle(),
  see(v) { if (cup.stage !== 'guess') return; cup.guess = +v; cup.stage = 'done'; const L = here().cups ||= []; if (!L.includes(cup.shape)) L.push(cup.shape); keep(); draw(); },
  recup() { cup = null; draw(); scrollTo(0, 0); },
  wipe() { orb.done = true; draw(); }, reorb() { orb = null; draw(); scrollTo(0, 0); },
  topack() { shut(); view = 'cards'; draw(); scrollTo(0, 0); },
  hunt() { hunt = newHunt(shuffle); hunt.start = Date.now(); hunt.say = 'Right, eyes peeled.'; draw(); scrollTo(0, 0); },
  grab(v) {
    const h = hunt, s = h.spots[v], last = h.got === h.want.length;
    if (last) h.say = pick(['They’re not over there. I’ve looked.', 'No. And why’s everybody staring at my forehead?', 'Those aren’t glasses. I don’t think. I can’t see.']);
    else if (s.l === h.want[h.got]) { h.say = LOST[s.l][2]; h.got++; h.hint = false; }
    else h.say = s.l === undefined ? CLUTTER[s.c][1] : `That’s ${LOST[s.l][0]}. Handy, but not what I asked for.`;
    draw();
  },
  hint() { hunt.hint = true; if (hunt.got === hunt.want.length) hunt.say = 'Keith’s pointing at my head and laughing. I don’t know why.'; draw(); if (hunt.got === hunt.want.length) scrollTo(0, 0); },
  onhead() { const h = hunt; if (h.got < h.want.length) h.say = 'Get off, I’ve just had this set.'; else { h.end = Date.now(); const t = Math.round((h.end - h.start) / 1000); here().find = Math.min(here().find || Infinity, t); keep(); confetti(); scrollTo(0, 0); } draw(); },
  court() { court = { q: shuffle([...CHARGES.keys()]).slice(0, 5), i: 0, g: 0, a: null }; draw(); scrollTo(0, 0); },
  judge(v) { if (court.a !== null) return; court.a = +v; court.g += +v; court.t = Date.now(); draw(); }, nextcrime() { if (Date.now() - court.t < 500) return; court.i++; court.a = null; draw(); scrollTo(0, 0); },
  copytrial() { const [, t, w] = SENTENCES.filter(x => court.g >= x[0]).pop(); copy(`I put Doreen’s husband Keith on trial. Verdict: ${t}. “${w}”`, 'Copied. He’ll never live it down.'); },
  go(v) { if (v === 'side') { hunt = null; court = null; orb = null; cup = null; } view = v; draw(); scrollTo(0, 0); }, who(v) { who = v; draw(); },
  per: v => send('per', { per: G.per + +v }),
  idea() { const i = [...document.querySelectorAll('.g')], t = i.find(x => !x.value.trim()), o = IDEAS.filter(x => !i.some(y => y.value === x)); if (!t) return msg('They’re all full. Rub one out first.'); t.value = o[Math.floor(Math.random() * o.length)]; t.focus(); },
  async invite() { if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ title: 'New Year, New Bingo', text: `${G.name} are doing New Year bingo. Get your resolutions in`, url: link }); } catch (x) { if (x.name === 'AbortError') return; } await copy(link); },
  hostlink: () => copy(`${link}#host=${host()}`, 'Host link copied. Save it somewhere private.'),
  deal: () => pop(`<h2>Is everybody in?</h2><p>${e(names(G.players.map(p => p.name)))}.</p><p>${left() > 0 && left() < Infinity ? 'Doreen will do this herself at midnight, so only do it if you can’t wait. ' : ''}Once you deal, everyone can read everyone’s. Last chance to take out the weird one.</p><div class="row"><button data-a="go-deal" data-v="3">Deal 3 by 3 cards</button>${smallestPool(G.players) >= 16 ? '<button data-a="go-deal" data-v="4">Deal 4 by 4, harder</button>' : ''}${X}</div>`),
  async 'go-deal'(v) { view = 'cards'; if (await send('deal', { size: +v })) { shut(); scrollTo(0, 0); } },
  'ask-remove': v => pop(`<h2>Remove ${e(G.players.find(p => p.id === v)?.name)}?</h2><p>Their resolutions go in the bin.</p><div class="row"><button data-a="remove" data-v="${e(v)}">Remove</button>${X}</div>`),
  async remove(v) { if (await send('remove', { id: v, token: here().mine[v] })) { delete here().mine[v]; keep(); draw(); shut(); } },
  'ask-reopen': () => pop(`<h2>Deal new cards?</h2><p>Everyone loses the card and fortune they’ve got now. The resolutions stay, and so does anything already done.</p><div class="row"><button data-a="reopen">Throw away the cards</button>${X}</div>`),
  async reopen() { if (await send('reopen')) { shut(); scrollTo(0, 0); } },
  reveal(v) { turning = v; setTimeout(() => turning = null, 1500); return send('reveal', { id: v }); },
  ask() {
    const A = goals(), open = G.deal.cards[who].filter(x => x !== 'free' && !G.wins[x]), g = A[pick(open)];
    pop(`<div class="mid"><div class="tarot ball" style="max-width:170px">${hero('Doreen')}</div><p style="margin-top:16px">${g ? `Will ${e(g.name)} really do “${e(g.text)}”?` : 'What else can you see, Doreen?'}</p><p class="say">${g ? pick(VERDICTS) : 'Nothing, love. You’ve got a full card. Go home.'}</p><div class="row">${g ? '<button data-a="ask">Ask again</button>' : ''}<button class="q" data-a="shut">Thank you, Doreen</button></div></div>`);
  }, mark, mark2(v) { shut(); return mark(v); },
  sq(v) { const g = goals()[v], w = G.wins[v]; pop(`<div class="mid"><span class="num big">${g.n}</span><h2>${e(g.text)}</h2><p>${e(g.name)}’s idea, not mine. ${w ? 'Done on ' + e(new Date(w).toLocaleDateString()) + '.' : 'Not done yet.'}</p><div class="row"><button data-a="mark2" data-v="${e(v)}">${w ? 'Undo' : 'They did it'}</button><button class="q" data-a="shut">Close</button></div></div>`); },
  prize: k => pop(`<h2>${PRIZES[k][0]}</h2><form id="pf" data-k="${k}"><label for="pz">The prize</label><input id="pz" maxlength="120" value="${e(G.prizes[k])}"><p class="sm">Or tap an idea:</p>${PRIZES[k][2].map(t => `<button type="button" class="q" data-a="pick" data-v="${e(t)}" style="display:block;width:100%;text-align:left;margin-top:8px">${e(t)}</button>`).join('')}<div class="row" style="margin-top:18px"><button>Save prize</button>${X}</div></form>`),
  pick(v) { $('pz').value = v; },
  copycard() { const p = G.players.find(x => x.id === who), A = goals(), f = A[G.deal.fortunes[who]]; return copy(`${p.name}’s ${G.year} bingo card\n` + G.deal.cards[who].filter(x => x !== 'free').map(x => `${G.wins[x] ? '[x]' : '[ ]'} ${A[x].n}. ${A[x].name}: ${A[x].text}`).join('\n') + (G.seen[who] ? `\nFortune: ${f.name} will “${f.text}”` : '')); },
  copytable: () => copy(`${G.name}: New Year, New Bingo ${G.year}\n` + order().map((s, i) => `${i + 1}. ${s.p.name}: ${status(s)}, ${s.own} of their own done`).join('\n') + '\n' + link)
};
if ($('app').firstElementChild) $('app').firstElementChild.textContent = pick(SHUFFLE);
const busy = new Set();
document.addEventListener('click', async ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const k = b.dataset.a + b.dataset.v; if (busy.has(k)) return; busy.add(k); try { await act[b.dataset.a](b.dataset.v); } finally { busy.delete(k); } });
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const b = ev.submitter, id = ev.target.id; if (b) b.disabled = true;
  try {
    if (id === 'new') { const r = await post('/api/groups', { name: $('gn').value, year: +$('gy').value, closes: +new Date(+$('gy').value, 0, 1) }); if (r) { groups[r.code] = { name: $('gn').value.trim(), host: r.host, mine: {} }; store('rb-groups', groups); location.href = '/g/' + r.code; } }
    if (id === 'pf' && await send('prize', { key: ev.target.dataset.k, text: $('pz').value })) shut();
    if (id === 'oq') { newOrb($('oqi').value.trim()); document.activeElement?.blur(); draw(); scrollTo(0, 0); }
    if (id === 'in') { const n = $('who').value.trim().replace(/\s+/g, ' '); if (!n) { $('who').focus(); return msg('I need something to call you, love.'); } here().name2 = n; keep(); draw(); scrollTo(0, 0); }
    if (id === 'f') { pull(); const d = draft, r = await send('seal', { ...d, token: here().mine[d.id] }); if (r) { here().mine[r.id] = r.token; keep(); if (!here().name2) here().name2 = d.name.trim(); keep(); draft = null; sealedNow = true; draw(); sealedNow = false; scrollTo(0, 0); msg(`${sealing || pick(SEALED)}, ${d.name.trim()}.`); } }
  } finally { if (b) b.disabled = false; }
});
const sorry = t => { $('app').innerHTML = `<div class="two"><div><h1>Doreen can’t find it</h1><p>${e(t)}</p><p><a style="color:inherit" href="/">Back to the start</a></p></div><div class="tarot">${back}</div></div>`; };
document.addEventListener('input', () => { if (draft) { pull(); hi(); room(); } });
let timer, beat;
function connect() {
  clearTimeout(timer);
  if (ws && ws.readyState < 2) return;
  const s = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/g/${code}/ws`);
  let alive = Date.now(); clearInterval(beat);
  beat = setInterval(() => { if (Date.now() - alive > 70000) return s.close(); if (s.readyState === 1) s.send('ping'); }, 30000);
  s.onmessage = m => { alive = Date.now(); tries = 0; if (m.data === 'pong') return; const j = JSON.parse(m.data); if (j.t) return live(j); got(j); hi(); };
  s.onopen = () => { lastHi = ''; hi(true); };
  s.onclose = () => { if (ws === s) { ws = null; timer = setTimeout(connect, Math.min(30000, 1000 * 2 ** tries++)); } };
}
if (!code) location.pathname === '/' ? $('app').innerHTML = landing() : sorry('That page doesn’t exist.');
else {
  try {
    const r = await fetch('/api/g/' + code), j = await r.json();
    if (r.ok) { got(j); connect(); document.addEventListener('visibilitychange', () => { if (!document.hidden) connect(); }); } else sorry(j.error);
  } catch { sorry('No connection. Reload the page to try again.'); }
}
