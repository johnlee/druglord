# Saves and migration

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

Saves retain numeric balances, contracted wages, quote history and any fare already paid. The decoder drops the old currency factor and relabels prior money strings while preserving the original seed and identifiers. New expenses and income use the current model. Old v3 files may omit both new fields. The optional interestRemainder holds an integer in [0, 3650000). The optional encounter battle record carries the initial opponent count, remaining resolve, stamina, intent, last command result and optional lastMove. Older battles without lastMove resume with no repeat penalty until the next command. A legacy Guard value is cleared on load. A timing challenge commits once its result is decided. Reloading during an unfinished sweep returns to the last saved command selection for that round. The saved turn already includes the counter damage, so reloading during the animation does not apply it twice. Existing opening decisions without this record resume in round one. Subsequent rounds range from two through eight. Restoring a save preserves the random stream and each recruited character's health. The optional collection record carries the next due day, escalation stage from 0 to 4 and an optional `failedRuns` penalty from 0 to 5. Older saves start with zero failures. A failed collector Run advances this penalty once when the command resolves. It persists across visits until full repayment. Older outstanding balances receive seven days of grace. A pending collector requires a positive balance and a due schedule. Payment in full clears the schedule and interest remainder. Reload preserves the pending decision and random cursor.
