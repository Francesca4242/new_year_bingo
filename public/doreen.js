// Mystic Doreen: clairvoyant, bingo caller, does not do refunds. All her lines live here.
export const pick = a => a[Math.floor(Math.random() * a.length)];

// Her world: husband Keith, sister Maureen (not speaking), a cat called Gerald, Tuesdays at the Legion.
// One set per tarot card, in the same order as ARCANA in tarot.js.
export const READINGS = [
  ['The Star. That’s a good one, that. Maureen got it once and won a hamper.', 'Ooh, the Star. I’d buy a raffle ticket if I were you.'],
  ['The Sun! Last time I turned this over, Keith got sunburnt in Rhyl.', 'The Sun. Someone’s going to be very pleased with themselves and we’ll all have to hear about it.'],
  ['The Moon. Means there’s a secret. It wasn’t me who told you.', 'The Moon. I never sleep when this one comes up. Mind you, that could be the cheese.'],
  ['Wheel of Fortune. I applied for the telly one in 1994. Never heard back.', 'Wheel of Fortune. Could go either way. That’s forty pounds, please.'],
  ['The Lovers! Don’t look at me like that, I only turn them over.', 'The Lovers. I got this the week I met Keith, so be careful.'],
  ['The Tower. Now don’t panic. It’s only bad if you own a tower.', 'Oh. The Tower. Have you got contents insurance?'],
  ['The World! You’ll finish something this year. Not like Keith and that bathroom.', 'The World. Lovely card. I’d frame it, but then I’d be one short.'],
  ['The Magician. I went out with one. Kept finding eggs.', 'The Magician. Someone’s going to surprise you. Try to act surprised.'],
  ['The Fool. It’s not an insult, love, it means a fresh start. It’s a bit of an insult.', 'The Fool. Off you go, bag on a stick, no coat. Text me when you get there.'],
  ['The High Priestess. She knows things. She’s basically me with better curtains.', 'The High Priestess. Trust your gut. Not about kebabs.'],
  ['The Empress. Treat yourself. The nice biscuits, not the ones for visitors.', 'The Empress! Things will grow. Could be tomatoes, could be the overdraft.'],
  ['The Emperor. Somebody’s about to be very bossy. Check it’s not you.', 'The Emperor. Put your foot down about something. The bins, maybe.'],
  ['The Hierophant. Nobody can say it. It means do what your nan told you.', 'The Hierophant. Ask someone older for advice. I’m free Wednesdays.'],
  ['The Chariot! You’re going places. Check for a rail replacement bus.', 'The Chariot. Full steam ahead. I got this one the day I passed my test, on the sixth go.'],
  ['Strength. That lion’s being held by kindness. Doesn’t work on Gerald.', 'Strength. You’ve got more than you think. You’ll still want help with the jar.'],
  ['The Hermit. Have a night in. Turn your phone over. Not now, I’m talking.', 'The Hermit. That’s Keith in his shed.'],
  ['Justice. You’ll get what’s coming to you. I mean that nicely.', 'Justice. Somebody owes you a tenner and they know it.'],
  ['The Hanged Man. Look at it from another angle. Gerald’s only up there because he wants to be.', 'The Hanged Man. Nothing’s moving for a bit. Have a sit down.'],
  ['Death! It’s only change, so stop crying. New job, new flat, new fringe.', 'Death. Something’s finishing. I’d say the milk.'],
  ['Temperance. A bit of everything and not too much of it. I’ve never managed it either.', 'Temperance. Drink some water. I can see what you’ve had tonight.'],
  ['The Devil. That’s Gerald on a Sunday. Watch out for bad habits, he’s got nine.', 'The Devil. You’ll be tempted. It’s the cheese counter, I can see it clearly.'],
  ['Judgement. A big trumpet’s about to go off. You might want to answer it.', 'Judgement. Time to forgive somebody. I’m not ringing Maureen, but you go ahead.']];

