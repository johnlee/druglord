Original prompt: Execute prompt01.txt (Druglord Global Empire). See that file for full requirements.
Foundation started in empty repository. Engine, artwork and health reference in parallel.

Implemented the turn engine, local saves, responsive interface, generated art, sound, guide and static offline build. The DOM-based game uses Playwright role actions, with render_game_to_text for state snapshots. Logical time changes only through explicit commands. The supplied game client captured the menu and setup. Dedicated Playwright tests exercised turns and captured all gameplay screens.

Browser checks found an offline cache lookup miss for requests with different Vary headers. Fixed static URL matching. Added save status after testing immediate reloads. Checked mobile, tablet and desktop screenshots, simulated 4,400 campaigns, and verified the full Classic deadline and voluntary retirement. See docs/BACKLOG.md for remaining physical-device and human validation.

Prompt02 survival redesign. Audited the v0/v1 snapshots, Dexie v2 and static caching. Captured a legacy save for migration checks. Design and migration plan updated.

Engine and storage pass 11 tests and strict type checks. Fixed a stale table reference by registering Dexie v3 before table lookup. Ran 3,200 seeded careers across four policies.

Integrated Dashboard, Market and Inventory, Travel, Organization, Assets, Career, the encyclopedia and Settings. Added original scene art, ending music, retirement confirmation and Hall of Fame. The day draw now uses displayed heat before passive cooling, including the 100 band. Preserved earlier records separately so new log entries cannot displace them.

Validated 15 unit and integration tests and 13 Chromium journeys, lint, production build, the skill client setup capture and 3,200 simulations. Inspected desktop, tablet and phone screens including landscape. Verified offline mid-round RNG and decision restoration, double click, release and both archive paths. Physical device checks and human playtesting remain open.

Final benchmark uses the recorded Global Empire timeline day, including promotions in custody. The Normal builder median was day 41. Migration mappings, balance tables, art prompts, health review and device limitations are in docs.

Prompt03 requested Market as home. Reviewed both earlier briefs, the v2 decoder, design references and offline save paths. Moving to a 30-day world buffer and independent seeded world and asset streams. Current local quotes survive migration.

Integrated the Market home, day confirmations, illustrated assets and one-decision encounters. The initial screenshot check caught a panorama URL resolving from the CSS bundle. Changed it to a document-relative absolute URL and added image decoding to layout tests. A test with snapshots from the older engine identified obsolete shock data in v2 imports. Rechecked ten day-61 saves with pending decisions. The first 22 engine and storage tests passed. Added large-type stress checks after finding overlapping phone labels.

Prompt03 validated 14 December 2026. All 23 unit and integration checks and 17 Chromium journeys passed, along with lint and production build. Verified keyboard reversal of all nine sort fields, reduced motion, long names, day confirmations, business controls and offline reload with active news and pending incidents. Inspected desktop, tablet, landscape and phone screenshots under output/market-qa. Used the skill client with a DOM coordinate fallback for the home capture. Updated the large-text layout and the business-first catalog.

The 2,000 market runs, 3,200 survival runs and eight additional investment runs are documented in docs/GAME_BALANCING.md. Normal builders reached Global Empire on median day 37 among achievers. The 30-day sample count stayed at or below 27,600. Physical device and human validation remain in docs/BACKLOG.md. No new health claims or changes to the educational catalog.

New careers start with zero debt on all four difficulties. Saved debt is preserved. Verified 24 unit and integration tests, 17 browser journeys, lint and production build. Prior simulation results are labeled with their original starting debt.

14 December 2026 · USD and debt. Reviewed published benchmarks and recorded assumptions and medical spending sources in docs. All 40 cities use the same reference budget and local index. Replaced currency display with USD, kept prior nominal balances and added fractional APR, day previews, payroll, escalating collector decisions, permanent loss and save validation. Added tests for collection, old saves and dollar costs. Verified all 32 unit and integration checks, lint, production build, 19 Chromium journeys including mobile and offline restoration, 2,000 market and 3,200 survival simulations and eight leveraged runs. Inspected phone screenshots for the collector, travel, debt, assets and medical costs. Debt creates high attrition in the fixed-policy runs. Physical devices and human balance review remain open.

A standalone battle concept in output/Battle-preview.html demonstrates the proposed command menu and animated escape separately. The live game retains one decision per encounter. No battle changes shipped or published.

14 December 2026 · Turn-based encounters. Integrated the preview commands and animated Run into all three encounter types. Added variable opponent counts and the active hired roster to the scene, name picker, assist marker and persistent injuries. The first round retains immediate choices. A command locks those alternatives and saves the next state. The eight-round limit prevents indefinite encounters. Existing saves with no battle state open on round one.

