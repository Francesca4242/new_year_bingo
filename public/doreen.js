// Mystic Doreen: clairvoyant, bingo caller, does not do refunds. All her lines live here.
export const pick = a => a[Math.floor(Math.random() * a.length)];

// One set per tarot card, in the same order as ARCANA in tarot.js.
export const READINGS = [
  ['The Star! Lovely. Means hope, or that I’ve left the big light on.', 'The Star. Aim high, pet. Then a bit lower. There.'],
  ['The Sun! Joy, warmth, and forgetting the suncream.', 'The Sun. Somebody’s about to be unbearably pleased with themselves.'],
  ['The Moon. Mystery, secrets, and a snack at 2am.', 'The Moon. Something is hidden. It’s usually the telly remote.'],
  ['The Wheel of Fortune! What goes around comes around, like the 42 bus.', 'The Wheel is turning. It needs oil, but it’s turning.'],
  ['The Lovers! Calm down, it means commitment. To a resolution.', 'The Lovers. Follow your heart, but check the opening hours.'],
  ['The Tower. Dramatic, isn’t it? Probably just a wobbly shelf.', 'The Tower. Chaos is coming, and it’s bringing a plus one.'],
  ['The World! Completion, triumph, a nice sit down.', 'The World. Everything comes together, except the flat-pack.'],
  ['The Magician! Turns “I might” into “I have”. Also does birthdays.', 'The Magician. Great power, slightly itchy cape.']];

export const VERDICTS = [
  'The spirits say yes. The spirits have been wrong before.', 'I see it happening on the 31st of December, at about ten to midnight.',
  'Definitely. I’d put your money on it.', 'My ball has gone foggy. That’s either a no or the kettle.',
  'Yes, but they’ll never stop talking about it.', 'They’ll do it by March and be smug until June.',
  'I asked your nan. She laughed.', 'The signs are strong. The willpower is medium.',
  'Only if you nag them. The stars are clear on the nagging.', 'It is written. In pencil.',
  'I see new kit, bought in January, still with the tags on.', 'Yes! Sorry, that was for the next table. Ask again.',
  'Mercury is in the lounge, so not this week.', 'A tall stranger will help. Or a calendar reminder.'];

export const SEALED = ['The wax is dry. No backing out now', 'Sealed. The spirits have it in writing', 'Sealed. Doreen peeked, and she’s impressed', 'Sealed. Bold words'];
export const UNDO = ['Stamp removed. We’ll say no more about it.', 'Stamp removed. The spirits are tutting.'];
export const SHUFFLE = ['Shuffling the deck', 'Warming up the ball', 'Finding Doreen’s glasses', 'Consulting the spirits, please hold'];
export const EMPTY = 'Not a soul. And Doreen would know.';
export const REACT = ['Doreen saw it coming. She says that every time.', 'Somebody fetch them a biscuit.', 'The spirits are doing a little clap.', 'Doreen owes the ghost a fiver.', 'Well, I’ll go to the foot of our stairs.'];
export const WON = ['Dabbers down! Nobody likes a show-off, but go on.', 'Eyes up, house called, spirits screaming.', 'Check the card! Then check it again, they look shifty.'];

export const CALLS = { 1: 'On its own, bless it', 2: 'Me and my shadow', 3: 'Cup of tea', 4: 'Knock at the door, it’s fate', 5: 'High five from beyond', 6: 'Half a dozen eggs', 7: 'Lucky seven, allegedly', 8: 'Garden gate, mind the gnome', 9: 'Cat’s last life', 10: 'Ten out of ten, no notes', 11: 'Legs eleven', 12: 'A dozen doughnuts', 13: 'Unlucky for the others', 14: 'Two weeks’ holiday', 15: 'Fashionably late', 16: 'Never been haunted', 17: 'Dancing queen', 18: 'Old enough to know better', 19: 'Nearly twenty, still trying', 20: 'Perfect vision, says Doreen', 21: 'Key of the door, lost already', 22: 'Two little ducks, quack quack', 23: 'Two and three, wait and see', 24: 'All day long', 25: 'Duck and dive', 26: 'A to Z', 27: 'Gateway to heaven, no pushing', 28: 'In a state', 29: 'Twenty-nine, again', 30: 'Dirty thirty, wash your hands', 33: 'All the threes', 39: 'Steps, seven and otherwise', 40: 'Life begins', 44: 'Droopy drawers', 50: 'Half a century', 55: 'All the fives', 57: 'Beans meet destiny', 66: 'Clickety click', 76: 'Trombones', 90: 'Top of the shop' };