// The reading room: what you can ask about, and how Doreen wraps up.
export const TOPICS = [
  ['Just tell me', ['Overall? You’ll be fine. Take a coat.', 'I’ve seen worse. I’ve seen Maureen’s.', 'That’s a good spread, that. I’d have it framed if I hadn’t just used my last nail.', 'It all points to a Thursday. I don’t know which.']],
  ['My resolutions', ['You’ll do at least one. I’m not saying which, because you’ll only do that one.', 'Start with the easy one. Everybody’s watching the hard one.', 'I can see you doing it. You’ve gone very red, but you’re doing it.', 'If you started today you’d be ahead of everyone. I’ve seen their cards.']],
  ['Love', ['Somebody likes you. They’re just being strange about it.', 'Be nice to the next person who holds a door. That’s all I’m getting.', 'I met Keith at a tombola. I’m only saying, go to more tombolas.', 'You don’t need anyone, love. But if they can cook, hear them out.']],
  ['Money', ['There’s money coming. There’s also a boiler coming.', 'Check your old coats. I’m seeing a fiver.', 'Don’t lend anything to a man called Clive.', 'You’ll be comfortable. I can’t tell if it’s money or slippers.']]];
export const SPOTS = ['What’s been', 'What’s going on now', 'What’s coming'];

export const VERDICTS = [
  'No. Next question.', 'Yes, but not in a way anyone will enjoy.', 'I’ve gone cold all over. No, hang on, the back door’s open.',
  'I’m getting a very strong yes. Or it’s the microwave.', 'They’ve already told people they have.', 'I asked Gerald and he left the room.',
  'Yes. On 31 December, at about ten to midnight, in a terrible mood.', 'They’ll buy all the gear. I can see the gear. It’s still in the bag.',
  'Can’t see it, love. I can see you ringing them about it every week, though.', 'I said yes to this for Maureen in 2009. We don’t speak now.',
  'They’ll do it once and call it a journey.', 'Ask me after my tea.', 'Yes! And I’ve only been wrong about marriages and the Grand National.',
  'It’s cloudy. I’ve given it a wipe and it’s still no.', 'I wouldn’t put money on it. I did put money on it. I’d like it back.'];

// Each is followed by a comma and the person's name.
export const SEALED = ['All sealed up. Too late to change it to “drink more water”', 'Sealed. I didn’t look. I looked a bit', 'Right, that’s in the envelope. I’ve licked it and everything', 'Sealed. Really? All of them? Good for you'];
export const UNDO = ['Stamp’s off. I’ve used nail varnish remover.', 'Taken it off. I knew they were fibbing.'];
export const SHUFFLE = ['Doreen’s just finding her glasses', 'Hang on, the cat’s on the cards', 'Doreen’s on the phone, won’t be a sec', 'Plugging the crystal ball in'];
export const EMPTY = 'Not a soul. I’ve put sausage rolls out and everything.';
export const REACT = ['I said they would. Keith, didn’t I say?', 'Well, I’ve lost two pounds on that.', 'Good. Now they can stop going on about it.', 'I’d like to see a photo, personally.', 'I had them down as all talk.', 'Gerald’s thrilled. That’s his thrilled face.'];
export const WON = ['Somebody check that card. I’ve been caught out before.', 'Ooh, you jammy so-and-so.', 'I’m supposed to act surprised, so: ooh.', 'There was a fight at the Legion over one of these.'];

export const CALLS = { 1: 'Keith’s hairs, one', 2: 'One little duck and his mate', 3: 'Cup of tea, three sugars', 4: 'Knock at the door, pretend we’re out', 5: 'Man alive, just about', 6: 'Half a dozen, one’s cracked', 7: 'Lucky for some', 8: 'Garden gate, needs oiling', 9: 'Doctor’s orders, ignored', 10: 'Bo Derek, ask your dad', 11: 'Legs eleven', 12: 'One dozen, I only wanted six', 13: 'Unlucky for Keith', 14: 'Valentine’s Day, got a card from the bank', 15: 'Young and keen, it’ll pass', 16: 'Never been kissed, not round here', 17: 'Dancing queen, bad knee', 18: 'Coming of age, coming home at four', 19: 'Goodbye teens, hello back pain', 20: 'One score, no idea who’s winning', 21: 'Key of the door, it’s under the gnome', 22: 'Two little ducks', 23: 'The Lord is my shepherd, he’s on holiday', 24: 'Two dozen, I’ve started so I’ll finish', 25: 'Duck and dive', 26: 'Pick and mix, no picking', 27: 'Gateway to heaven, mind the step', 28: 'In a state, don’t look at the kitchen', 29: 'Rise and shine, five more minutes', 30: 'Dirty Gertie, she owes me a tenner', 33: 'All the threes', 39: 'Thirty-nine steps, take the lift', 40: 'Life begins, apparently', 44: 'Droopy drawers', 50: 'Half a century, doesn’t look it', 55: 'All the fives', 57: 'Beans', 66: 'Clickety click, that’s my hip', 76: 'Trombones, don’t ask', 90: 'Top of the shop' };

