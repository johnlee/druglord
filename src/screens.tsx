import { Guide } from "./Guide";
import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Globe2,
  MapPin,
  Store,
  Plane,
  Activity,
  Trophy,
  Lock,
  Check,
  Radio,
  Wallet,
  Users,
} from "lucide-react";
import {
  cities,
  goods,
  ranks,
  assets,
  skills,
  threat,
  nextXP,
  used,
  worth,
  expenses,
  level,
  met,
  travel,
  sellPrice,
  achievements,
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
function Chart({ data, title }: { data: number[]; title: string }) {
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
function Feed({ items }: { items: string[] }) {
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
function Targets({ g }: { g: Game }) {
  return (
    <>
      {g.goals.map((a) => (
        <p key={a}>
          {met(g, a) ? "✓" : "○"} {a}
        </p>
      ))}
    </>
  );
}
export function Overview({ g, run, go }: Props) {
  const c = cities[g.city];
  return (
    <>
      <div className="hero" key={g.city} style={{ backgroundImage: cityArt(g.city) }}>
        <small>
          <MapPin />
          {c.region} · {c.currency}
        </small>
        <h1>{c.name}</h1>
        <p>{c.description}</p>
        <div className="actions">
          <button className="gold" onClick={() => go("Market")}>
            <Store /> Open market
          </button>
          <button onClick={() => go("World map")}>
            <Plane /> Travel
          </button>
        </div>
      </div>
      <div className="split">
        <div className="stack">
          <section>
            <div className="row">
              <h2>
                <Wallet /> Finances
              </h2>
              <button className="link" onClick={() => go("Banking")}>
                Manage funds <ArrowUpRight />
              </button>
            </div>
            <div className="metrics">
              {Object.entries({
                "Net worth": worth(g),
                Bank: g.bank,
                Debt: g.debt,
                "Daily cost": expenses(g),
              }).map(([k, v]) => (
                <div key={k}>
                  <small>{k}</small>
                  <strong>{money(v)}</strong>
                </div>
              ))}
            </div>
            <Chart data={g.worthHistory} title="Net worth" />
          </section>
          <section>
            <h2>
              <Activity /> Recent events
            </h2>
            <Feed items={g.log.slice(0, 4)} />
          </section>
          <Facts g={g} go={go} />
        </div>
        <div className="stack">
          <section>
            <small>Rank 0{g.rank + 1} / 05</small>
            <h2>{ranks[g.rank]}</h2>
            <progress max={nextXP(g) || 1} value={g.xp} />
            <div className="row">
              <span>{g.xp} XP</span>
              {g.rank < 4 && (
                <span>
                  {nextXP(g)} · {ranks[g.rank + 1]}
                </span>
              )}
            </div>
            <div className="metrics">
              <div>
                <small>Reputation</small>
                {g.reputation}
              </div>
              <div>
                <small>Influence</small>
                {g.influence}
              </div>
              <div>
                <small>Inventory</small>
                {used(g)} / {g.capacity}
              </div>
              <div>
                <small>Personnel</small>
                {g.npcs.filter((n) => n.hired).length}
              </div>
            </div>
            <button className="link" onClick={() => go("Organization")}>
              Skills · {g.points} points <ArrowUpRight />
            </button>
          </section>
          <section>
            <h2>
              <Trophy /> Victory goals
            </h2>
            <Targets g={g} />
            <p>
              Your first trade each day earns 6 XP. Advance the day for new prices. Each day costs{" "}
              {money(expenses(g))} plus interest.
            </p>
            <button onClick={() => run({ type: "rest" })}>
              Rest · +15 health · {money(balance.healthCost)} · 1 day
            </button>
          </section>
          <Guide g={g} />
          <section>
            <h2>
              <Radio /> World wire
            </h2>
            <Feed items={g.news.slice(0, 3)} />
          </section>
        </div>
      </div>
    </>
  );
}
const change = (g: Game, i: number) =>
  Math.round(100 * (g.prices[i] / (g.history[i].at(-2) || g.prices[i]) - 1));
export function Market({
  g,
  go,
  run,
  initial,
  inventory,
}: { initial: number; inventory: boolean } & Props) {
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
        Resale {money(sellPrice(g, id))} each. Larger daily volume raises heat. Remote prices are
        unknown.
      </p>
    </section>
  );
  return (
    <>
      <h1>{inventory ? "Inventory" : "Market"}</h1>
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
              No matching goods. <button onClick={() => go("Market")}>Open market</button>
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
                <button onClick={() => go("Banking")}>Manage assets</button>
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
    { cost, days } = travel(g, id);
  return (
    <>
      <h1>World map</h1>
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
          <p>
            {g.factions[id].name} · {g.visited.includes(id) ? "Visited" : "Unexplored"} · Local prices on
            arrival
          </p>
          {id === g.city ? (
            <b>Current location</b>
          ) : c.rank > g.rank ? (
            <p>Requires {ranks[c.rank]}</p>
          ) : (
            <button
              className="gold"
              disabled={g.cash < cost || (!!g.limit && g.day + days > g.limit)}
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
      <h1>Banking & assets</h1>
      <div className="split">
        <div className="stack">
          <section>
            <small>Net worth</small>
            <h2>{money(worth(g))}</h2>
            <Chart data={g.worthHistory} title="Closing value" />
            <p>
              Daily cost {money(expenses(g))} after income · Debt accrues{" "}
              {(balance.interest * 100).toFixed(1)}% daily. Shortfalls draw from savings then add debt.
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
            <p>Credit limit {money(balance.loan)} · Daily overhead of 1.5% on wealth above ₡20,000.</p>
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
                {id === 0 ? " · +8 capacity" : id === 4 ? " · +1 daily reputation" : ""}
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
function Factions({ g, run }: Props) {
  return (
    <section>
      <h2>Faction standings</h2>
      <p>
        Support costs {money(balance.aid)} and builds influence, reputation and trust. Remote information
        is limited.
      </p>
      {[g.city, ...cities.map((_, i) => i).filter((i) => i !== g.city)].map((id) => {
        const f = g.factions[id];
        return (
          <details key={id} open={id === g.city}>
            <summary>
              <span style={{ color: f.color }}>◆</span> {f.name} · {cities[id].name} · {f.relation}
            </summary>
            {g.visited.includes(id) ? (
              <>
                <p>
                  {f.leader} · Stability {f.stability} · Resources {f.resources} · Influence{" "}
                  {f.influence}
                </p>
                <p>
                  Ally {g.factions[f.ally]?.name} · Rival {g.factions[f.rival]?.name}
                </p>
                <Feed items={f.history} />
              </>
            ) : (
              <p>Visit to reveal internal affairs.</p>
            )}
            {id === g.city && (
              <button disabled={g.supported.includes(id)} onClick={() => run({ type: "support", id })}>
                Support · {money(balance.aid)}
              </button>
            )}
          </details>
        );
      })}
    </section>
  );
}
export function Organization(props: Props) {
  const { g, run } = props;
  return (
    <>
      <h1>Organization</h1>
      <div className="split">
        <div className="stack">
          <section>
            <h2>Skills · {g.points} points</h2>
            <p>First trade each day earns XP. Rank up to unlock new contacts, cities and assets.</p>
            {skills.map((s, id) => (
              <div className="row line" key={id}>
                <div>
                  {s} · {level(g, id)}
                  <p>
                    {
                      [
                        "+1% resale",
                        "+1 daily loyalty",
                        "−4% upkeep",
                        "−1 event damage",
                        "+1 trust on support",
                        "+4% event success",
                      ][id]
                    }{" "}
                    per level
                  </p>
                </div>
                <button
                  disabled={!g.points || g.skills[id] >= 5}
                  onClick={() => run({ type: "train", id })}
                >
                  Train
                </button>
              </div>
            ))}
          </section>
          <section>
            <h2>
              <Users /> Personnel · {g.npcs.filter((n) => n.hired).length}
            </h2>
            <p>
              Each recruit adds four capacity and one skill level. Low loyalty increases instability.
            </p>
          </section>
          {g.npcs.map((n, id) => (
            <section className="person" key={id}>
              <img alt="" src={portrait(n.portrait)} />
              <div>
                <small>
                  {n.personality} · {n.skill}
                </small>
                <h2>{n.name}</h2>
                <p>
                  {g.factions[n.faction].name} · Rep {n.reputation} · Loyalty {n.loyalty} ·{" "}
                  {money(n.wage)} / day
                </p>
                <button
                  disabled={n.rank > g.rank}
                  onClick={() => run({ type: n.hired ? "dismiss" : "hire", id })}
                >
                  {n.rank > g.rank ? ranks[n.rank] : n.hired ? "Dismiss" : "Hire · " + money(n.wage * 3)}
                </button>
                {n.history.length > 0 && (
                  <details>
                    <summary>History</summary>
                    <Feed items={n.history} />
                  </details>
                )}
              </div>
            </section>
          ))}
        </div>
        <Factions {...props} />
      </div>
    </>
  );
}
export function Intelligence(props: Props) {
  const { g } = props;
  return (
    <>
      <h1>Intelligence</h1>
      <div className="split">
        <div className="stack">
          <section>
            <small>Threat · {g.heat} heat</small>
            <h2>{threat(g)}</h2>
            <p>
              Higher pressure increases the risk of investigations and penalties. Arrests · {g.arrests}
            </p>
            <Feed items={g.crimes} />
          </section>
          <section>
            <h2>World wire</h2>
            <small>Health bulletin · Real world</small>
            <p>{fact(g.day % goods.length)}</p>
            <small>Simulation news</small>
            <Feed items={g.news} />
          </section>
          <section>
            <h2>Local record</h2>
            <Feed items={g.log} />
          </section>
        </div>
        <Factions {...props} />
      </div>
    </>
  );
}
export function Awards({ g }: { g?: Game }) {
  return (
    <section>
      <h2>Achievements</h2>
      {Object.entries(achievements).map(([k, v]) => (
        <div key={k} className="row line">
          <div>
            {k}
            <p>{v}</p>
          </div>
          {g?.achievements.includes(k) ? <Check className="good" /> : <Lock />}
        </div>
      ))}
    </section>
  );
}
export function Stats({ g, go, run }: Props) {
  return (
    <>
      <h1>{g.ending ? "Legacy report" : "Statistics"}</h1>
      <div className="split">
        <div className="stack">
          <section>
            <small>
              {g.mode} · Day {g.day} · {g.difficulty}
            </small>
            <h2>{g.ending || ranks[g.rank]}</h2>
            <p>
              Highest rank · {ranks[g.rank]} · {g.xp} XP
            </p>
            <p>
              Net worth {money(worth(g))} · Turnover {money(g.turnover)} · Debt {money(g.debt)}
            </p>
            <Chart data={g.worthHistory} title="Performance" />
            <Targets g={g} />
            <p>
              Community impact {g.impact} ·{" "}
              {g.impact > 0
                ? "Your support strengthened local networks."
                : g.impact < 0
                  ? "Your decisions left communities worse off."
                  : "No net shift recorded."}
            </p>
            <p>
              Arrests {g.arrests} · Reputation {g.reputation} · Influence {g.influence}
            </p>
            <Feed items={g.crimes} />
            <p>Visited · {g.visited.map((i) => cities[i].name).join(", ")}</p>
            <p>Seed · {g.seed}</p>
            {g.ending ? (
              <button className="gold" onClick={() => go("Menu")}>
                Main menu
              </button>
            ) : (
              <button
                onClick={() =>
                  confirm("End this campaign and record your legacy?") && run({ type: "retire" })
                }
              >
                Retire
              </button>
            )}
          </section>
          <Facts g={g} go={go} />
          <section>
            <h2>Relationships</h2>
            {g.npcs.map((n) => (
              <p key={n.name}>
                {n.name} · Loyalty {n.loyalty} · {n.hired ? "On staff" : n.history[0] || "Independent"}
              </p>
            ))}
            {g.visited.map((i) => (
              <p key={i}>
                {g.factions[i].name} · {g.factions[i].relation}
              </p>
            ))}
          </section>
        </div>
        <div className="stack">
          <Guide g={g} />
          <Awards g={g} />
          <section>
            <h2>Campaign history</h2>
            <Feed items={g.log} />
          </section>
        </div>
      </div>
    </>
  );
}
