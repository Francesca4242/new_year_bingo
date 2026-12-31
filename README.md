# New Year, New Bingo

A New Year's Eve game for remote groups of friends. Everyone seals their resolutions, the host deals them
onto each other's bingo cards, and each kept resolution is stamped on every card that has it.

## Put it online

1. In the Cloudflare dashboard, open Workers and create an application by importing this GitHub repository.
2. Keep the project name `new-year-new-bingo`, leave the build command empty, and use `npx wrangler deploy` as the deploy command.
3. Deploy. Cloudflare gives you a `workers.dev` address, and later pushes to `main` redeploy it.

Or from a computer with Node: `npm install`, then `npm run deploy`.

## How it works

- `public/` is the page, `src/worker.js` is the API, `public/game.js` holds the rules both share.
- Each group is its own Durable Object, reached only by its unguessable link. Groups cannot see each other.
- Resolutions are not sent to anyone else's browser until the host deals.
- Midnight at the start of the year, in the host's time zone, is the deadline. The Worker deals by itself then (a Durable Object alarm), and stamps are refused before it. Groups for the current year have no deadline, which is handy for trying it out.
- New groups default to the coming year (this year until June, next year from July), and the host can pick another.
- There are no accounts. The host's key lives in their browser, so save the host link somewhere private.
- After the deal, anyone with the group link can stamp or undo a resolution. It runs on trust.

`npm run dev` runs it locally and `npm test` checks the dealing and scoring.
