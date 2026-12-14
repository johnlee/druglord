# Survival balance

All values are fictional. See `src/engine/data.ts`. Normal starts with ₡5,000 cash, ₡1,200 debt and 32 capacity. XP thresholds are 42, 130, 250 and 350. A day earns 2, a first daily trade 6, a new city 5 and a resolved incident 4. Global Empire requires Druglord and 550 strength. Scores cap at 1,000. Static world benchmarks put 650 in the top ten and 950 at number one.

## Tuning

The original 9% Normal spread and 43% quote memory fell to 5.5% and 32% to fund the early roster. The first trade adds two heat and each eight units traded adds city pressure. Daily cooling removes four. Rest is free and reduces exposure by another 20 before the draw. Risk uses heat before ordinary cooling so the 100 band remains reachable. Transit rolls only on arrival. Hospital, custody and mandatory recovery suppress the draw. Incident severity rises through day 250. Power increases clearance odds and reduces injury severity. Success remains capped at 92% solo and 95% with support.

Below ₡800 liquid funds a day of work pays ₡400. Daily interest caps at ₡90 so large debt stays recoverable. Excess wealth overhead fell from 1.5% to 0.2% above ₡20,000, capped at ₡800 to keep large milestones possible. Luxury ownership earns licensing income. A crew member adds four capacity and a vehicle adds eight. Voluntary sales and dismissals require free space. A forced loss removes excess units in catalog order.

## Reproduce the benchmark

Run `npm run balance` for 3,200 careers. Each row covers 200 seeds from career0 through career199. The harness sells existing holdings then buys the largest affordable quantity at the lowest quote relative to an internal reference. It stays in the opening city. That reference is unavailable to players. The sample measures policy behavior and cannot predict human success.

- Cautious builds a team, rests above 38 heat or below 60% health and accepts every penalty.
- Builder invests, rests above 80 heat or below 60% health and accepts dangerous penalties when a hit could be fatal or a weak team reaches round three.
- Bold builds the same organization but always takes chances and skips rest.
- Solo never hires, upgrades or rests and always takes chances.

## Results on 14 December 2026

Counts are out of 200. Survival is measured after resolving incidents on days 50, 200 and 250. Empire days report the 10th, 50th and 90th percentiles among achievers. The #1 column counts careers that ever reached the top. Early deaths occurred by day five.

| Difficulty and policy | Survived 50 / 200 / 250 | Empire by 50 | Ever earned | Empire days | #1 | Early deaths |
|---|---|---|---|---|---|---|
| Easy cautious | 200/200/200 | 200 | 200 | 37/38/39 | 200 | 0 |
| Easy builder | 200/200/200 | 200 | 200 | 35/36/37 | 200 | 0 |
| Easy bold | 200/200/200 | 200 | 200 | 34/35/36 | 200 | 0 |
| Easy solo | 13/0/0 | 0 | 0 | –/–/– | 0 | 0 |
| Normal cautious | 200/200/200 | 197 | 200 | 43/44/47 | 199 | 0 |
| Normal builder | 200/200/200 | 200 | 200 | 40/41/43 | 200 | 0 |
| Normal bold | 196/196/196 | 196 | 196 | 39/40/42 | 196 | 0 |
| Normal solo | 0/0/0 | 0 | 0 | –/–/– | 0 | 5 |
| Hard cautious | 200/200/200 | 159 | 199 | 47/49/54 | 199 | 0 |
| Hard builder | 200/200/200 | 200 | 200 | 43/45/47 | 200 | 0 |
| Hard bold | 176/176/176 | 176 | 176 | 43/44/45 | 176 | 2 |
| Hard solo | 0/0/0 | 0 | 0 | –/–/– | 0 | 8 |
| Extreme cautious | 200/200/200 | 3 | 200 | 51/53/58 | 199 | 0 |
| Extreme builder | 200/200/200 | 179 | 200 | 48/49/51 | 200 | 0 |
| Extreme bold | 120/119/119 | 116 | 121 | 46/48/49 | 119 | 6 |
| Extreme solo | 0/0/0 | 0 | 0 | –/–/– | 0 | 22 |

