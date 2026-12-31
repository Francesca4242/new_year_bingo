import { shuffle, stat, defaultYear, smallestPool } from './game.js';
import { hero, back, face } from './tarot.js';
import { pick, READINGS, VERDICTS, SEALED, UNDO, SHUFFLE, EMPTY, REACT, WON, CALLS, FACTS } from './doreen.js';
const $ = i => document.getElementById(i), e = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const names = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

const IDEAS = ['Run 5k without stopping', 'Read 12 books', 'Cook a three-course meal for friends', 'Visit a country I have never been to', 'Swim in the sea', 'Go a full month without takeaway', 'Say hello in five new languages', 'See a sunrise on purpose', 'Finish an online course', 'Host a dinner party', 'Go to a gig alone', 'Grow something I can eat', 'Take a holiday by train', 'Send ten handwritten letters', 'Learn one song on an instrument', 'Spend a weekend without my phone', 'Try a sport I have never played', 'Delete 5,000 old photos'];
const PRIZES = {
  bingo: ['First bingo', 'First to complete a line on their card.', ['Guest of honour next New Year’s Eve: picks the theme and brings nothing', 'A dinner cooked by everyone else', 'The travelling trophy: the ugliest charity-shop ornament we can find, displayed all year', 'The pot: everyone puts in a small equal stake tonight']],
  fortune: ['Best fortune', 'First whose tarot fortune comes true.', ['Writes one silly resolution for everybody next year', 'Must be addressed as “Your Mysticness” for all of January', 'Picks the film for every group movie night', 'A mystery gift, wrapped tonight', 'Loser of their choice sings them a song on the group call']],
  hero: ['Resolution hero', 'Most of their own resolutions done by the end of the year.', ['A toast and a speech in their honour at midnight', 'One favour voucher from everybody', 'Last place makes them breakfast on New Year’s Day', 'Last place posts them a handwritten apology', 'Chooses the next group day out']]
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

const prizes = L => `<h2 style="margin-top:36px">Prizes</h2><p>Three ways to win, so nobody is out by February.</p><div class="pz">${Object.entries(PRIZES).map(([k, [t, d]]) => `<section class="pap"><h3>${t}</h3><p class="sm">${d}</p><p><b>${e(G.prizes[k] || 'No prize chosen yet')}</b></p>${L ? `<p>${L[k].length ? (k === 'hero' ? 'Leading: ' : 'Won by ') + e(names(L[k].map(s => s.p.name))) : 'Still up for grabs'}</p>` : ''}${host() ? `<button class="q" data-a="prize" data-v="${k}">${G.prizes[k] ? 'Change' : 'Choose a prize'}</button>` : ''}</section>`).join('')}</div>`;

// Works through a shuffled list, so no fact repeats until they have all been seen.
const today = `${new Date().getMonth() + 1}-${new Date().getDate()}`;
let deck = shuffle([...FACTS.keys()]).sort((a, b) => (FACTS[b][3] === today) - (FACTS[a][3] === today));
const factBody = () => { const [t, f, d] = FACTS[deck[0]]; return `<small>${t}</small><p class="say">${f}</p><p><i>Doreen says: ${d}</i></p>`; };
const facts = () => `<section class="pap facts"><h2>Doreen’s little book of facts</h2><div id="fact" aria-live="polite">${factBody()}</div><button class="q" data-a="fact">Tell me another</button></section>`;
const landing = () => `<div class="two"><div class="lead"><h1>Your bingo card is your friends’ resolutions</h1><p>Everyone writes theirs. Mystic Doreen, clairvoyant and bingo caller, shuffles and deals them out. When a friend keeps a resolution, you stamp your card.</p>
  <form id="new"><label for="gn">Name your group</label><input id="gn" maxlength="40" autocomplete="off" placeholder="The Thursday lot"><label for="gy">Resolutions for</label><select id="gy">${[-1, 0, 1].map(i => defaultYear() + i).filter(y => y >= new Date().getFullYear()).map(y => `<option ${y === defaultYear() ? 'selected' : ''}>${y}</option>`).join('')}</select><div class="row" style="margin-top:14px"><button>Start a group</button></div></form>
  ${Object.keys(groups).length ? `<h2 style="margin-top:28px">Your groups</h2><ul>${Object.entries(groups).map(([c, g]) => `<li class="r"><a style="color:inherit;padding:8px 0" href="/g/${e(c)}">${e(g.name || 'Unnamed group')}${g.year ? ' ' + e(g.year) : ''}</a></li>`).join('')}</ul>` : ''}</div><div class="tarot">${hero('Mystic Doreen')}</div></div>${facts()}`;

function lobby() {
  const m = smallestPool(G.players), short = m < 8, mine = here().mine, mineIn = G.players.some(p => mine[p.id]), k = Math.ceil(8 / G.per) + 1;
  return `<div class="two"><div class="lead"><h1>${e(G.name)}, your ${e(G.year)} awaits</h1><p>Write ${G.per} resolutions and seal them. Nobody sees them until the cards are dealt. Doreen might, but she’s a professional.</p>
  <div class="row" style="margin:18px 0"><button data-a="add">${mineIn ? 'Add someone on this phone' : 'Write my resolutions'}</button><button class="q" data-a="invite">Invite friends</button></div>
  ${host() ? `<div class="row"><button data-a="deal" ${short ? 'disabled' : ''}>Shuffle and deal</button></div>` : ''}
  <p class="sm">${short ? (G.players.length < k ? `You need at least ${k} people to fill the cards.` : 'Somebody needs to write more: each card needs 8 resolutions from other people.') : host() ? 'Deal once everybody is in.' : 'Waiting for the host to deal.'}</p></div><div class="tarot">${hero(G.year)}</div></div>
  <div class="two top"><section class="pap"><h2>Sealed so far: ${G.players.length}</h2><ul>${G.players.map(p => `<li class="r"><span><b>${e(p.name)}</b><br><small>${p.count} sealed</small></span><span class="row">${mine[p.id] ? `<button class="q" data-a="edit" data-v="${e(p.id)}">Edit</button>` : ''}${host() || mine[p.id] ? `<button class="q" data-a="ask-remove" data-v="${e(p.id)}">Remove</button>` : ''}</span></li>`).join('') || `<li class="r"><span>${EMPTY} Be the first.</span></li>`}</ul>
  ${host() ? `<div class="row sp"><b>Resolutions each</b><span class="step"><button data-a="per" data-v="-1" aria-label="Fewer" ${G.per <= 3 ? 'disabled' : ''}>−</button><b>${G.per}</b><button data-a="per" data-v="1" aria-label="More" ${G.per >= 8 ? 'disabled' : ''}>+</button></span></div><p style="margin-top:18px"><button class="q" data-a="hostlink">Copy my host link</button></p><p class="sm">Keep this one to yourself. It lets you run the game from another device.</p>` : ''}</section>
  <section class="pap"><h2>How it works</h2><ol><li>Everyone seals ${G.per} things they’ll do in ${e(G.year)}.</li><li>The host deals. Your card holds other people’s resolutions.</li><li>Turn your tarot card to see your fortune: the one square fate has picked.</li><li>When someone keeps a resolution, it’s stamped on every card that has it.</li><li>First full line shouts bingo.</li></ol></section></div>${facts()}${prizes()}`;
}
function form() {
  const n = Math.max(G.per, draft.goals.length);
  return `<section class="pap" style="max-width:640px;margin:auto"><h1 style="font-size:34px">Seal your resolutions</h1><p>Make each one something friends can check: “run 10k”, not “get fit”. The spirits can’t stamp “be better”.</p><form id="f"><label for="nm">Your name</label><input id="nm" maxlength="24" autocomplete="off" value="${e(draft.name)}">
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
  <div class="mid">${seen ? `<div class="tarot${flip ? ' flip' : ''}">${face(D.arcana[p.id])}${flip ? burst() : ''}</div><p style="margin-top:18px">${reading(p)}</p><p>I see ${e(fg.name)}. And they will:</p><p class="say">“${e(fg.text)}”</p><p>${G.wins[f] ? 'It came true. Doreen accepts tips.' : `Look for the gold square, number ${fg.n}. Help it happen.`}</p>` : `<button class="tarot" data-a="reveal" data-v="${e(p.id)}" aria-label="Turn over ${e(p.name)}’s fortune">${back}</button><p style="margin-top:18px" class="say">Tap to turn ${e(p.name)}’s fortune</p>`}
  <div class="row"><button data-a="ask">Ask Mystic Doreen</button><button class="q" data-a="copycard">Copy card as text</button></div></div></div>${facts()}`;
}
const done = () => `<h1>Who kept one?</h1><p>Mark a resolution when it’s done and it’s stamped on every card that has it.</p><div class="two top" style="gap:0 24px">${G.players.map(p => `<section class="pap"><div class="row sp"><h2>${e(p.name)}</h2><b>${p.goals.filter(g => G.wins[g.id]).length} of ${p.goals.length}</b></div><ul>${p.goals.map(g => `<li class="r"><span class="num">${G.deal.numbers[g.id]}</span><span style="flex:1;overflow-wrap:anywhere" class="${G.wins[g.id] ? 'done' : ''}">${e(g.text)}</span><button ${G.wins[g.id] ? 'class="q"' : ''} data-a="mark" data-v="${e(g.id)}" style="flex:none" aria-label="${G.wins[g.id] ? 'Undo' : 'Mark done'}: ${e(g.text)}">${G.wins[g.id] ? 'Undo' : 'Done'}</button></li>`).join('')}</ul></section>`).join('')}</div>`;
const status = s => s.full ? 'Full house' : s.bingo < Infinity ? 'Bingo' : s.away + ' to go';
const order = () => stats().sort((a, b) => (a.bingo === b.bingo ? 0 : a.bingo - b.bingo) || a.away - b.away || b.hit - a.hit);
function standings() {
  const T = order(), first = k => { const t = Math.min(...T.map(s => s[k])); return t < Infinity ? T.filter(s => s[k] === t) : []; }, mx = Math.max(...T.map(s => s.own));
  return `<h1>${T[0].bingo < Infinity ? 'We have a bingo' : 'Eyes down. No bingo, but Doreen has a feeling'}</h1><section class="pap"><ul style="margin:0">${T.map((s, i) => `<li style="padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><div class="row sp"><h3>${e(s.p.name)}</h3><b>${status(s)}</b></div><div class="bar"><b style="width:${s.hit / s.of * 100}%"></b></div><small>${s.hit} of ${s.of} squares stamped, ${s.own} of ${s.p.goals.length} own resolutions kept</small></li>`).join('')}</ul></section>${prizes({ bingo: first('bingo'), fortune: first('fort'), hero: mx ? T.filter(s => s.own === mx) : [] })}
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
  if (JSON.stringify(s) === JSON.stringify(G)) return;
  const old = G; G = s; document.title = `${G.name} · Mystic Resolution Bingo`; keep(); draw();
  if (!old?.deal || !s.deal || JSON.stringify(old.deal) !== JSON.stringify(s.deal)) return;
  const fresh = Object.keys(s.wins).filter(i => !old.wins[i]);
  if (fresh.length === 1) call(fresh[0], old.wins); else if (fresh.length) msg(`${fresh.length} more resolutions kept.`);
}
// Everyone with the page open hears the caller.
function call(id, before) {
  const g = goals()[id], D = G.deal, b = stats(before), a = stats(), who = L => L.map(s => s.p.name), has = L => e(names(L)) + (L.length > 1 ? ' have ' : ' has ');
  const nb = who(a.filter((s, i) => s.bingo < Infinity && b[i].bingo === Infinity)), fh = who(a.filter((s, i) => s.full && !b[i].full)), ft = G.players.filter(p => D.fortunes[p.id] === id).map(p => p.name), on = G.players.filter(p => D.cards[p.id].includes(id)).map(p => p.name);
  pop(`<div class="mid"><span class="num big">${g.n}</span><h1>${nb.length ? 'Bingo!' : fh.length ? 'Full house!' : CALLS[g.n] || 'Eyes down, spirits up'}</h1><p><b>${e(g.name)}</b> kept a resolution: ${e(g.text)}</p>${nb.length ? `<p class="say">${has(nb)} a line</p>` : ''}${fh.length ? `<p class="say">${has(fh)} a full card</p>` : ''}${ft.length ? `<p><b>A fortune came true</b> for ${e(names(ft))}.</p>` : ''}<p>${on.length ? `Stamped for ${e(names(on))}.` : 'It wasn’t on anyone’s card, but it counts towards Resolution hero.'}</p><p><i>${pick(nb.length || fh.length ? WON : REACT)}</i></p><div class="row"><button data-a="shut">Carry on</button></div></div>`);
  if (nb.length || fh.length || ft.length) for (let i = 0; i < 40; i++) { const c = document.createElement('i'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#a3202f', '#dba94a', '#0e5c5e', '#fffaf0'][i % 4]};animation-delay:${Math.random()}s`; $('dlg').append(c); setTimeout(() => c.remove(), 4000); }
}
const pull = () => { if (draft && $('f')) { draft.name = $('nm').value; draft.goals = [...document.querySelectorAll('.g')].map(x => x.value); } };
const write = d => { draft = d; $('nav').hidden = true; $('app').innerHTML = form(); $('nm').focus(); scrollTo(0, 0); };
const mark = id => { const d = !G.wins[id]; return send('mark', { goal: id, done: d }).then(r => { if (r && !d) msg(pick(UNDO)); }); };
const act = {
  shut, fact() { deck.push(deck.shift()); $('fact').innerHTML = factBody(); }, add: () => write({ name: '', goals: [] }), cancel() { draft = null; draw(); },
  async edit(v) { const r = await send('mine', { id: v, token: here().mine[v] }); if (r) write({ id: v, name: G.players.find(p => p.id === v).name, goals: r.goals.map(g => g.text) }); },
  go(v) { view = v; draw(); scrollTo(0, 0); }, who(v) { who = v; draw(); },
  per: v => send('per', { per: G.per + +v }),
  idea() { const i = [...document.querySelectorAll('.g')], t = i.find(x => !x.value.trim()), o = IDEAS.filter(x => !i.some(y => y.value === x)); if (!t) return msg('Every line is full. Clear one first.'); t.value = o[Math.floor(Math.random() * o.length)]; t.focus(); },
  async invite() { if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ title: 'Mystic Resolution Bingo', text: `Join ${G.name} for Mystic Resolution Bingo`, url: link }); } catch (x) { if (x.name === 'AbortError') return; } await copy(link); },
  hostlink: () => copy(`${link}#host=${host()}`, 'Host link copied. Save it somewhere private.'),
  deal: () => pop(`<h2>Is everybody in?</h2><p>${e(names(G.players.map(p => p.name)))}.</p><p>Dealing breaks the seals: everyone will see everyone’s resolutions.</p><div class="row"><button data-a="go-deal" data-v="3">Deal 3 by 3 cards</button>${smallestPool(G.players) >= 16 ? '<button data-a="go-deal" data-v="4">Deal 4 by 4, harder</button>' : ''}${X}</div>`),
  async 'go-deal'(v) { view = 'cards'; if (await send('deal', { size: +v })) { shut(); scrollTo(0, 0); } },
  'ask-remove': v => pop(`<h2>Remove ${e(G.players.find(p => p.id === v)?.name)}?</h2><p>Their resolutions will be deleted.</p><div class="row"><button data-a="remove" data-v="${e(v)}">Remove</button>${X}</div>`),
  async remove(v) { if (await send('remove', { id: v, token: here().mine[v] })) { delete here().mine[v]; keep(); draw(); shut(); } },
  'ask-reopen': () => pop(`<h2>Deal new cards?</h2><p>This throws away everyone’s current card and fortune. Resolutions and the ones already kept are safe.</p><div class="row"><button data-a="reopen">Throw away the cards</button>${X}</div>`),
  async reopen() { if (await send('reopen')) { shut(); scrollTo(0, 0); } },
  reveal(v) { turning = v; setTimeout(() => turning = null, 1500); return send('reveal', { id: v }); },
  ask() {
    const A = goals(), open = G.deal.cards[who].filter(x => x !== 'free' && !G.wins[x]), g = A[pick(open)];
    pop(`<div class="mid"><div class="tarot ball" style="max-width:170px">${hero('Doreen')}</div><p style="margin-top:16px">${g ? `Will ${e(g.name)} really do “${e(g.text)}”?` : 'Is there anything left to foresee?'}</p><p class="say">${g ? pick(VERDICTS) : 'No, pet. Your card is full. Go and put the kettle on.'}</p><div class="row">${g ? '<button data-a="ask">Ask again</button>' : ''}<button class="q" data-a="shut">Thank you, Doreen</button></div></div>`);
  }, mark, mark2(v) { shut(); return mark(v); },
  sq(v) { const g = goals()[v], w = G.wins[v]; pop(`<div class="mid"><span class="num big">${g.n}</span><h2>${e(g.text)}</h2><p>${e(g.name)}’s resolution. ${w ? 'Kept on ' + e(new Date(w).toLocaleDateString()) + '.' : 'Not kept yet.'}</p><div class="row"><button data-a="mark2" data-v="${e(v)}">${w ? 'Undo' : 'They did it'}</button><button class="q" data-a="shut">Close</button></div></div>`); },
  prize: k => pop(`<h2>${PRIZES[k][0]}</h2><form id="pf" data-k="${k}"><label for="pz">The prize</label><input id="pz" maxlength="120" value="${e(G.prizes[k])}"><p class="sm">Or tap an idea:</p>${PRIZES[k][2].map(t => `<button type="button" class="q" data-a="pick" data-v="${e(t)}" style="display:block;width:100%;text-align:left;margin-top:8px">${e(t)}</button>`).join('')}<div class="row" style="margin-top:18px"><button>Save prize</button>${X}</div></form>`),
  pick(v) { $('pz').value = v; },
  copycard() { const p = G.players.find(x => x.id === who), A = goals(), f = A[G.deal.fortunes[who]]; return copy(`${p.name}’s ${G.year} bingo card\n` + G.deal.cards[who].filter(x => x !== 'free').map(x => `${G.wins[x] ? '[x]' : '[ ]'} ${A[x].n}. ${A[x].name}: ${A[x].text}`).join('\n') + (G.seen[who] ? `\nFortune: ${f.name} will “${f.text}”` : '')); },
  copytable: () => copy(`${G.name}, Mystic Resolution Bingo ${G.year}\n` + order().map((s, i) => `${i + 1}. ${s.p.name}: ${status(s)}, ${s.own} own kept`).join('\n') + '\n' + link)
};
if ($('app').firstElementChild) $('app').firstElementChild.textContent = pick(SHUFFLE);
const busy = new Set();
document.addEventListener('click', async ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const k = b.dataset.a + b.dataset.v; if (busy.has(k)) return; busy.add(k); try { await act[b.dataset.a](b.dataset.v); } finally { busy.delete(k); } });
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const b = ev.submitter, id = ev.target.id; if (b) b.disabled = true;
  try {
    if (id === 'new') { const r = await post('/api/groups', { name: $('gn').value, year: +$('gy').value }); if (r) { groups[r.code] = { name: $('gn').value.trim(), host: r.host, mine: {} }; store('rb-groups', groups); location.href = '/g/' + r.code; } }
    if (id === 'pf' && await send('prize', { key: ev.target.dataset.k, text: $('pz').value })) shut();
    if (id === 'f') { pull(); const d = draft, r = await send('seal', { ...d, token: here().mine[d.id] }); if (r) { here().mine[r.id] = r.token; keep(); draft = null; draw(); scrollTo(0, 0); msg(`${pick(SEALED)}, ${d.name.trim()}.`); } }
  } finally { if (b) b.disabled = false; }
});
const sorry = t => { $('app').innerHTML = `<div class="two"><div><h1>Even Doreen can’t see this one</h1><p>${e(t)}</p><p><a style="color:inherit" href="/">Back to the start</a></p></div><div class="tarot">${back}</div></div>`; };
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
