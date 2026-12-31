// The silly games on the side. Nothing in here touches the bingo.
const K = '#2b1210', P = '#f4e4c1', R = '#a3202f', T = '#0e5c5e', G = '#dba94a';
const L = `stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const svg = d => `<svg viewBox="0 0 60 60" aria-hidden="true">${d}</svg>`;
const CAT = `<path d="M8 30L6 6l14 9h20l14-9-2 24q2 26-22 27Q6 56 8 30z" fill="#d9792b" ${L}/><path d="M26 14v8M30 13v10M34 14v8" stroke="#8f4511" stroke-width="3"/><path d="M15 29l10 3M45 29l-10 3" fill="none" ${L}/><path d="M26 38h8l-4 5zM14 40L2 38M14 44L3 47M46 40l12-2M46 44l11 3" fill="${K}" ${L} style="stroke-width:1.8"/>`;

// Things Doreen has lost: [what she calls it, picture, what she says when you find it]
export const LOST = [
  ['my teeth', `<path d="M14 8h32l-4 48H18z" fill="#cfe9df" ${L}/><path d="M16 20h28l-2 34H18z" fill="#8cc4bd"/><path d="M19 32q11-9 22 0v6q-11-6-22 0zM20 46q10 6 20 0v-6q-10 5-20 0z" fill="#fff" ${L}/>`, 'Lovely. I’ve been on soup since Boxing Day.'],
  ['the telly remote', `<g transform="rotate(16 30 30)"><rect x="20" y="4" width="20" height="52" rx="5" fill="${K}"/><circle cx="30" cy="13" r="4.5" fill="${R}"/>${[24, 32, 40, 48].map(y => `<path d="M25 ${y}h2M29 ${y}h2M33 ${y}h2" stroke="${P}" stroke-width="4"/>`).join('')}</g>`, 'Good. Hide it from Keith, he only wants the darts.'],
  ['my car keys', `<circle cx="22" cy="18" r="13" fill="none" stroke="${K}" stroke-width="8"/><circle cx="22" cy="18" r="13" fill="none" stroke="${G}" stroke-width="4"/><path d="M26 30l12 26 5-3-2-4 5-2-3-6-4 1-6-14zM16 31l-6 25 6 1 1-5 5 1 2-7-4-1 2-13z" fill="${G}" ${L}/>`, 'Ta. I sold the car in 2015 but I like to have them.'],
  ['a sausage roll', `<path d="M6 34q0-14 14-15h24q12 2 11 15-1 12-12 13H18Q7 46 6 34z" fill="#d99a4a" ${L}/><path d="M22 23l6 9M32 22l6 10M42 23l5 8" stroke="#8f4511" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="35" r="7" fill="#c98a7c" ${L}/>`, 'I’ll have that. It’s been there since Tuesday but it’s had the window open.'],
  ['Gerald', CAT, 'There you are. He doesn’t like you. He doesn’t like anyone.'],
  ['my lottery ticket', `<g transform="rotate(-10 30 30)"><path d="M12 6h36v48l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="#fffaf0" ${L}/><path d="M12 6h36v12H12z" fill="${R}" ${L}/>${[26, 35].map(y => [20, 30, 40].map(x => `<circle cx="${x}" cy="${y}" r="3.4" fill="${T}"/>`).join('')).join('')}</g>`, 'Four numbers! No, hang on. It’s upside down.'],
  ['Keith’s other slipper', `<path d="M4 40q0-12 14-14 6-14 20-10 18 4 19 20 0 8-8 8H10q-6 0-6-4z" fill="#26375c" ${L}/><path d="M20 27q8-10 18-8 14 3 15 15-14-8-33-7z" fill="${R}" ${L}/>`, 'He’s been hopping since Christmas. I didn’t like to say I’d seen it.'],
  ['my crystal ball', `<path d="M16 44h28l5 12H11z" fill="${G}" ${L}/><circle cx="30" cy="26" r="21" fill="#cfe9df" ${L}/><path d="M17 21q4-9 12-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M31 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${R}"/>`, 'I should’ve seen that coming, really.']];
