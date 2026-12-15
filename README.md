# Druglord · Global Empire

A local, single-player economic strategy game. Every trade, quote and consequence is fictional. The Encyclopedia keeps sourced public health information and real-world history separate from play.

## Run locally

Use Node 22.14 or newer in the 22 series and npm. Run `npm ci`, then `npm run dev`. For offline play, run `npm run build` followed by `npm run preview`. Open the local URL and wait for **Offline ready**. Use the browser's install or home screen action where supported. Keep the same origin to retain saves.

## Play Druglord

Open **Settings → How the game works** to see promotion requirements, stock ranges, win rewards and encounter odds. Assets tracks credit and carrying capacity. Clear a borrowed balance after at least one completed day to earn a repayment. Repayments carry forward when your rank blocks a tier.

Desktop Market shows up to eight reachable stories. Watch the 30-day chart for local changes, including the gold dots for news. Travel previews a rotating piece of city history. Open the article and close it to resume the same trip. The 40 city articles, 23 substance histories and 15 community histories work offline. External references need internet access.

The [deployment ZIP](docs/DEPLOYMENT.md) contains the entire campaign. Police, rivals and collectors offer the timing slider on every layout. The 3D street requires a desktop browser with a mouse or trackpad and a window at least 1024 × 600. The same career supplies your active crew, health and equipment and records the outcome. Use a desktop browser with WebGL 2 and hardware acceleration for the street. See the [art credits](docs/ART.md#midnight-on-mercer).

Choose **New game** and optionally enter a seed. New careers start on **Normal**. Older careers keep their difficulty. Begin solo on day 1. Trade and check inventory in Market, hire staff in Organization or manage cash in Assets. Next day, Rest, Hospital and Travel each advance a single day. A long trip needs another Next day. Encounters pause the day. Choose a quick decision or start a minigame. The selected game saves immediately. A victory pays the displayed cash amount once. Escape and quick decisions pay no win bonus.

**Timing meter** — Choose **Start Strike**. Tap the meter as the marker crosses green. Gold gives a critical hit. Use **Run** and hit green twice in three tries to escape. **Recover** restores health and stamina. **Crew assist** lets an active ally take a turn. Completed rounds stay saved, including after a switch to desktop.

**Desktop street** — Choose **3D shooter** to enter the district. Reach the green exit or clear all opponents. Use WASD to move, mouse or arrows to aim, click or Enter to fire, Space to jump and Shift to sprint. Health partially recovers after five seconds without damage. Crew injuries in the street are temporary. Unfinished North Pier scenes retain their original controls and injury rules. Reload is automatic. Escape or losing focus pauses play. Resume keeps your position. Reloading the page restarts an unfinished attempt from its saved setup. Conceding after confirmation counts as a loss.

Below $800 in liquid funds a paid shift helps you rebuild. Open More → How to play for details. The wordmark returns to the main menu.

All balances use US dollars. [Living costs, travel, pay, care, interest and sector returns](docs/ECONOMIC_SOURCES.md) use published benchmarks. Unpaid debt brings a collector after seven days, then more frequently until daily. Paying in full stops visits and resets escalation.

Market opens at your current location. Use the city selector or World news for a view-only comparison. Gray cities require a higher travel rank, shown under the selector. With the city selector focused, press ↑ or ↓ to browse. World news opens with three shortages and three surpluses. Later stories favor cities you can reach. Staying put raises the chance of a local event, including shortages for products you hold. The cards show your quantity. Filter by type or use **Only markets I can reach in time** to account for rank, fare and the days left. Select a trend to see the usual local price, the fixed game range and up to 30 days of prices and events. City prices can move even without a headline. The sliders button opens search and all nine sort choices. Daily stock rises with rank. Each local row shows which of cash, free space or stock limits Max Buy. A row action previews the total and heat before confirmation. Daily volume includes both buying and selling. Splitting an order costs the same heat. Held shows inventory. Cash opens Assets, where banking and business purchases leave the day and selected market unchanged.

World news highlights a matching shortage and the fare on a local surplus. If your order would spend the fare, the preview offers a smaller quantity. Check World news again after arrival for a possible return trip. From the third arrival in seven days, travel adds a small chance of easy rivals. The preview includes that chance in the gang total. Meeting these rivals resets the count.

Druglord requires 4,300 XP and at least 470 completed turns on Normal. Reach Druglord with 550 strength to earn Global Empire. Continue indefinitely or retire from Career after 500 turns. Day one starts at zero. Earlier saves keep any retirement option already earned. Death and retirement preserve the timeline and memorial in the local Hall of Fame.

The game autosaves after decisions. Wait for **Saving…** to clear before closing. Settings provides three manual slots and JSON backup. Keep the same browser origin and back up before clearing storage. See [save migration](docs/DATA_MODEL.md) for older campaigns. Press F for fullscreen where supported. Audio starts muted. Use the audio button on the main menu or pause an encounter to enable music and effects. Settings has separate volume sliders. Both themes work offline.

## Validation

Run `node --import tsx scripts/news.ts` to compare World news across ranks and budgets. Run `node --import tsx scripts/stock.ts` for order size, heat and next-day profit by rank. See [simulation results](docs/GAME_BALANCING.md) for the active career comparisons. Run `npm test`, `npm run lint`, `npm run markets`, `npm run balance` and `npm run build`. Install Chromium with `npx playwright install chromium --only-shell` before `npm run e2e`. The browser suite serves the production build on port 4174. Screenshots go to output. Run `npm run format` for Biome formatting.

See [design](docs/GAME_DESIGN.md), [architecture](docs/ARCHITECTURE.md), [data](docs/DATA_MODEL.md), [balancing](docs/GAME_BALANCING.md), [health and history sources](docs/EDUCATIONAL_SOURCES.md), [art](docs/ART.md), [deployment](docs/DEPLOYMENT.md) and [limitations](docs/BACKLOG.md).