Validated 43 engine and storage tests, lint, production build and 22 Chromium journeys. Inspected phone, landscape and desktop scenes with solo and full groups. Restored a saved round offline for each opponent type, including an injured helper, then tested escape. Updated the collector browser check to distinguish its heading from the current command heading. The skill client loaded a three-hire game and recorded the second round and screenshot with no console errors. Verified the separate practice preview in output/Team-battles.html for all three types. Physical devices and human balance review remain open.

Counterattack update · 14 December 2026. Split player and opponent playback while retaining atomic settlement. Repeated Strike or Crew Assist gets a 50% stronger counter, visible before confirmation. Controls lock during playback and each later round requires a fresh selection. Verified damage, saved repeats and click bursts with 45 engine and storage tests and 23 Chromium journeys. Lint and build passed. Reviewed counter damage and mobile layout, the skill client capture and state, and the refreshed Team-battles.html practice file across all three opponents.

14 December 2026 · Music and encounter results. Replaced the report dialog with a scene, short verdict, one consequence and Continue. Kept detailed history in Career and validated the optional outcome on reload. Added two original offline scores, command and counter cues, result stings and an in-battle speaker toggle. Updated the standalone Team-battles.html preview.

Verified 46 engine and storage tests, lint, production build and 24 Chromium journeys. Inspected desktop and mobile outcomes, restored an arrest result offline, and verified the two tracks and effects offline. Checked all three practice fights and the game client capture. Measured nonzero Web Audio output during battle, strike, counter, city and rematch, and silence when muted. Physical speakers and mobile devices remain untested.

14 December 2026 · Timed combat. Strike uses one moving marker. Green hits, gold gives maximum damage, and a miss still costs stamina. Run uses up to three changing targets, with two hits to escape or two misses to trigger a counter. Stats shape the escape window. Crew Assist and Recover resolve on confirmation. Removed Guard and preserved earlier saved rounds. A reload during an unfinished challenge returns to the start of that round.

Passed 48 engine and storage tests, lint, build and 25 Chromium journeys including offline restore. Inspected the game client timing capture and state, portrait layouts and the landscape chase. Fixed the landscape canvas overlapping the timing panel and added an input coverage check. Rebuilt output/Team-battles.html and verified a critical, automatic assist, and successful touch, mouse and keyboard escapes across the three opponent types. Physical device timing remains untested.

14 December 2026 · World news. Reproduced a surplus-only start and changed the deterministic event schedule. New careers open with three shortages and three surpluses across six cities, including four starting destinations. The feed now draws from 56 causes, mixes regional and paired events, replenishes both directions and shows the actual change against the onset price. Shortages cut stock and raise prices while surpluses do the reverse. Added filters for direction and reachable markets. Existing saves retain current-day quotes until settlement.

The first high-intensity version made traveling substantially easier in simulations. Adjusted the distribution toward smaller moves while preserving rare large swings. In the final 2,000 market runs both directions appeared on all 261,959 observed days. Updated the 3,200-career benchmark in docs/GAME_BALANCING.md. Normal builder survival increased from 24 to 76 per 200 scripted careers. Human difficulty review remains open.

Validated 51 engine and storage checks, lint, build and 26 browser journeys, including the mobile filters and offline news restore. Inspected the local game client feed, saved state and phone view.

14 December 2026 · Independent city swings. Added seeded city demand moves with a three-day decay and stable per-city reference prices. The detail chart now shows typical local value and the hard game range. Both buy and resale quotes stay inside the range through news events and ordinary days. Current-day balances, quotes and history in existing saves remain unchanged.

The narrowest bounds left no scripted Normal builder survivors at day 250. Tested wider bounds and retained a 17% ordinary movement limit with extra room for events. Verified all 441,600 generated quotes and corresponding resale values over 120 days per difficulty. Ran 53 engine and storage tests, lint, build, 27 Chromium journeys including mobile and offline charts, 2,000 market simulations covering 290,185 days and 3,200 career simulations. Inspected the game client chart, state and phone view. The scripted travel policies now lose more often, so player difficulty remains a playtest question.

14 December 2026 · Collector escapes. Failed collector Runs shrink the green target across visits on the same debt. Five failures leave a 2% target. Clearing the debt removes the penalty. Successful escapes, partial payments, recovery and other factions do not change it. A frame step limit keeps narrow targets playable at lower refresh rates.

Validated 58 engine and storage tests, lint, production build and 28 Chromium journeys. Checked both ways to pay in full, a new loan, reloading between visits and a successful offline escape at 320px after five failures. Inspected the game client capture and state at the minimum width. Refreshed the standalone practice build. Physical device timing remains untested.
