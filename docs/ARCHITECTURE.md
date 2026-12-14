# Architecture

React presents a turn snapshot. Only the engine advances simulated time. Every command returns a new state, including the random stream cursor. IndexedDB stores snapshots behind a small repository interface so a later sync adapter can reuse version checks. Vite emits relative URLs. A postbuild step fingerprints static content and generates the offline asset list. No game server or remote asset requests are necessary.
