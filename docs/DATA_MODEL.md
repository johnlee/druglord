# Saves and migration

Dexie database `empire` v3 keeps the `campaigns` table and its slot and time indexes. The new `careers` table stores the first completed snapshot per career ID. Reloading or restoring a slot from the same career cannot overwrite its archive. Starting even an identical seed through New game assigns a new ID. Deleting slots leaves archives intact. Clearing site data removes both.

JSON export wraps a v2 snapshot in `game`. Raw snapshots also import. The decoder checks shapes, numeric ranges, chart and inventory sizes, references and mutually exclusive pending states. The file chooser accepts up to 64 MB. Data is local and editable. Validation detects corruption and provides no authenticity guarantee.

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

The timeline stores meaningful events and stat snapshots without a day cutoff. Career pages through 30 entries at a time. Memorial records remain in the roster permanently. Chart windows retain 60 local quotes and 365 closing values. Recent activity retains 40 messages, news 60 and transactions and case notes 500 each. A decision snapshot contains the current round, participants, incident costs, injury notes, outcome report, cooldown, remaining confinement, journey, random cursor and chapter flags.
