# New Year, New Bingo

A New Year's Eve game for remote groups of friends. Everyone seals their resolutions, the host deals them
onto each other's bingo cards, and each kept resolution is stamped on every card that has it.

## Put it online

It lives at https://new-year-new-bingo.hide-and-seek-but-worse.workers.dev

Every push to `main` is tested and deployed by GitHub Actions, once the repository has a secret called `CLOUDFLARE_API_TOKEN`
(Settings, Secrets and variables, Actions). To deploy by hand, run `npm install` then `npm run deploy`.

## How it works

- `public/` is the page, `src/worker.js` is the API, `public/game.js` holds the rules both share.
- Each group is its own Durable Object, reached only by its unguessable link. Groups cannot see each other.
- The host gets the invite link before writing anything. Everyone can change their list until the deal.
- Cards are 3 by 3 for two people, 4 by 4 for three or four, and 5 by 5 for more. If people do about half their resolutions, somebody gets a line in roughly 7 to 9 years out of 10, usually by the autumn. One square is free, somewhere round the outside, and the rest are your friends' resolutions. In a small group some go on a card twice, never in the same line if that can be avoided.
- If someone's still writing at midnight, Doreen fills the gaps. Any she wrote can be swapped once for your own after the deal, in the same square on everyone's card. Ones people wrote themselves are fixed.
- It takes three people to deal, unless the host changes Fewest people (2 to 10). Lowering it after midnight deals straight away.
- Seven of Doreen's things are hidden, one per screen, in `EGGS` in `words.js`. What you've found is saved on your phone. Find them all and your stamps turn into Gerald's paw prints. Keith's bathroom (in the menu) gets something new each time you do a resolution.
- When you come back, Doreen says what friends have done since you last looked. If nothing's new, she keeps quiet.
- Predictions: two quick questions (`GUESSES` in `words.js`) pop up once after the deal, and stay under Ask Doreen. You see the votes when you've answered. Each closes once one of its choices has been done.
- Late to the party: after the deal the host can let people in (Host settings). They write three resolutions (five in a group of more than six) and get a card. Nobody else's card changes: the new resolutions are dealt out as bonuses, which don't count towards bingo (`joinLate` in `game.js`).
- Extras that never help you win: a bonus or a line earns a new look for your card (`LOOKS`), and doing things opens pages of Doreen's little book on the Ask Doreen screen (`SECRETS`), both in `words.js`.
- The Prizes screen names whoever's won each one. If two people get a line with the same stamp, they share it.
- If nobody has a line when the year ends, whoever's closest wins. A tie goes to the most stamps. No stamps after that.
- Resolutions are not sent to anyone else's browser until the host deals.
- Midnight at the start of the year, in the host's time zone, is the deadline. The Worker deals by itself then (a Durable Object alarm), and stamps are refused before it. Groups for the current year have no deadline, which is handy for trying it out.
- New groups default to the coming year (this year until June, next year from July), and nobody has to choose.
- There are no accounts. The host's key lives in their browser, so save the host link somewhere private.
- After the deal, you tick your own resolutions and they are stamped on every card that has them. It runs on trust. The host can tick for pretend friends.

`npm run dev` runs it locally and `npm test` checks the dealing and scoring.

## Rules for the screens

- Every screen fits a phone without scrolling, down to 320 x 568, and has one main button.
- Keep words short. They all live in `public/words.js`.
- Things you hardly ever need go in the menu, top right.

## Doreen

She runs the bingo and says the one line on each screen. She introduces herself, Gerald (cat) and Keith (husband) once per phone, and tapping her tells you more (`STORY` in `public/words.js`), including two hidden games.

Her fortune telling is part of the bingo:

- Tarot: after the deal you pick a card, and it shows your lucky square.
- Crystal ball: answers whether a real resolution will happen. Tap a square, then "Will they do it?"
- Wheel: who will win. Everyone in the game sees the same spin.
- Tarot and tea leaves under Ask Doreen: how your year will go. Only add new tarot cards to the end of the list in `public/tarot.js`.

## Hosting

Whoever starts a game names it, sets the prizes and can delete it (menu, Host settings). Deleting wipes it for everyone.

`/admin` lists every game with a Delete button. It needs the `ADMIN_KEY` secret: 32 characters from `2-9a-z`, set with `npx wrangler secret put ADMIN_KEY`, then open `/admin#KEY` once on your phone.

## As an app

`public/app.webmanifest` and the icons let people add it to their home screen (Get the app). `share.jpg` is the picture shown when a link is sent. Its address in `index.html` has to be the full one, so change it if the site moves.

## Not enough people?

Whoever started the game can add up to three pretend friends. Handy for pairs, or for trying it out on your own.
