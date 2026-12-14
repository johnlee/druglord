# Economy and balance

The economy uses invented credits, virtual units and arbitrary index-based parameters. The local currency display is decorative. No quote, exchange rate, risk or outcome represents an actual market. The engine draws from a seeded xorshift32 sequence stored in each save. The configuration in `src/engine/data.ts` controls difficulty, starting capital, capacity, market memory, XP, costs, encounter frequency, arrest limit and insolvency. The active city's quotes evolve with local conditions. Travel discards local quote history and reveals new quotes on arrival.

A normal campaign starts with 5,000 cash, 1,200 debt and 32 units of capacity. Credit interest rounds up daily. Shortfalls draw against the bank and then increase debt. Net worth includes inventory at resale prices and assets at current marks. Actual disposal of an asset incurs an 18% discount. Worth above 20,000 attracts 1.5% daily overhead on the excess. Prices retain 43% of the preceding quote, and rising inventory supply depresses the next quote. All daily trades count toward pressure, including small orders.

The first daily trade awards six XP, each passing day two, and each resolved encounter four. A first visit to another city adds five. Each promotion unlocks eight more cities, two skill points, five capacity and additional contacts and assets. Failure follows zero health, a net position of −12,500 or worse, a third arrest, or an organization of at least three hired people whose loyalty all falls below ten. A missed deadline goal is tracked separately. Sandbox evaluates goals on retirement.

## Reproducible simulation

Run `npm run balance` for 4,400 seeded campaigns with default survival and wealth goals. Each policy plays the same runs from seed run0 onward for each difficulty. Classic uses 250 seeds per policy and Empire uses 25. The tool reports wins, explicit defeats, exits before day six, upper median ending worth and maximum ending worth. Ending worth includes defeats.

Idle skips all trades. Rotate cycles through indices independently of quotes. Discount selects the lowest quote relative to an internal reference and maximizes volume. Managed adds skills, debt management, recovery, investments and reduced volume at higher ranks. The last two have access to an internal reference players cannot see and measure system behavior. Their win rates should not be read as expected player success.

| Difficulty | Classic idle wins | Classic rotate | Classic discount | Classic managed | Empire managed |
|---|---:|---:|---:|---:|---:|
| Easy | 0 | 3 | 207 | 168 | 25 |
| Normal | 0 | 0 | 134 | 106 | 22 |
| Hard | 0 | 0 | 129 | 92 | 20 |
| Extreme | 0 | 0 | 107 | 91 | 22 |

Initial Normal discount runs won 229 of 250 campaigns and reached median wealth of 37,691. Adding quote persistence, escalating overhead and difficulty-specific spreads brought that median to 10,752. No campaign ended before day six in the final run. The highest measured terminal wealth was 33,003. The three unmanaged policies lost every Empire run, underscoring the pressure from accumulated setbacks and debt. Managed Empire wins remain high, with a small sample and nonmonotonic difficulty. Longer human playtests and testing alternate goal sets, travel, hiring and Sandbox remain useful. These samples cannot establish an optimal policy or a global wealth bound.
