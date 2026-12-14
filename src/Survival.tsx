import { useState } from "react";
import { HeartPulse, Flame, Users, ArrowUpRight } from "lucide-react";
import {
  active,
  team,
  cityCount,
  status,
  contribution,
  position,
  strength,
  condition,
  ranks,
  used,
  cities,
  threat,
  worth,
  ledger,
  options,
  preview,
  rescue,
  nextXP,
  maxHealth,
  equipment,
  balance as b,
  restricted,
  type Game,
} from "./engine";
import { cityArt, portrait, Feed, Facts, money, type Props } from "./screens";
import { Guide } from "./Guide";
import { art, Memorial } from "./Career";

export function Danger({ g }: { g: Game }) {
  const p = preview(g, "advance", g.journey?.remaining);
  return (
    <span className="risk">
      Risk at {p.riskHeat} heat · Police {p.police}% · Gang {p.gang}%
    </span>
  );
}
export function Dashboard({ g, go, run }: Props) {
  const p = preview(g),
    l = ledger(g),
    city = cities[g.city],
    save = rescue(g);
  if (restricted(g)) {
    const journey = g.journey;
    return (
      <>
        <div
          className="hero"
          style={{
            backgroundImage: journey ? cityArt(journey.id) : art(g.prison ? "prison" : "hospital"),
          }}
        >
          <small>
            Day {g.day} · {city.name}
          </small>
          <h1>{journey ? "To " + cities[journey.id].name : g.prison ? "In prison" : "Recovery"}</h1>
          <p>
            {journey
              ? "Fare paid " + money(journey.cost) + " · 1 of 2 days complete"
              : g.prison
                ? "Arrest " + g.arrests + " · " + g.stats.daysInside + " days served in your career"
                : "Second Chance · Mandatory stay"}
          </p>
          <h2>{journey?.remaining || g.prison || g.recovery} d remaining</h2>
        </div>
        <section>
          <h2>Next day · {money(l.net)} net</h2>
          <p>
            Income {money(l.income)} · Payroll {money(l.payroll)} · Upkeep {money(l.upkeep)} · Overhead{" "}
            {money(l.overhead)} · Interest {money(l.interest)}
          </p>
          <p>
            Health +{p.heal} · <Danger g={g} />
          </p>
          <p>{g.summary}</p>
          {g.prison > 0 && g.recovery > 0 && <p>One recovery day follows release.</p>}
        </section>
      </>
    );
  }
  return (
    <>
      <div className="hero home" style={{ backgroundImage: cityArt(g.city) }}>
        <small>
          {city.region} · Day {g.day}
        </small>
        <h1>{city.name}</h1>
        <p>{city.description}</p>
        <div className="actions">
          <button className="gold" onClick={() => go("Market")}>
            Open market <ArrowUpRight />
          </button>
          <button onClick={() => go("Organization")}>Manage crew</button>
        </div>
      </div>
      <div className="split">
        <div className="stack">
          <section>
            <div className="row wrap">
              <h2>
                <HeartPulse />
                {g.health} / {maxHealth(g)} · {condition(g)}
              </h2>
              <h2>
                <Flame />
                Heat {g.heat} / 100
              </h2>
            </div>
            <p>
              {threat(g)} · {g.heatNote}
            </p>
            <div className="forecast">
              <Danger g={g} />
              <p>
                Health +{p.heal} · Cools to {p.after} · {money(l.net)} after income and expenses
              </p>
            </div>
            <div className="dayChoices">
              {(["rest", "hospital", "work"] as const).map((type) => {
                const f = preview(g, type);
                if (type === "work" && g.cash + g.bank >= b.workThreshold) return null;
                return (
                  <button key={type} disabled={g.cash < f.cost} onClick={() => run({ type })}>
                    <strong>
                      {type === "rest"
                        ? "Rest · Free"
                        : type === "work"
                          ? "Work · +" + money(b.work)
                          : "Hospital · " + money(f.cost)}
                    </strong>
                    <span>
                      1 day · Health +{f.heal} · Cools to {f.after}
                    </span>
                    <span>
                      Police {f.police}% · Gang {f.gang}%
                    </span>
                  </button>
                );
              })}
            </div>
            <p>
              Second Chance ·{" "}
              {g.cooldown
                ? g.cooldown + " days until available"
                : save.chance + "% at zero health · restores " + save.hp}
            </p>
          </section>
          <section>
            <h2>Recent activity</h2>
            <p>{g.summary}</p>
            <Feed items={g.log.slice(0, 4)} />
          </section>
          <Guide g={g} />
        </div>
        <div className="stack">
          <section>
            <small>Rank {g.rank + 1} / 5</small>
            <h2>{ranks[g.rank]}</h2>
            <progress aria-label="Rank progress" value={g.xp} max={nextXP(g)} />
            <p>
              {g.xp} XP{" "}
              {g.rank < 4 ? " · " + nextXP(g) + " for " + ranks[g.rank + 1] : " · Highest rank"}
            </p>
            <h2>
              <Users />
              Strength {strength(g)} / 1,000
            </h2>
            <p>
              {active(g).length} active · {team(g).length} employed · Equipment {g.equipment} ·{" "}
              {g.arrests} arrests
            </p>
            <p>
              {g.milestones.includes("Global Empire")
                ? "Global Empire earned"
                : "Global Empire requires Druglord and " + b.empire + " strength."}
            </p>
            <h2>Net worth {money(worth(g))}</h2>
            <p>
              Bank {money(g.bank)} · Debt {money(g.debt)} · Capacity {used(g)}/{g.capacity}
            </p>
          </section>
          <section>
            <h2>World news</h2>
            <Feed items={g.news.slice(0, 4)} />
          </section>
          <Facts g={g} go={go} />
        </div>
      </div>
    </>
  );
}
export function Organization({ g, run }: Props) {
  const count = team(g).length,
    limit = b.staff[g.rank],
    power = strength(g),
    next = g.equipment + 1;
  return (
    <>
      <h1>Organization</h1>
      <div className="split">
        <div className="stack">
          <section>
            <small>
              World #{position(power)} · {active(g).length} active · {count}/{limit} employed
            </small>
            <h2>Strength {power} / 1,000</h2>
            <progress aria-label="Strength" max={1000} value={power} />
            <p>{g.strengthNote}</p>
            <p>
              Active contributions + {g.equipment * b.gearPower} equipment · Top ten at 650 · #1 at 950
            </p>
            <details>
              <summary>How strength grows</summary>
              <p>
                Each active member contributes strength plus resilience plus level, scaled by health and
                loyalty percentages, rounded to the nearest point. Below 70 health or in detention they
                contribute zero. Active days earn XP. Each level adds 3 strength and 2 resilience. All
                employed staff add 4 capacity and draw pay.
              </p>
            </details>
          </section>
          {["Personnel", "Recruits"].map((title, group) => (
            <section key={title}>
              <h2>{title}</h2>
              {!group && !count && <p>Solo · Hire your first crew member below.</p>}
              {g.npcs.map((n, id) => {
                if (n.cause || n.hired === !!group) return null;
                const locked = n.rank > g.rank;
                return (
                  <div className="person line" key={id}>
                    <img src={portrait(n.portrait)} alt="" />
                    <div>
                      <small>
                        {status(n)} {n.detained ? n.detained + " d" : ""} · {n.personality}
                      </small>
                      <h2>{n.name}</h2>
                      <p>
                        Level {n.level} ·{" "}
                        {n.level === b.maxLevel ? "Max" : n.xp + "/" + b.levelXP + " XP"} · Health{" "}
                        {n.health} · Loyalty {n.loyalty}
                      </p>
                      <p>
                        Strength {n.strength} · Resilience {n.resilience} · +
                        {n.health < 70 || n.detained ? 0 : contribution(n)} rating · {money(n.wage)}/day
                      </p>
                      <button
                        disabled={!n.hired && (locked || count >= limit || g.cash < n.wage * 3)}
                        onClick={() => run({ type: n.hired ? "dismiss" : "hire", id })}
                      >
                        {n.hired
                          ? "Dismiss"
                          : (locked ? ranks[n.rank] : count >= limit ? "At limit" : "Hire") +
                            " · " +
                            money(n.wage * 3)}
                      </button>
                      {n.history.length > 0 && (
                        <details>
                          <summary>History · {n.days} days</summary>
                          <Feed items={n.history} />
                        </details>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
        <div className="stack upgrades">
          <section>
            <div className="scene" style={{ backgroundImage: art("gear") }} />
            <small>Shared equipment · {g.equipment} / 8</small>
            <h2>
              {equipment[g.equipment]} · +{g.equipment * b.gearPower}
            </h2>
            <p>Applies to the entire organization, including future hires.</p>
            {equipment[next] ? (
              <>
                <p>
                  Next · {equipment[next]} · Requires {ranks[b.gearRank[next]]} · +{b.gearPower} rating
                </p>
                <button
                  className="gold full"
                  disabled={g.rank < b.gearRank[next] || g.cash < b.gearCost[next]}
                  onClick={() => run({ type: "upgrade" })}
                >
                  Upgrade · {money(b.gearCost[next])}
                </button>
              </>
            ) : (
              <p>Maximum equipment</p>
            )}
          </section>
          <Memorial g={g} />
        </div>
      </div>
    </>
  );
}

export function Moment({ g, run, retire }: { g: Game; run: Props["run"]; retire: () => void }) {
  const [seen, set] = useState(false);
  const e = g.encounter,
    retired = g.ending === "Retired in luxury";
  if (
    g.ending
      ? seen || (g.legacy && !retired && !g.ending.startsWith("Died"))
      : !e && !g.report && !g.legendary
  )
    return null;
  const story = e ? options(g) : null;
  const last = g.timeline.findLast((x) => x.category === "Encounters");
  const background = g.ending
    ? retired
      ? "villa"
      : "rose"
    : e
      ? e.kind
      : g.report
        ? last?.art || (last?.title.includes("Police") ? "police" : "gang")
        : String(g.city);
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(ev) => ev.preventDefault()}
      aria-label={e ? "Encounter" : "Career moment"}
    >
      <div
        className={"scene " + (e ? "incident" : "")}
        style={{
          backgroundImage: e
            ? "linear-gradient(90deg,transparent 28%,#10191e80)," +
              art(background) +
              "," +
              cityArt(g.city)
            : art(background),
        }}
      />
      <small>
        Day {g.day} · {cities[g.city].name}
      </small>
      {g.ending ? (
        <>
          <h2>{retired ? "The last sunset" : g.ending}</h2>
          <p>
            {retired
              ? "The villa windows are open. After " +
                (g.day - 1) +
                " days and " +
                cityCount(g) +
                ", you put the ledger away. Tomorrow you’ll wake to the sound of the sea. There’s nowhere else you need to be."
              : "The city falls quiet. Your story ends here, remembered by those who shared it."}
          </p>
          {!retired && <p>{g.report}</p>}
          <button className="gold full" onClick={() => set(true)}>
            View retrospective
          </button>
        </>
      ) : e && story ? (
        <>
          <h2>{e.title}</h2>
          <p>
            {
              (e.kind === "police"
                ? [
                    "The Meridian Commission opens a case. A ruling is due tonight.",
                    "An inquiry interrupts the night shift. The Commission has raised its estimate of the losses.",
                    "The hearing room falls quiet. The final ruling is one decision away.",
                  ]
                : [
                    "A local gang claims a share of the market. The exchange falls silent.",
                    "The lights go out above the exchange. A second demand arrives before the street goes dark.",
                    "The night market is closing. The last few voices in the crowd fall silent.",
                  ])[e.round - 1]
            }
          </p>
          <small>
            Round {e.round} / {b.rounds} · Threat {e.danger}
          </small>
          <p>
            Health {g.health}/{maxHealth(g)} · {active(g).length} active · Strength {strength(g)} · Heat{" "}
            {g.heat}
          </p>
          {e.round > 1 && (
            <p className="bad">
              {g.message} {e.affected.join(" · ")}
            </p>
          )}
          <button className="full" onClick={() => run({ type: "choice", id: 0 })}>
            Accept penalty · {money(story.fine)} {used(g) > 0 ? "and stock loss" : ""} · No injury
            {e.kind === "police" ? " · Arrest " + Math.min(b.maxPrison, g.arrests + 1) + " d" : ""}
          </button>
          <button className="full" onClick={() => run({ type: "choice", id: 1 })}>
            Take a chance · {story.chance}% clear · Otherwise −{story.damage} health
          </button>
          <button
            className="full"
            disabled={!active(g).length}
            onClick={() => run({ type: "choice", id: 2 })}
          >
            Crew support · {story.support}% clear · Otherwise −{story.crewDamage} health and crew at risk
          </button>
          <p>
            A failed attempt costs up to{" "}
            {money(Math.min(g.cash, Math.ceil(story.fine * b.incident.failure)))} and can cost stock or
            injure staff.{" "}
            {e.kind === "police"
              ? "A third failure brings arrest."
              : "The dispute ends after round three."}{" "}
            Clear −{Math.min(g.heat, b.incident.clearHeat)} heat · Penalty −
            {Math.min(g.heat, b.incident.penaltyHeat)} heat · Second Chance {rescue(g).chance}%
          </p>
        </>
      ) : g.report ? (
        <>
          <h2>Incident report</h2>
          <p>{g.report}</p>
          <button className="gold full" onClick={() => run({ type: "ack" })}>
            Close report
          </button>
        </>
      ) : (
        <>
          <h1>Legendary</h1>
          <p>
            From New York to day 250. You’ve reached {ranks[g.rank]} and visited {cityCount(g)}. You can
            retire today or return to Career whenever you’re ready.
          </p>
          <button className="gold full" onClick={() => run({ type: "continue" })}>
            Continue Empire
          </button>
          <button className="full" onClick={retire}>
            Retire in Luxury
          </button>
        </>
      )}
    </dialog>
  );
}
