# State and storage

Game in src/engine/types.ts defines a complete serializable turn. Integer identifiers refer to ordered cities, assets, personnel, stories, skills and commodities. Keep these arrays stable or migrate the indices. The FNV-derived seed initializes a xorshift32 state. The cursor changes only in the simulation. Time stamps on saves belong to the repository layer.

Dexie opens empire and indexes campaigns by slot. Database version 2 adds the time index and backfills missing timestamps. Each row holds a version 1 snapshot. JSON export wraps it in a game property. The decoder accepts raw snapshots, upgrades the pre-discovery version 0 with an empty unlock list and rejects unknown or malformed data. Import has a 4 MB limit. A bad row is marked damaged so other slots stay available. Files provide local portability and have no authenticity guarantee.

The market retains up to 60 observations per good in the active city. The worth chart holds 365 daily observations. Logs, legal decisions and transactions cap at 500 records each. News and relationship histories have shorter windows. Campaign achievements and discoveries belong to each save. Pre-campaign reading marks last for the current session. Application preferences use local storage.
