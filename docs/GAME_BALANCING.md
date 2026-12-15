# Survival balance

See [dollar estimates](ECONOMIC_SOURCES.md) for the economic benchmarks and their limits. See `src/engine/data.ts`. All new careers start with zero debt. Normal starts with $5,000 cash and 50 capacity. Existing careers retain their balances and ranks. Normal XP thresholds are 200, 900, 2,250 and 4,300. A day earns 2, a first daily trade 6, a new city 5 and a police or gang incident 4. Global Empire requires Druglord and 550 strength. Scores cap at 1,000. Static world benchmarks put 650 in the top ten and 950 at number one.

## Tuning

The Normal spread is 5.5%. Resale rounds down per unit. The first trade adds two heat. Volume adds the integer part of 0.68 × √(daily units bought and sold), multiplied by 1.25 before rounding in cities with pressure 4 or 5. Each order pays only the difference between the cumulative costs before and after the trade. This holds across products, promotions and reloads. From zero, 5,000 units add 50 or 62 heat. The 100 cap still applies. Daily cooling removes four. Rest is free and reduces exposure by another 20 before the draw. Risk uses heat before ordinary cooling so the 100 band remains reachable. Transit rolls only on arrival. Hospital, custody and mandatory recovery suppress the draw. Incident severity rises through day 250. Strength and rank increase clearance odds on a logistic curve. Resilience reduces both injury risk and damage on a setback. Hiring consumes a slot and the joining fee even on success. No choice guarantees clearance.

Below $800 in liquid funds a workday pays $306. Staff each add four capacity and the vehicle adds eight. Debt can grow beyond the current credit limit. The collector starts after seven days of debt and escalates to daily visits. See [encounters](GAME_DESIGN.md).

## Campaign pacing · 15 December 2026

| Career | Dealer XP | Distributor XP | Kingpin XP | Druglord XP | Minimum turns |
|---|---:|---:|---:|---:|---:|
| Normal | 200 | 900 | 2,250 | 4,300 | 470 |
| Legacy Easy | 170 | 765 | 1,913 | 3,655 | 460 |
| Legacy Hard | 220 | 990 | 2,475 | 4,730 | 480 |
| Legacy Extreme | 240 | 1,080 | 2,700 | 5,160 | 480 |

Day one starts at zero completed turns. Each elapsed day counts, including both days of longer journeys. XP accumulates while the turn requirement is pending. The turn floor prevents early wealth from bypassing the rank requirement. Retirement opens on day 501 independently of rank. Earlier careers retain earned ranks and retirement rights.

Run `npm run balance -- 200 all builder` and `npm run balance -- 200 all expanded`. Both use career0 through career199 and stop after 650 completed turns or death. They compare today's quotes, develop their teams, rest and use quick decisions. The expanded policy also clears ten aged loans when funds allow and checks heat before buying again. It cools above 65 instead of buying and then checking for 80. That difference in strategy also affects wealth. These runs describe automated play.

| Difficulty | Policy | Reached both / 200 | Druglord and Global Empire turns p10 / median / p90 | Median net worth at 500 among survivors |
|---|---|---:|---:|---:|
| Normal | Builder | 200 | 474 / 489 / 504 | $2,518,525 |
| Normal | Expanded | 200 | 498 / 514 / 528 | $9,764,506 |
| Easy | Builder | 200 | 460 / 460 / 460 | $3,538,900 |
| Easy | Expanded | 200 | 460 / 460 / 460 | $18,206,869 |
| Hard | Builder | 194 | 533 / 550 / 573 | $1,912,438 |
| Hard | Expanded | 193 | 553 / 572 / 593 | $7,098,538 |
| Extreme | Builder | 156 | 583 / 605 / 628 | $1,741,709 |
| Extreme | Expanded | 148 | 609 / 626 / 641 | $6,215,433 |

Both policies had enough strength by promotion, so the milestones coincided among achievers. A solo career still needs a team to earn Global Empire. At 3,850 XP a 30-seed Normal pilot hit the 470-turn floor every time for both policies. At 4,375 XP the expanded policy reached a median of 523. The final 4,300 target puts the two Normal medians on either side of 500. All Normal runs survived. More varied human play is still needed to judge difficulty.

The hidden celebration triggers after 1,000 completed turns, first on day 1,002. It permanently adds five percentage points to Second Chance before the 75% cap. Cooldown still gives zero. Neither encounter danger nor the base rescue curve increases past day 250.