// The wheel lands on somebody. Reads after "Who's most likely to…"
export const WHO = ['give up by the 3rd of January?', 'buy all the gear and never use it?', 'say “it’s basically the same thing” when it isn’t?', 'actually do all of theirs, the show-off?', 'cry at an advert this year?', 'forget they ever played this?', 'get a haircut they regret?', 'turn up in the wrong week?', 'start a podcast?', 'end up on the local news?', 'still have their Christmas tree up in March?', 'fall asleep before midnight?', 'get barred from a garden centre?', 'adopt a cat by accident?', 'text their ex tonight?', 'win the lottery and not tell us?', 'say “new year, new me” with a straight face?', 'lose their phone by Friday?', 'marry someone called Keith?', 'get stuck in a wetsuit?', 'argue with a self-checkout?', 'come first and never shut up about it?'];
// Shown inside empty boxes as a nudge. Never saved.
export const HINTS = ['e.g. Run 10k without being chased', 'e.g. Go to Portugal', 'e.g. Learn to make a decent curry', 'e.g. Finally fix the bathroom door', 'e.g. Read a whole book, with pages', 'e.g. Swim in a lake', 'e.g. Ring Mum every Sunday', 'e.g. Learn the splits'];
export const ARRIVE = ['just walked in', 'is here. Budge up', 'made it', 'has turned up', 'is in. Someone get them a drink'];
export const LEFT = ['Lovely. Now we wait.', 'I’ve got a feeling about one of you. Not a good one.', 'Has anyone got a pen that works?', 'Give the wheel a spin. I’ve oiled it.', 'Gerald’s sat on somebody’s envelope.', 'Keith’s asking if there’s a buffet. There isn’t, Keith.', 'No peeking at each other’s. That’s my job.'];