// Checked facts: [topic, fact, Doreen's aside, optional month-day when it is shown first]. Keep "said to" wording where historians hedge.
export const FACTS = [
  ['Old new years', 'In England and Wales, New Year’s Day used to be 25 March, known as Lady Day. It stayed that way from 1155 until 1752.', 'Daffodils out, bit of sun. We had it right.', '3-25'],
  ['Old new years', 'That made 24 March the old New Year’s Eve in England. Elizabeth I died on it in 1603, which people at the time still called 1602.', 'Missed the fireworks by a day.', '3-24'],
  ['Old new years', 'Lady Day is the feast of the Annunciation, when the angel Gabriel told Mary she’d have a baby. It falls exactly nine months before Christmas.', 'Now that’s a prediction.', '3-25'],
  ['Old new years', 'When England moved New Year to 1 January, 1751 was cut short. It began on 25 March, ended on 31 December and lasted only 282 days.', 'Resolutions were 23% easier that year.'],
  ['Old new years', 'In 1752, Britain also skipped 11 days to fix its calendar. Wednesday 2 September was followed by Thursday 14 September.', 'I had a hair appointment on the 9th.'],
  ['Old new years', 'The UK tax year starts on 6 April because of Lady Day. The old 25 March start was shifted to make up for the days lost in the calendar change.', 'Even the spirits can’t get you out of that one.', '4-6'],
  ['Old new years', 'Scotland moved New Year’s Day to 1 January in 1600, but England waited until 1752. For a century and a half, crossing the border in February could change the year.', 'Jet lag, but on a horse.'],
  ['Old new years', 'In the Gwaun Valley in Wales, people still celebrate the old New Year, Hen Galan, on 13 January. Children go door to door singing for sweets or money.', 'A second go. Very wise.', '1-13'],
  ['Old new years', 'Nowruz, the Persian new year, begins at the spring equinox. Families set a table with seven things that start with the letter S.', 'Sausages, sherry, scones… I’ll keep going.', '3-20'],
  ['Old new years', 'Ethiopia’s new year usually falls on 11 September. Its calendar has 13 months and runs seven to eight years behind most of the world’s.', 'So I’m not late. I’m Ethiopian.', '9-11'],
  ['New Year’s Eve', 'In Ecuador, people burn stuffed dolls on New Year’s Eve to say goodbye to the old year. Some are made to look like politicians or celebrities.', 'I’m saying nothing.'],
  ['New Year’s Eve', 'In Greece, a coin is baked into the New Year cake. Whoever finds it is said to have good luck all year.', 'And a good dentist, hopefully.'],
  ['New Year’s Eve', 'In 1994, some islands in Kiribati had no 31 December. They jumped straight to 1 January 1995 when the date line moved.', 'Imagine the outfit you’d already bought.'],
  ['New Year’s Eve', 'Samoa skipped 30 December 2011 altogether by switching sides of the date line. People went to bed on Thursday and woke up on Saturday.', 'I’ve had weekends like that.'],
  ['New Year’s Eve', 'Christmas was banned in Scotland in 1640 and only became a public holiday there in 1958. That’s a big part of why Hogmanay is such a party.', 'All that pent-up jingling.'],
  ['New Year’s Eve', 'Robert Burns sent “Auld Lang Syne” to a publisher in 1788, saying he’d taken it down from an old man. It was first printed with a different tune.', 'And nobody has known the second verse since.'],
  ['Resolutions', 'On 31 December 1661, the diarist Samuel Pepys swore off wine and plays. He was drinking wine again before January was out.', 'A man after my own heart.'],
  ['Resolutions', 'Pepys once decided a new theatre didn’t count towards his no-plays vow, because it hadn’t been built when he made it.', 'Don’t try that on this lot. It’s in writing.'],
  ['Predicting the future', 'Before a sea battle in 249 BC, a Roman commander’s sacred chickens refused to eat, a terrible omen. The story goes that he threw them overboard, saying “let them drink”. He lost.', 'Always listen to the chickens.'],
  ['Predicting the future', 'King Croesus asked the oracle at Delphi if he should attack Persia. She said he’d destroy a great empire. According to Herodotus, he did: his own.', 'Always ask a follow-up question.'],
  ['Predicting the future', 'The oldest known Chinese writing is on oracle bones: ox bones and turtle shells used to ask about the future over 3,000 years ago.', 'And still easier to read than my prescription.'],
  ['Predicting the future', 'The Etruscans predicted the future from sheep’s livers. A bronze practice liver survives in Italy, labelled with the names of the gods.', 'I tried it with a pâté. Nothing.'],
  ['Predicting the future', 'Paul the Octopus correctly picked the winner of eight matches at the 2010 World Cup, including the final.', 'Eight for eight, and eight arms. Coincidence?'],
  ['Predicting the future', 'In 1995, the engineer Bob Metcalfe predicted the internet would collapse within a year. It didn’t, so he put his article in a blender with water and ate it.', 'Now that is a forfeit. Take notes.'],
  ['New Year’s Eve', 'In Spain, people eat 12 grapes at midnight, one for each month, in time with the bells.', 'Chew, for heaven’s sake.'],
  ['New Year’s Eve', 'In Denmark, throwing plates at your loved ones’ homes is meant to bring them luck.', 'Check they’re Danish first.'],
  ['New Year’s Eve', 'In Colombia, people walk an empty suitcase round the block in the hope of a year full of travel.', 'Still cheaper than the airport.'],
  ['New Year’s Eve', 'In Brazil, many people wear white and head for the beach, where some jump over seven waves.', 'White, near the sea. Brave.'],
  ['New Year’s Eve', 'In Scotland, the first person through your door after midnight brings gifts such as coal, shortbread or whisky. Tall, dark-haired men are traditionally the luckiest.', 'I’ve left the door open since 1987.'],
  ['New Year’s Eve', 'In Japan, temple bells ring 108 times to drive away 108 worldly passions, including greed and envy.', 'I’d need at least 110.'],
  ['New Year’s Eve', 'In Japan, people eat long soba noodles at the year’s end. The length is a wish for a long life, and they snap easily, to cut off bad luck.', 'Medicinal noodles. I’m in.'],
  ['New Year’s Eve', 'The first Times Square ball dropped in 1907. It was iron and wood, weighed 700 pounds and carried 100 light bulbs.', 'Mine fits in a handbag.'],
  ['New Year’s Eve', 'The Times Square ball wasn’t dropped in 1942 or 1943, because of wartime light restrictions.', 'Midnight turned up anyway.'],
  ['Resolutions', 'The Babylonians are often said to have made the first new year promises, about 4,000 years ago. They vowed to pay debts and return things they’d borrowed.', 'You know who you are. I want my casserole dish.'],
  ['Resolutions', 'For the Babylonians, the new year began in March, when crops were planted.', 'So if January goes badly, you’ve got a spare.'],
  ['Resolutions', 'January is named after Janus, the Roman god who could look back at the old year and forward to the new.', 'Two faces. I’ve got a cousin like that.'],
  ['Resolutions', 'In one 2002 study, 46% of people who made a resolution were still succeeding six months later. Among people who wanted to change but didn’t make one, it was 4%.', 'So write it down, pet.'],
  ['Resolutions', 'One of the earliest known mentions of “new year resolutions” is in a Boston newspaper from 1813.', 'Presumably followed by a gym advert.'],
  ['Fortune telling', 'Tarot began as a card game in 15th-century Italy. There’s no sign of it being widely used for fortunes until the late 1700s.', 'Three hundred years of missed bookings.'],
  ['Fortune telling', 'A Frenchman called Jean-Baptiste Alliette was among the first to give tarot cards fortune-telling meanings. He worked as Etteilla, his surname backwards.', 'Neerod. No, doesn’t work for me.'],
  ['Fortune telling', 'The most famous tarot deck was drawn by the artist Pamela Colman Smith around 1909, and named after the publisher and the man who commissioned it.', 'Typical. Say her name: Pamela.'],
  ['Fortune telling', 'John Dee, adviser to Elizabeth I, is said to have called up spirits with a black mirror. It’s in the British Museum, and tests show the stone came from Mexico.', 'I use the back of a spoon.'],
  ['Fortune telling', 'At New Year in Finland, people melt a little tin, drop it in cold water and read their future in the shape.', 'It’s always a blob. Blobs are lucky.'],
  ['Fortune telling', 'A Magic 8 Ball has 20 answers: ten yes, five no and five that won’t commit.', 'We trained together.'],
  ['Fortune telling', 'The man behind the Magic 8 Ball, Albert Carter, was the son of a clairvoyant from Cincinnati.', 'She must have seen that coming.'],
  ['Fortune telling', 'Fortune cookies probably started in Japan. Crackers with fortunes were being made near Kyoto in the 1870s.', 'A biscuit that talks back. Perfect.']];
