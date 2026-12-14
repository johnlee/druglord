Original prompt: Execute prompt01.txt (Druglord Global Empire). See that file for full requirements.
Foundation started in empty repository. Engine, artwork and health reference in parallel.

Implemented the turn engine, local saves, responsive interface, generated art, sound, guide and static offline build. The DOM-based game uses Playwright role actions, with render_game_to_text for state snapshots. Logical time changes only through explicit commands. The supplied game client captured the menu and setup. Dedicated Playwright tests exercised turns and captured all gameplay screens.

Browser checks found an offline cache lookup miss for requests with different Vary headers. Fixed static URL matching. Added save status after testing immediate reloads. Checked mobile, tablet and desktop screenshots, simulated 4,400 campaigns, and verified the full Classic deadline and voluntary retirement. See docs/BACKLOG.md for remaining physical-device and human validation.

Prompt02 survival redesign. Audited the v0/v1 snapshots, Dexie v2 and static caching. Captured a legacy save for migration checks. Design and migration plan updated.

Engine and storage pass 11 tests and strict type checks. Fixed a stale table reference by registering Dexie v3 before table lookup. Ran 3,200 seeded careers across four policies.

Integrated Dashboard, Market and Inventory, Travel, Organization, Assets, Career, the encyclopedia and Settings. Added original scene art, ending music, retirement confirmation and Hall of Fame. The day draw now uses displayed heat before passive cooling, including the 100 band. Preserved earlier records separately so new log entries cannot displace them.

Validated 15 unit and integration tests and 13 Chromium journeys, lint, production build, the skill client setup capture and 3,200 simulations. Inspected desktop, tablet and phone screens including landscape. Verified offline mid-round RNG and decision restoration, double click, release and both archive paths. Physical device checks and human playtesting remain open.

Final benchmark uses the recorded Global Empire timeline day, including promotions in custody. The Normal builder median was day 41. Migration mappings, balance tables, art prompts, health review and device limitations are in docs.