// Checked facts: [topic, fact, Doreen's aside, optional month-day when it is shown first]. Keep "said to" wording where historians hedge.
export const FACTS = [
  ['Old new years', 'In England and Wales, New Year’s Day used to be 25 March, known as Lady Day. It stayed that way from 1155 until 1752.', 'Much better. Nobody should start a diet in January.', '3-25'],
  ['Old new years', 'That made 24 March the old New Year’s Eve in England. Elizabeth I died on it in 1603, which people at the time still called 1602.', 'One more day and she’d have got the buffet.', '3-24'],
  ['Old new years', 'Lady Day is the feast of the Annunciation, when the angel Gabriel told Mary she’d have a baby. It falls exactly nine months before Christmas.', 'See, he turned up in person. I do it over the phone.', '3-25'],
  ['Old new years', 'When England moved New Year to 1 January, 1751 was cut short. It began on 25 March, ended on 31 December and lasted only 282 days.', 'I’d have kept mine that year. Possibly.'],
  ['Old new years', 'In 1752, Britain also skipped 11 days to fix its calendar. Wednesday 2 September was followed by Thursday 14 September.', 'My library books would’ve been late and I’d have had to explain it to Pat.'],
  ['Old new years', 'The UK tax year starts on 6 April because of Lady Day. The old 25 March start was shifted to make up for the days lost in the calendar change.', 'I did not see my tax bill coming and I think that says a lot.', '4-6'],
  ['Old new years', 'Scotland moved New Year’s Day to 1 January in 1600, but England waited until 1752. For a century and a half, crossing the border in February could change the year.', 'You’d never know when to put the bins out.'],
  ['Old new years', 'In the Gwaun Valley in Wales, people still celebrate the old New Year, Hen Galan, on 13 January. Children go door to door singing for sweets or money.', 'So if you’ve already had the biscuits, you’ve got till the 13th.', '1-13'],
  ['Old new years', 'Nowruz, the Persian new year, begins at the spring equinox. Families set a table with seven things that start with the letter S.', 'Sherry. Sausages. Snowballs, the drink. Sherry again.', '3-20'],
  ['Old new years', 'Ethiopia’s new year usually falls on 11 September. Its calendar has 13 months and runs seven to eight years behind most of the world’s.', 'Seven years younger? How much are flights?', '9-11'],
  ['New Year’s Eve', 'In Ecuador, people burn stuffed dolls on New Year’s Eve to say goodbye to the old year. Some are made to look like politicians or celebrities.', 'Keith asked why ours had his jumper on.'],
  ['New Year’s Eve', 'In Greece, a coin is baked into the New Year cake. Whoever finds it is said to have good luck all year.', 'I found mine with a filling.'],
  ['New Year’s Eve', 'In 1994, some islands in Kiribati had no 31 December. They jumped straight to 1 January 1995 when the date line moved.', 'I’d already done my hair.'],
  ['New Year’s Eve', 'Samoa skipped 30 December 2011 altogether by switching sides of the date line. People went to bed on Thursday and woke up on Saturday.', 'That was my sister’s wedding, that.'],
  ['New Year’s Eve', 'Christmas was banned in Scotland in 1640 and only became a public holiday there in 1958. That’s a big part of why Hogmanay is such a party.', '318 years with no selection box. I’d be drinking as well.'],
  ['New Year’s Eve', 'Robert Burns sent “Auld Lang Syne” to a publisher in 1788, saying he’d taken it down from an old man. It was first printed with a different tune.', 'I just move my mouth after the first bit. Everyone does.'],
  ['Resolutions', 'On 31 December 1661, the diarist Samuel Pepys swore off wine and plays. He was drinking wine again before January was out.', 'He lasted longer than Keith.'],
  ['Resolutions', 'Pepys once decided a new theatre didn’t count towards his no-plays vow, because it hadn’t been built when he made it.', 'I use that one for the new Greggs.'],
  ['Predicting the future', 'Before a sea battle in 249 BC, a Roman commander’s sacred chickens refused to eat, a terrible omen. The story goes that he threw them overboard, saying “let them drink”. He lost.', 'I’ve had customers like that.'],
  ['Predicting the future', 'King Croesus asked the oracle at Delphi if he should attack Persia. She said he’d destroy a great empire. According to Herodotus, he did: his own.', 'Didn’t ask WHOSE empire, did he? They never ask.'],
  ['Predicting the future', 'The oldest known Chinese writing is on oracle bones: ox bones and turtle shells used to ask about the future over 3,000 years ago.', 'I only ever get “turn left at the garage” off a turtle.'],
  ['Predicting the future', 'The Etruscans predicted the future from sheep’s livers. A bronze practice liver survives in Italy, labelled with the names of the gods.', 'I tried it with a pâté. It said lunch.'],
  ['Predicting the future', 'Paul the Octopus correctly picked the winner of eight matches at the 2010 World Cup, including the final.', 'Never even met me and he took all my work that summer.'],
  ['Predicting the future', 'In 1995, the engineer Bob Metcalfe predicted the internet would collapse within a year. It didn’t, so he put his article in a blender with water and ate it.', 'I’ve been wrong hundreds of times and nobody’s made me eat anything.'],
  ['New Year’s Eve', 'In Spain, people eat 12 grapes at midnight, one for each month, in time with the bells.', 'I did it with satsumas. Don’t.'],
  ['New Year’s Eve', 'In Denmark, throwing plates at your loved ones’ homes is meant to bring them luck.', 'I did it to Maureen’s. She’s not Danish.'],
  ['New Year’s Eve', 'In Colombia, people walk an empty suitcase round the block in the hope of a year full of travel.', 'I got as far as the chip shop.'],
  ['New Year’s Eve', 'In Brazil, many people wear white and head for the beach, where some jump over seven waves.', 'White trousers? At the seaside? With my luck?'],
  ['New Year’s Eve', 'In Scotland, the first person through your door after midnight brings gifts such as coal, shortbread or whisky. Tall, dark-haired men are traditionally the luckiest.', 'We got the man about the boiler. He was ever so nice about it.'],
  ['New Year’s Eve', 'In Japan, temple bells ring 108 times to drive away 108 worldly passions, including greed and envy.', 'What are the other hundred?'],
  ['New Year’s Eve', 'In Japan, people eat long soba noodles at the year’s end. The length is a wish for a long life, and they snap easily, to cut off bad luck.', 'I had a Pot Noodle. I think it still counts.'],
  ['New Year’s Eve', 'The first Times Square ball dropped in 1907. It was iron and wood, weighed 700 pounds and carried 100 light bulbs.', 'I dropped mine once. Went straight through to the downstairs flat.'],
  ['New Year’s Eve', 'The Times Square ball wasn’t dropped in 1942 or 1943, because of wartime light restrictions.', 'They all just stood there being quiet. Imagine Maureen.'],
  ['Resolutions', 'The Babylonians are often said to have made the first new year promises, about 4,000 years ago. They vowed to pay debts and return things they’d borrowed.', 'Maureen. The casserole dish. It’s been eleven years.'],
  ['Resolutions', 'For the Babylonians, the new year began in March, when crops were planted.', 'I start mine in March as well. Of whichever year.'],
  ['Resolutions', 'January is named after Janus, the Roman god who could look back at the old year and forward to the new.', 'Two faces. I’m not naming names, but Maureen.'],
  ['Resolutions', 'In one 2002 study, 46% of people who made a resolution were still succeeding six months later. Among people who wanted to change but didn’t make one, it was 4%.', 'So write it down. On paper. Not on your hand, Keith.'],
  ['Resolutions', 'One of the earliest known mentions of “new year resolutions” is in a Boston newspaper from 1813.', 'And by the 14th they’d all packed it in.'],
  ['Fortune telling', 'Tarot began as a card game in 15th-century Italy. There’s no sign of it being widely used for fortunes until the late 1700s.', 'So for ages it was basically Snap.'],
  ['Fortune telling', 'A Frenchman called Jean-Baptiste Alliette was among the first to give tarot cards fortune-telling meanings. He worked as Etteilla, his surname backwards.', 'Mine’s Neerod. I sound like a drain cleaner.'],
  ['Fortune telling', 'The most famous tarot deck was drawn by the artist Pamela Colman Smith around 1909, and named after the publisher and the man who commissioned it.', 'Pamela did all the drawings and two blokes got the credit. I’ll leave that there.'],
  ['Fortune telling', 'John Dee, adviser to Elizabeth I, is said to have called up spirits with a black mirror. It’s in the British Museum, and tests show the stone came from Mexico.', 'I use the oven door. Same thing, more gravy.'],
  ['Fortune telling', 'At New Year in Finland, people melt a little tin, drop it in cold water and read their future in the shape.', 'It’s a blob. It’s always a blob. You say “ooh, a boat” and move on.'],
  ['Fortune telling', 'A Magic 8 Ball has 20 answers: ten yes, five no and five that won’t commit.', 'And nobody ever asks it for a refund.'],
  ['Fortune telling', 'The man behind the Magic 8 Ball, Albert Carter, was the son of a clairvoyant from Cincinnati.', 'My lad sells conservatories.'],
  ['Fortune telling', 'Fortune cookies probably started in Japan. Crackers with fortunes were being made near Kyoto in the 1870s.', 'Mine said “you will be hungry again soon”. Spot on.']];

// Stand-ins, for when there aren't enough of you or you just want to try it out.
export const LODGERS = {
  Keith: ['Finish the bathroom', 'Label the cable drawer', 'Go to the tip only once a week', 'Ring the caravan man', 'Learn what the hob buttons do', 'Find my other slipper', 'Say sorry to the bus driver', 'Eat a salad where people can see'],
  Maureen: ['Ring Doreen first', 'Give the casserole dish back', 'Win another hamper', 'Admit the trifle was shop-bought', 'Do the splits at a wedding', 'Get a tattoo of a budgie', 'Return a library book from 1987', 'Stop saying I’m 59'],
  Gerald: ['Catch the red dot', 'Sit in a new box', 'Knock ten things off the shelf', 'Go outside, then straight back in', 'Eat a whole ham', 'Ignore someone important', 'Sleep on a black coat', 'Win a staring contest'] };