// Clutter: [picture, what she says if you hand it to her]
export const CLUTTER = [
  [`<path d="M10 14h32v36q0 6-6 6H16q-6 0-6-6z" fill="${T}" ${L}/><path d="M42 22q14-2 12 12-2 10-12 9" fill="none" stroke="${K}" stroke-width="6"/><path d="M18 26l8 8 8-8" fill="none" stroke="${P}" stroke-width="3"/>`, 'That’s a mug, love. I’ve already got Keith.'],
  [`<path d="M22 22h16v34H22z" fill="${P}" ${L}/><path d="M30 22v-6" ${L}/><path d="M30 2q9 10 0 15-9-5 0-15z" fill="#e8862e" ${L}/><path d="M14 52h32v5H14z" fill="${G}" ${L}/>`, 'That’s a candle. It’s lit. Put it down.'],
  [`<path d="M30 36Q8 34 10 12q18 2 20 24Q30 10 50 8q2 24-20 28z" fill="#4e8a4b" ${L}/><path d="M16 36h28l-4 21H20z" fill="#c9622f" ${L}/>`, 'No, that’s the plant. It’s plastic. I’ve watered it for nine years.'],
  [`<path d="M12 26q0-8 18-8t18 8v18q0 12-18 12T12 44z" fill="#7d1a5a" ${L}/><path d="M48 30l10-8M12 28Q0 26 3 38q2 8 10 6M24 18q6-10 12 0" fill="none" ${L} style="stroke-width:5"/><circle cx="30" cy="9" r="4" fill="${G}" ${L}/>`, 'Teapot. Pop the kettle on while you’re up, though.'],
  [`<path d="M6 44h46v12H6z" fill="${R}" ${L}/><path d="M10 31h42v13H10z" fill="${G}" ${L}/><path d="M8 18h38v13H8z" fill="${T}" ${L}/><path d="M14 24h18M18 38h20M14 50h22" stroke="${P}" stroke-width="2.5"/>`, 'Those are library books. Don’t look at the date.'],
  [`<circle cx="30" cy="34" r="22" fill="${R}" ${L}/><circle cx="30" cy="34" r="13" fill="#fffaf0"/><text x="30" y="40" text-anchor="middle" font-family="Limelight,serif" font-size="16" fill="${K}">88</text>`, 'That’s off the bingo machine. Keep your voice down.'],
  [`<path d="M8 6h44v50H8z" fill="${G}" ${L}/><path d="M15 13h30v36H15z" fill="#8cc4bd" ${L}/><circle cx="30" cy="27" r="7" fill="#f2c79c" ${L}/><path d="M18 49q2-14 12-14t12 14z" fill="#7d1a5a" ${L}/><path d="M22 24q0-9 8-9t8 9q-8-5-16 0z" fill="#8f4511"/>`, 'That’s Maureen. Turn it to face the wall, please.'],
  [`<path d="M18 4h20v26l14 12q6 10-6 14-8 2-16-6L18 38z" fill="${P}" ${L}/><path d="M18 10h20M18 17h20" stroke="${R}" stroke-width="4"/><circle cx="46" cy="49" r="4" fill="${K}"/>`, 'A sock. You can keep that.']];
