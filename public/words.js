// Every word that isn't a button. Keep them short.
export const pick = a => a[Math.floor(Math.random() * a.length)];
// Who Doreen is. Only shown to people who tap her.
export const STORY = [
  ['I’m Mystic Doreen', 'I call the bingo and I see the future. Mostly on Thursdays.', 'head'],
  ['How I got the gift', 'I fell off a donkey in Skegness in 1974. I’ve known things ever since.', 'ball'],
  ['I lose everything', 'Keys, teeth, bingo balls. Fancy a rummage?', 'keys'],
  ['That’s Gerald', 'He’s my cat. He only bites liars.', 'cat'],
  ['And that’s Keith', 'My husband. He started the bathroom in 2011. We’ve got a bath and a tap. He does bring me tea every morning, mind.', 'keith']];
// Her little book. What opens the next page is in `ways` in game.js.
// [title, page, then what her diary for the day of the donkey says: when and where, and the entry]
export const SECRETS = [
  ['The donkey', 'I didn’t fall off that donkey in 1974. I was pushed. By Sandra.', '10 August 1974, 10am. Skegness', 'Paid 10p to ride a donkey called Clive. He had one good eye and he used it to look at me like I owed him money. Sandra said, ‘Hold on tight, Doreen.’ I should have known. She’s never cared if I held on.'],
  ['Sandra', 'She ran the bingo at the other end of the pier. She wanted my spot. And my cardigan.', '10.05am. By the whelk stall', 'Two hands on my back. I’d know those hands anywhere. I’ve seen them in my biscuit tin. Clive bolted. I shut my eyes and saw a bright light, a tall stranger and a full house on Thursday.'],
  ['The man with the chips', 'A young man helped me up and gave me his chips. I told him he’d marry a beautiful woman with a bad hip. That was Keith.', '10.06am. In a sandcastle', 'A lad with chips asked if I was all right. I said, ‘You’re Keith.’ He went white. It was knitted on his jumper. He gave me a chip anyway. It was cold. Best chip I’ve ever had.'],
  ['The bathroom', 'He’s slow on purpose. He thinks when it’s done I’ll find him another job. I will. It’s the loft.', '11am. On the sea wall', 'The strap came off my handbag when I landed. Keith said he’d have it mended by teatime. He took the whole bag to bits. P.S. Got it back in 1981.'],
  ['What Gerald knows', 'He’s only bitten Keith once. I’d asked if he liked my hair.', '12 noon. The prom', 'A ginger cat followed us all the way from the whelks. He bit Sandra. I’ve called him Gerald. P.S. Yes, the same Gerald. I don’t ask.'],
  ['The gift', 'I can’t really see the future, love. People tell me what they want, and then they go and do it. Look at you. Don’t tell Sandra.', 'Bedtime', 'Went back and gave Clive my last chip. He looked at me with his good eye and I knew just what he was thinking. He was thinking about chips. That’s all the gift is, really. You just have to look at somebody properly. Night night.']];
// New looks for your card. You pick one when a bonus comes true or you get a line. [what it's called, what she says]
export const LOOKS = { cat: ['Gerald moves in', 'He’s been fed. Don’t believe him.'], stars: ['The stars come out', 'Ooh. Very me.'], tiles: ['Keith retiles it', 'One’s wonky. Don’t mention it.'], lights: ['Put the lights on', 'Keith’s worried about the electric.'] };
// Keith's bathroom. It starts with a bath and a tap, and gets the next thing each time you do a resolution. [picture, name, what Doreen says when you tap it]
export const BATH = [['bath', 'a bath', 'Bubbles! He’s gone all out.'], ['tap', 'a tap', 'It drips. He says that’s normal.'],
  ['loo', 'a loo', 'It flushes! He had a little cry.'], ['shower', 'a shower', 'Only cold, mind.'], ['mirror', 'a mirror', 'Keith! Knock first!'], ['light', 'a big light', 'I hate the big light.'], ['duck', 'a rubber duck', 'Quack. He does the voice.'],
  ['plant', 'a plant', 'It’s plastic. He waters it anyway.'], ['towel', 'a good towel', 'Nobody’s allowed to use that one.'], ['radio', 'a radio', 'He only knows the chorus.']];
// Things Doreen has lost. One is tucked away, very faintly, on each of these screens. [screen, which of LOST, what she says]
export const EGGS = [
  ['home', 6, 'You found my slipper! I’ve been hopping since Tuesday.'], ['wait', 1, 'You found the remote! Keith’s been watching darts for a month.'], ['play', 5, 'You found my lottery ticket! It lost. Still.'],
  ['card', 0, 'You found my teeth! I’ve been on soup for a week.'], ['mine', 2, 'You found my car keys! Now, where’s the car?'], ['wheel', 3, 'You found my sausage roll! It’s fine. I’ll dust it off.'], ['tarot', 7, 'You found my spare crystal ball! I didn’t see that coming.']];
