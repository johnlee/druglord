# Dollar estimates and game rules

Reviewed 14 December 2026. The game uses US dollars everywhere, with whole-dollar settlement and weighted average costs displayed to cents. Inputs in `src/engine/benchmarks.ts` are frozen for reproducible offline play. No rates are fetched during play.

## Daily living costs

The [MIT Living Wage Calculator for New York County](https://livingwage.mit.edu/counties/36061) gives a 2026 after-tax annual budget of $61,844 for one adult without children. Multiply that budget by each city's [Numbeo cost of living plus rent index](https://www.numbeo.com/cost-of-living/rankings.jsp) from the 2026 mid-year snapshot, divide by 100 and 365 and round once. New York costs $169 a day, London $133, Tokyo $70 and Cairo $27. Rank and wealth no longer add surcharges. Travel days use the departure city's rate through arrival.

This is an approximation. It applies a crowdsourced relative index to one US household budget, which includes more than rent and groceries. See [Numbeo methodology](https://www.numbeo.com/cost-of-living/cpi_explained.jsp) and review [usage terms](https://www.numbeo.com/common/terms_of_use.jsp) before public or commercial distribution.

## Travel

The route is the great-circle distance between approximate city centers using [JPL's mean Earth radius](https://ssd.jpl.nasa.gov/planets/phys_par.html) of 6,371.0084 km. Divide by 1.609344 for miles and multiply by $0.2074 per passenger mile from [Delta's 2025 annual report, p. 42](https://s2.q4cdn.com/181345880/files/doc_downloads/annual/2026/DAL-12-31-2025-10K.pdf#page=42). This uses an airline-wide average, so actual ticket prices, fees and connections can differ substantially. Flight time assumes [910 km/h cruise](https://www.lufthansa.com/content/dam/lh/documents/discover-lufthansa/lufthansa-fleet/35a/A350-900_48-21-224.pdf#page=1). The game allows 12 hours per travel day and rounds time up. It assumes direct service everywhere.

## Pay, care and debt

- Work pays $306 for eight hours at the MIT single-adult $38.21 hourly benchmark. New recruit pay uses two hours at annual pay divided by 2,080. In rank order the New York County analogues are food service, transportation, sales, engineering and business or financial operations. The resulting wages are $43, $54, $70, $100 and $110. Assigning occupations to ranks and the three-day hiring fee are game choices.
- Hospital cost uses [AHRQ, HCUP Statistical Brief 268](https://hcup-ts.ahrq.gov/reports/statbriefs/sb268-ED-Costs-2017.jsp), the $530 US mean cost of an emergency department visit in 2017. This historical facility cost differs from a patient bill. The maximum Second Chance charge is the lesser of $530 and available cash.
- The [Federal Reserve G.19 release of 7 December 2026](https://www.federalreserve.gov/releases/g19/20261207/) reports 11.90% APR on 24-month US commercial bank personal loans in Q3. Each day the game adds whole dollars of accrued interest to the balance, carrying fractions until paid off. The $90 daily cap, $6,000–$1,000,000 credit limits, collector visits and their outcomes are fictional.

## Holdings and other rules

The 25 simulated holdings map to broad US sectors in [Aswath Damodaran's January 2026 return on capital data](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/roc.html). The game applies normalized ten-year industry return on capital to a fictional stake, compresses an annual return into 15 days, then rounds starting daily net. It adds a quarter of that amount rounded up as both upkeep and extra gross income. Value shocks and upgrades alter subsequent returns. These are stylized proxies for relative performance. They cannot predict real returns or business acquisition costs.

The market chart's local reference uses a fictional base price per abstract game unit. The city's cost-of-living index above adds 0.035 percentage points per index point above 50 and subtracts the same below 50. A fixed variation by city and item adds or subtracts up to 8.5%. This weighting, the price limits and city swings are gameplay choices. The cost index measures household expenses and gives no evidence about the price of any particular game item.

Starting funds, trading quotes, quantities, spreads, asset prices, upgrades, equipment, progression, event probabilities and outcomes remain invented game parameters. No street prices or currency conversions are used. The [education references](EDUCATIONAL_SOURCES.md) describe real health impacts and medical spending separately.
