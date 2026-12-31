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
