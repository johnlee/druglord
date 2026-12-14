# Architecture

React presents snapshots. The browser supplies a unique career ID and optional random seed once at creation. Only the seed and decisions affect the game. The FNV-derived seed initializes xorshift32. The clock and audiovisual effects never consume gameplay randomness.

- `src/engine/data.ts` contains content indices and tuning. `core.ts` shares ledger, travel, odds, action previews, rank, personnel and history calculations with the UI.
- `index.ts` validates commands, advances one day in tick, and settles balances and milestones. Browser actions isolate the next state and reuse immutable timeline entries. The simulation script steps mutable state directly.
- `events.ts` owns incident creation, choices, staff losses and Second Chance. One draw partitions eligible days into police, gang and quiet outcomes. Story selection and single-decision outcomes use the same saved stream. Pending decisions lock the day. The day 250 prompt waits behind the report.
- `schema.ts` decodes saves and `storage.ts` uses Dexie transactions. The browser coalesces rapid duplicate day actions and incident choices. A complete snapshot and any new Hall entry commit together. Restarting reads the last committed state and never replays a pending command.
- `main.tsx` coordinates the menu, navigation, settings, PWA and saves. `Survival.tsx` presents the daily decisions, staff and contextual scenes. `screens.tsx` supplies shared controls, charts and the map. `Market.tsx` renders the home screen. `Day.tsx` previews one settlement and `Assets.tsx` presents holdings and loans.
- `markets.ts` generates world quotes and news. Separate streams derived from seed, day and an integer salt isolate them from encounters and the valuations in `portfolio.ts`. The engine shares immutable daily rows between UI snapshots and checks the order city again on execution. Only the location stored in the save controls transactions and net worth. The market browser selection lives in React and resets on load or day change. `Career.tsx` shares the read-only biography and memorial with the Hall of Fame.

Vite emits relative URLs. The postbuild service worker fingerprints and caches local files, including scene art and fonts. No game server or remote assets are required. Source links in the separate health guide require connectivity.