## Stock, volume and rewards

| Rank | Daily units per item before news | Slider win | 3D win | Normal median stock / order / heat | Normal next-day profit p10 / median / p90 |
|---|---:|---:|---:|---:|---:|
| Street Hustler | 14–35 | $75 | $150 | 25 / 27 / 5 | −$400 / $40 / $930 |
| Dealer | 30–75 | $125 | $250 | 53 / 59 / 7 | −$852 / $88 / $1,950 |
| Distributor | 75–250 | $200 | $400 | 163 / 185 / 11 | −$2,736 / $256 / $6,150 |
| Kingpin | 250–1,000 | $325 | $650 | 625 / 716 / 20 | −$10,752 / $920 / $23,850 |
| Druglord | 1,000–5,000 | $500 | $1,000 | 3,003 / 3,437 / 41 | −$52,908 / $4,388 / $116,558 |

Run `node --import tsx scripts/stock.ts` for 250 seeds per rank and difficulty, 5,000 cases. The simulation samples the day-11 local market with ample cash, ten repayments and the indicated rank. It orders the product furthest below its usual local price, checks the preview against settlement and values it at next day's local resale quote before expenses or incident losses. The comparison caps that same order at 50 units. Supply includes news effects. Promotions affect the next stock refresh, leaving outstanding quotes and remaining units intact.

At 50 units the five Normal median profits were $40, $88, $100, $100 and $100. With expanded capacity the median profits by rank were $85, $183, $576, $2,220 and $10,761 on Easy, $16, $35, $91, $318 and $1,340 on Hard and zero across Extreme. Median heat on legacy settings was 5, 7, 11, 20 and 41–42. Larger orders increase exposure in both directions. In the full Normal careers, higher trading profits did not shorten the median time to Druglord.

Only a minigame victory awards cash. The unplayable third tier has no payout code. The balance script totals the displayed shooter rewards on the observed schedules to estimate the effect of paying every encounter as a win without changing decisions. Median amounts through 500 turns were $77,450 for Normal builders and $67,200 for expanded careers, about 3.1% and 0.7% of median net worth. Slider totals are half that. These estimates isolate cash awards and exclude avoided losses or behavior changes.

## Repayment tiers

| Full payments / tier | Minimum rank | Limit | Base units |
|---:|---|---:|---:|
| 0 | Street Hustler | $6,000 | 50 |
| 1 | Street Hustler | $10,000 | 100 |
| 2 | Street Hustler | $15,000 | 150 |
| 3 | Street Hustler | $20,000 | 200 |
| 4 | Street Hustler | $30,000 | 250 |
| 5 | Street Hustler | $50,000 | 300 |
| 6 | Dealer | $100,000 | 500 |
| 7 | Distributor | $200,000 | 1,000 |
| 8 | Kingpin | $400,000 | 2,500 |
| 9 | Kingpin | $800,000 | 5,000 |
| 10 | Druglord | $1,000,000 | 10,000 |

Rank floors in order are $6,000, $15,000, $35,000, $75,000 and $150,000. Use the higher limit, then subtract outstanding debt with a floor of zero. No automatic cash award. Any positive loan amount qualifies once cleared on a later day. Additional borrowing shares the open balance. Interest and expenses alone earn nothing.

## Historical opportunity results · Prompt 06

The original `node --import tsx scripts/opportunities.ts` comparison used 501 identical seeds per difficulty. The fixed-wallet calendar alternates New York and Toronto for 30 arrivals to isolate the two rolls. Each eligible arrival uses just one. Legacy Extreme uses Hard odds. The last column counts affordable active matches after pricing, including natural or continuing matches even after a failed roll.

| Difficulty | Check | Target | Passed / eligible | New pairs or destinations | Arrivals with a usable match |
|---|---|---:|---:|---:|---:|
| Easy | Match | 90% | 6,849 / 7,570 | 857 | 7,482 |
| Easy | Onward | 70% | 4,892 / 6,976 | 4,892 | 4,892 |
| Normal | Match | 85% | 5,702 / 6,671 | 858 | 6,514 |
| Normal | Onward | 50% | 3,880 / 7,696 | 3,880 | 3,880 |
| Hard | Match | 75% | 4,689 / 6,239 | 832 | 5,925 |
| Hard | Onward | 40% | 3,322 / 8,093 | 3,322 | 3,322 |

