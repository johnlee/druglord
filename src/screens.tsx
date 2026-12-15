import { Tidbit } from "./education/HistoryView";
import { sources, reviewed } from "./engine/benchmarks";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, BookOpen, Globe2 } from "lucide-react";
import {
  dollars as money,
  cities,
  goods,
  ranks,
  preview,
  travel,
  balance,
  type Game,
  type Action,
} from "./engine";
import { fact } from "./education";
export type Props = {
  g: Game;
  run: (action: Action) => void;
  go: (screen: string, index?: number) => void;
};
export { money };
export const portrait = (id: number) => "./images/p" + id + ".webp";
export const cityArt = (id: number) =>
  "url(" + new URL("./images/" + id + ".webp", document.baseURI).href + ")";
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
function CostSources() {
  return (
    <details>
      <summary>How costs are estimated</summary>
      <p>
        Daily living costs use{" "}
        <a className="link" href={sources.budget} target="_blank" rel="noreferrer">
          MIT’s New York County budget
        </a>{" "}
        for one adult, scaled by the local cost of living including rent.
      </p>
      <p>
        Estimated fares use straight-line flight distance and{" "}
        <a className="link" href={sources.yield} target="_blank" rel="noreferrer">
          Delta’s 2025 average passenger revenue per mile
        </a>
        . One day covers up to 12 hours at{" "}
        <a className="link" href={sources.speed} target="_blank" rel="noreferrer">
          cruising speed
        </a>
        . Actual routes, prices and schedules vary.
      </p>
      <p>All amounts in US dollars. Reviewed {reviewed}.</p>
    </details>
  );
}
export function World({ g, run, go, initial }: Props & { initial: number }) {
  const [id, pick] = useState(initial < 0 ? g.city : initial),
    c = cities[id],
    { cost, days, km, hours } = travel(g, id),
    arrival = preview(g, "travel", 1, Math.max(0, g.heat - (days - 1) * balance.cooling), days);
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
            Living costs <b>{money(c.expense)} / day</b> · Pressure {c.pressure}/5
          </p>
          <p>
            <a className="link" href={sources.city} target="_blank" rel="noreferrer">
              Numbeo
            </a>{" "}
            · Living costs + rent, mid-2026 · {c.livingIndex} (NYC 100)
          </p>
          <p>
            {g.visited.includes(id) ? "Visited" : "Unexplored"} ·{" "}
            <button className="link" onClick={() => go("Market", id)}>
              View market
            </button>
          </p>
          {id !== g.city && (
            <p>
              Estimated flight · {km.toLocaleString("en-US")} km · {hours.toFixed(1)} h · {money(cost)}{" "}
              once · {days} d. Advance one day at a time.{" "}
              {arrival.collector ? "Debt collector on arrival." : "Only arrival has risk."} Heat{" "}
              {arrival.riskHeat} · Police {arrival.police}% · Gang {arrival.gang}% · Cools to{" "}
              {arrival.after}
              {arrival.travelBonus > 0 && (
                <small>Includes +{arrival.travelBonus}% for easy travel rivals</small>
              )}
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
              onClick={() => run({ type: "travel", id })}
            >
              Travel · {money(cost)} · {days} d
            </button>
          )}
          <Tidbit g={g} id={id} arrival={id === g.city} />
          <CostSources />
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
export function Popup({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <dialog
      aria-label={title}
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
    >
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
export const signed = (amount: number) =>
  (amount > 0 ? "+" : amount < 0 ? "−" : "") + money(Math.abs(amount));