export const GAMES = ['The Thursday lot', 'Quiz night survivors', 'The cousins', 'Flat 4', 'Work’s finest'];
export const HINTS = ['Run 10k', 'Go to Portugal', 'Learn to make a curry', 'Fix the bathroom door', 'Read a whole book', 'Swim in a lake', 'Ring Mum every Sunday', 'Do the splits'];
export const IDEAS = ['Run 5k without crying', 'Read 12 books', 'Cook dinner for six people', 'Go somewhere I’ve never been', 'Swim in the sea', 'A month with no takeaway', 'Go to the dentist', 'See a sunrise on purpose', 'Finish that online course', 'Host a dinner party', 'Go to a gig on my own', 'Grow a vegetable and eat it', 'Beat a child at chess', 'Post ten real letters', 'Learn a song on the ukulele', 'Put up the shelf', 'Try a new sport', 'Delete 5,000 photos', 'Use the bread maker', 'Do a cartwheel',
  'Learn to cook one thing properly', 'Ring a friend instead of texting', 'Go to bed before eleven for a week', 'Have a picnic in a coat', 'Finish a whole jigsaw', 'Go to a museum on a weekday', 'Clear out the kitchen drawer', 'Have a day with no phone', 'Wear the thing I’ve been saving for best', 'Walk 10 miles in one go', 'Learn a card trick', 'Bake a cake with layers', 'Send three postcards', 'Go to karaoke and actually sing', 'Drink more water than tea for a day', 'Keep a houseplant alive all year', 'Go paddling in a river', 'Learn to say hello in ten languages', 'Try a food I’ve always hated', 'Win a board game without gloating', 'Go to the cinema on my own', 'Take the scenic route on purpose', 'Go down a slide', 'Say yes to something I’d normally dodge'];
export const PRIZES = {
  bingo: ['First to get bingo', ['Picks next year’s party theme', 'Everyone cooks them dinner', 'An ugly ornament they have to display', 'The pot. A fiver each']],
  fortune: ['First lucky square to come true', ['Picks the film every time for a year', 'A mystery present from the kitchen', 'Everyone sings to them', 'Sets everyone an extra resolution']],
  hero: ['Does the most of their own list', ['A toast and a very short speech', 'One favour from everybody', 'Breakfast made by whoever came last', 'Picks the next day out']]
};
// Pretend players, for trying it out or making up the numbers.
export const PRETEND = {
  'Pretend Pam': ['Win a pub quiz', 'Learn to juggle', 'Go camping', 'Bake a wedding cake', 'Get a tattoo', 'Meet a llama', 'Write a poem', 'Try goat yoga'],
  'Pretend Pete': ['Run a marathon', 'Tidy the garage', 'Eat a whole lettuce', 'Learn Spanish', 'Climb a hill', 'Build a table', 'Try sushi', 'Grow a moustache'],
  'Pretend Priya': ['See the Northern Lights', 'Learn the drums', 'Ride a horse', 'Give up crisps', 'Paint the hall', 'Go to the opera', 'Knit a jumper', 'Do a pull-up'] };
// The wheel. The first one comes up most.
export const WHO = ['win the bingo?', 'do all of theirs, the show-off?', 'be first off the sofa?', 'do one first?', 'leave it all till December?', 'surprise us all?', 'make the best comeback?', 'have the best story about it?', 'buy all the gear and never use it?', 'win and never shut up about it?', 'need a gentle nudge?'];
export const READINGS = ['Something good’s coming. Buy a raffle ticket.',
  'Lots of fun. Wear sun cream.',
  'There’s a secret. It’s about cheese.',
  'It could go either way. Sorry.',
  'Somebody fancies you.',
  'A surprise. Check your insurance.',
  'You’ll finish something. Finally.',
  'You can do it. Try not to look shocked.',
  'A fresh start. Bring a coat.',
  'Trust your gut. Not about kebabs.',
  'Treat yourself. The nice biscuits.',
  'Someone’s being bossy. Is it you?',
  'Ask someone older. They’ve been waiting.',
  'You’re going places. Check for engineering works.',
  'You’re stronger than you think. Except with jars.',
  'Have a night in.',
  'You’ll get what you deserve. In a good way.',
  'Look at it another way up.',
  'Something’s ending. Probably the milk.',
  'A bit of everything. Drink some water.',
  'You’ll be tempted. Go on, then.',
  'Wake up! It’s time.'];
