# Architecture

React presents snapshots. The browser supplies a unique career ID and optional random seed once at creation. Only the seed and decisions affect the game. The FNV-derived seed initializes xorshift32. The clock and audiovisual effects never consume gameplay randomness.

- `src/engine/data.ts` contains content indices and tuning. `core.ts` shares ledger, travel, odds, action previews, market, rank, personnel and history calculations with the UI.
- `index.ts` validates commands, advances one day in tick, and settles balances and milestones. Browser actions isolate the next state and reuse immutable timeline entries. The simulation script steps mutable state directly.
- `events.ts` owns incident creation, choices, staff losses and Second Chance. One draw partitions eligible days into police, gang and quiet outcomes. Story selection and round outcomes use the same saved stream. Pending decisions lock the day. The day 250 prompt waits behind the report.
- `schema.ts` decodes saves and `storage.ts` uses Dexie transactions. The browser coalesces rapid duplicate day actions and round choices. A complete snapshot and any new Hall entry commit together. Restarting reads the last committed state and never replays a pending command.
- `main.tsx` coordinates the menu, navigation, settings, PWA and saves. `Survival.tsx` presents the daily decisions, staff and contextual scenes. `screens.tsx` supplies the map, charts and economy. `Career.tsx` shares the read-only biography and memorial with the Hall of Fame.

Vite emits relative URLs. The postbuild service worker fingerprints and caches local files, including scene art and fonts. No game server or remote assets are required. Source links in the separate health guide require connectivity.
