# Druglord · Global Empire

A local, single-player economic strategy game. Every trade, quote, faction and consequence is fictional. The encyclopedia contains separate, sourced public health information.

## Run locally

Use Node 22.14 or newer in the 22 series and npm. Run `npm ci`, then `npm run dev`. For offline play, run `npm run build` followed by `npm run preview`. Open the local URL and wait for **Offline ready**. Use the browser's install or home screen action where supported. Keep the same origin to retain saves.

Choose **New game**, a mode, difficulty and victory conditions. Enter a seed to replay the same world. Buy a few units in Market. Travel or advance a day to see new prices, then sell in Inventory. Read **How to play** in Overview or Statistics for rules. On small screens, More opens the full menu. The last day lets you trade before selecting Finish. You can retire in Statistics.

The game autosaves locally after each decision. Wait for **Saved** before closing. Settings has three extra slots and file backup. Hardcore uses only the automatic slot. Clearing browser storage removes your progress. Press F for fullscreen where supported. Audio starts muted.

## Validation

Run `npm test`, `npm run lint`, `npm run balance` and `npm run build`. Install Chromium with `npx playwright install chromium --only-shell` before `npm run e2e`. The browser suite serves the production build on port 4173. Screenshots go to output. Run `npm run format` for Biome formatting.

See [design](docs/GAME_DESIGN.md), [architecture](docs/ARCHITECTURE.md), [data](docs/DATA_MODEL.md), [balancing](docs/GAME_BALANCING.md), [health sources](docs/EDUCATIONAL_SOURCES.md), [art](docs/ART.md), [deployment](docs/DEPLOYMENT.md) and [limitations](docs/BACKLOG.md).
