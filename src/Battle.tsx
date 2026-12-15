import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { Timing } from "./Timing";
import { tone } from "./sound";
import { Volume2, VolumeX, Footprints, HeartPulse, Users, Zap } from "lucide-react";
import {
  battleView,
  counterRange,
  collectionOptions,
  commands,
  intents,
  roundLimit,
  maxRunFailures,
  cities,
  ranks,
  maxHealth,
  rescue,
  type Command,
  type TimedMove,
  type Game,
} from "./engine";
import { portrait } from "./screens";
import { paintBattle, type Playback } from "./battleArt";
import "./battle.css";
const icons = [Zap, HeartPulse, Users, Footprints];
const names = { gang: "Rival gang", police: "Police", collector: "Debt collector" };

function Meter({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div className="battle-meter">
      <div>
        <b>{label}</b>
        <span>
          {value} / {total}
        </span>
      </div>
      <div className="meter-line">
        <i style={{ width: (value / total) * 100 + "%" }} />
      </div>
    </div>
  );
}
export function Battle({
  g,
  play,
  commit,
  muted,
  toggleAudio,
  children,
}: {
  g: Game;
  play?: Playback;
  commit: (move: Command, ally?: string, marks?: number[]) => void;
  muted: boolean;
  toggleAudio: () => void;
  children: ReactNode;
}) {
  const e = g.encounter!;
  const [selected, select] = useState<Command | undefined>(e.meter ? undefined : "Strike");
  const [ally, choose] = useState<string>();
  const [timing, start] = useState<TimedMove>();
  const running = timing === "Run" && !play;
  const v = battleView(g, ally);
  const activeMove =
    (selected === "Crew assist" && (!v.helper || (ally !== undefined && v.helper.id !== ally))) ||
    (!v.stamina && (selected === "Strike" || selected === "Crew assist"))
      ? undefined
      : selected;
  const selectedPortrait = activeMove === "Crew assist" ? v.helper?.portrait : undefined;
  const counter = play?.counter;
  const range = counterRange(v, activeMove);
  const playerHP =
    g.health + (counter ? play.heal - (play.move === "Crew assist" ? 0 : play.damage) : 0);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const state = battleView(g);
    return paintBattle(
      canvas.current!,
      g.encounter!.kind,
      state.standing,
      state.crew.map((n) => n.portrait),
      play,
      selectedPortrait,
      running,
    );
  }, [g, play, selectedPortrait, running]);
  const descriptions: Record<Command, string> = {
    Strike:
      "Tap green to hit. Gold lands a critical for " + (v.strike + 8) + " damage. Costs 1 stamina.",
    Recover: "Restore up to 20 HP and 2 stamina before taking damage.",
    "Crew assist":
      (v.helper?.name ?? "An ally") +
      " reduces resolve by " +
      v.assist +
      "–" +
      (v.assist + 8) +
      " and takes the hit. Costs 1 stamina.",
    Run:
      e.kind !== "collector"
        ? "Hit green twice in three sprints to escape. Two misses give them a counter."
        : v.failedRuns === maxRunFailures
          ? "Hit green twice in three sprints. Only a sliver remains until you pay in full."
          : "Hit green twice in three sprints. Each failed escape shrinks the target until you pay in full.",
  };
  const heading = names[e.kind];
  const lastRound = v.round === roundLimit;
  const outcome =
    e.kind === "collector"
      ? "Debt remains. Next visit on day " + (g.day + collectionOptions(g).wait) + "."
      : e.kind === "police"
        ? "A loss risks a fine and arrest."
        : e.travelRank !== undefined
          ? "A setback costs up to $25."
          : "A loss risks cash and inventory.";
  const quick =
    e.kind === "collector"
      ? "Pay or negotiate"
      : e.kind === "police"
        ? "Accept penalty, appeal or hire"
        : "Negotiate or hire a mediator";
  return (
    <>
      <div className="battle-head">
        <span>
          {cities[g.city].name} · Day {g.day}
        </span>
        <span>
          Round {v.round} / {roundLimit}
        </span>
        <button
          className="battle-audio"
          aria-label={muted ? "Enable battle audio" : "Mute battle audio"}
          onClick={toggleAudio}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>
      <div className="battle-opponent">
        <div>
          <h2>{heading}</h2>
          <span>
            {v.standing} {v.standing === 1 ? "opponent" : "opponents"}
          </span>
        </div>
        <Meter label="Resolve" value={play ? play.remaining : v.resolve} total={v.limit} />
        <div className="battle-intent" data-heavy={range.repeated}>
          <strong>{range.repeated ? "Heavy counter" : intents[v.intent]}</strong>
          <span>
            {range.low}–{range.high} damage
          </span>
        </div>
      </div>
      <div className="battle-scene">
        <canvas
          ref={canvas}
          width="1250"
          height="470"
          aria-label={
            heading + " · " + v.standing + " against you and " + v.crew.length + " active crew"
          }
        />
        {(!timing || play) && (
          <div
            className="battle-feedback"
            role="status"
            data-counter={!!counter}
            data-critical={play?.critical && !counter}
          >
            {play
              ? counter
                ? play.reply
                : play.action
              : v.last ||
                (e.travelRank !== undefined
                  ? "Travel rivals · Easy · " + ranks[e.travelRank]
                  : e.kind === "collector"
                    ? "Payment due"
                    : e.title)}
          </div>
        )}
      </div>
      {timing && !play ? (
        <Timing g={g} move={timing} finish={(marks) => commit(timing, undefined, marks)} />
      ) : (
        <>
          <div className="battle-panel">
            <div className="battle-commands">
              <small>Command</small>
              {commands.map((move, i) => {
                const Icon = icons[i];
                return (
                  <button
                    key={move}
                    aria-pressed={activeMove === move}
                    disabled={
                      !!play ||
                      (!v.stamina && (move === "Strike" || move === "Crew assist")) ||
                      (move === "Crew assist" && !v.helper)
                    }
                    onClick={() => {
                      tone();
                      if (move === "Crew assist") choose(v.helper?.id);
                      select(move);
                    }}
                  >
                    <Icon size={16} />
                    {move}
                  </button>
                );
              })}
            </div>
            <div className="battle-explain">
              <small>
                {counter
                  ? "Opponent’s turn"
                  : play
                    ? "Your move"
                    : lastRound
                      ? "Final round"
                      : "Your turn"}
              </small>
              <h3>{counter ? heading : (activeMove ?? "Choose a move")}</h3>
              {!play && activeMove === "Crew assist" && v.crew.length > 1 && (
                <select
                  aria-label="Choose crew member"
                  disabled={!!play}
                  value={v.helper.id}
                  onChange={(event) => choose(event.target.value)}
                >
                  {v.crew.map((n) => (
                    <option value={n.id} key={n.id}>
                      {n.name} · {n.health} HP
                    </option>
                  ))}
                </select>
              )}
              <p>
                {counter
                  ? play.reply
                  : activeMove
                    ? descriptions[activeMove]
                    : "Select a command to see its effect before confirming."}
              </p>
              <div className={range.repeated ? "heavy-warning" : ""}>
                {range.repeated
                  ? "Repeated attack · 50% stronger counter"
                  : lastRound
                    ? "Clear resolve or escape now to avoid a setback."
                    : outcome}
              </div>
              <button
                className="gold"
                disabled={!!play || !activeMove}
                onClick={() => {
                  if (activeMove === "Strike" || activeMove === "Run") {
                    tone();
                    start(activeMove);
                  } else if (activeMove) commit(activeMove, v.helper?.id);
                }}
              >
                {play
                  ? counter
                    ? "Countering…"
                    : "Resolving…"
                  : !activeMove
                    ? "Select command"
                    : activeMove === "Run" || activeMove === "Strike"
                      ? "Start " + activeMove
                      : "Confirm " + activeMove}
              </button>
            </div>
            <div className="battle-party">
              <small>Your side · {v.crew.length + 1}</small>
              <Meter label="You" value={playerHP} total={maxHealth(g)} />
              <div className="battle-stamina">
                Stamina{" "}
                <span aria-label={v.stamina + " of 4"}>
                  {"◆".repeat(v.stamina) + "◇".repeat(4 - v.stamina)}
                </span>
              </div>
              {v.crew.length ? (
                <div className="battle-roster">
                  {v.crew.map((n) => (
                    <button
                      key={n.id}
                      disabled={!!play || !v.stamina}
                      aria-label={"Assist with " + n.name + " · " + n.health + " HP"}
                      aria-pressed={activeMove === "Crew assist" && n === v.helper}
                      onClick={() => {
                        tone();
                        choose(n.id);
                        select("Crew assist");
                      }}
                    >
                      <img src={portrait(n.portrait)} alt="" />
                      <Meter
                        label={n.name}
                        value={
                          counter && play.move === "Crew assist" && n === v.helper
                            ? n.health - play.damage
                            : n.health
                        }
                        total={100}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p>No active crew</p>
              )}
            </div>
          </div>
          <div className="battle-foot">
            {!e.meter && !e.scene && !play && (
              <details className="battle-quick">
                <summary>{quick}</summary>
                {children}
              </details>
            )}
            <details>
              <summary>Battle rules · Second Chance {rescue(g).chance}%</summary>
              <p>
                Empty resolve or escape in {roundLimit} rounds. Surviving opponents counter after each
                move. Repeating Strike or Crew Assist adds 50% to the counter. Choose a fresh command
                each round. Fewer opponents lower damage. Power raises Strike damage and resilience
                softens incoming hits. Tap the timing bar or press Space as the marker crosses green.
                Gold gives maximum Strike damage. Missing still costs stamina. Run needs two hits in
                three attempts. Health, stamina, active crew, opposition and intent affect the green
                zone.{" "}
                {e.kind === "collector" &&
                  "After five failed escapes, only 2% of the bar stays green. Paying off the debt resets it."}{" "}
                Select a crew portrait for an automatic assist. Below 70 HP, a member sits out. At zero
                HP you need Second Chance to survive.
              </p>
              <p>{outcome} Quick decisions are available before your first command.</p>
            </details>
          </div>
        </>
      )}
    </>
  );
}
