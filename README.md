# Druglord · Global Empire

A local, single-player economic strategy game. Every trade, quote and consequence is fictional. The encyclopedia contains separate, sourced public health information.

## Run locally

Use Node 22.14 or newer in the 22 series and npm. Run `npm ci`, then `npm run dev`. For offline play, run `npm run build` followed by `npm run preview`. Open the local URL and wait for **Offline ready**. Use the browser's install or home screen action where supported. Keep the same origin to retain saves.

Choose **New game**, a difficulty and an optional seed. Begin solo on day 1. Trade and check inventory in Market, hire staff in Organization or manage cash in Assets. Next day, Rest, Hospital and Travel each advance a single day. A long trip needs another Next day. Encounters pause the clock. Below ₡800 in liquid funds a paid shift helps you rebuild. Open How to play on the Dashboard for details.

Reach Druglord with 550 strength to earn Global Empire. Continue indefinitely or confirm retirement from day 250. Death and retirement preserve the timeline and memorial in the local Hall of Fame.

The game autosaves after decisions. Wait for **Saved** before closing. Settings provides three manual slots and JSON backup. Keep the same browser origin and back up before clearing storage. See [save migration](docs/DATA_MODEL.md) for older campaigns. Press F for fullscreen where supported. Audio starts muted.

## Validation

Run `npm test`, `npm run lint`, `npm run balance` and `npm run build`. Install Chromium with `npx playwright install chromium --only-shell` before `npm run e2e`. The browser suite serves the production build on port 4174. Screenshots go to output. Run `npm run format` for Biome formatting.

See [design](docs/GAME_DESIGN.md), [architecture](docs/ARCHITECTURE.md), [data](docs/DATA_MODEL.md), [balancing](docs/GAME_BALANCING.md), [health sources](docs/EDUCATIONAL_SOURCES.md), [art](docs/ART.md), [deployment](docs/DEPLOYMENT.md) and [limitations](docs/BACKLOG.md).
