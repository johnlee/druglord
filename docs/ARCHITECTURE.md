# Architecture

React presents snapshots. The browser supplies a unique career ID and optional random seed once at creation. Only the seed and decisions affect the game. The FNV-derived seed initializes xorshift32. The clock and audiovisual effects never consume gameplay randomness.

- `src/engine/data.ts` contains content indices and tuning. `core.ts` shares ledger, travel, odds, action previews, rank, personnel and history calculations with the UI.
- `index.ts` validates commands, advances one day in tick, and settles balances and milestones. Browser actions isolate the next state and reuse immutable timeline entries. The simulation script steps mutable state directly.
- `events.ts` owns incident creation, choices, staff losses and Second Chance. One draw partitions eligible days into police, gang and quiet outcomes. Story selection and immediate decisions use the saved stream. Pending decisions lock the day. The day 250 prompt waits behind the report.
- `engine/encounter.ts` derives the saved setup and accepts one matching result. `arena/sim.ts` runs bounded time steps with no economic draws. It checks the exit before combat, follows sidewalk waypoints and latches the first outcome. `arena/Arena.tsx` owns input, focus and the lazy renderer lifecycle. A disposed attempt cannot submit. A failed load offers a restart or confirmed concession. `arena/render.ts` coordinates the district, lighting and cast modules in Three.js. The shared building, column and planter footprints drive collisions and lazy sidewalk routing. The standalone practice entry can request an actor-free walk. It creates a disposable in-memory session with no storage imports. The production cache includes the dynamic renderer and audio before offline readiness.
- `markets.ts` generates world quotes and news. Separate streams derived from seed, day and an integer salt isolate them from encounters and the valuations in `portfolio.ts`. The engine shares immutable daily rows between UI snapshots and checks the order city again on execution. Only the location stored in the save controls transactions and net worth. The market browser selection lives in React and resets on load or day change. `Career.tsx` shares the read-only biography and memorial with the Hall of Fame.

Vite emits relative URLs. The postbuild service worker fingerprints and caches local files, including scene art and fonts. No game server or remote assets are required. Source links in the separate health guide require connectivity.

For native cursor capture, run `NATIVE_POINTER=1 npm run e2e -- -g 'street entry' --workers=1` with Chrome installed. The two visible tests disable synthetic focus for the page and require real pointer lock. The standard headless run exercises mouse movement, Escape and blur even where the browser denies capture.

## Midnight on Mercer

`npm run corner` uses esbuild to bundle `src/corner/walk.ts`, the HTML shell, embedded assets and Three.js into `output/midnight/index.html`. The preview runs directly from disk. The campaign and North Pier practice use separate entry points. A walk lives in memory until the page closes or reloads.

`world.ts` collects collision footprints before merging static geometry by material. `walk.ts` subdivides movement into steps of at most 12 ms. The walk uses WASD and either pointer lock, mouse drag or keyboard look. Focus loss and Escape freeze the simulation and suspend Web Audio. `sound.ts` follows the listener through the same shelter bounds that suppress rain and surface ripples. A new visit to the deli triggers its door chime.

`world.ts` defines the two crossings on Mercer, 40 m apart, and the outer walk bounds. The street furniture, curbs, signals and drains share those crossing positions. Only the six outer approaches have barriers. The deli at Bay and the covered market at Lantern are walkable. Other shop windows use shallow displays and the streets past the perimeter are scenery.

`render.ts` captures a local cube map and static shadows at setup. Rain wraps around the camera as it moves. `water.ts` positions road markings relative to the nearer crossing and uses a mirrored camera for the wet roads, reusing reflections between stationary updates. The final pass adds highlight bloom and tone mapping. Slow frames trigger reduced internal resolution, reflection size and multisampling. The cashier and pedestrian have procedural idle motion.
