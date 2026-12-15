import { Tidbit } from "./education/HistoryView";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  CalendarDays,
  History,
  ChevronDown,
  Crown,
  MapPin,
  HeartPulse,
  Flame,
  BedDouble,
  Hospital,
  Wallet,
  Landmark,
  HandCoins,
  ChartNoAxesCombined,
  Coins,
  Boxes,
  Radio,
  Search,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import {
  cities,
  goods,
  ranks,
  nextXP,
  finalProgress,
  used,
  worth,
  maxHealth,
  collectionDue,
  preview,
  ledger,
  newsRoute,
  tradeHeat,
  sellPrice,
  live,
  maxBuy,
  buyLimits,
  offset,
  tier,
  tiers,
  balance as b,
  quoteHistory,
  priceRange,
  usualPrice,
  type Game,
} from "./engine";
import { money, cityArt, Popup, signed, Feed, type Props } from "./screens";
import { Sigil } from "./education";

const columns = [
  "Commodity",
  "Buy price",
  "30 days",
  "Day %",
  "Held",
  "P/L",
  "Tier",
  "Resale price",
  "Average cost",
];
const order = [0, 18, 8, 4, 11, 2, 13, 19, 6, 1, 3, 5, 7, 9, 10, 12, 14, 15, 16, 17, 20, 21, 22];
export const localView = (city: number) => ({
  city,
  search: "",
  held: false,
  sort: -1,
  asc: true,
  highlight: -1,
});
type View = ReturnType<typeof localView>;
const color = (n: number) => (n > 0 ? "up" : n < 0 ? "down" : "dim");
const pct = (n: number) => (n > 0 ? "+" : "") + n.toFixed(1) + "%";
const average = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
function Banner({ g, go, run, inventory }: Props & { inventory: () => void }) {
  const p = preview(g);
  const net = ledger(g).net;
  const stats = [
    ["Cash", money(g.cash), Wallet],
    ["Bank", money(g.bank), Landmark],
    [g.debt ? "Debt · Due D" + collectionDue(g) : "Debt", money(g.debt), HandCoins],
    ["Net worth", money(worth(g)), ChartNoAxesCombined],
    ["Daily income", signed(net), Coins],
    ["Capacity", used(g) + " / " + g.capacity, Boxes],
  ] as const;
  return (
    <div className="panorama" style={{ "--sky": cityArt(g.city) } as CSSProperties}>
      <div className="cover">
        <div>
          <div className="label gold">
            <MapPin /> Current location
          </div>
          <h1>{cities[g.city].name}</h1>
          <button className="rank" onClick={() => go("Organization")}>
            <Crown />
            {ranks[g.rank]}
            <span className="bar">
              <i style={{ width: Math.min(100, (g.xp / nextXP(g)) * 100) + "%" }} />
            </span>
            <small>
              {g.xp}
              {g.rank < 4 ? " / " + nextXP(g) : ""} XP
            </small>
            <ChevronRight />
          </button>
          <small className="final-progress">{finalProgress(g)}</small>
        </div>
        <div className="vitals">
          <div className="pair">
            {(
              [
                ["Health", g.health, maxHealth(g), HeartPulse, "up"],
                ["Heat", g.heat, 100, Flame, "down"],
              ] as const
            ).map(([name, n, max, Icon, c]) => (
              <div key={name}>
                <div className="flex">
                  <Icon className={c} />
                  {name}
                  <b>
                    {n}/{max}
                  </b>
                </div>
                <div className="bar">
                  <i style={{ width: (n / max) * 100 + "%", background: "var(--" + c + ")" }} />
                </div>
              </div>
            ))}
          </div>
          <p>
            {p.collector ? (
              <b className="down">Debt collector tomorrow</b>
            ) : (
              <>
                Next day · Police {p.police}% / Gang {p.gang}%
              </>
            )}
          </p>
          <div className="flex care">
            <button aria-label="Rest" title="Rest" onClick={() => run({ type: "rest" })}>
              <BedDouble />
              <span>Rest</span>
            </button>
            <button aria-label="Hospital" title="Hospital" onClick={() => run({ type: "hospital" })}>
              <Hospital />
              <span>Hospital</span>
            </button>
          </div>
        </div>
      </div>
      <div className={stats.some(([, value]) => value.length >= 10) ? "money wide" : "money"}>
        {stats.map(([label, v, Icon], i) => (
          <button key={label} className="stat" onClick={i === 5 ? inventory : () => go("Assets")}>
            <Icon />
            <span>
              <small>{label}</small>
              <b className={i === 0 ? "up" : i === 4 ? color(net) : ""}>{v}</b>
            </span>
          </button>
        ))}
      </div>
      {g.cash + g.bank < b.workThreshold && (
        <button className="foot" onClick={() => run({ type: "work" })}>
          Work · +{money(b.work)} <ArrowRight />
        </button>
      )}
    </div>
  );
}
function rowData(g: Game, city: number, id: number) {
  const data = quoteHistory(g, city, id);
  const price = data.at(-1)!,
    sell = sellPrice(g, id, price);
  const change = data.length > 1 ? (price / data.at(-2)! - 1) * 100 : null;
  const qty = g.inventory[id],
    basis = g.basis[id];
  const profit = qty && basis ? qty * (sell - basis) : null;
  const values = [
    goods[id],
    price,
    data.length > 1 ? price / data[0] : null,
    change,
    qty,
    profit,
    tier(id),
    sell,
    basis || null,
  ];
  return { id, data, price, sell, change, qty, basis, profit, values };
}
type Row = ReturnType<typeof rowData>;
function Trend({ g, city, row, large = false }: { g: Game; city: number; row: Row; large?: boolean }) {
  const [hover, select] = useState(-1);
  const { data, id, change } = row;
  const hi = Math.max(...data),
    lo = Math.min(...data);
  const index = hover < 0 ? data.length - 1 : hover;
  const day = (i: number) => g.day - data.length + 1 + i;
  const marker = (i: number) =>
    g.events.find(
      (e) => e.city === city && e.good === id && e.start <= day(i) && e.start + e.duration > day(i),
    );
  const x = (i: number) => 3 + (134 * (i + 30 - data.length)) / 29;
  const y = (v: number) => (hi === lo ? 23 : 41 - ((v - lo) / (hi - lo)) * 36);
  const d = data.map((v, i) => (i ? "L" : "M") + x(i) + " " + y(v)).join(" ");
  const gradient = "fill" + id + (large ? "detail" : "");
  if (!large && change === null) return <small>Opening quote</small>;
  return (
    <>
      {large && (
        <p>
          Day {day(index)} · {money(data[index])} {marker(index)?.cause}{" "}
          {data.length === 1 ? " · No earlier quotes" : ""}
        </p>
      )}
      <svg
        className={color(change ?? 0)}
        viewBox="0 0 140 46"
        preserveAspectRatio="none"
        aria-hidden="true"
        onPointerMove={
          large
            ? (ev) => {
                const rect = ev.currentTarget.getBoundingClientRect();
                select(
                  Math.max(
                    0,
                    Math.min(
                      data.length - 1,
                      Math.round(((((ev.clientX - rect.left) / rect.width) * 140 - 3) / 134) * 29) -
                        (30 - data.length),
                    ),
                  ),
                );
              }
            : undefined
        }
      >
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".23" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {data.length < 30 && (
          <path
            d={"M0 24H" + x(0)}
            stroke="#637076"
            strokeDasharray="2 3"
            vectorEffect="non-scaling-stroke"
          />
        )}
        <path d={d + "V46H" + x(0) + "Z"} fill={"url(#" + gradient + ")"} />
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          vectorEffect="non-scaling-stroke"
        />
        {large &&
          data.map(
            (_, i) => marker(i) && <circle key={i} cx={x(i)} cy={y(data[i])} r="1" fill="#efbf7c" />,
          )}
        <circle cx={x(index)} cy={y(data[index])} r={large ? 1.6 : 2.6} fill="currentColor" />
      </svg>
      {large && (
        <>
          <input
            type="range"
            aria-label="Quote day"
            min={0}
            max={data.length - 1}
            value={index}
            onChange={(e) => select(+e.target.value)}
          />
          <p>{data.length} / 30 quotes · Dashes indicate missing days · Gold marks event days</p>
        </>
      )}
    </>
  );
}
type Ticket = { id: number; type: "buy" | "sell"; qty: number };
function TradingRow({
  g,
  run,
  row,
  remote,
  ticket,
  stage,
  chart,
  event,
  destination,
  highlight,
  city,
  flash,
}: {
  g: Game;
  run: Props["run"];
  row: Row;
  remote: boolean;
  ticket?: Ticket;
  stage: (a?: Ticket) => void;
  chart: () => void;
  event: boolean;
  destination?: { city: number; cost: number };
  highlight: boolean;
  city: number;
  flash: boolean;
}) {
  const [input, set] = useState("1");
  const { id, price, sell, change, qty, basis, profit } = row;
  const name = goods[id];
  const limits = buyLimits(g, id);
  const reasons = (["cash", "space", "stock"] as const)
    .filter((k) => limits[k] === limits.max)
    .join(" + ");
  const withFare = destination ? Math.floor((g.cash - destination.cost) / price) : 0;
  const button = (type: Ticket["type"], all: boolean) => {
    const limit = type === "buy" ? limits.max : qty;
    const q = all ? limit : +input;
    const label = type === "buy" ? (all ? "Max Buy" : "Buy") : all ? "Sell All" : "Sell";
    return (
      <button
        aria-label={label + " " + name}
        title={label + " " + name}
        aria-describedby={!remote && all && type === "buy" ? "limit-" + id : undefined}
        disabled={remote || !Number.isSafeInteger(q) || q < 1 || q > limit}
        onClick={() => stage({ id, type, qty: q })}
      >
        {all ? (type === "buy" ? "Max" : "All") : label}
      </button>
    );
  };
  return (
    <div
      id={"quote-" + id}
      className={
        "line item" +
        (event ? " event" : "") +
        (highlight ? " highlighted" : "") +
        (flash && change ? " flash" : "")
      }
    >
      <button className="name" onClick={chart}>
        <Sigil index={id} />
        <span>
          <b>{name.replace("Methamphetamine", "Metham­phetamine")}</b>
          <small>
            {tiers[tier(id)]}
            {event && <span className="gold"> · Event</span>}
          </small>
        </span>
      </button>
      <div className="num" key={"price" + g.day}>
        {money(price)}
        <small>{money(sell)}</small>
      </div>
      <button
        className="trend"
        key={"chart" + g.day}
        aria-label={name + " 30-day chart"}
        onClick={chart}
      >
        <Trend g={g} row={row} city={city} />
      </button>
      <div className={"change " + color(change ?? 0)}>{change === null ? "—" : pct(change)}</div>
      <div className="pos">
        <span className="mobile sub">Held</span>
        {qty}
        <small>{qty ? (basis ? "@ " + average(basis) : "Unknown") : "—"}</small>
      </div>
      <div className={"gain " + color(profit ?? 0)}>
        <span className="mobile sub">P/L</span>
        {profit === null
          ? qty
            ? "Unknown"
            : "—"
          : (profit > 0 ? "+" : profit < 0 ? "−" : "") + average(Math.abs(profit))}
      </div>
      <div className="trade">
        {!remote && (
          <small className="order-limit" id={"limit-" + id}>
            Stock {limits.stock} · Max Buy {limits.max} · Limited by {reasons}
          </small>
        )}
        <input
          type="number"
          min={1}
          inputMode="numeric"
          aria-label={name + " quantity"}
          value={input}
          disabled={remote}
          onChange={(e) => {
            stage(undefined);
            set(e.target.value);
          }}
        />
        <div>
          {button("buy", false)}
          {button("buy", true)}
        </div>
        <div>
          {button("sell", false)}
          {button("sell", true)}
        </div>
      </div>
      {ticket && (
        <div className="review" aria-live="polite">
          <span>
            {ticket.type === "buy" ? "Buy" : "Sell"} {ticket.qty} × {name} ·{" "}
            {signed(ticket.qty * (ticket.type === "buy" ? -price : sell))} · Heat {g.heat} →{" "}
            {tradeHeat(g, ticket.qty)} · Stock {limits.stock}
            {ticket.type === "buy" && (
              <>
                {" "}
                · Cash covers {limits.cash} · Free space {limits.space} · Max Buy {limits.max} ({reasons}
                )
              </>
            )}
          </span>
          {destination &&
            ticket.type === "buy" &&
            withFare < ticket.qty &&
            (withFare > 0 ? (
              <button onClick={() => stage({ ...ticket, qty: withFare })}>
                Buy {withFare} and keep {money(destination.cost)} for {cities[destination.city].name}
              </button>
            ) : (
              <span className="down">
                This leaves too little for the fare to {cities[destination.city].name}.
              </span>
            ))}
          <button onClick={() => stage(undefined)}>Cancel</button>
          <button
            onClick={() => {
              stage(undefined);
              run({ ...ticket, city });
            }}
          >
            Confirm {ticket.type}
          </button>
        </div>
      )}
    </div>
  );
}
export function Market({
  g,
  go,
  run,
  view,
  setView,
}: Props & { view: View; setView: (v: View) => void }) {
  const [modal, show] = useState(""),
    [ticket, stage] = useState<Ticket>(),
    [selected, pick] = useState(0);
  const previous = useRef(g.day);
  const [flash, animate] = useState(false);
  useEffect(() => {
    if (previous.current === g.day) return;
    previous.current = g.day;
    stage(undefined);
    animate(true);
    const timer = setTimeout(() => animate(false), 700);
    return () => clearTimeout(timer);
  }, [g.day]);
  const { city, sort, asc, highlight, held, search } = view;
  const remote = city !== g.city;
  const patch = (p: Partial<View>) => {
    stage(undefined);
    setView({ ...view, ...p });
  };
  const focus = (id: number) =>
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(id < 0 ? ".toolbar" : "#quote-" + id + " .name");
      el?.scrollIntoView({ block: "center" });
      el?.focus({ preventScroll: true });
    });
  const rows = order
    .filter((i) => (!held || g.inventory[i]) && goods[i].toLowerCase().includes(search.toLowerCase()))
    .map((i) => rowData(g, city, i));
  if (sort >= 0)
    rows.sort((a, b) => {
      const x = a.values[sort],
        y = b.values[sort];
      return x === y ? 0 : x === null ? 1 : y === null ? -1 : (x > y ? 1 : -1) * (asc ? 1 : -1);
    });
  const events = live(g)
    .map((event) => {
      const left = event.start + event.duration - g.day;
      const route = newsRoute(g, event.city, left);
      const heldShortage = event.scale > 0 && g.inventory[event.good] > 0;
      const price = g.history.at(-1)![offset(event.city, event.good)];
      const change = (price / event.baseline - 1) * 100;
      return { ...event, ...route, left, heldShortage, change };
    })
    .sort(
      (a, b) =>
        Number(b.local) - Number(a.local) ||
        Number(b.reachable) - Number(a.reachable) ||
        Number(b.heldShortage) - Number(a.heldShortage) ||
        b.start - a.start ||
        Math.abs(b.change) - Math.abs(a.change),
    );
  // Keep a matching destination next to the local stories, including after
  // the player has bought the stock and only needs the fare.
  const links = new Map<number, (typeof events)[number]>();
  const locals = events.filter((e) => e.local);
  for (const source of locals) {
    if (source.scale > 0) continue;
    const good = source.good;
    const destination = events.find(
      (e) =>
        !e.local &&
        e.reachable &&
        e.scale > 0 &&
        e.good === good &&
        (g.inventory[good] || (maxBuy(g, good) && g.cash >= g.prices[good] + e.cost)),
    );
    if (destination) links.set(good, destination);
  }
  const [partner] = links.values();
  if (partner) events.splice(locals.length, 0, ...events.splice(events.indexOf(partner), 1));
  // Show both directions when possible, keeping local and reachable stories first.
  const opposite = events.findIndex((e) => e.scale * events[0].scale < 0);
  if (!partner && opposite >= 3 && (events[opposite].reachable || !events[2].reachable))
    events.splice(2, 0, ...events.splice(opposite, 1));
  const sidebar = events.filter((e) => e.reachable).slice(0, 8);
  const [direction, filterNews] = useState("All");
  const [reachableOnly, withinReach] = useState(false);
  function openNews() {
    filterNews("All");
    withinReach(false);
    show("World news");
  }
  const filtered = events.filter(
    (e) =>
      (!reachableOnly || e.reachable) &&
      (direction === "All" || (direction === "Shortages" ? e.scale > 0 : e.scale < 0)),
  );
  const stories = (list: typeof events) => (
    <>
      {!list.length && (
        <p className="empty">
          {modal === "World news" && events.length
            ? "No matching stories. Try another filter."
            : "No local or reachable stories today"}
        </p>
      )}
      {list.map((e) => (
        <button
          className="news"
          key={offset(e.city, e.good)}
          onClick={() => {
            show("");
            patch({ ...localView(e.city), highlight: e.good });
            focus(e.good);
          }}
        >
          <img alt="" src={"./images/" + e.city + ".webp"} />
          <div>
            <div className="flex spread">
              <b>{cities[e.city].name}</b>
              <b title="Since event began" className={color(e.change)}>
                {pct(e.change)}
              </b>
            </div>
            <small>
              {goods[e.good]} ·{" "}
              <span className={color(e.scale)}>{e.scale > 0 ? "Shortage" : "Surplus"}</span>
              {g.inventory[e.good] > 0 && <span className="gold"> · {g.inventory[e.good]} held</span>}
            </small>
            {e.local && links.has(e.good) && (
              <small className="gold">
                Shortage in {cities[links.get(e.good)!.city].name} · {money(links.get(e.good)!.cost)}{" "}
                fare
              </small>
            )}
            {links.get(e.good) === e && <small className="gold">Matches local surplus</small>}
            <small>{e.cause}</small>
            <small>
              {e.local ? "Local" : e.days + "d travel"} ·{" "}
              {e.left === 1 ? "Ends today" : e.left + "d left"}
              {e.locked
                ? " · Requires " + ranks[cities[e.city].rank]
                : !e.local && (modal === "World news" || links.get(e.good) === e)
                  ? " · " + money(e.cost) + " fare"
                  : ""}
            </small>
          </div>
        </button>
      ))}
    </>
  );
  const activity = (n: number) => (
    <>
      {!g.activity.length && <Feed items={g.log.slice(0, n)} />}
      {g.activity.slice(0, n).map(({ day, title, amount }, i) => (
        <div className="activity" key={i}>
          <span className={color(amount)}>{amount > 0 ? "↙" : amount < 0 ? "↗" : <CalendarDays />}</span>
          <div>
            {title}
            <small>Day {day}</small>
          </div>
          <b className={color(amount)}>{amount ? signed(amount) : ""}</b>
        </div>
      ))}
    </>
  );
  const sorts = (i: number) => patch({ sort: i, asc: i !== sort || !asc });
  const detail = rowData(g, city, selected);
  const selectCity = (id: number) => patch({ city: id, highlight: -1 });
  const location = (
    <div className="market-city">
      <label className="select flex" data-locked={remote && cities[city].rank > g.rank}>
        <MapPin />
        {cities[city].name}
        <ChevronDown />
        <select
          aria-label="Market city"
          aria-describedby="market-rank"
          value={city}
          onChange={(e) => selectCity(+e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
            // Leave navigation inside an open picker to the browser.
            if (CSS.supports("selector(:open)") && e.currentTarget.matches(":open")) return;
            e.preventDefault();
            const next = city + (e.key === "ArrowUp" ? -1 : 1);
            if (cities[next]) selectCity(next);
          }}
        >
          {cities.map(({ name, rank }, i) => {
            const locked = i !== g.city && rank > g.rank;
            return (
              <option key={name} value={i} data-locked={locked}>
                {name + (i === g.city ? " · Here" : locked ? " · Requires " + ranks[rank] : "")}
              </option>
            );
          })}
        </select>
      </label>
      <small id="market-rank">
        Required rank · <b>{ranks[cities[city].rank]}</b>
      </small>
    </div>
  );
  return (
    <>
      <Banner
        g={g}
        run={run}
        go={go}
        inventory={() => {
          patch({ ...localView(g.city), held: true });
          focus(-1);
        }}
      />
      {g.citySince === g.day && g.visits[g.city] > 0 && <Tidbit g={g} id={g.city} arrival />}
      <div className="mobile quick">
        <button onClick={openNews}>
          <Radio />
          World news <span className="gold">{events.length}</span>
        </button>
        <button onClick={() => show("Recent activity")}>
          <History />
          Recent activity
        </button>
      </div>
      <div className="grid">
        <section>
          <div className="toolbar flex" tabIndex={-1}>
            <h2>Market</h2>
            {location}
            <label className="search flex">
              <Search />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search goods"
                value={search}
                onChange={(e) => patch({ search: e.target.value })}
              />
            </label>
            <button
              className={"sorter " + (sort >= 0 || search ? "sorted" : "")}
              aria-label="Search and sort"
              title="Search and sort"
              onClick={() => show("Search and sort")}
            >
              <SlidersHorizontal />
            </button>
            <div className="seg flex">
              {["All", "Held"].map((t, i) => (
                <button
                  key={t}
                  aria-pressed={held === !!i}
                  className={held === !!i ? "on" : ""}
                  onClick={() => patch({ held: !!i })}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          {remote && (
            <div id="remote">
              View only · You are in {cities[g.city].name}
              <button onClick={() => patch(localView(g.city))}>Return to local market</button>
              <button onClick={() => go("Travel", city)}>
                Travel to {cities[city].name} <ArrowRight />
              </button>
            </div>
          )}
          {(sort >= 0 || search) && (
            <div className="filters" aria-live="polite">
              {search && <button onClick={() => patch({ search: "" })}>{search} ×</button>}
              {sort >= 0 && (
                <button onClick={() => sorts(sort)}>
                  {columns[sort]} {asc ? "↑" : "↓"}
                </button>
              )}
              <button onClick={() => patch({ sort: -1, search: "" })}>Reset</button>
            </div>
          )}
          <div className="line titles">
            {columns.slice(0, 6).map((t, i) => {
              const Icon = sort === i ? (asc ? ArrowUp : ArrowDown) : ArrowUpDown;
              return (
                <button
                  aria-label={"Sort by " + t}
                  key={t}
                  className={sort === i ? "sorted" : ""}
                  onClick={() => sorts(i)}
                >
                  {i === 1 ? "Buy / Sell" : t}
                  <Icon />
                </button>
              );
            })}
            <span>Quantity　/　Trade</span>
          </div>
          {rows.map((row) => (
            <TradingRow
              key={city + "-" + row.id}
              {...{ row, city, remote, run, g, stage, flash }}
              ticket={ticket?.id === row.id ? ticket : undefined}
              chart={() => {
                pick(row.id);
                show(goods[row.id]);
              }}
              event={events.some((e) => e.city === city && e.good === row.id)}
              destination={links.get(row.id)}
              highlight={highlight === row.id}
            />
          ))}
          {!rows.length && (
            <p className="empty">
              No matching goods.{" "}
              <button onClick={() => patch({ search: "", held: false })}>Show all</button>
            </p>
          )}
        </section>
        <aside>
          <section>
            <h2 className="flex">
              <Radio />
              World news{" "}
              <span className="count">
                {sidebar.length} of {events.length} active
              </span>
            </h2>
            {stories(sidebar)}
            <button className="foot" onClick={openNews}>
              Compare markets <ArrowRight />
            </button>
          </section>
          <section>
            <h2 className="flex">
              <History />
              Recent activity
            </h2>
            {activity(2)}
            <button className="foot" onClick={() => show("Recent activity")}>
              View activity <ArrowRight />
            </button>
          </section>
        </aside>
      </div>
      {modal && (
        <Popup title={modal} close={() => show("")}>
          {modal === "World news" ? (
            <>
              <div className="news-tools">
                <div className="seg flex" role="group" aria-label="Event type">
                  {["All", "Shortages", "Surpluses"].map((label) => (
                    <button
                      key={label}
                      aria-pressed={direction === label}
                      className={direction === label ? "on" : ""}
                      onClick={() => filterNews(label)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <label>
                  <input
                    type="checkbox"
                    checked={reachableOnly}
                    onChange={(ev) => withinReach(ev.target.checked)}
                  />
                  Only markets I can reach in time
                </label>
              </div>
              <small className="news-note" aria-live="polite">
                {filtered.length} of {events.length} · Price change since each event began
              </small>
              {stories(filtered)}
            </>
          ) : modal === "Recent activity" ? (
            <>
              <button className="foot" onClick={() => show("Ledger")}>
                Detailed ledger
              </button>
              {activity(100)}
              {g.log.length > 0 && (
                <details>
                  <summary>Action log</summary>
                  <Feed items={g.log} />
                </details>
              )}
            </>
          ) : modal === "Ledger" ? (
            <Feed items={g.transactions} />
          ) : modal === "Search and sort" ? (
            <>
              <label>
                Search
                <input
                  type="search"
                  value={search}
                  onChange={(e) => patch({ search: e.target.value })}
                />
              </label>
              <p>Select again to reverse order</p>
              {columns.map((t, i) => (
                <button key={t} className="foot" onClick={() => sorts(i)}>
                  {t} {sort === i ? (asc ? "↑" : "↓") : "↕"}
                </button>
              ))}
            </>
          ) : (
            <>
              <p>
                {cities[city].name} · Buy {money(detail.price)} · Resale {money(detail.sell)}
                {!remote ? " · Stock " + g.stock[selected] : ""} · Simulated USD
              </p>
              <div className="quote-range">
                <span>
                  Typical here <b>{money(usualPrice(city, selected))}</b>
                </span>
                <span>
                  Game range{" "}
                  <b>
                    {money(priceRange(selected).low)}–{money(priceRange(selected).high)}
                  </b>
                </span>
              </div>
              <div className="bigChart">
                <Trend row={detail} g={g} city={city} large />
              </div>
              <button className="foot" onClick={() => go("Encyclopedia", selected)}>
                Health reference · {goods[selected]}
              </button>
            </>
          )}
        </Popup>
      )}
    </>
  );
}
