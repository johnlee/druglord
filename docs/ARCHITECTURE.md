# Architecture

React presents snapshots. The browser supplies a unique career ID and optional random seed once at creation. Only the seed and decisions affect the game. The FNV-derived seed initializes xorshift32. The clock and audiovisual effects never consume gameplay randomness.

- `src/engine/data.ts` contains content indices and tuning. `core.ts` shares ledger, travel, odds, action previews, rank, personnel and history calculations with the UI.
- `index.ts` validates commands, advances one day in tick, and settles balances and milestones. Browser actions isolate the next state and reuse immutable timeline entries. The simulation script steps mutable state directly.
- `events.ts` owns incident creation, choices, staff losses and Second Chance. One draw partitions eligible days into police, gang and quiet outcomes. Story selection and immediate decisions use the saved stream. Pending decisions lock the day. The day 250 prompt waits behind the report.
- `useDesktopEncounters.ts` checks viewport size, hover, pointer precision and mobile browser signals, including iPadOS desktop mode. `Survival.tsx` chooses the encounter view and keeps the last committed round visible during playback.
- `engine/battle.ts` grades the timing marks, validates each command and computes the result using the saved random stream. `Timing.tsx` scores the displayed marker. `Battle.tsx` and `battleArt.ts` render the saved roster and turn. Both modes use the same opponent counts and call the existing encounter settlement.
- `engine/encounter.ts` derives the saved scene and accepts one matching result. `arena/Arena.tsx` owns input, focus, timing and renderer cleanup. An abandoned attempt cannot submit. A failed load offers retry or confirmed concession.
- For new scenes, `corner/campaign.ts` loads the district, models and sound within the campaign. `corner/session.ts` creates the player and roster from the saved setup and returns one result to the engine. The street uses bounded simulation steps and leaves the campaign random stream alone. The production worker caches every dynamic module and asset before offline readiness.
- Saved scene versions 1 and 2 retain `arena/sim.ts` and `arena/render.ts` until settlement. The next scene uses version 3.
- `markets.ts` generates world quotes and news. The scheduler and Market share the same rank, fare and deadline checks in `travel.ts`. Independent daily draws select reachable destinations and additional local events. The city, arrival day and inventory come from the campaign. A price comparison cannot change them. Separate streams derived from seed, day and an integer salt isolate them from encounters and the valuations in `portfolio.ts`. The engine shares immutable daily rows between UI snapshots and checks the order city again on execution. Only the location stored in the save controls transactions and net worth. The market browser selection lives in React and resets on load or day change. `Career.tsx` shares the read-only biography and memorial with the Hall of Fame.

Vite emits relative URLs. The postbuild service worker fingerprints and caches local files, including scene art and fonts. No game server or remote assets are required. Source links in the separate health guide require connectivity.

For native cursor capture, run `NATIVE_POINTER=1 npm run e2e -- -g 'street entry' --workers=1` with Chrome installed. The two visible tests disable synthetic focus for the page and require real pointer lock. The standard headless run exercises mouse movement, Escape and blur even where the browser denies capture.

## Campaign street and development previews

`npm run corner` uses esbuild to bundle `src/corner/walk.ts`, the HTML shell, embedded assets and Three.js into `output/midnight/index.html`. This developer preview and the disposable practice harness from `npm run practice` share the campaign's artwork. Both run outside the release and keep their own sessions in memory. The deployed game has a single entry point.

`world.ts` defines four crossings 40 m apart and collects collision footprints before batching scenery by material. Only the eight outer approaches have barriers. Both modes share the deli, covered market, station and pier. Free Walk adds the cashier and pedestrian. Shooting mode adds the selected roster and pier exit.

In the developer preview, `walk.ts` owns the menu, input, clock and mode changes. Movement and match updates use steps of at most 12 ms. Escape and focus loss freeze the simulation and suspend Web Audio. `sound.ts` uses the rain shelter bounds for indoor audio and mixes Midnight Rush into active matches.

`round.ts` builds the roster from the encounter snapshot or a fixed preview lineup and resolves one result per match. Zero health takes precedence over reaching the exit. An active player can escape while opponents remain. The remaining victory condition is zero opponents. `routes.ts` tests the shared street footprints, including optional height, and caches up to 32 breadth-first distance fields at half-metre resolution for walking around obstructions. `hud.ts` draws the minimap, objective, team labels and status on a separate transparent canvas.

`render.ts` captures a light probe and static shadows at setup. Rain wraps around the viewer. `water.ts` positions road markings relative to the nearest crossing and uses a mirrored camera for the wet roads. `squad.ts` fits skeletons to the street cast, animates the joints and positions the handheld props. `effects.ts` draws the foreground with a separate camera before bloom and tone mapping. Slow frames trigger reduced internal resolution, reflection size and multisampling.
