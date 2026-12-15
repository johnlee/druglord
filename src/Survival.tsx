import { Tidbit } from "./education/HistoryView";
import { battleMusic, cue } from "./sound";
import { Arena } from "./arena/Arena";
import { Battle } from "./Battle";
import type { Playback } from "./battleArt";
import { turnEffects, type Command } from "./engine";
import { useEffect, useState } from "react";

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
  ratings,
  cities,
  threat,
  ledger,
  collectionOptions,
  options,
  preview,
  rescue,
  finalProgress,
  nextXP,
  maxHealth,
  equipment,
  balance as b,
  restricted,
  type Game,
} from "./engine";
import { cityArt, portrait, Feed, money, type Props } from "./screens";

import { art, Memorial } from "./Career";

export function Danger({ g }: { g: Game }) {
  const p = preview(g, "advance", g.journey?.remaining);
  if (p.collector) return <span className="down">Debt collector tomorrow</span>;
  return (
    <span className="risk">
      Risk at {p.riskHeat} heat · Police {p.police}% · Gang {p.gang}%
    </span>
  );
}
export function Interlude({ g }: Props) {
  const p = preview(g),
    l = ledger(g),
    city = cities[g.city];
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
          {journey && <Tidbit g={g} id={journey.id} />}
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
  return null;
}
export function Organization({ g, run }: Props) {
  const count = team(g).length,
    limit = b.staff[g.rank],
    power = strength(g),
    next = g.equipment + 1;
  return (
    <>
      <h1>Organization</h1>
      <section style={{ marginBottom: "1rem" }}>
        <h2>
          {ranks[g.rank]} · {g.xp} XP {g.rank < 4 ? " / " + nextXP(g) : " · Highest rank"}
        </h2>
        <p>{finalProgress(g)}</p>
        <progress aria-label="Rank progress" value={Math.min(g.xp, nextXP(g))} max={nextXP(g)} />
        <p>
          Health {g.health}/{maxHealth(g)} · {condition(g)} · Heat {g.heat}/100 · {threat(g)} ·{" "}
          {g.arrests} arrests
        </p>
        <p>
          {g.heatNote} · <Danger g={g} />
        </p>
        <p>
          Second Chance ·{" "}
          {g.cooldown
            ? g.cooldown + " days until available"
            : rescue(g).chance + "% at zero health · restores " + rescue(g).hp}
        </p>
        {(["police", "gang"] as const).map((k) => (
          <p key={k} className="capitalize">
            {k} · Strength {ratings(g, k).power} · Resilience {ratings(g, k).resilience}
          </p>
        ))}
        <p>
          {g.milestones.includes("Global Empire")
            ? "Global Empire earned"
            : "Global Empire requires Druglord and " + b.empire + " strength."}
        </p>
      </section>
      <div className="split">
        <div className="stack">
          <section>
            <small>
              World #{position(power)} · {active(g).length} active · {count}/{limit} employed
            </small>
            <p>
              Payroll {money(ledger(g).payroll)} / day · Joining fee per recruit equals three days’ pay.
            </p>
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
                  <div className="person line" key={n.id}>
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
              Tier {g.equipment} · +{g.equipment * b.gearPower}
            </h2>
            <p>
              Shared by all current and future hires ·{" "}
              {equipment
                .slice(0, g.equipment + 1)
                .slice(g.equipment ? 1 : 0)
                .join(", ")}
              .
            </p>
            {equipment[next] ? (
              <>
                <p>
                  Tier {next} · {equipment[next]} · Requires {ranks[b.gearRank[next]]} · +{b.gearPower}{" "}
                  rating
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

function Collection({ g, run }: Pick<Props, "g" | "run">) {
  const { choices, wait } = collectionOptions(g);
  return (
    <>
      <p>“The balance is {money(g.debt)}. What can you pay today?”</p>
      <p>
        Cash {money(g.cash)} · Bank {money(g.bank)} · Health {g.health}/{maxHealth(g)}
      </p>
      <p className="down">
        If you still owe money, the collector returns{" "}
        {wait === 1 ? "tomorrow and every day after" : "on day " + (g.day + wait)}.
      </p>
      {[0, 2, 3, 1]
        .filter((id) => id !== 2 || g.debt > 1)
        .map((id) => {
          const c = choices[id];
          const zeroRisk = c.collapse + (c.damage >= g.health ? c.risk : 0);
          return (
            <button
              className="full decision"
              key={id}
              disabled={!c.available}
              onClick={() => run({ type: "choice", id })}
            >
              <strong>
                {c.label}
                {c.payment > 0 ? " · " + money(c.payment) : ""}
              </strong>
              <span>
                {!c.available ? (
                  "Insufficient funds"
                ) : id === 0 ? (
                  "Stop visits immediately · No injury"
                ) : (
                  <>
                    {c.payment > 0 && <>{money(g.debt - c.payment)} left · </>}
                    {c.damage < g.health && (
                      <>
                        {c.risk}% risk of −{c.damage} health{zeroRisk > 0 ? " · " : ""}
                      </>
                    )}
                    {zeroRisk > 0 && <>{zeroRisk}% risk of dropping to zero health</>}
                  </>
                )}
              </span>
            </button>
          );
        })}
      <p>
        Payments use cash first, then savings. At zero health, Second Chance has a {rescue(g).chance}%
        chance to save you. Otherwise your career ends.
      </p>
    </>
  );
}
export function Moment({
  g: current,
  desktop,
  pending,
  run,
  retire,
  muted,
  toggleAudio,
}: {
  g: Game;
  desktop: boolean;
  run: Props["run"];
  pending: boolean;
  retire: () => void;
  muted: boolean;
  toggleAudio: () => void;
}) {
  const [seen, set] = useState(false);
  const [play, setPlay] = useState<Playback & { snapshot: Game }>();
  const g = play?.snapshot ?? current;
  function commit(move: Command, ally?: string, marks?: number[]) {
    if (play || !g.encounter) return;
    const reduced =
      document.documentElement.classList.contains("reduced") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPlay({
      snapshot: g,
      ...turnEffects(g, move, ally, marks),
      counter: false,
      reduced,
      duration: reduced ? 450 : move === "Run" ? 850 : move === "Strike" ? 800 : 500,
    });
    run({ type: "battle", move, round: g.encounter.meter?.round ?? 1, ally, marks });
  }
  useEffect(() => {
    if (!play) return;
    cue(
      play.counter
        ? "counter"
        : play.critical
          ? "critical"
          : play.move === "Strike" && !play.hit
            ? "miss"
            : play.move,
      play.reduced,
    );
    const id = setTimeout(
      () =>
        setPlay(
          !play.counter && play.damage
            ? { ...play, counter: true, duration: play.reduced ? 550 : 850 }
            : undefined,
        ),
      play.duration,
    );
    return () => clearTimeout(id);
  }, [play]);
  const e = g.encounter,
    retired = g.ending === "Retired in luxury";
  const fighting = !!e;
  useEffect(() => {
    if (!fighting) return;
    battleMusic(true);
    return () => battleMusic(false);
  }, [fighting]);
  const result = g.ending?.startsWith("Died")
    ? "loss"
    : g.outcome
      ? g.outcome.positive
        ? "win"
        : "loss"
      : g.legendary && !g.encounter && !g.report
        ? "win"
        : null;
  useEffect(() => {
    if (result) cue(result);
  }, [result]);
  if (
    g.ending
      ? seen || (g.legacy && !retired && !g.ending.startsWith("Died"))
      : !e && !g.report && !g.legendary
  )
    return null;
  const timed = !!e?.timed || !!e?.meter || (!!e?.scene && !desktop) || !!play;
  const collector = e?.kind === "collector";
  const story = e && !collector ? options(g) : null;
  const showOutcome = !!g.report && !g.ending && !e;
  const outcome = g.outcome;
  const background = g.ending ? (retired ? "villa" : "rose") : String(g.city);
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(ev) => ev.preventDefault()}
      className={e ? (timed ? "battle timed" : "battle") : showOutcome ? "battle-result" : undefined}
      aria-label={e ? "Encounter" : "Career moment"}
    >
      {!e && !showOutcome && (
        <>
          <div className="scene" style={{ backgroundImage: art(background) }} />
          <small>
            Day {g.day} · {cities[g.city].name}
          </small>
        </>
      )}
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
          <button className="gold full" onClick={() => set(true)}>
            View retrospective
          </button>
        </>
      ) : e && timed ? (
        <Battle key={e.meter?.round ?? 1} {...{ muted, toggleAudio, g, play, commit }} />
      ) : e ? (
        <Arena {...{ desktop, muted, toggleAudio, g, run, pending }}>
          {collector ? (
            <Collection g={g} run={run} />
          ) : e && story ? (
            <>
              <strong>{e.title}</strong>
              <p>
                {e.kind === "police"
                  ? "The Meridian Commission opens a case. A ruling is due tonight."
                  : "A local gang claims a share of the market. The exchange falls silent."}
              </p>
              <small>
                {e.travelRank !== undefined ? "Easy travel rivals" : g.difficulty} · Threat {e.danger} ·{" "}
                {ranks[e.travelRank ?? g.rank]}
              </small>
              <p>
                Health {g.health}/{maxHealth(g)} · {active(g).length} active · Strength{" "}
                {story.choices[0].power} · Resilience {story.choices[0].resilience}
              </p>
              {(e.loss > 0 || e.items > 0 || e.affected.length > 0) && (
                <p>
                  Earlier losses · {money(e.loss)} · {e.items} units · {e.affected.join(" · ")}
                </p>
              )}
              {story.choices.map((c, id) =>
                e.kind === "gang" && id === 0 ? null : (
                  <button
                    key={id}
                    className="full decision"
                    disabled={!c.available}
                    onClick={() => run({ type: "choice", id })}
                  >
                    <strong>
                      {c.label} {c.chance ? " · " + c.chance + "% clear" : ""}
                    </strong>
                    {id === 2 && (
                      <span>
                        {c.hire
                          ? c.hire.name +
                            " · " +
                            money(c.fee) +
                            " now · " +
                            money(c.hire.wage) +
                            "/day · " +
                            team(g).length +
                            "/" +
                            b.staff[g.rank] +
                            " staff, needs one slot"
                          : "No recruit available"}
                      </span>
                    )}
                    <span>
                      {c.chance ? "On loss · " : ""}
                      {money(c.loss)} · {c.items} units ·{" "}
                      {c.injury ? c.injury + "% risk of −" + c.damage + " health" : "No injury"}
                      {c.staffRisk ? " · " + c.staffRisk + "% staff risk" : ""}
                    </span>
                  </button>
                ),
              )}
              <p>
                {e.kind === "police"
                  ? "Any penalty or setback brings arrest for " +
                    Math.min(b.maxPrison, g.arrests + 1) +
                    " d. "
                  : ""}
                Clear −{Math.min(g.heat, b.incident.clearHeat)} heat · Setback −
                {Math.min(g.heat, b.incident.penaltyHeat)} heat · Second Chance {rescue(g).chance}%
              </p>
              <details>
                <summary>How odds work</summary>
                {e.travelRank !== undefined ? (
                  <p>
                    Travel rivals scale gently with your rank. Negotiation has at least a 92% chance of
                    success. A setback costs at most $25 and leaves your crew and inventory safe. Hiring
                    a mediator adds a permanent employee with a separate fee and salary.
                  </p>
                ) : (
                  <p>
                    Difficulty scales threat. Rank and strength improve clearance. Resilience lowers
                    injury risk and damage. Active crew contribute in proportion to health and loyalty.
                    Equipment boosts both scores. Hiring adds a permanent employee immediately. Staff at
                    risk may be injured or lost.
                  </p>
                )}
              </details>
            </>
          ) : null}
        </Arena>
      ) : g.report ? (
        <div className="battle-verdict" data-positive={outcome?.positive}>
          <div
            className="verdict-art"
            data-kind={outcome?.kind}
            style={{ backgroundImage: art(outcome ? "duels" : background) }}
          />
          <h2>{outcome?.title ?? "Back to the city"}</h2>
          <div className="verdict-rule" aria-hidden="true">
            ◆
          </div>
          <p>{outcome?.detail ?? "The encounter is over. Your story continues."}</p>
          <button disabled={pending} className="gold" onClick={() => run({ type: "ack" })}>
            Continue
          </button>
        </div>
      ) : (
        <>
          <h1 className="legend-badge">◆ Legendary ◆</h1>
          <p>
            {g.day - 1} turns. {cityCount(g)}. Tonight the skyline lights up in your honor.
          </p>
          <p>
            Your Second Chance odds permanently gain {b.legendaryRescue} percentage points, up to{" "}
            {b.rescueCap}%. The cooldown still applies.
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
