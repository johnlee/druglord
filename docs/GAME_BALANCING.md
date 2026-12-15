# Survival balance

See [dollar estimates](ECONOMIC_SOURCES.md) for the economic benchmarks and their limits. See `src/engine/data.ts`. All new careers start with zero debt. Normal starts with $5,000 cash and 32 capacity. Existing careers retain their balances. XP thresholds are 42, 130, 250 and 350. A day earns 2, a first daily trade 6, a new city 5 and a police or gang incident 4. Global Empire requires Druglord and 550 strength. Scores cap at 1,000. Static world benchmarks put 650 in the top ten and 950 at number one.

## Tuning

The Normal spread is 5.5%. Resale rounds down per unit. The first trade adds two heat and each eight units traded adds city pressure. Daily cooling removes four. Rest is free and reduces exposure by another 20 before the draw. Risk uses heat before ordinary cooling so the 100 band remains reachable. Transit rolls only on arrival. Hospital, custody and mandatory recovery suppress the draw. Incident severity rises through day 250. Strength and rank increase clearance odds on a logistic curve. Resilience reduces both injury risk and damage on a setback. Hiring consumes a slot and the joining fee even on success. No choice guarantees clearance.

Below $800 in liquid funds a workday pays $306. Staff each add four capacity and the vehicle adds eight. Debt can grow beyond the $6,000 borrowing ceiling. The collector starts after seven days of debt and escalates to daily visits. See [encounters](GAME_DESIGN.md).

## Simulations · 14 December 2026

The recorded simulations use the earlier quick choices. They do not measure the new turn-based commands. Both scripts pay a collector in full when possible and otherwise leave the balance unpaid. They do not negotiate, liquidate holdings specifically for a visit or cut payroll when finances deteriorate. They often fail quickly when overstaffed. Results describe these policies only.

The 2,000 market runs split each difficulty evenly between investors and noninvestors. Every fifth career draws the full loan. Half build teams. The table shows mean daily quote movement, remote events retaining at least a 15% nominal effect after travel before the price limits apply, careers ever over the borrowing ceiling, and survivor counts and median final wealth by group. All 56 event causes appeared on each difficulty. Both price directions appeared on all 290,185 simulated market days. Event counts are city starts, including each city in a regional event. The history buffer peaked at 27,600 values.

| Difficulty | Mean move | Shortages / surpluses | Retained / remote starts | Over limit | Without businesses | With businesses |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 4.57% | 64960 / 64873 | 107733 / 124151 | 105 | 125 · $18,326 | 106 · $108,992 |
| Normal | 5.00% | 66991 / 66842 | 111014 / 127973 | 102 | 127 · $14,679 | 103 · $73,528 |
| Hard | 5.33% | 68060 / 67968 | 112803 / 130069 | 101 | 123 · $10,975 | 103 · $64,875 |
| Extreme | 5.65% | 66194 / 66046 | 109693 / 126442 | 100 | 106 · $8,730 | 90 · $50,203 |

All eight additional leveraged investment runs ended on days 18–21, despite positive net worth. The policy keeps buying holdings with only a $500 reserve. A collector can end a career even when the player has valuable assets but little cash.

## Career benchmark · 14 December 2026

`npm run balance` covers 3,200 careers. Each row uses career0 through career199. Builder and bold compare today's visible quotes adjusted for travel time, fare and spread, then face tomorrow's unknown prices. Builder rests at high heat or low health and picks the first option if the second could be fatal. Bold always chooses the second option and skips rest. Cautious and solo stress repeated daily liquidation in one city against an internal reference. Cautious rests and chooses the first option. Solo never hires, upgrades or rests. The harness prints wealth percentiles and stage totals for injuries, recovery checks, successful rescues and deaths.

| Difficulty and policy | Survived 50 / 200 / 250 | Empire by 50 | Ever earned | Empire days p10/50/90 | World #1 | Median wealth at 250 |
|---|---|---:|---:|---|---:|---:|
| Easy cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Easy builder | 100/49/49 | 145 | 146 | 28/31/37 | 86 | 50726 |
| Easy bold | 97/57/57 | 144 | 144 | 28/30/37 | 88 | 297948 |
| Easy solo | 22/0/0 | 0 | 0 | –/–/– | 0 | – |
| Normal cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Normal builder | 61/15/13 | 81 | 81 | 34/36/38 | 39 | 53566 |
| Normal bold | 58/21/21 | 81 | 81 | 33/36/38 | 40 | 215158 |
| Normal solo | 3/0/0 | 0 | 0 | –/–/– | 0 | – |
| Hard cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Hard builder | 30/5/5 | 32 | 32 | 38/40/44 | 14 | 56618 |
| Hard bold | 27/8/8 | 33 | 33 | 38/40/44 | 15 | 120465 |
| Hard solo | 1/0/0 | 0 | 0 | –/–/– | 0 | – |
| Extreme cautious | 0/0/0 | 0 | 0 | –/–/– | 0 | – |
| Extreme builder | 20/0/0 | 15 | 15 | 40/43/47 | 6 | – |
| Extreme bold | 22/1/1 | 14 | 14 | 40/44/47 | 6 | 40870 |
| Extreme solo | 0/0/0 | 0 | 0 | –/–/– | 0 | – |

Normal builders reached Global Empire on median day 36 among achievers. With bounded quotes and independent city swings, 13 of 200 survived through day 250, down from 76 with the news expansion alone. This policy assumes today’s prices will still hold after travel and does not model a player learning local patterns. The scripted cautious and solo strategies lost all careers before day 200. Review difficulty with human players before release.

## Street pacing · 14 December 2026

The career benchmarks above use immediate opening choices. The following encounter measurements cover the older North Pier layout only. The current street still needs a human pacing check. A stationary scripted player held fire, refreshed aim every 1.25 seconds and requested healing below 65 HP. With seed `pace`, collector stages 0 through 4, crew counts 0/0/2/3/4 and tiers 0/0/3/5/6, victories took 28.0, 37.8, 36.8, 40.6 and 44.0 simulated seconds. A solo tier-eight player at the final stage fell after 42.7 seconds. Smaller groups have higher individual HP to keep first visits engaging. Larger groups act less often per opponent. The exit is deliberately available sooner. A human playtest is still needed for the 30–90 second target.