export const thing = svg;
export const newHunt = shuffle => {
  const spots = shuffle([...LOST.map((_, i) => ({ l: i })), ...[...Array(22)].map((_, i) => ({ c: i % CLUTTER.length }))]);
  return { spots: spots.map(s => ({ ...s, x: Math.random() * 3 - 1.5, r: Math.random() * 16 - 8 })), want: shuffle([...LOST.keys()]).slice(0, 5), got: 0, start: 0, end: 0, hint: false, say: '' };
};
export const keith = `<svg viewBox="0 0 200 200" role="img" aria-label="Keith, looking sheepish"><path d="M30 200q0-54 52-60h36q52 6 52 60z" fill="#fffaf0" ${L}/><path d="M30 200q0-46 36-56l8 56zM170 200q0-46-36-56l-8 56z" fill="#4e8a4b" ${L}/><path d="M84 124h32v24q-16 14-32 0z" fill="#dba07a"/><path d="M100 44c-36 0-46 24-44 50 2 30 20 48 44 48s42-18 44-48c2-26-8-50-44-50z" fill="#f2c79c" ${L}/><path d="M56 92q-12-4-10 8 2 12 12 12M144 92q12-4 10 8-2 12-12 12" fill="#f2c79c" ${L}/><path d="M46 74q0-44 54-44 50 0 54 36l20 8q-8 10-30 8-46-10-98-8z" fill="#7a5230" ${L}/><path d="M50 68q48-12 100 0" fill="none" stroke="#5a3a1e" stroke-width="4"/><path d="M68 92l18-7M132 92l-18-7" ${L} style="stroke-width:5"/><circle cx="82" cy="102" r="4" fill="${K}"/><circle cx="118" cy="102" r="4" fill="${K}"/><path d="M100 98q-14 16 0 18 14-2 0-18z" fill="#e58f73" ${L}/><path d="M100 118q-10-6-24 2-6 4-10 2 6 12 20 8 8-2 14-6 6 4 14 6 14 4 20-8-4 2-10-2-14-8-24-2z" fill="#b9b2a6" ${L}/></svg>`;
// Keith's charge sheet: [what he did, if you say guilty, if you let him off]
export const CHARGES = [
  ['He’s been “just popping” to the tip since half past nine this morning.', 'Thank you. He’s come home with more than he took.', 'You’re soft. He’s got a second wheelbarrow now.'],
  ['He started the bathroom in 2011. We’ve got a tap.', 'It’s not even connected to anything.', 'You come and wash your hair in the kitchen, then.'],
  ['He told the doctor I was his carer.', 'I’m his wife. It’s worse hours.', 'The doctor believed him as well.'],
  ['He puts empty milk back in the fridge. “So we know we’re out.”', 'Forty years I’ve been saying it. Forty years.', 'Oh, so you do it too.'],
  ['He bought me an air fryer for our anniversary and he’s kept his shoes in it.', 'They came out lovely, mind.', 'Fine. You’re having chips at ours next time.'],
  ['He’s taught Gerald to open the fridge.', 'We’ve lost a whole ham.', 'You wouldn’t say that if it was your ham.'],
  ['He claps when the plane lands. We were on a bus.', 'The driver bowed. Don’t encourage them.', 'All right, it was a very good stop.'],
  ['He said my tarot was “a bit of fun” in front of customers.', 'I pulled him the Tower and he went quite pale.', 'Careful. I know your star sign.'],
  ['He waved at Maureen. In the street. With his whole arm.', 'After what she said about my trifle.', 'Whose side are you on? Don’t answer that.'],
  ['He’s got a drawer of cables and he won’t say what any of them are for.', 'One of them’s for a caravan. We’ve never had a caravan.', 'He’ll be thrilled. He’ll show you the drawer.'],
  ['He records the weather. He watches it on a Sunday to see if they were right.', 'They weren’t. We had to hear about it.', 'You can come and watch it with him, then.'],
  ['I asked him to hold my bag for one minute and he ate my emergency Twix.', 'It was an emergency Twix, Keith.', 'He’s not even sorry. Look at the moustache. That’s Twix.'],
  ['He does the big light on at nine at night. Straight on. No warning.', 'I’ve not been able to see since.', 'You’re a big light person. I might have known.'],
  ['He told the Legion I’d “retired” so he could have my chair.', 'I came in on the Tuesday and he fell off it.', 'I’ll remember this when I’m calling your numbers.']];
export const SENTENCES = [
  [0, 'Not guilty of anything', 'Has he paid you? He’s going to be unbearable now.'],
  [2, 'Let off with a warning', 'He’s doing the washing up tonight and he’s doing it properly, with the hot tap.'],
  [4, 'Sent to the shed', 'Till Easter. He’s got a flask and he’s allowed the radio.'],
  [5, 'Banished to Maureen’s', 'Every single one! Pack his slippers. Well, slipper.']];

// What turns up in the crystal ball: [picture, Doreen's answer]. Each has to work with or without a question.
export const VISIONS = [
  [LOST[4][1], 'It’s Gerald. It’s always Gerald, he sits behind it. I’m calling that a no.'],
  [CLUTTER[3][0], 'A teapot! That’s a yes. Milk, one sugar, since you’re asking.'],
  [LOST[0][1], 'Teeth. Something’s going to come out that you wish hadn’t. So yes, but quietly.'],
  [CLUTTER[7][0], 'One sock. You’ve got half of what you need. Try behind the radiator.'],
  [LOST[5][1], 'A lottery ticket. Big yes. Small print, but a big yes.'],
  [CLUTTER[6][0], 'Oh, it’s Maureen. Whatever it is, don’t. Give me a minute.'],
  [LOST[3][1], 'A sausage roll. Do it, but eat something first.'],
  [CLUTTER[2][0], 'A plant. It’ll come good if you leave it alone, which you won’t.'],
  [LOST[2][1], 'Keys! You’re off somewhere. Check your pocket. The other pocket.'],
  [CLUTTER[5][0], 'Two fat ladies. That’s last night’s bingo, it’s still got the channel on. Ask again.'],
  [LOST[6][1], 'A slipper. The answer’s no, and you’ll be much happier at home.'],
  [CLUTTER[1][0], 'A candle. It’s a yes for now. Keep an eye on it.'],
  [LOST[1][1], 'The remote. You’re more in charge of this than you think. Unless Keith’s got it.'],
  [CLUTTER[4][0], 'Books. You already know the answer, you just don’t like it.']];
