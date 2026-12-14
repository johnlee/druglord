# Survival balance

All values are fictional. See `src/engine/data.ts`. All new careers start with zero debt. Normal starts with ₡5,000 cash and 32 capacity. Existing careers retain their balances. XP thresholds are 42, 130, 250 and 350. A day earns 2, a first daily trade 6, a new city 5 and a resolved incident 4. Global Empire requires Druglord and 550 strength. Scores cap at 1,000. Static world benchmarks put 650 in the top ten and 950 at number one.

## Tuning

The Normal spread is 5.5%. Resale rounds down per unit. The first trade adds two heat and each eight units traded adds city pressure. Daily cooling removes four. Rest is free and reduces exposure by another 20 before the draw. Risk uses heat before ordinary cooling so the 100 band remains reachable. Transit rolls only on arrival. Hospital, custody and mandatory recovery suppress the draw. Incident severity rises through day 250. Strength and rank increase clearance odds on a logistic curve. Resilience reduces both injury risk and damage on a setback. Hiring consumes a slot and the joining fee even on success. No choice guarantees clearance.

Below ₡800 liquid funds a day of work pays ₡400. Daily interest caps at ₡90 so large debt stays recoverable. Excess wealth overhead fell from 1.5% to 0.2% above ₡20,000, capped at ₡800 to keep large milestones possible. Luxury ownership earns licensing income. A crew member adds four capacity and a vehicle adds eight. Voluntary sales and dismissals require free space. A forced loss removes excess units in catalog order.


> The benchmarks below used the previous ₡1,200 starting debt.

## Market and investment runs · 14 December 2026

`npm run markets` runs 500 careers per difficulty for 250 elapsed days or until death. The two equal groups use a fictional internal baseline to identify discounts. One also buys businesses with money over ₡4,000. Every fifth career draws the full loan on day one and delays repayment for at least 20 days. Half build a team. Policies use the second incident choice. These groups use different seeds, so differences in median wealth are descriptive.

The five baseline tiers start at 0, 120, 200, 340 and 550 credits. The daily range reflects a city component, a common cycle, simulated currency drift and difficulty noise. A sample of one rotating local quote per day outside event intervals measures mean absolute change. Shocks run for 3–8 days with three taper curves and two quiet days before another local event. All 32 causes appeared at each difficulty. The travel count measures remote event starts still carrying at least a 15% modeled effect after the trip. It ignores current rank, money and the noise in the eventual quote. It measures duration, not realizable profit.

| Difficulty | Mean move | Surviving events / starts | Ever over credit limit | Median wealth without businesses | With businesses |
|---|---:|---:|---:|---:|---:|
| Easy | 3.30% | 136893 / 141451 | 100 | 26605 | 135515 |
| Normal | 3.83% | 136893 / 141451 | 100 | 23053 | 124094 |
| Hard | 4.22% | 136572 / 141113 | 100 | 20555 | 113730 |
| Extreme | 4.62% | 132247 / 136659 | 100 | 16602 | 110875 |

Every full-limit borrower exceeded the ceiling from interest. The cap governs new borrowing only. No other run crossed it. Ending wealth excludes deaths. Survivors in the two groups numbered 250/250 on Easy and Normal, 249/248 on Hard and 235/229 on Extreme.

Business starting prices and net incomes follow the brief. Upkeep is 25% of starting net rounded up. Gross revenue responds to current value at 20% exposure for infrastructure and real estate, 85% for technology and entertainment, and 45% otherwise. Each level adds 22% of unupgraded revenue at 30% of initial cost per unit. Newly purchased units inherit and pay for current upgrades. Resale pays 82% of current unit value, excluding improvements. Daily revaluation has a 2.5% chance of an extra shock per listing.

Eight additional Normal careers borrowed, traded through day 179, reinvested available cash above a ₡500 reserve and chose the first encounter option. All crossed a billion credits on days 1189, 1160, 1164, 1174, 1162, 1205, 1210 and 1162 respectively. Price history stopped growing at 27,600 samples. These are simulated policies using internal reference values. Actual play may differ.

### Setbacks / encounters across difficulties

| Rank | Police solo | Police 1–5 | Police 6+ | Gang solo | Gang 1–5 | Gang 6+ |
|---|---:|---:|---:|---:|---:|---:|
| Street Hustler | 90/159 | 56/142 | — | 112/274 | 83/229 | — |
| Dealer | 140/343 | 73/284 | — | 190/540 | 97/485 | — |
| Distributor | 206/494 | 45/219 | 42/238 | 252/748 | 42/332 | 41/328 |
| Kingpin | 129/409 | 0/5 | 25/304 | 196/617 | 0/10 | 35/452 |
| Druglord | 1354/3951 | — | 283/4301 | 1730/5754 | — | 317/6555 |

A dash indicates no observations. Crew counts are active members. Rank, elapsed days, difficulty and equipment covary. Unit tests isolate the individual effects on the same incident.

## Career benchmark · 14 December 2026

`npm run balance` covers 3,200 careers. Each row uses career0 through career199. Builder and bold compare today's visible quotes adjusted for travel time, fare and spread, then face tomorrow's unknown prices. Builder rests at high heat or low health and picks the first option if the second could be fatal. Bold always chooses the second option and skips rest. Cautious and solo stress repeated daily liquidation in one city against an internal reference. Cautious rests and chooses the first option. Solo never hires, upgrades or rests. The harness prints wealth percentiles and stage totals for injuries, recovery checks, successful rescues and deaths.

| Difficulty and policy | Survived 50 / 200 / 250 | Empire by 50 | Ever earned | Empire days p10/50/90 | World #1 | Median wealth at 250 |
|---|---|---:|---:|---|---:|---:|
| Easy cautious | 200/200/200 | 2 | 43 | 75/81/94 | 2 | -19444 |
| Easy builder | 200/200/200 | 200 | 200 | 29/32/34 | 200 | 66491 |
| Easy bold | 200/200/200 | 200 | 200 | 29/31/34 | 200 | 427530 |
| Easy solo | 200/199/199 | 0 | 0 | –/–/– | 0 | -8013 |
| Normal cautious | 200/200/200 | 0 | 5 | 76/81/91 | 0 | -17452 |
| Normal builder | 200/200/200 | 194 | 198 | 34/37/40 | 197 | 72439 |
| Normal bold | 200/200/200 | 195 | 199 | 34/37/40 | 198 | 341360 |
| Normal solo | 197/197/197 | 0 | 0 | –/–/– | 0 | -9115 |
| Hard cautious | 200/200/200 | 0 | 0 | –/–/– | 0 | -15809 |
| Hard builder | 200/200/200 | 175 | 195 | 39/42/51 | 192 | 85583 |
| Hard bold | 200/200/200 | 177 | 195 | 39/42/49 | 193 | 262305 |
| Hard solo | 189/184/178 | 0 | 0 | –/–/– | 0 | -9531 |
| Extreme cautious | 200/200/200 | 0 | 0 | –/–/– | 0 | -16023 |
| Extreme builder | 200/200/200 | 107 | 146 | 42/47/83 | 133 | 69546 |
| Extreme bold | 200/200/200 | 107 | 147 | 42/47/86 | 136 | 168114 |
| Extreme solo | 176/136/117 | 0 | 0 | –/–/– | 0 | -9886 |

Normal builders earned Global Empire on median day 37 among achievers. They recorded 93 injuries over the first 9,800 elapsed days and 58 over the final 10,000. The same-city daily liquidation policy frequently lost money to spreads and expenses. The comparison policy can exhaustively scan every open destination, so human playtesting remains important.
