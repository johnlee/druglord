import { useState } from "react";
import {
  balance as b,
  type Game,
  canRetire,
  cityCount,
  team,
  active,
  dollars as money,
  cities,
  ranks,
  strength,
  worth,
} from "./engine";
import { Chart, Feed, portrait, cityArt } from "./screens";
export const art = (name: string) => "url(./images/" + name + ".webp)";
export function Memorial({ g }: { g: Game }) {
  const dead = g.npcs.filter((n) => n.cause);
  return (
    <section>
      <h2>Memorial · {dead.length}</h2>
      {!dead.length && <p>No recorded losses.</p>}
      {dead.map((n) => (
        <div key={n.id} className="person line">
          <img src={portrait(n.portrait)} alt="" />
          <div>
            <h2>{n.name}</h2>
            <p>{n.cause}</p>
            <p>
              {n.days} days employed · Highest level {n.level} · Survived {n.survived} encounters
            </p>
            <details>
              <summary>Personal history</summary>
              <Feed items={n.history} />
            </details>
          </div>
        </div>
      ))}
    </section>
  );
}
export function Career({ g, retire }: { g: Game; retire?: () => void }) {
  const [filter, set] = useState("All"),
    [limit, show] = useState(30);
  const events = g.timeline
    .filter(
      (e) =>
        filter === "All" ||
        filter === e.category ||
        (filter === "Finances" && e.detail.includes("Major financial loss")) ||
        (filter === "Milestones" && e.art),
    )
    .reverse();
  const s = g.stats;
  return (
    <>
      <h1>{g.ending ? "Retrospective" : "Career"}</h1>
      <div className="split career">
        <div className="stack">
          <div
            className="hero"
            style={{
              backgroundImage:
                g.ending === "Retired in luxury"
                  ? art("villa")
                  : g.ending?.startsWith("Died")
                    ? art("rose")
                    : cityArt(g.city),
            }}
          >
            <small>
              Day {g.day} · {g.difficulty} · {cities[g.city].name}
            </small>
            <h2>{g.ending || ranks[g.rank]}</h2>
            <p>
              {g.milestones.includes("Global Empire")
                ? "Global Empire earned"
                : "Highest rank · " + ranks[g.rank]}{" "}
              · {g.xp} XP
            </p>
            {g.milestones.includes("Legendary") && (
              <small className="legend-badge">
                ◆ Legendary · Second Chance +{b.legendaryRescue} points
              </small>
            )}
            {!g.ending &&
              (canRetire(g) ? (
                <button className="gold" onClick={retire}>
                  Retire in Luxury
                </button>
              ) : (
                <p>
                  Retirement · {g.day - 1}/{b.retirementTurns} turns
                </p>
              ))}
          </div>
          <section>
            <h2>Career record</h2>
            {g.legacy && (
              <p>Imported history is partial. Counts and peaks reflect only surviving records.</p>
            )}
            <p>
              Highest rank · {ranks[g.rank]} · {g.day - 1} days survived
            </p>
            <p>
              Peak {money(s.peak)} · {g.ending ? "Final" : "Current"} {money(worth(g))} · Turnover{" "}
              {money(g.turnover)}
            </p>
            <Chart data={g.worthHistory} title="Net worth" />
            <p>
              Police {s.police} · Gang {s.gang} · Collector{" "}
              {g.timeline.filter((x) => x.title === "Debt collector").length} · Arrests {g.arrests} ·
              Prison days {s.daysInside} · Second Chances {s.rescues}
            </p>
            <p>
              {s.hires} hires · {g.npcs.filter((n) => n.cause).length} deaths · {active(g).length}/
              {team(g).length} active
            </p>
            <p>
              Strength {strength(g)} · Peak {s.power} · Best world ranking #{s.best}
            </p>
            <p>
              {cityCount(g)} · {g.visited.map((i) => cities[i].name).join(", ")}
            </p>
            <p>Seed · {g.seed}</p>
            <details>
              <summary>Personnel records</summary>
              {g.npcs
                .filter((n) => n.history.length)
                .map((n) => (
                  <div key={n.id}>
                    <h2>{n.name}</h2>
                    <Feed items={n.history} />
                  </div>
                ))}
            </details>
            {g.legacy && (
              <details>
                <summary>Earlier records</summary>
                <Feed items={g.earlier} />
              </details>
            )}
          </section>
          <Memorial g={g} />
        </div>
        <div>
          <h2>Timeline</h2>
          <div className="actions">
            {["All", "Milestones", "Finances", "Organization", "Encounters"].map((f) => (
              <button
                key={f}
                onClick={() => {
                  set(f);
                  show(30);
                }}
                aria-pressed={filter === f}
              >
                {f}
              </button>
            ))}
          </div>
          {events.slice(0, limit).map((e, i) => (
            <article className={e.art ? "feature" : "line"} key={i}>
              {e.art && <div className="scene" style={{ backgroundImage: art(e.art) }} />}
              <small>
                Day {e.day} · {cities[e.city].name}
              </small>
              <h2>{e.title}</h2>
              {e.detail && <p>{e.detail}</p>}
              <p>
                {ranks[e.rank]} · {money(e.wealth)} · Health {e.health} · Strength {e.power}
              </p>
            </article>
          ))}
          {!events.length && <p>No events recorded.</p>}
          {limit < events.length && <button onClick={() => show(limit + 30)}>Earlier events</button>}
        </div>
      </div>
    </>
  );
}
export function Hall({ games }: { games: Game[] }) {
  const [selected, open] = useState<Game>();
  if (selected)
    return (
      <>
        <button onClick={() => open(undefined)}>Back to Hall of Fame</button>
        <Career g={selected} />
      </>
    );
  return (
    <>
      <h1>Hall of Fame</h1>
      {!games.length && <p>Completed careers will appear here on this device.</p>}
      {[...games]
        .sort((a, b) => b.day - a.day)
        .map((g) => (
          <section key={g.id}>
            <small>
              Day {g.day} · {g.difficulty} · {cities[g.city].name}
            </small>
            <h2>{g.ending}</h2>
            <p>
              {ranks[g.rank]} · Peak {money(g.stats.peak)} · Final {money(worth(g))} · Best #
              {g.stats.best}
            </p>
            <button onClick={() => open(g)}>View retrospective</button>
          </section>
        ))}
    </>
  );
}
