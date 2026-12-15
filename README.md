# Druglord · Global Empire

A local, single-player economic strategy game. Every trade, quote and consequence is fictional. The encyclopedia contains separate, sourced public health information.

## Run locally

Use Node 22.14 or newer in the 22 series and npm. Run `npm ci`, then `npm run dev`. For offline play, run `npm run build` followed by `npm run preview`. Open the local URL and wait for **Offline ready**. Use the browser's install or home screen action where supported. Keep the same origin to retain saves.

For a standalone preview, run `npm run practice` and open `output/practice/index.html`. Append `#walk` to the URL for free exploration, or choose `#gang`, `#police` or `#collector`. These sessions never write to your campaign. In free walk, follow the avenue north toward the pier. Pause to return to practice.

For **Midnight on Mercer**, run `npm run corner` and open `output/midnight/index.html` directly in a desktop browser with WebGL 2 and hardware acceleration. All assets are in the file. This demo runs offline and keeps matches in memory. It leaves campaign progress and career history untouched.

Choose **Start shooting** for the full match with 15 crew and 16 opponents. Clear all opponents or reach the green exit at Starlight Pier. The selector also offers smaller matches with three crew and six opponents. Direct links use `#all`, `#gang`, `#police`, `#collector` or `#walk`. Use **Play again** after any result.

Choose **Free Walk** to explore the 80 × 80 m district. Start at Mercer and Bay, across from Moonlight Deli and its service alley. Mercer leads north to the covered market on Lantern Street. Head east on Bay for Orion Station or east on Lantern for Starlight Pier.

Use WASD to move, mouse or arrow keys to look, Shift to run and Space to jump. Click or press J to fire in the game. Reloading is automatic. If cursor lock is unavailable, right-drag to look. F toggles fullscreen, M toggles audio and Esc pauses. Use the pause menu to resume, restart or switch modes. Opening the file again starts a fresh session. See the [preview credits](docs/ART.md#midnight-on-mercer).

Choose **New game**, a difficulty and an optional seed. Begin solo on day 1. Trade and check inventory in Market, hire staff in Organization or manage cash in Assets. Next day, Rest, Hospital and Travel each advance a single day. A long trip needs another Next day. Police, rivals and collectors pause the day. Choose a non-combat option before entering the block, or face the red diamonds with your cyan allies. Reach the green exit or clear all opponents. Use WASD to move, mouse or arrows to aim, click or Enter to fire, Space to jump and H for one heal. Reload is automatic. On touch, use the left stick, drag the street to look and tap the action buttons. Aim assist is optional. Escape or losing focus pauses play. Resume keeps your position. Reloading the page restarts an unfinished attempt from its saved setup. Conceding after confirmation counts as a loss. Below $800 in liquid funds a paid shift helps you rebuild. Open More → How to play for details. The wordmark returns to the main menu.

All balances use US dollars. [Living costs, travel, pay, care, interest and sector returns](docs/ECONOMIC_SOURCES.md) use published benchmarks. Unpaid debt brings a collector after seven days, then more frequently until daily. Each failed Run against a collector shrinks the green target until it reaches 2% after five failures. Paying in full stops visits and resets the penalty.

Market opens at your current location. Use the city selector or World news for a view-only comparison. World news opens with three shortages and three surpluses. Filter by type or use **Only markets I can reach in time** to account for rank, fare and the days left. Select a trend to see the usual local price, the fixed game range and up to 30 days of prices and events. City prices can move even without a headline. The sliders button opens search and all nine sort choices. A row action previews the total and heat before confirmation. Held shows inventory. Cash opens Assets, where banking and business purchases leave the day and selected market unchanged.

Reach Druglord with 550 strength to earn Global Empire. Continue indefinitely or confirm retirement from day 250. Death and retirement preserve the timeline and memorial in the local Hall of Fame.

The game autosaves after decisions. Wait for **Saving…** to clear before closing. Settings provides three manual slots and JSON backup. Keep the same browser origin and back up before clearing storage. See [save migration](docs/DATA_MODEL.md) for older campaigns. Press F for fullscreen where supported. Audio starts muted. Use the audio button on the main menu or pause an encounter to enable music and effects. Settings has separate volume sliders. Both themes work offline.

## Validation

Run `npm test`, `npm run lint`, `npm run markets`, `npm run balance` and `npm run build`. Install Chromium with `npx playwright install chromium --only-shell` before `npm run e2e`. The browser suite serves the production build on port 4174. Screenshots go to output. Run `npm run format` for Biome formatting.

See [design](docs/GAME_DESIGN.md), [architecture](docs/ARCHITECTURE.md), [data](docs/DATA_MODEL.md), [balancing](docs/GAME_BALANCING.md), [health sources](docs/EDUCATIONAL_SOURCES.md), [art](docs/ART.md), [deployment](docs/DEPLOYMENT.md) and [limitations](docs/BACKLOG.md).