A separate career per seed sells holdings when free and chooses the best positive displayed shortage margin per travel day after the fare. Otherwise it advances. The policy uses the same quick decisions and carries terminal wealth forward. All figures subtract starting net worth. Existing starting cash, volatility, resale discounts and encounter odds still differ, so this compares whole difficulties.

| Difficulty | Turn 10 median / mean | Turn 30 median / mean | Rising / falling trends moving as intended |
|---|---:|---:|---:|
| Easy | $21,783 / $23,051 | $77,573 / $78,227 | 76.3% / 77.8% |
| Normal | $13,183 / $15,027 | $56,316 / $56,852 | 79.9% / 81.5% |
| Hard | $8,129 / $10,413 | $41,717 / $42,554 | 82.3% / 83.9% |

Direction compares the last five mean quotes with the first five for completed uninterrupted runs on the fixed calendar. Each direction had over 30,000 observations per difficulty. City swings, cycle and noise can overwhelm the bias. A comparison against the preceding revision checked all 1,600 city pairs, city and asset inputs and unchanged balance parameters including starting cash, base prices, spreads, volatility and heat. That comparison predates the rank-based stock ranges.

## Earlier matched markets and travel rivals · before Prompt 06

The opening pair starts with a local surplus 80% of the time. The scheduler prefers reachable cities on 94% of eligible draws. If the candidate pool has no reachable destination and minimum coverage is met, it skips optional extra stories on 75% of those draws. The full comparison still includes distant cities.

New local surpluses and existing surpluses encountered on arrival have a 90% chance to try for a reachable matching shortage. On arrival without a local surplus, the chance of trying a new pair is 55% when there is room. The previous city has priority. Otherwise the game samples two eligible destinations and picks the lower fare. The generator budgets a fare plus one unit at the ordinary quote. On arrival it can include the minimum resale value of stock that matches a local shortage. The display checks the actual wallet and inventory after each order. New matched shortages last five to eight days. No draw replaces a published event or consumes the personal encounter stream.

Run `node --import tsx scripts/routes.ts` for the fixed-wallet comparison below. Each scenario uses 500 seeds and the same 30 daily updates, excluding day one. A match requires the same item, rank access, cash for a unit and fare, and a shortage still active on arrival. Each local surplus day counts once. The baseline is `bd8d83f`. Actual resale prices and net returns can vary.

| City, rank and cash | Local surplus days with a match before → after | Share of all stories reachable before → after |
|---|---:|---:|
| New York, starting rank, $5,000 | 18.4% → 87.5% | 42.1% → 60.0% |
| New York, starting rank, $1,000 | 8.6% → 73.3% | 34.7% → 51.5% |
| Berlin, Distributor, $5,000 | 14.6% → 86.9% | 76.8% → 80.1% |
| Nairobi, Druglord, $5,000 | 14.7% → 87.0% | 81.8% → 81.9% |

In the $5,000 starting scenario, 411 of 500 openings had an affordable local surplus and remote shortage, up from 267. In the separate held-item simulation in `scripts/news.ts`, 230 of 500 runs saw a local shortage of that product within ten updates. In 224 runs the resale quote exceeded the opening purchase price.

Travel adds 0, 0, 4, 6 or 8 percentage points to the single encounter draw for one through five or more completed arrivals in a rolling seven days. Only the added range creates easy travel rivals. The count clears on that encounter. Ordinary heat draws, transit protection and collector priority remain intact. At ranks zero through four the combined rival health is 30, 40, 50, 60 and 80. Incoming damage is two. The opening negotiation has at least 92% clearance and a $25 maximum setback.

The 2,000 market simulations retained both directions on all 279,771 observed days. In the 3,200-career benchmark, 171 of 200 Normal builders survived through day 250, compared with 22 in the earlier local-news benchmark. The median Empire day among achievers was 34. Normal solo survival through day 50 was 51 of 200 with no day-250 survivors. These are scripted policies. The improved routes particularly benefit repeated travel.

## Earlier World news tuning · 14 December 2026

After the opening, the scheduler tries a reachable destination first on 82% of eligible draws. This is a preference within the candidate pool. Starter coverage, existing stories, cooldowns and regional events affect the final share. The generator checks rank, cash on hand and travel time against a three-day minimum. A reachable primary destination gets a five to eight day story.

The extra local draw begins after two days in town. Its probability on eligible days rises from 16% to 24%, 32%, 40% and finally 48% at six days. Local starts must be at least two days apart. Two simultaneous stories are allowed on separate products, each with a two-day local cooldown after expiry. Additional stories last three to five days. Transit, confinement and recovery block the extra draw. A new visit starts the count over.

