import { shuffle, stat, defaultYear, smallestPool } from './game.js';
import { hero, back, face } from './tarot.js';
import { pick, READINGS, VERDICTS, SEALED, UNDO, SHUFFLE, EMPTY, REACT, WON, CALLS, FACTS } from './doreen.js';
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
const landing = () => `<div class="two"><div class="lead"><h1>Bingo, but with your friends’ resolutions</h1><p>You all write some down. Mystic Doreen mixes them up and deals everyone a card full of other people’s. Dave finally runs that 10k? You get a stamp. So you’d better start being nice to Dave.</p>
  <form id="new"><label for="gn">Name your group</label><input id="gn" maxlength="40" autocomplete="off" placeholder="The Thursday lot"><label for="gy">Resolutions for</label><select id="gy">${[-1, 0, 1].map(i => defaultYear() + i).filter(y => y >= new Date().getFullYear()).map(y => `<option ${y === defaultYear() ? 'selected' : ''}>${y}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button>Start a group</button></div></form>
  ${Object.keys(groups).length ? `<h2 style="margin-top:28px">Your groups</h2><ul>${Object.entries(groups).map(([c, g]) => `<li class="r"><a style="color:inherit;padding:8px 0" href="/g/${e(c)}">${e(g.name || 'Unnamed group')}${g.year ? ' ' + e(g.year) : ''}</a></li>`).join('')}</ul>` : ''}</div><div class="tarot">${hero('Mystic Doreen')}</div></div>${facts()}`;

function lobby() {
  const m = smallestPool(G.players), short = m < 8, mine = here().mine, mineIn = G.players.some(p => mine[p.id]), k = Math.ceil(8 / G.per) + 1;
  return `<div class="two"><div class="lead"><h1>${e(G.name)}: right then, ${e(G.year)}</h1><p>Write down ${G.per} things you’re going to do. Nobody can see them until the cards are dealt, except Doreen, who says she won’t look.</p>${timer12()}
  <div class="row" style="margin:18px 0"><button data-a="add">${mineIn ? 'Add someone on this phone' : 'Write my resolutions'}</button><button class="q" data-a="invite">Invite friends</button></div>
  ${host() ? `<div class="row"><button ${left() > 0 && left() < Infinity ? 'class="q"' : ''} data-a="deal" ${short ? 'disabled' : ''}>${left() > 0 && left() < Infinity ? 'Deal early' : 'Shuffle and deal'}</button></div>` : ''}
  <p class="sm">${left() <= 0 ? 'Midnight’s been and gone and there still aren’t enough of you. The cards go out the second there are.' : short ? (G.players.length < k ? `You need at least ${k} people for this. Text someone.` : 'Not quite enough to go round. Get one more person in, or write a few more each.') : G.closes ? 'That’s enough people to play. Everyone else has until midnight.' : host() ? 'Wait till everyone’s in. Yes, even the one who’s always late.' : 'Now we wait for the host to deal. Get a drink.'}</p></div><div class="tarot">${hero(G.year)}</div></div>
  <div class="two top"><section class="pap"><h2>Sealed so far: ${G.players.length}</h2><ul>${G.players.map(p => `<li class="r"><span><b>${e(p.name)}</b><br><small>${p.count} sealed</small></span><span class="row">${mine[p.id] ? `<button class="q" data-a="edit" data-v="${e(p.id)}">Edit</button>` : ''}${host() || mine[p.id] ? `<button class="q" data-a="ask-remove" data-v="${e(p.id)}">Remove</button>` : ''}</span></li>`).join('') || `<li class="r"><span>${EMPTY} Be the first.</span></li>`}</ul>
  ${host() ? `<div class="row sp"><b>Resolutions each</b><span class="step"><button data-a="per" data-v="-1" aria-label="Fewer" ${G.per <= 3 ? 'disabled' : ''}>−</button><b>${G.per}</b><button data-a="per" data-v="1" aria-label="More" ${G.per >= 8 ? 'disabled' : ''}>+</button></span></div><p style="margin-top:18px"><button class="q" data-a="hostlink">Copy my host link</button></p><p class="sm">This one’s just for you. Anyone who has it can boss everyone about.</p>` : ''}</section>
  <section class="pap"><h2>How it works</h2><ol><li>Everyone writes ${G.per} things they’ll do in ${e(G.year)}.</li><li>${G.closes ? 'At midnight Doreen deals, ready or not.' : 'The host deals.'} You get a card of other people’s.</li><li>Turn over your tarot card. Doreen picks one square she’s got a feeling about.</li><li>Someone does one? Everyone who’s got it gets a stamp.</li><li>First to get a line shouts bingo. Out loud, wherever you are.</li></ol></section></div>${facts()}${prizes()}`;
}
function form() {
  const n = Math.max(G.per, draft.goals.length);
  return `<section class="pap" style="max-width:640px;margin:auto"><h1 style="font-size:34px">Seal your resolutions</h1><p>Pick things people can actually check. “Run 10k” is good. “Be more mindful” is not, and Doreen will sigh at you.</p>${left() > 0 && left() < Infinity ? `${timer12()}<p class="sm">Any gaps at midnight and Doreen fills them in for you. Keep this page open.</p>` : ''}<form id="f"><label for="nm">Your name</label><input id="nm" maxlength="24" autocomplete="off" value="${e(draft.name)}">
  ${[...Array(n)].map((_, i) => `<label for="g${i}">Resolution ${i + 1}</label><input id="g${i}" class="g" maxlength="70" autocomplete="off" value="${e(draft.goals[i])}">`).join('')}<div class="row" style="margin-top:20px"><button>Seal them</button><button type="button" class="q" data-a="idea">Give me an idea</button><button type="button" class="q" data-a="cancel">Cancel</button></div></form></section>`;
}
// The same card always gives the same person the same reading.
const reading = p => { const L = READINGS[G.deal.arcana[p.id]]; return L[p.id.charCodeAt(0) % L.length]; };
const burst = () => `<span class="burst" aria-hidden="true">${[...Array(14)].map((_, i) => `<i style="--a:${i * 360 / 14}deg;--d:${120 + i % 3 * 45}px"></i>`).join('')}</span>`;
function cards() {
  const P = G.players, D = G.deal, p = P.find(x => x.id === who) || P.find(x => here().mine[x.id]) || P[0]; who = p.id;
  const flip = turning === p.id, A = goals(), s = stat(p, D, G.wins), f = D.fortunes[p.id], fg = A[f], seen = G.seen[p.id];
  return `<div class="tabs" role="group" aria-label="Whose card">${P.map(x => `<button data-a="who" data-v="${e(x.id)}" aria-pressed="${x.id === who}">${e(x.name)}</button>`).join('')}</div>
  <div class="two top"><div class="card n${D.size}"><div class="hd"><h2>${e(p.name)}’s card</h2><b>${status(s)}</b></div><div class="grid" style="--n:${D.size}">${D.cards[p.id].map(x => x === 'free' ? `<div class="sq free on"><span>Free ${e(G.year)}</span></div>` : `<button class="sq${G.wins[x] ? ' on' : ''}${seen && x === f ? ' f' : ''}" data-a="sq" data-v="${e(x)}"><em>${A[x].n}</em><span>${e(A[x].text)}</span><i>${e(A[x].name)}</i></button>`).join('')}</div></div>
  <div class="mid">${seen ? `<div class="tarot${flip ? ' flip' : ''}">${face(D.arcana[p.id])}${flip ? burst() : ''}</div><p style="margin-top:18px">${reading(p)}</p><p>Anyway, I’m getting ${e(fg.name)}. I’m getting:</p><p class="say">“${e(fg.text)}”</p><p>${G.wins[f] ? 'It came true! Told you. Tips go in the jar.' : `That’s your gold square, number ${fg.n}. Go and nag them.`}</p>` : `<button class="tarot" data-a="reveal" data-v="${e(p.id)}" aria-label="Turn over ${e(p.name)}’s fortune">${back}</button><p style="margin-top:18px" class="say">Tap to turn ${e(p.name)}’s fortune</p>`}
  <div class="row"><button data-a="ask">Ask Mystic Doreen</button><button class="q" data-a="copycard">Copy card as text</button></div></div></div>${facts()}`;
}
const done = () => `<h1>Go on, who’s done one?</h1><p>Press Done and it gets stamped on everyone’s cards. No fibbing.</p><div class="two top" style="gap:0 24px">${G.players.map(p => `<section class="pap"><div class="row sp"><h2>${e(p.name)}</h2><b>${p.goals.filter(g => G.wins[g.id]).length} of ${p.goals.length}</b></div><ul>${p.goals.map(g => `<li class="r"><span class="num">${G.deal.numbers[g.id]}</span><span style="flex:1;overflow-wrap:anywhere" class="${G.wins[g.id] ? 'done' : ''}">${e(g.text)}</span><button ${G.wins[g.id] ? 'class="q"' : ''} data-a="mark" data-v="${e(g.id)}" style="flex:none" aria-label="${G.wins[g.id] ? 'Undo' : 'Mark done'}: ${e(g.text)}">${G.wins[g.id] ? 'Undo' : 'Done'}</button></li>`).join('')}</ul></section>`).join('')}</div>`;
const status = s => s.full ? 'Full house' : s.bingo < Infinity ? 'Bingo' : s.away + ' to go';
const order = () => stats().sort((a, b) => (a.bingo === b.bingo ? 0 : a.bingo - b.bingo) || a.away - b.away || b.hit - a.hit);
function standings() {
  const T = order(), first = k => { const t = Math.min(...T.map(s => s[k])); return t < Infinity ? T.filter(s => s[k] === t) : []; }, mx = Math.max(...T.map(s => s.own));
  return `<h1>${T[0].bingo < Infinity ? 'Somebody’s only gone and done it' : 'No bingo yet. Pull your fingers out'}</h1><section class="pap"><ul style="margin:0">${T.map((s, i) => `<li style="padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><div class="row sp"><h3>${e(s.p.name)}</h3><b>${status(s)}</b></div><div class="bar"><b style="width:${s.hit / s.of * 100}%"></b></div><small>${s.hit} of ${s.of} squares stamped, ${s.own} of ${s.p.goals.length} of their own done</small></li>`).join('')}</ul></section>${prizes({ bingo: first('bingo'), fortune: first('fort'), hero: mx ? T.filter(s => s.own === mx) : [] })}
  <div class="row" style="margin-top:26px"><button data-a="copytable">Copy standings as text</button><button class="q" data-a="invite">Copy group link</button>${host() ? '<button class="q" data-a="hostlink">Copy my host link</button><button class="q" data-a="ask-reopen">Add people or deal again</button>' : ''}</div>`;
}
const V = { cards, done, standings };
function draw() {
  if (draft) return; // never redraw over somebody typing
  $('nav').hidden = !G.deal;
  $('nav').innerHTML = [['cards', 'Cards'], ['done', 'Done it'], ['standings', 'Standings']].map(([k, t]) => `<button data-a="go" data-v="${k}" ${view === k ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  const f = document.activeElement?.dataset, a = f?.a, v = f?.v, sl = document.querySelector('.tabs')?.scrollLeft;
  $('app').innerHTML = G.deal ? V[view]() : lobby();
  const t = document.querySelector('.tabs'); if (t && sl) t.scrollLeft = sl;
  if (a) [...document.querySelectorAll('header [data-a],main [data-a]')].find(b => b.dataset.a === a && b.dataset.v === v)?.focus({ preventScroll: true });
}
function got(s) {
  skew = s.now - Date.now(); delete s.now;
  if (JSON.stringify(s) === JSON.stringify(G)) return;
  const old = G; G = s; document.title = `${G.name} · New Year, New Bingo`; keep(); draw();
  if (old && !old.deal && s.deal && s.closes && left() <= 0 && left() > -60000) {
    pop(`<div class="mid"><span class="num big">12</span><h1>Happy New Year!</h1><p>The cards are out. No changing your mind now.</p><p><i>Give someone a kiss. Not Keith.</i></p><div class="row"><button data-a="shut">Show me my card</button></div></div>`); confetti();
  }
  if (!old?.deal || !s.deal || JSON.stringify(old.deal) !== JSON.stringify(s.deal)) return;
  const fresh = Object.keys(s.wins).filter(i => !old.wins[i]);
  if (fresh.length === 1) call(fresh[0], old.wins); else if (fresh.length) msg(`${fresh.length} more done while you were out.`);
}
// Everyone with the page open hears the caller.
function call(id, before) {
  const g = goals()[id], D = G.deal, b = stats(before), a = stats(), who = L => L.map(s => s.p.name), has = L => e(names(L)) + (L.length > 1 ? ' have ' : ' has ');
  const nb = who(a.filter((s, i) => s.bingo < Infinity && b[i].bingo === Infinity)), fh = who(a.filter((s, i) => s.full && !b[i].full)), ft = G.players.filter(p => D.fortunes[p.id] === id).map(p => p.name), on = G.players.filter(p => D.cards[p.id].includes(id)).map(p => p.name);
  pop(`<div class="mid"><span class="num big">${g.n}</span><h1>${nb.length ? 'Bingo!' : fh.length ? 'Full house!' : CALLS[g.n] || 'Eyes down'}</h1><p><b>${e(g.name)}</b> only went and did it: ${e(g.text)}</p>${nb.length ? `<p class="say">${has(nb)} a line</p>` : ''}${fh.length ? `<p class="say">${has(fh)} a full card</p>` : ''}${ft.length ? `<p><b>A fortune came true</b> for ${e(names(ft))}.</p>` : ''}<p>${on.length ? `That’s a stamp for ${e(names(on))}.` : 'It wasn’t on anybody’s card, which is a shame, but it still counts for Resolution hero.'}</p><p><i>${pick(nb.length || fh.length ? WON : REACT)}</i></p><div class="row"><button data-a="shut">Carry on</button></div></div>`);
  if (nb.length || fh.length || ft.length) confetti();
}
function confetti() {
  for (let i = 0; i < 40; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#a3202f', '#dba94a', '#0e5c5e', '#fffaf0'][i % 4]};animation-delay:${Math.random()}s`; $('dlg').append(c); setTimeout(() => c.remove(), 4000); }
}
const pull = () => { if (draft && $('f')) { draft.name = $('nm').value; draft.goals = [...document.querySelectorAll('.g')].map(x => x.value); } };
const write = d => { draft = d; filled = false; sealing = ''; $('nav').hidden = true; $('app').innerHTML = form(); $('nm').focus(); scrollTo(0, 0); };
const mark = id => { const d = !G.wins[id]; return send('mark', { goal: id, done: d }).then(r => { if (r && !d) msg(pick(UNDO)); }); };
const act = {
  shut, fact() { deck.push(deck.shift()); $('fact').innerHTML = factBody(); }, add: () => write({ name: '', goals: [] }), cancel() { draft = null; draw(); },
  async edit(v) { const r = await send('mine', { id: v, token: here().mine[v] }); if (r) write({ id: v, name: G.players.find(p => p.id === v).name, goals: r.goals.map(g => g.text) }); },
  go(v) { view = v; draw(); scrollTo(0, 0); }, who(v) { who = v; draw(); },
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
    if (id === 'f') { pull(); const d = draft, r = await send('seal', { ...d, token: here().mine[d.id] }); if (r) { here().mine[r.id] = r.token; keep(); draft = null; draw(); scrollTo(0, 0); msg(`${sealing || pick(SEALED)}, ${d.name.trim()}.`); } }
  } finally { if (b) b.disabled = false; }
});
const sorry = t => { $('app').innerHTML = `<div class="two"><div><h1>Doreen can’t find it</h1><p>${e(t)}</p><p><a style="color:inherit" href="/">Back to the start</a></p></div><div class="tarot">${back}</div></div>`; };
let timer, beat;
function connect() {
  clearTimeout(timer);
  if (ws && ws.readyState < 2) return;
  const s = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/g/${code}/ws`);
  let alive = Date.now(); clearInterval(beat);
  beat = setInterval(() => { if (Date.now() - alive > 70000) return s.close(); if (s.readyState === 1) s.send('ping'); }, 30000);
  s.onmessage = m => { alive = Date.now(); tries = 0; if (m.data !== 'pong') got(JSON.parse(m.data)); };
  s.onclose = () => { if (ws === s) { ws = null; timer = setTimeout(connect, Math.min(30000, 1000 * 2 ** tries++)); } };
}
if (!code) location.pathname === '/' ? $('app').innerHTML = landing() : sorry('That page doesn’t exist.');
else {
  try {
    const r = await fetch('/api/g/' + code), j = await r.json();
    if (r.ok) { got(j); connect(); document.addEventListener('visibilitychange', () => { if (!document.hidden) connect(); }); } else sorry(j.error);
  } catch { sorry('No connection. Reload the page to try again.'); }
}
