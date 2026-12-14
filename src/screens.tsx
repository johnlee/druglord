import { useState } from "react";
import { ArrowUpRight, BookOpen, Globe2 } from "lucide-react";
import {
  cities,
  goods,
  ranks,
  assets,
  used,
  worth,
  ledger,
  preview,
  tradeHeat,
  travel,
  sellPrice,
  balance,
  type Game,
  type Action,
} from "./engine";
import { fact, Sigil } from "./education";
export type Props = {
  g: Game;
  run: (action: Action) => void;
  go: (screen: string, index?: number) => void;
};
export const money = (value: number) => "₡" + Math.round(value).toLocaleString("en-US");
export const portrait = (id: number) => "./images/p" + id + ".webp";
export const cityArt = (id: number) => "url(./images/" + id + ".webp)";
export function Chart({ data, title }: { data: number[]; title: string }) {
  const [hover, set] = useState(-1);
  const series = data.length === 1 ? [data[0], data[0]] : data;
  const lo = Math.min(...series),
    hi = Math.max(...series);
  const x = (i: number) => (i * 400) / (series.length - 1),
    y = (v: number) => (hi === lo ? 50 : 92 - (84 * (v - lo)) / (hi - lo));
  const i = hover < 0 ? series.length - 1 : Math.min(hover, series.length - 1);
  const d = series.map((v, j) => (j ? "L" : "M") + x(j) + " " + y(v)).join(" ");
  if (data.length < 2)
    return (
      <div className="opening">
        <small>{title} · Opening value</small>
        <h2>{money(data[0] ?? 0)}</h2>
        <p>Advance a day to compare values on the chart.</p>
      </div>
    );
  return (
    <div className="chart">
      <div className="row">
        <small>{title}</small>
        <b>
          {money(series[i])} · {i === series.length - 1 ? "Latest" : series.length - 1 - i + " ago"}
        </b>
      </div>
      <svg
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        onPointerLeave={() => set(-1)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          set(Math.round(((e.clientX - r.left) / r.width) * (series.length - 1)));
        }}
      >
        {[10, 50, 90].map((a) => (
          <path key={a} d={"M0 " + a + "H400"} stroke="#ffffff19" />
        ))}
        <path d={d + "V100H0Z"} fill="#e9ba7515" />
        <path d={d} stroke="#e9ba75" strokeWidth="2" fill="none" />
        <circle cx={x(i)} cy={y(series[i])} r="4" fill="#f6cf90" />
      </svg>
      <input
        aria-label={title + " history"}
        type="range"
        min="0"
        max={series.length - 1}
        value={i}
        onChange={(e) => set(+e.target.value)}
      />
    </div>
  );
}
export function Feed({ items }: { items: string[] }) {
  return (
    <div className="feed">
      {items.length ? items.map((s, i) => <p key={i}>{s}</p>) : <p>No entries yet.</p>}
    </div>
  );
}
export function Facts({ g, go }: Pick<Props, "g" | "go">) {
  const id = (g.day + g.city) % goods.length;
  return (
    <section>
      <small>
        <BookOpen /> Health reference · Real world
      </small>
      <p>{fact(id)}</p>
      <button className="link" onClick={() => go("Encyclopedia", id)}>
        Read about {goods[id]} <ArrowUpRight />
      </button>
    </section>
  );
}
const change = (g: Game, i: number) =>
  Math.round(100 * (g.prices[i] / (g.history[i].at(-2) || g.prices[i]) - 1));
