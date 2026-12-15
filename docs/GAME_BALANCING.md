# Survival balance

See [dollar estimates](ECONOMIC_SOURCES.md) for the economic benchmarks and their limits. See `src/engine/data.ts`. All new careers start with zero debt. Normal starts with $5,000 cash and 32 capacity. Existing careers retain their balances. XP thresholds are 42, 130, 250 and 350. A day earns 2, a first daily trade 6, a new city 5 and a police or gang incident 4. Global Empire requires Druglord and 550 strength. Scores cap at 1,000. Static world benchmarks put 650 in the top ten and 950 at number one.

## Tuning

The Normal spread is 5.5%. Resale rounds down per unit. The first trade adds two heat and each eight units traded adds city pressure. Daily cooling removes four. Rest is free and reduces exposure by another 20 before the draw. Risk uses heat before ordinary cooling so the 100 band remains reachable. Transit rolls only on arrival. Hospital, custody and mandatory recovery suppress the draw. Incident severity rises through day 250. Strength and rank increase clearance odds on a logistic curve. Resilience reduces both injury risk and damage on a setback. Hiring consumes a slot and the joining fee even on success. No choice guarantees clearance.

Below $800 in liquid funds a workday pays $306. Staff each add four capacity and the vehicle adds eight. Debt can grow beyond the $6,000 borrowing ceiling. The collector starts after seven days of debt and escalates to daily visits. See [encounters](GAME_DESIGN.md).

## Simulations · 14 December 2026

The recorded simulations use the earlier quick choices. They do not measure the new turn-based commands. Both scripts pay a collector in full when possible and otherwise leave the balance unpaid. They do not negotiate, liquidate holdings specifically for a visit or cut payroll when finances deteriorate. They often fail quickly when overstaffed. Results describe these policies only.

The 2,000 market runs split each difficulty evenly between investors and noninvestors. Every fifth career draws the full loan. Half build teams. The table shows mean daily quote movement, remote events retaining at least 15% effect after travel, careers ever over the borrowing ceiling, and survivor counts and median final wealth by group. All 56 event causes appeared on each difficulty. Both price directions appeared on all 261,959 simulated market days. Event counts are city starts, including each city in a regional event. The history buffer peaked at 27,600 values.

| Difficulty | Mean move | Shortages / surpluses | Retained / remote starts | Over limit | Without businesses | With businesses |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 3.31% | 63926 / 63827 | 107878 / 122153 | 110 | 124 · $16,168 | 100 · $106,867 |
| Normal | 3.83% | 61926 / 61801 | 104491 / 118289 | 103 | 116 · $13,375 | 100 · $87,812 |
| Hard | 4.23% | 60298 / 60155 | 101737 / 115156 | 102 | 107 · $12,304 | 98 · $73,834 |
| Extreme | 4.62% | 54505 / 54378 | 91970 / 104074 | 104 | 85 · $9,897 | 77 · $73,509 |

All eight additional leveraged investment runs ended on days 18–21, despite positive net worth. The policy keeps buying holdings with only a $500 reserve. A collector can end a career even when the player has valuable assets but little cash.

## Career benchmark · 14 December 2026

`npm run balance` covers 3,200 careers. Each row uses career0 through career199. Builder and bold compare today's visible quotes adjusted for travel time, fare and spread, then face tomorrow's unknown prices. Builder rests at high heat or low health and picks the first option if the second could be fatal. Bold always chooses the second option and skips rest. Cautious and solo stress repeated daily liquidation in one city against an internal reference. Cautious rests and chooses the first option. Solo never hires, upgrades or rests. The harness prints wealth percentiles and stage totals for injuries, recovery checks, successful rescues and deaths.

| Difficulty and policy | Survived 50 / 200 / 250 | Empire by 50 | Ever earned | Empire days p10/50/90 | World #1 | Median wealth at 250 |
|---|---|---:|---:|---|---:|---:|
| Easy cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Easy builder | 165/126/125 | 184 | 184 | 28/30/33 | 155 | 62420 |
| Easy bold | 162/140/140 | 183 | 183 | 28/30/32 | 154 | 425144 |
| Easy solo | 25/0/0 | 0 | 0 | –/–/– | 0 | – |
| Normal cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Normal builder | 127/76/76 | 132 | 132 | 33/35/38 | 102 | 62702 |
| Normal bold | 124/87/87 | 131 | 131 | 33/35/37 | 103 | 311188 |
| Normal solo | 6/0/0 | 0 | 0 | –/–/– | 0 | – |
| Hard cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Hard builder | 89/44/43 | 87 | 87 | 37/39/42 | 60 | 75439 |
| Hard bold | 88/49/49 | 87 | 87 | 37/39/43 | 62 | 230477 |
| Hard solo | 2/0/0 | 0 | 0 | –/–/– | 0 | – |
| Extreme cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Extreme builder | 60/22/21 | 48 | 54 | 40/43/51 | 37 | 71403 |
| Extreme bold | 61/28/28 | 50 | 56 | 41/44/51 | 38 | 163923 |
| Extreme solo | 0/0/0 | 0 | 0 | –/–/– | 0 | – |

Normal builders reached Global Empire on median day 35 among achievers. With the expanded news feed, 76 of 200 survived through day 250, up from 24 in the previous benchmark. The scripted cautious and solo strategies lost all careers before day 200. Review difficulty with human players before release.
