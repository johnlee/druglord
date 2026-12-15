import { useState, useRef } from "react";
import {
  balance as b,
  creditTiers,
  difficulties,
  dollars,
  newGameDifficulties,
  odds,
  rankXP,
  ranks,
} from "./engine";
import { fare } from "./engine/benchmarks";
import { Popup } from "./screens";
const pct = (v: number) => Number((100 * v).toFixed(2)) + "%";
const { news: n, trend: t, incident: r } = b;
export function Rules({ active }: { active?: string }) {
  const [open, set] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const modes = active === "Extreme" ? difficulties : newGameDifficulties;
  function compare(label: string, rows: [string, (i: number) => string | number][]) {
    return (
      <table>
        <thead>
          <tr>
            <th>{label}</th>
            {modes.map((d) => (
              <th key={d} className={d === active ? "current" : ""}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {modes.map((d, i) => (
                <td key={d} className={d === active ? "current" : ""}>
                  {value(i)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <>
      <button className="link" ref={trigger} onClick={() => set(true)}>
        How the game works
      </button>
      {open && (
        <Popup
          title="How the game works"
          close={() => {
            set(false);
            trigger.current?.focus();
          }}
        >
          <div className="rulebook">
            {active && (
              <small>
                Current career · {active}
                {active === "Extreme" ? " (legacy)" : ""}
              </small>
            )}
            <h3>World news</h3>
            {compare("Try a trade", [
              ["Match surplus", (i) => pct(n.matchChance[i])],
              ["On arrival", (i) => pct(n.onwardChance[i])],
            ])}
            <p>
              A fresh local surplus or one present on arrival gets one matching roll. Only arrivals
              without a surplus can try for a new trade. Success starts a search. A natural match may
              already exist. Rank must permit travel, the budget must cover fare and one unit, and the
              story must outlast the trip. On arrival the search can include the minimum resale value of
              goods in shortage. The preview uses cash.
            </p>
            <p>
              The opening local story has a {pct(n.openingSurplus)} surplus chance. Later world stories
              favor reachable cities on {pct(n.reachableChance)} of eligible draws. The usual world limit
              is {n.limit}, with exceptions for coverage and extra local or paired stories. Quiet days
              between world stories · {n.reachableCooldown} for reachable cities and {n.localCooldown}{" "}
              elsewhere.
            </p>
            <p>
              Extra local chances after {n.localInterval} days in town start at{" "}
              {n.localChance.slice(n.localInterval).map(pct).join(" → ")} on successive days, then stay
              level. At most {n.localLimit} local stories, spaced by {n.localInterval} days for these
              extra rolls. Goods cool down for {n.localCooldown} days. No extra rolls in transit, custody
              or recovery.
            </p>
            <p>
              With eligible holdings, shortage odds for an extra story rise from{" "}
              {pct(n.standardShortage)} to {pct(n.heldShortageChance)}. A shortage has a{" "}
              {pct(n.heldPickChance)} chance to draw only from eligible holdings. Quantity adds no
              weight.
            </p>
            <h3>City trends</h3>
            <p>
              Each city draws {t.slots} distinct goods for {t.min}–{t.max} days, with {pct(t.rise)}{" "}
              rising. On {pct(t.bias)} of days a window {pct(t.width)} as wide as ordinary variation
              moves across the range. Other days use the whole range. City swings and noise still apply.
            </p>
            <p>
              News can reinforce a trend or pause an opposing one. After a pause the chances are{" "}
              {pct(t.resume)} resume, {pct(t.end)} end and {pct(1 - t.resume - t.end)} reverse for a
              fresh period. Finished goods rest for {t.cooldown} days. Gold dots on expanded charts show
              past news.
            </p>
            <h3>Money and progression</h3>
            {compare("Career", [
              ["Cash", (i) => dollars(b.cash[i])],
              ["Variation", (i) => "±" + pct(b.volatility[i])],
              ["Resale discount", (i) => pct(b.spread + b.spreadAdjustment[i])],
              ...ranks
                .slice(1)
                .map((name, k): [string, (i: number) => number] => [
                  name + " XP",
                  (i) => rankXP(i, k + 1),
                ]),
              ["Druglord turns", (i) => b.turns[i]],
            ])}
            <p>
              Ordinary movement including city swings stays within ±{pct(b.ordinaryLimit)} of the local
              reference before rounding. News can push quotes further. Prices stay between{" "}
              {pct(b.priceFloor)} and {pct(b.priceCeiling)} of the fictional base.
            </p>
            <p>
              Travel costs ${fare.rate} per mile rounded to whole dollars, paid once. Each {fare.hours}{" "}
              hours at {fare.speed} km/h or fraction takes a day. Travel days count toward Druglord along
              with all other completed days. Both XP and turns are required.
            </p>
            <p>
              XP · First daily trade +{b.tradeXP}, day +{b.dailyXP}, new city +{b.visitXP}, resolved
              police or gang encounter +{b.encounterXP}. Repayment gives no XP.
            </p>
            <p>
              Each tier needs its number of full repayments plus the listed rank. Clear a loan through
              Assets or a collector after at least one day. Partial payments reduce debt. Same-day loans
              and expenses alone earn nothing. Payments carry forward while rank is locked.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Tier</th>
                  <th>Rank</th>
                  <th>Credit</th>
                  <th>Units</th>
                </tr>
              </thead>
              <tbody>
                {creditTiers.map((t) => (
                  <tr key={t.count}>
                    <td>{t.count}</td>
                    <td>{ranks[t.rank]}</td>
                    <td>{dollars(t.limit)}</td>
                    <td>{t.base.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Use the higher of tier credit and the rank floor, less outstanding debt. Rank floors in
              order are {b.rankCredit.map(dollars).join(", ")}. Credit increases add no cash. Each
              employee adds {b.crewCapacity} units and a vehicle adds {b.vehicleCapacity}.
            </p>
            <h3>Encounters</h3>
            <p>
              Police / rival percentages share one roll before daily cooling. Hospital visits, custody,
              recovery and unfinished journeys skip ordinary checks. Due collectors take priority.
            </p>
            {compare(
              "Heat",
              b.danger.map((_, k) => [
                k === 5 ? "100" : k * 20 + "–" + (k * 20 + 19),
                (i) => {
                  const o = odds(k * 20, modes[i]);
                  return o.police + " / " + o.gang;
                },
              ]),
            )}
            <p>
              Trading adds {b.heatTrade} heat once daily plus 1 or 2 per {b.heatLot} units depending on
              city pressure. Rest removes {b.restCooling} before the roll. Daily cooling removes{" "}
              {b.cooling} afterward. Rank improves negotiation and scales travel rivals. It leaves the
              ordinary roll unchanged.
            </p>
            <p>
              Completed arrivals in {r.travelWindow} days add {r.travelBonus.slice(2).join(", then ")}{" "}
              percentage points to rival odds from trip three onward, capped at the last value. Only a
              hit in the extra range triggers easy rivals and resets the count.
            </p>
          </div>
        </Popup>
      )}
    </>
  );
}
