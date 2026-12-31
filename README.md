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
- Resolutions are not sent to anyone else's browser until the host deals.
- Midnight at the start of the year, in the host's time zone, is the deadline. The Worker deals by itself then (a Durable Object alarm), and stamps are refused before it. Groups for the current year have no deadline, which is handy for trying it out.
- New groups default to the coming year (this year until June, next year from July), and nobody has to choose.
- There are no accounts. The host's key lives in their browser, so save the host link somewhere private.
- After the deal, anyone with the group link can stamp or undo a resolution. It runs on trust.

`npm run dev` runs it locally and `npm test` checks the dealing and scoring.

## Rules for the screens

- Every screen fits a phone without scrolling, down to 320 x 568, and has one main button.
- Keep words short. They all live in `public/words.js`.
- Things you hardly ever need go in the menu, top right.

## Play

The wheel, tarot, crystal ball, tea leaves, lost things and odd facts are there all year and don't affect the bingo. Pictures are in `public/games.js`, `public/tea.js` and `public/tarot.js`. Only add new tarot cards to the end of the list, because dealt cards remember their position. A fun fact also pops up when you finish your list, and behind the Fun fact button.

Tapping Doreen tells you who she is (`STORY` in `public/words.js`), and leads to a hidden game. Nowhere else should mention her family.

## Not enough people?

Whoever started the game can add up to three pretend friends. Handy for pairs, or for trying it out on your own.