export const TIMES = ['Your spring', 'Your summer', 'Your Christmas'];
// [topic, fact, optional month-day when it is shown first]. All checked: keep "said to" wording where historians hedge.
export const FACTS = [
  ['New Year, long ago', 'In England and Wales, New Year’s Day used to be 25 March, known as Lady Day. It stayed that way from 1155 until 1752.', '3-25'],
  ['New Year, long ago', 'New Year’s Eve in England used to be 24 March. Elizabeth I died on it in 1603, which people at the time still called 1602.', '3-24'],
  ['New Year, long ago', 'New Year’s Day in England used to be Lady Day, 25 March. It marks the angel Gabriel telling Mary she’d have a baby, so it falls exactly nine months before Christmas.', '3-25'],
  ['New Year, long ago', 'When England moved New Year to 1 January, 1751 was cut short. It began on 25 March, ended on 31 December and lasted only 282 days.'],
  ['New Year, long ago', 'The year Britain first started on 1 January, 1752, it also skipped 11 days to fix its calendar. Wednesday 2 September was followed by Thursday 14 September.'],
  ['New Year, long ago', 'The UK tax year starts on 6 April because New Year’s Day used to be 25 March. The date was shifted to make up for the days lost in the calendar change.', '4-6'],
  ['New Year, long ago', 'Scotland moved New Year’s Day to 1 January in 1600, but England waited until 1752. For a century and a half, crossing the border in February could change the year.'],
  ['New Year elsewhere', 'In the Gwaun Valley in Wales, people still celebrate the old New Year, Hen Galan, on 13 January. Children go door to door singing for sweets or money.', '1-13'],
  ['New Year elsewhere', 'Nowruz, the Persian new year, begins at the spring equinox. Families set a table with seven things that start with the letter S.', '3-20'],
  ['New Year elsewhere', 'Ethiopia’s new year usually falls on 11 September. Its calendar has 13 months and runs seven to eight years behind most of the world’s.', '9-11'],
  ['New Year’s Eve', 'In Ecuador, people burn stuffed dolls on New Year’s Eve to say goodbye to the old year. Some are made to look like politicians or celebrities.'],
  ['New Year’s Eve', 'In Greece, a coin is baked into the New Year cake. Whoever finds it is said to have good luck all year.'],
  ['New Year’s Eve', 'In 1994, some islands in Kiribati had no 31 December. They jumped straight to 1 January 1995 when the date line moved.'],
  ['New Year’s Eve', 'Samoa got to New Year a day early in 2011. It skipped 30 December altogether by switching sides of the date line. People went to bed on Thursday and woke up on Saturday.'],
  ['New Year’s Eve', 'Hogmanay, the Scottish New Year, is a huge party partly because Christmas was banned there in 1640. It only became a public holiday in 1958.'],
  ['New Year’s Eve', 'Robert Burns sent “Auld Lang Syne”, the song we all mumble at midnight on New Year’s Eve, to a publisher in 1788, saying he’d taken it down from an old man. It was first printed with a different tune.'],
  ['New Year’s resolutions', 'On New Year’s Eve 1661, the diarist Samuel Pepys made a resolution: he swore off wine and plays. He was drinking wine again before January was out.'],
  ['New Year’s resolutions', 'The diarist Samuel Pepys found a loophole in his resolution to stop going to plays. He decided a new theatre didn’t count, because it hadn’t been built when he made it.'],
  ['Predicting the future', 'Romans used sacred chickens to predict the future. Before a sea battle in 249 BC they refused to eat, a terrible omen. The story goes that the commander threw them overboard, saying “let them drink”. He lost.'],
  ['Predicting the future', 'King Croesus asked a famous fortune teller, the oracle at Delphi, if he should attack Persia. She said he’d destroy a great empire. According to Herodotus, he did: his own.'],
  ['Predicting the future', 'The oldest known Chinese writing is on oracle bones: ox bones and turtle shells used to ask about the future over 3,000 years ago.'],
  ['Predicting the future', 'The Etruscans, in ancient Italy, predicted the future from sheep’s livers. A bronze practice liver survives in Italy, labelled with the names of the gods.'],
  ['Predicting the future', 'An octopus called Paul could predict the football. He correctly picked the winner of eight matches at the 2010 World Cup, including the final.'],
  ['Predicting the future', 'In 1995, the engineer Bob Metcalfe predicted the internet would collapse within a year. It didn’t, so he put his article in a blender with water and ate it.'],
  ['New Year’s Eve', 'On New Year’s Eve in Spain, people eat 12 grapes at midnight, one for each month, in time with the bells.'],
  ['New Year’s Eve', 'On New Year’s Eve in Denmark, people throw plates at their friends’ front doors. It’s meant to bring them luck.'],
  ['New Year’s Eve', 'At New Year in Colombia, people walk an empty suitcase round the block. It’s meant to bring them a year full of travel.'],
  ['New Year’s Eve', 'On New Year’s Eve in Brazil, many people wear white and head for the beach, where some jump over seven waves.'],
  ['New Year’s Eve', 'At New Year in Scotland, the first person through your door after midnight brings gifts such as coal, shortbread or whisky. Tall, dark-haired men are traditionally the luckiest.'],
  ['New Year’s Eve', 'On New Year’s Eve in Japan, temple bells ring 108 times to drive away 108 worldly passions, including greed and envy.'],
  ['New Year’s Eve', 'On New Year’s Eve in Japan, people eat long soba noodles. The length is a wish for a long life, and they snap easily, to cut off bad luck.'],
  ['New Year’s Eve', 'New York drops a giant ball in Times Square every New Year’s Eve. The first was in 1907. It was iron and wood, weighed 700 pounds and carried 100 light bulbs.'],
  ['New Year’s Eve', 'New York’s New Year’s Eve ball wasn’t dropped in 1942 or 1943, because of wartime light restrictions.'],
  ['New Year’s resolutions', 'The Babylonians are often said to have made the first new year promises, about 4,000 years ago. They vowed to pay debts and return things they’d borrowed.'],
  ['New Year’s resolutions', 'For the Babylonians, the new year began in March, when crops were planted.'],
  ['New Year’s resolutions', 'January, the start of the new year, is named after Janus, the Roman god who could look back at the old year and forward to the new.'],
  ['New Year’s resolutions', 'In one 2002 study, 46% of people who made a resolution were still succeeding six months later. Among people who wanted to change but didn’t make one, it was 4%.'],
  ['New Year’s resolutions', 'One of the earliest known mentions of “new year resolutions” is in a Boston newspaper from 1813.'],
  ['Fortune telling', 'Tarot began as a card game in 15th-century Italy. There’s no sign of it being widely used for fortunes until the late 1700s.'],
  ['Fortune telling', 'A Frenchman called Jean-Baptiste Alliette was among the first to give tarot cards fortune-telling meanings. He worked as Etteilla, his surname backwards.'],
  ['Fortune telling', 'The most famous tarot deck was drawn by the artist Pamela Colman Smith around 1909, and named after the publisher and the man who commissioned it.'],
  ['Fortune telling', 'John Dee, a fortune teller and adviser to Elizabeth I, is said to have called up spirits with a black mirror. It’s in the British Museum, and tests show the stone came from Mexico.'],
  ['New Year’s Eve', 'At New Year in Finland, people melt a little tin, drop it in cold water and read their future in the shape.'],
  ['Fortune telling', 'The Magic 8 Ball, the fortune-telling toy, has 20 answers: ten yes, five no and five that won’t commit.'],
  ['Fortune telling', 'The man behind the Magic 8 Ball, a fortune-telling toy, was the son of a clairvoyant from Cincinnati.'],
  ['Fortune telling', 'Fortune cookies probably started in Japan. Crackers with fortunes were being made near Kyoto in the 1870s.'],
  ['Fortune telling', 'A tarot deck has 78 cards. The 22 famous ones, like The Fool and The Lovers, are called the major arcana.'],
  ['Fortune telling', 'The Death card in tarot hardly ever means death. Fortune tellers usually read it as a big change, or one thing ending so another can start.'],
  ['Fortune telling', 'Some of the oldest tarot cards were made for the rulers of Milan in the 1400s. Four of the 78 are lost, including The Devil and The Tower.'],
  ['Fortune telling', 'In France, tarot isn’t only for telling fortunes. People still play an ordinary card game with it.'],
  ['Fortune telling', 'Marie Anne Lenormand told fortunes in Paris, and Napoleon’s wife Josephine was a customer. She was arrested more than once.'],
  ['Fortune telling', 'Reading tea leaves is called tasseography, from “tasse”, the French for cup. This kind of fortune telling was all the rage in Victorian times.'],
  ['Predicting the future', 'Mother Shipton, a Yorkshire prophetess, was said to have predicted the world would end in 1881. A Victorian bookseller later admitted he’d made that bit up.'],
  ['Predicting the future', 'Nostradamus is famous for predicting the future, but he also published recipes for jam. One was a quince jelly fit for a king.'],
  ['Predicting the future', 'In 2005, 110 people won big on an American lottery at once. It looked like fraud, but many had used the lucky numbers from their fortune cookies.']];
// Predictions, once the cards are out. [key, question, what the results call it]
export const GUESSES = [['most', 'Which is most likely to get done?', 'Most likely to get done'], ['want', 'Which do you most want to see?', 'Most wanted']];