Wealth is net worth in credits at the same checkpoints, shown as 10th percentile, median and 90th percentile among survivors. A dash means no survivors.

| Difficulty and policy | Day 50 | Day 200 | Day 250 |
|---|---|---|---|
| Easy cautious | 10321/25642/36274 | 61810/87480/106588 | 72638/97562/120485 |
| Easy builder | 22446/31979/42329 | 138629/153467/169946 | 172226/192451/211173 |
| Easy bold | 22814/31987/41631 | 132526/152945/166808 | 167359/187712/208588 |
| Easy solo | 28265/34834/42362 | –/–/– | –/–/– |
| Normal cautious | 4847/19493/28501 | 42332/69926/90560 | 50315/79434/102754 |
| Normal builder | 17505/28723/38961 | 130246/147105/162939 | 165510/186674/205012 |
| Normal bold | 17728/29210/37087 | 125924/144053/161881 | 160171/179500/199148 |
| Normal solo | –/–/– | –/–/– | –/–/– |
| Hard cautious | 3935/17908/28274 | 10182/63486/84208 | 29436/72897/92672 |
| Hard builder | 15239/27563/38269 | 132120/150944/173672 | 169814/189195/214094 |
| Hard bold | 14984/27914/39139 | 130142/148906/168299 | 159078/182187/207261 |
| Hard solo | –/–/– | –/–/– | –/–/– |
| Extreme cautious | 5275/19881/30547 | 27249/61088/79103 | 48834/70748/87864 |
| Extreme builder | 17082/29514/37996 | 130021/152606/171313 | 154748/181820/204937 |
| Extreme bold | 15919/27357/36764 | 118951/147171/168787 | 144849/173322/200872 |
| Extreme solo | –/–/– | –/–/– | –/–/– |

Each stage shows damaging rounds per 100 elapsed days followed by successful recoveries divided by eligible zero-health checks. Stages group turns by starting day. A dash means no exposure or no checks. Cooldown deaths receive no check.

| Difficulty and policy | Days 1–49 | Days 50–199 | Days 200–249 |
|---|---|---|---|
| Easy cautious | 0.00 · – | 0.00 · – | 0.00 · – |
| Easy builder | 2.66 · – | 1.17 · – | 1.28 · – |
| Easy bold | 3.10 · – | 1.86 · – | 1.94 · – |
| Easy solo | 14.31 · 19/203 | 21.85 · 0/13 | – · – |
| Normal cautious | 0.00 · – | 0.00 · – | 0.00 · – |
| Normal builder | 4.57 · – | 1.77 · – | 1.62 · – |
| Normal bold | 5.95 · 0/4 | 2.36 · – | 2.26 · – |
| Normal solo | 14.95 · 9/209 | – · – | – · – |
| Hard cautious | 0.00 · – | 0.00 · – | 0.00 · – |
| Hard builder | 6.44 · – | 2.10 · – | 2.02 · – |
| Hard bold | 8.31 · 4/28 | 2.61 · – | 3.43 · – |
| Hard solo | 14.77 · 16/213 | – · – | – · – |
| Extreme cautious | 0.00 · – | 0.00 · – | 0.00 · – |
| Extreme builder | 7.82 · – | 3.03 · – | 4.92 · – |
| Extreme bold | 10.99 · 14/93 | 4.02 · 0/1 | 6.79 · – |
| Extreme solo | 15.19 · 11/210 | – · – | – · – |

Normal builders reached Global Empire on median day 41. Their damaging rounds fell from 4.57 per 100 days to 1.62. Normal bold careers lost four players before day 50 and none later. Extreme bold lost 80 by day 50 and one later. Accepting penalties avoids injury at the cost of wealth and time. The solo stress policy exposes the cost of ignoring recovery. Few mature careers reached zero health, so late recovery percentages rely on direct boundary tests. A separate deterministic test continued past day 1,000. The benchmark does not establish an optimal strategy, a wealth bound or human difficulty.