export function Market({ g, go, run, initial }: { initial: number } & Props) {
  const [inventory, filter] = useState(false);
  const [selected, pick] = useState(Math.max(0, initial)),
    [qty, set] = useState("1"),
    [search, query] = useState(""),
    [sort, order] = useState("Catalog");
  const ids = goods
    .map((_, i) => i)
    .filter(
      (i) => (!inventory || g.inventory[i]) && goods[i].toLowerCase().includes(search.toLowerCase()),
    );
  ids.sort((a, b) =>
    sort === "Price"
      ? g.prices[a] - g.prices[b]
      : sort === "Trend"
        ? change(g, b) - change(g, a)
        : sort === "Held"
          ? g.inventory[b] - g.inventory[a]
          : sort === "Name"
            ? goods[a].localeCompare(goods[b])
            : a - b,
  );
  const id = ids.includes(selected) ? selected : (ids[0] ?? 0);
  const max = Math.min(g.capacity - used(g), g.stock[id], Math.floor(g.cash / g.prices[id]));
  const p = preview(g, "advance", 1, tradeHeat(g, Math.max(0, +qty || 0)));
  const panel = ids.includes(id) && (
    <section className="trade">
      <div className="row">
        <h2>
          <Sigil index={id} />
          {goods[id]}
        </h2>
        <button aria-label="Health information" onClick={() => go("Encyclopedia", id)}>
          <BookOpen />
        </button>
      </div>
      <Chart title="Local quote" data={g.history[id]} />
      <p>
        {g.inventory[id] > 0 && g.basis[id] > 0 ? "Average cost " + money(g.basis[id]) + " · " : ""}
        Supply {g.stock[id]} · Held {g.inventory[id]} · {cities[g.city].currency}{" "}
        {Math.round(g.fx * g.prices[id])} per unit
      </p>
      <label>
        Units
        <input type="number" min={1} value={qty} onChange={(e) => set(e.target.value)} />
      </label>
      <div className="actions">
        <button onClick={() => set(String(max))}>Max buy · {max}</button>
        <button onClick={() => set(String(g.inventory[id]))}>All held</button>
      </div>
      {(["buy", "sell"] as const).map((t) => (
        <button
          key={t}
          className={t === "buy" ? "gold full" : "full"}
          disabled={
            !Number.isSafeInteger(+qty) || +qty < 1 || +qty > (t === "buy" ? max : g.inventory[id])
          }
          onClick={() => run({ type: t, id, qty: +qty })}
        >
          {t === "buy" ? "Buy" : "Sell"} {qty} ·{" "}
          {money(+qty * (t === "buy" ? g.prices[id] : sellPrice(g, id)))}
        </button>
      ))}
      <p>
        Resale {money(sellPrice(g, id))} each. Heat after trade {p.riskHeat} · Police {p.police}% · Gang{" "}
        {p.gang}% · Cools to {p.after}
      </p>
    </section>
  );
  return (
    <>
      <div className="row">
        <h1>Market</h1>
        <button aria-pressed={inventory} onClick={() => filter(!inventory)}>
          Inventory
        </button>
      </div>
      <p>
        {cities[g.city].name} · {used(g)} / {g.capacity} units · Resale value{" "}
        {money(g.inventory.reduce((s, n, i) => s + n * sellPrice(g, i), 0))} · Fictional credits
      </p>
      <div className="split">
        <section>
          <div className="row">
            <input
              aria-label="Search goods"
              placeholder="Search goods"
              value={search}
              onChange={(e) => query(e.target.value)}
            />
            <select aria-label="Sort" value={sort} onChange={(e) => order(e.target.value)}>
              {["Catalog", "Name", "Price", "Trend", "Held"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="quote">
            <small>Commodity</small>
            <small>Price</small>
            <small>Trend</small>
            <small>Held</small>
          </div>
          {ids.map((i) => (
            <div key={i}>
              <button
                className={"quote " + (i === id ? "active" : "")}
                onClick={() => {
                  pick(i);
                  set("1");
                }}
              >
                <span>
                  <Sigil index={i} />
                  {goods[i]}
                </span>
                <b>{money(g.prices[i])}</b>
                <b className={change(g, i) < 0 ? "bad" : "good"}>
                  {change(g, i) > 0 ? "+" : ""}
                  {change(g, i)}%
                </b>
                {g.inventory[i]}
              </button>
              {i === id && <div className="inlineTrade">{panel}</div>}
            </div>
          ))}
          {!ids.length && (
            <p>
              No matching goods.{" "}
              <button
                onClick={() => {
                  filter(false);
                  query("");
                }}
              >
                Open market
              </button>
            </p>
          )}
        </section>
        <div className="stack">
          <div className="sideTrade">{panel}</div>
          {inventory && (
            <>
              <section>
                <h2>Assets</h2>
                {assets.map(
                  (a, i) =>
                    g.assets[i] && (
                      <p key={i}>
                        {a.name} · {money(g.values[i])}
                      </p>
                    ),
                )}
                <button onClick={() => go("Assets")}>Manage assets</button>
              </section>
              <section>
                <h2>Transactions</h2>
                <Feed items={g.transactions} />
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
export function World({ g, run, go }: Props) {
  const [id, pick] = useState(g.city),
    c = cities[id],
    { cost, days } = travel(g, id),
    arrival = preview(g, "travel", 1, Math.max(0, g.heat - (days - 1) * balance.cooling));
  return (
    <>
      <h1>Travel</h1>
      <div className="split">
        <section>
          <svg className="world" viewBox="0 0 360 160" aria-label="City destinations">
            {cities.map((a, i) => (
              <circle
                key={i}
                onClick={() => pick(i)}
                cx={180 + a.lon}
                cy={90 - a.lat}
                r={id === i ? 3 : 1.8}
                fill={i === g.city ? "#58efd4" : a.rank <= g.rank ? "#ffcb7b" : "#869699"}
                stroke={id === i ? "white" : "#10171b"}
                strokeWidth=".7"
              >
                <title>{a.name}</title>
              </circle>
            ))}
          </svg>
          <p>Teal · current city　 Gold · open　 Grey · locked</p>
          <select aria-label="Destination" value={id} onChange={(e) => pick(+e.target.value)}>
            {cities.map((a, i) => (
              <option value={i} key={i}>
                {a.name} ·{" "}
                {a.rank > g.rank ? ranks[a.rank] : i === g.city ? "Here" : travel(g, i).days + " d"}
              </option>
            ))}
          </select>
          <div className="desktop">
            <Facts g={g} go={go} />
          </div>
        </section>
        <section>
          <div className="scene" key={id} style={{ backgroundImage: cityArt(id) }} />
          <small>
            <Globe2 /> {c.region}
          </small>
          <h2>{c.name}</h2>
          <p>{c.description}</p>
          <p>
            {c.currency} · Base cost {money(c.expense)} / day · Pressure {c.pressure}/5
          </p>
          <p>{g.visited.includes(id) ? "Visited" : "Unexplored"} · Local prices on arrival</p>
          {id !== g.city && (
            <p>
              Fare paid once · Advance one day at a time. Only arrival has risk. Heat {arrival.riskHeat}{" "}
              · Police {arrival.police}% · Gang {arrival.gang}% · Cools to {arrival.after}
            </p>
          )}
          {id === g.city ? (
            <b>Current location</b>
          ) : c.rank > g.rank ? (
            <p>Requires {ranks[c.rank]}</p>
          ) : (
            <button
              className="gold"
              disabled={g.cash < cost}
              onClick={() =>
                confirm("Travel to " + c.name + " for " + money(cost) + " over " + days + " days?") &&
                run({ type: "travel", id })
              }
            >
              Travel · {money(cost)} · {days} d
            </button>
          )}
          <p>
            {fact(id % goods.length)}{" "}
            <button className="link" onClick={() => go("Encyclopedia", id % goods.length)}>
              Health reference
            </button>
          </p>
        </section>
      </div>
    </>
  );
}
export function Banking({ g, run }: Props) {
  const [amount, set] = useState("500");
  return (
    <>
      <h1>Assets & banking</h1>
      <div className="scene" style={{ backgroundImage: "url(./images/assets.webp)" }} />
      <div className="split">
        <div className="stack">
          <section>
            <small>Net worth</small>
            <h2>{money(worth(g))}</h2>
            <Chart data={g.worthHistory} title="Closing value" />
            <p>
              Daily cost {money(-ledger(g).net)} after income · Debt accrues{" "}
              {(balance.interest * 100).toFixed(1)}% daily up to {money(balance.interestCap)}. Shortfalls
              draw from savings then add debt.
            </p>
            <div className="metrics">
              <div>
                Cash
                <br />
                {money(g.cash)}
              </div>
              <div>
                Bank
                <br />
                {money(g.bank)}
              </div>
              <div>
                Debt
                <br />
                {money(g.debt)}
              </div>
            </div>
            <label>
              Amount
              <input type="number" value={amount} onChange={(e) => set(e.target.value)} />
            </label>
            <div className="actions">
              {(["deposit", "withdraw", "borrow", "repay"] as const).map((t) => (
                <button
                  className="capitalize"
                  key={t}
                  disabled={!Number.isSafeInteger(+amount) || +amount <= 0}
                  onClick={() => run({ type: t, qty: +amount })}
                >
                  {t}
                </button>
              ))}
            </div>
            <p>
              Credit limit {money(balance.loan)} · Daily overhead of 0.2% on wealth above ₡20,000, capped
              at {money(balance.highWorthCap)}.
            </p>
          </section>
          <section>
            <h2>Ledger</h2>
            <Feed items={g.transactions} />
          </section>
        </div>
        <div className="stack">
          {assets.map((a, id) => (
            <section key={id}>
              <small>
                {a.kind}
                {g.assets[id] ? " · Owned" : ""}
              </small>
              <h2>{a.name}</h2>
              <p>
                Income {money(a.income)} · Upkeep {money(a.upkeep)} / day{" "}
                {id === 0 ? " · +8 capacity" : id === 4 ? " · Licensing income" : ""}
              </p>
              <button disabled={g.rank < a.rank} onClick={() => run({ type: "asset", id })}>
                {g.rank < a.rank
                  ? ranks[a.rank]
                  : g.assets[id]
                    ? "Sell · " + money(Math.floor(g.values[id] * 0.82))
                    : "Buy · " + money(g.values[id])}
              </button>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
