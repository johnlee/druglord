import { aprBasisPoints, returns, sources, investmentCycle } from "./engine/benchmarks";
import { useState } from "react";
import {
  credit,
  earned,
  creditTiers,
  availableCredit,
  collectionDue,
  assets,
  holding,
  ledger,
  worth,
  balance as b,
  ranks,
} from "./engine";
import { Chart, Popup, Feed, money, signed, type Props } from "./screens";
export function Assets({ g, run, go }: Props) {
  const [category, filter] = useState("All"),
    [owned, show] = useState(false),
    [amount, set] = useState("500"),
    [open, toggle] = useState(false);
  const current = earned(g),
    next = creditTiers[current.count + 1];
  const l = ledger(g);
  const value = g.assets.reduce((s, q, i) => s + q * g.values[i], 0);
  const list = assets
    .map((a, i) => ({ ...a, i }))
    .filter((a) => (category === "All" || category === a.kind) && (!owned || g.assets[a.i]))
    .sort((a, b) => Number(a.i < 5) - Number(b.i < 5) || a.price - b.price);
  return (
    <>
      <div className="row wrap">
        <h1>Assets</h1>
        <button onClick={() => go("Market")}>Return to market</button>
      </div>
      <section className="portfolio">
        {["Portfolio value", "Gross per day", "Operating expenses", "Net per day"].map((label, i) => (
          <div key={label}>
            <small>{label}</small>
            <h2 className={i === 3 ? "good" : ""}>
              {money([value, l.income, l.upkeep, l.income - l.upkeep][i])}
            </h2>
          </div>
        ))}
      </section>
      <section className="bank">
        <div>
          <h2>
            Cash {money(g.cash)} · Bank {money(g.bank)} · Debt {money(g.debt)}
          </h2>
          <p>
            Credit limit {money(credit(g))} · Available {money(availableCredit(g))} ·{" "}
            <a className="link" target="_blank" rel="noreferrer" href={sources.loan}>
              {(aprBasisPoints / 100).toFixed(2)}% APR
            </a>{" "}
            · Interest today {money(l.interest)}
          </p>
          <div className="credit-progress">
            <strong>
              Tier {current.count} · {g.repayments} qualifying{" "}
              {g.repayments === 1 ? "repayment" : "repayments"}
            </strong>
            <p>
              Capacity {g.capacity.toLocaleString("en-US")} · {current.base.toLocaleString("en-US")} base
              + {g.capacity - current.base} bonus
            </p>
            <p>
              {next ? (
                <>
                  Next · {next.count} full {next.count === 1 ? "repayment" : "repayments"} and{" "}
                  {ranks[next.rank]} or higher · {money(Math.max(credit(g), next.limit))} credit ·{" "}
                  {next.base.toLocaleString("en-US")} base units
                </>
              ) : (
                "Progression complete"
              )}
            </p>
            <p>
              Clear a borrowed balance after at least one day to earn credit. Partial payments and
              expenses alone don’t count.
            </p>
          </div>
          <p>
            Interest adds to debt daily, up to {money(b.interestCap)}. Fractions carry over. Repay from
            cash at any time.
          </p>
          <p className={g.debt ? "down" : ""}>
            {g.debt
              ? "Debt collector · Day " + collectionDue(g)
              : "First collector visit after " + b.collectionGrace + " days in debt"}
            . Visits accelerate until you repay in full.
          </p>
        </div>
        <div className="actions">
          <input
            aria-label="Amount"
            type="number"
            min={1}
            value={amount}
            onChange={(e) => set(e.target.value)}
          />
          {(["deposit", "withdraw", "borrow", "repay"] as const).map((t, i) => (
            <button
              key={t}
              className="capitalize"
              disabled={
                !Number.isSafeInteger(+amount) ||
                +amount <= 0 ||
                +amount > [g.cash, g.bank, availableCredit(g), Math.min(g.debt, g.cash)][i]
              }
              onClick={() => run({ type: t, qty: +amount })}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
          <button className="link" onClick={() => toggle(true)}>
            Ledger
          </button>
        </div>
      </section>
      <div className="actions">
        <button aria-pressed={!owned} onClick={() => show(false)}>
          Catalog
        </button>
        <button aria-pressed={owned} onClick={() => show(true)}>
          Owned
        </button>
        <select aria-label="Asset category" value={category} onChange={(e) => filter(e.target.value)}>
          {["All", ...new Set(assets.map((a) => a.kind))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <details>
        <summary>How business returns work</summary>
        <p>
          Each simulated stake uses a{" "}
          <a className="link" href={sources.returns} target="_blank" rel="noreferrer">
            US industry benchmark
          </a>{" "}
          for annual return on capital. The game compresses a year of base returns into {investmentCycle}{" "}
          days. Prices, upgrades, upkeep and daily fluctuations are fictional.
        </p>
      </details>
      <div className="catalog">
        {!list.length && <p>No holdings in this category.</p>}
        {list.map(({ i, name, kind, rank, upkeep, sector }) => {
          const { qty, level, value, income, net, upgrade, resale, purchase: cost } = holding(g, i);
          return (
            <section key={i}>
              <img src={"./images/a" + i + ".webp"} alt="" />
              <small>
                {kind} · {qty} owned {level ? " · Level " + level : ""}
              </small>
              <h2>{name}</h2>
              <small>Sector benchmark · {returns[sector]}% per year</small>
              <p>
                Unit value {money(value)} · Revenue {money(income)} − upkeep {money(upkeep)} / day
              </p>
              <b className="good">
                {signed(net)} net per unit {qty > 1 ? " · " + signed(net * qty) + " total" : ""}
              </b>
              {i === 0 && <p>+8 capacity</p>}
              <div className="actions">
                {(i >= 5 || !qty) && (
                  <button
                    disabled={rank > g.rank || g.cash < cost}
                    onClick={() => run({ type: "asset", id: i })}
                  >
                    {rank > g.rank ? ranks[rank] : "Buy"} · {money(cost)}
                  </button>
                )}
                {!!qty && (
                  <button
                    disabled={
                      !i && g.inventory.reduce((s, q) => s + q, 0) > g.capacity - b.vehicleCapacity
                    }
                    onClick={() => run({ type: "divest", id: i })}
                  >
                    Sell · {money(resale)}
                  </button>
                )}
                {!!qty && i >= 5 && level < 3 && (
                  <button disabled={g.cash < upgrade} onClick={() => run({ type: "improve", id: i })}>
                    Upgrade all · +22% base · {money(upgrade)}
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
      {open && (
        <Popup title="Ledger" close={() => toggle(false)}>
          <p>
            Net worth {money(worth(g))} · Daily net {signed(l.net)} including payroll {money(l.payroll)},
            overhead {money(l.overhead)} and interest {money(l.interest)}. Shortfalls draw on savings,
            then increase debt.
          </p>
          <Chart title="Closing value" data={g.worthHistory} />
          <Feed items={g.transactions} />
        </Popup>
      )}
    </>
  );
}