With eligible inventory, an extra local story has a 58% chance of being a shortage, up from 50%. A shortage has a 40% chance to draw from eligible held products and otherwise draws from all eligible products. Each product gets one entry in its pool. Prices, margins, expenses and world news continue to move independently of purchase cost.

### Controlled comparison

Run `node --import tsx scripts/news.ts`. Each scenario holds rank, location, cash and one product constant across 500 Normal seeds for 30 market updates. The product rotates across the catalog. The comparison uses the previous release at `66087e0` with the same script. Reachable includes local stories. A hit means at least one new local shortage on the held product within the first ten updates. These measurements isolate news generation and exclude daily costs and player decisions.

| Scenario | Daily reachable stories before → after | Days with local news before → after | Held shortage hits before → after |
|---|---:|---:|---:|
| New York, starting rank, $0 | 0.55 → 1.28 | 55.2% → 90.9% | 4 → 229 |
| New York, starting rank, $500 | 0.98 → 2.00 | 55.2% → 90.9% | 4 → 230 |
| New York, starting rank, $5,000 | 3.37 → 4.82 | 55.2% → 90.1% | 4 → 231 |
| Berlin, Distributor, $900 | 3.32 → 6.80 | 21.1% → 81.4% | 5 → 239 |
| Berlin, Distributor, $5,000 | 6.11 → 9.09 | 21.1% → 80.8% | 5 → 237 |

In the $5,000 New York scenario, 224 of 500 runs had a shortage with a resale quote above the opening buy price. The actual margin depends on the player's purchase cost. Waiting still costs money.

The updated 2,000 market runs retained both directions on all 278,329 observed days. The separate 3,200-career benchmark gave 81 of 200 Normal builders surviving day 50 and 22 surviving day 250, with median Empire day 36 among achievers. Normal solo survival through day 50 rose from 3 to 48 out of 200. That scripted policy still had no day-250 survivors. Extreme remains in these suites to check existing careers.

## Earlier simulations before local news · 14 December 2026

The recorded simulations use the earlier quick choices. They do not measure the new turn-based commands. Both scripts pay a collector in full when possible and otherwise leave the balance unpaid. They do not negotiate, liquidate holdings specifically for a visit or cut payroll when finances deteriorate. They often fail quickly when overstaffed. Results describe these policies only.

The 2,000 market runs split each difficulty evenly between investors and noninvestors. Every fifth career draws the full loan. Half build teams. The table shows mean daily quote movement, remote events retaining at least a 15% nominal effect after travel before the price limits apply, careers ever over the borrowing ceiling, and survivor counts and median final wealth by group. All 56 event causes appeared on each difficulty. Both price directions appeared on all 290,185 simulated market days. Event counts are city starts, including each city in a regional event. The history buffer peaked at 27,600 values.

| Difficulty | Mean move | Shortages / surpluses | Retained / remote starts | Over limit | Without businesses | With businesses |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 4.57% | 64960 / 64873 | 107733 / 124151 | 105 | 125 · $18,326 | 106 · $108,992 |
| Normal | 5.00% | 66991 / 66842 | 111014 / 127973 | 102 | 127 · $14,679 | 103 · $73,528 |
| Hard | 5.33% | 68060 / 67968 | 112803 / 130069 | 101 | 123 · $10,975 | 103 · $64,875 |
| Extreme | 5.65% | 66194 / 66046 | 109693 / 126442 | 100 | 106 · $8,730 | 90 · $50,203 |

All eight additional leveraged investment runs ended on days 18–21, despite positive net worth. The policy keeps buying holdings with only a $500 reserve. A collector can end a career even when the player has valuable assets but little cash.

## Earlier career benchmark before local news · 14 December 2026

The older `npm run balance` benchmark covered 3,200 careers. Each row uses career0 through career199. Builder and bold compare today's visible quotes adjusted for travel time, fare and spread, then face tomorrow's unknown prices. Builder rests at high heat or low health and picks the first option if the second could be fatal. Bold always chooses the second option and skips rest. Cautious and solo stress repeated daily liquidation in one city against an internal reference. Cautious rests and chooses the first option. Solo never hires, upgrades or rests. The harness prints wealth percentiles and stage totals for injuries, recovery checks, successful rescues and deaths.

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
