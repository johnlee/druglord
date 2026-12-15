# Saves and migration

New careers start on Normal. Easy and Hard remain playable in older saves. Existing Extreme saves and JSON imports retain the Extreme label and fourth economic index for pricing, progression and other existing data. Future encounter previews and incident danger use Hard risk. Already committed incidents and saved scenes keep their original values. The decoder handles earlier snapshots without changing the database version.

The campaign's `citySince` records the current visit's first day, from 1 through the current day. Travel resets it on arrival, including return trips. Older v3 saves use the most recent matching arrival in Recent activity. With no surviving arrival, single-city saves start the count on day one and multi-city saves start it on the restored day. Migration preserves today's news, stock and quotes. New weights apply at the next market settlement.

The optional `recentArrivals` list keeps the last four completed arrivals within seven days, in increasing order. Older saves begin with no counted trips. A frequent-travel encounter clears the list and stores its starting rank in `encounter.travelRank`. This field applies only to gang encounters and fixes the easy roster and damage on reload. Standard saved scenes keep their existing format. Matched news uses ordinary events. The feed recomputes links from the current city, inventory, fares, wallet and remaining days.

Dexie database `empire` v3 keeps the `campaigns` table and its slot and time indexes. The new `careers` table stores the first completed snapshot per career ID. Reloading or restoring a slot from the same career cannot overwrite its archive. Starting even an identical seed through New game assigns a new ID. Deleting slots leaves archives intact. Clearing site data removes both.

JSON export wraps a v3 snapshot in `game`. Raw snapshots also import. The decoder checks shapes, numeric ranges, chart and inventory sizes, references and mutually exclusive pending states. The file chooser accepts up to 64 MB. Data is local and editable. Validation detects corruption and provides no authenticity guarantee.

## Version 3

Dexie keeps its existing tables. The snapshot version changes independently. Every save, archive and JSON read passes through the same decoder.

- v2 local price series become up to 30 daily rows in chronological order. The index is city × 23 + commodity. Earlier unknown quotes are zero sentinels excluded from charts and returns. Keep the local quote and stock today. Initialize other cities for today only. The obsolete shock array is discarded. New market events begin next day on migration.
- Known weighted costs remain intact. A holding without reliable costs displays Unknown through additional purchases and partial sales until fully cleared. Empty inventory has zero basis.
- The five original ownership flags become quantities of zero or one. Keep unit values and append twenty empty positions at starting valuations. Every upgrade starts at zero.
- Each contact receives an ID from the original append-only index. Keep names, memorials and the first live use of a portrait. Reassign duplicate living faces deterministically without advancing the saved random stream. Previous equipment levels keep their full rating. The first two purchases now represent one combined starting category and protective gear.
- Pending v2 encounters keep the original participants, title, losses, injuries, danger and cursor. The next choice finishes the incident. Existing reports, endings, journeys and remaining confinement restore unchanged.

## Earlier games

| Original field | v2 handling |
|---|---|
| v0 and v1 modes and deadlines | Convert active runs to endless. Keep completed outcomes closed. Listing old completed slots also inserts their archives. v0 starts with no reading marks. |
| Day, seed, RNG, difficulty, location, visits, XP, rank, health, heat, arrests | Copy directly. New rules use the existing rank and cursor. No retroactive chapters or simulated days. Active runs at or past 250 can retire. |
| Cash, bank, debt, inventory, market, assets, capacity, charts and current trade flags | Preserve original indices and balances. Earlier purchase costs are unknown and start at zero. |
| Twelve contacts | Preserve names, portraits, personality, hiring, wages, loyalty, access rank and history. Initialize new attributes at entry level. Add six candidates. Above-limit rosters remain employed until dismissed or lost. |
| Old logs, cases, transactions and news | Preserve available records. Keep a separate copy of earlier activity, cases and transactions. Estimated peaks use surviving marks. Missing encounters, staff tenure and lost history cannot be reconstructed. |
| Obsolete events, callbacks and progression | Close without penalty or random draws. Remove obsolete systems from play. New equipment begins at zero. |

Legacy IDs combine seed, difficulty and old mode, plus day and cursor for already completed histories. Exact copies coalesce. Old saves cannot distinguish independently created identical runs. Migration is lazy. The original slot remains until a save replaces it. Export or copy important slots before overwriting. Unsupported files leave the current game intact. A damaged slot remains visible for explicit deletion or replacement. Recover from another slot or import a known good file.

## Retention

A pending encounter result can include an optional `outcome` with its opponent kind, title, short detail and positive flag. Continue clears it along with the pending `report`. Version 3 saves without this field can still resume and dismiss a pending result. Career retains the full entry in either case.

The timeline stores meaningful events and stat snapshots without a day cutoff. Career pages through 30 entries at a time. Memorial records remain in the roster permanently. Chart windows retain up to 27,600 price samples, matching event intervals and 365 closing values. This is about 110 KB for four-byte prices alone. JavaScript arrays and serialized metadata use different amounts of storage. Recent activity retains 100 signed records, the action log 40 messages, news 60 and transactions and case notes 500 each. A decision snapshot contains participants, incident costs, injury notes, outcome report, cooldown, remaining confinement, journey, random cursor and chapter flags.

### USD and collector compatibility

Saves retain numeric balances, contracted wages, quote history and any fare already paid. The decoder drops the old currency factor and relabels prior money strings while preserving the original seed and identifiers. New expenses and income use the current model. Old v3 files may omit both new fields. The optional interestRemainder holds an integer in [0, 3650000). The collection record stores due day and stage 0–4. The optional `failedRuns` counter stores up to five failed timed collector escapes. Full payment clears it. Existing balances, interest, stage and payments remain intact.

### Timed encounters within campaign v3

An uncommitted encounter offers both minigames where supported and the existing quick decisions. Selecting the slider persists `encounter.timed = true` for round one before any command. This flag, `meter` and `scene` are mutually exclusive. Selecting 3D persists the scene. After a nonfinal command, `encounter.meter` stores the next round, opponent count, remaining resolve, stamina, intent and last move and message. The next round is 2–8. The command includes the round to prevent repeat submissions. Only completed turns persist. Reloading while the marker moves returns to the beginning of that turn.

An ongoing timed encounter keeps its mode across screen changes and offline reloads. On an unsupported device a saved street setup opens with the meter, honoring the saved opponent count and remaining resolve fraction. The first completed command replaces the street setup. A save cannot hold both a scene and a meter. The opening quick decisions stay closed after either mode has begun. Victory pays for the mode that resolves the encounter, including the lower slider amount on fallback. Cash, activity, report and removal of the pending encounter share one autosave. Reopening the report or retrying the save never replays settlement.

### Desktop encounter scenes within campaign v3

New scenes use layout version 3. The key ends in `/3`, with start and exit indices both zero for Mercer and Bay and Starlight Pier. Settlement caps player HP at the value on entry and leaves the roster's saved health intact. A version 2 scene still uses North Pier and its three northern exits. An unfinished version 1 scene keeps its original start and exit coordinates. These older scenes retain their original keys and injury rules. The campaign schema and database version are unchanged.

The opening has no scene yet. Entering creates a validated snapshot with campaign/day/kind identity, derived seed, start and exit indices, equipment tier, initial and maximum HP, allies by stable ID and opponent health. Validation compares the snapshot with the campaign-derived setup. Movement, elapsed seconds, charge and aim exist only during live play. Reload restarts from this snapshot. Settlement updates HP and history, removes the encounter and saves its report and verdict in one campaign write. An autosave failure offers retry and JSON export.

Version 0–2 campaigns still pass through the existing upgrades. Earlier pending decisions reopen as decisions. A legacy version 3 battle saved with top-level `round` and `battle` fields carries its saved original group count and remaining resolve fraction into the scene. Multiply the count by that fraction, retain the whole opponents and give the last partial opponent proportional health rounded up. The old limit was 36 + 10 per opponent + floor(danger / 3), with the danger term capped at 32. This uses the original count even when later random draws changed the cursor. Committed injuries, loss notes and balances stand. Stamina, intent and commands are discarded. Resolved reports stay resolved.

### Progression and calendars within campaign v3

Completed turns equal `day - 1`. New snapshots carry `legacyRetirement: false`. When loading an earlier save without the field, day 250 or later grants permanent eligibility. Everyone else qualifies on day 501. Earlier day-250 chapters are retained as “Day 250” so they cannot activate the later reward. The one-time hidden milestone in `milestones` activates its perk, while `legendary` only indicates a pending celebration. The decoder also checks active older saves already past the threshold. Acknowledgment clears the celebration and keeps the earned perk.

The first positive draw on a balance sets `borrowedDay`. Full settlement clears it and increments `repayments` once if the day has changed, including collector settlement. Partial payments leave the date intact. Rank and repayments determine capacity and credit. Ranks already earned remain in place. Old saves with no loan provenance preserve balances but start with zero confirmed repayments and no qualifying draw. A previously full Druglord may retain the two units above the new starting base. Purchases still require free space.

The calendar records `trends` with a flattened city/product index, direction, age, length and pause flag. The `rested` list stores cooldown starts. Old saves initialize these arrays empty and start the new schedule on the next day without repricing existing history. Selection, window and conflict draws use separate calendar salts. A visit counter per city in `visits` changes only on arrival. Preview and journey use the next index while arrival uses the one just completed. Earlier careers begin the rotation on their next trip. Article browsing changes no campaign fields.
