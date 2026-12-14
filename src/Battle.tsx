import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { tone } from "./sound";
import { Volume2, VolumeX, Footprints, HeartPulse, Shield, Users, Zap } from "lucide-react";
import {
  battleView,
  counterRange,
  collectionOptions,
  commands,
  intents,
  roundLimit,
  cities,
  maxHealth,
  rescue,
  type Command,
  type Game,
} from "./engine";
import { portrait } from "./screens";
import { paintBattle, type Playback } from "./battleArt";
import "./battle.css";
const icons = [Zap, Shield, HeartPulse, Users, Footprints];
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
  commit: (move: Command, ally?: string) => void;
  muted: boolean;
  toggleAudio: () => void;
  children: ReactNode;
}) {
  const e = g.encounter!;
  const [selected, select] = useState<Command | undefined>(e.round === 1 ? "Strike" : undefined);
  const [ally, choose] = useState<string>();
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
    );
  }, [g, play, selectedPortrait]);
  const descriptions: Record<Command, string> = {
    Strike: "Reduce resolve by " + v.strike + "–" + (v.strike + 8) + ". Costs 1 stamina.",
    Guard: "Block 75% of incoming damage and gain 1 stamina.",
    Recover: "Restore up to 20 HP and 2 stamina before taking damage.",
    "Crew assist":
      (v.helper?.name ?? "An ally") +
      " reduces resolve by " +
      v.assist +
      "–" +
      (v.assist + 8) +
      " and takes the hit. Costs 1 stamina.",
    Run: "Roll " + v.odds + " or less on 1–100 to escape. A failed roll costs your turn and health.",
  };
  const heading = names[e.kind];
  const lastRound = e.round === roundLimit;
  const outcome =
    e.kind === "collector"
      ? "Debt remains. Next visit on day " + (g.day + collectionOptions(g).wait) + "."
      : e.kind === "police"
        ? "A loss risks a fine and arrest."
        : "A loss risks cash and inventory.";
  const quick =
    e.kind === "collector"
      ? "Pay or negotiate"
      : e.kind === "police"
        ? "Accept penalty, appeal or hire"
        : "Quick fight or hire";
  return (
    <>
      <div className="battle-head">
        <span>
          {cities[g.city].name} · Day {g.day}
        </span>
        <span>
          Round {e.round} / {roundLimit}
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
        <Meter label="Resolve" value={counter ? play.remaining : v.resolve} total={v.limit} />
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
        <div className="battle-feedback" role="status" data-counter={!!counter}>
          {play
            ? counter
              ? play.reply
              : play.move === "Run"
                ? "Running…"
                : play.action
            : v.last || (e.kind === "collector" ? "Payment due" : e.title)}
        </div>
      </div>
      <div className="battle-panel">
        <div className="battle-commands">
          <small>Command</small>
          {commands.map((move, i) => {
            const Icon = icons[i];
            return (
              <button
                key={move}
                aria-pressed={activeMove === move}
                disabled={!!play || (!v.stamina && (i === 0 || i === 3)) || (i === 3 && !v.helper)}
                onClick={() => {
                  tone();
                  if (move === "Crew assist") choose(v.helper?.id);
                  select(move);
                }}
              >
                <Icon size={16} />
                {move}
                {move === "Run" && <em>{v.odds}%</em>}
              </button>
            );
          })}
        </div>
        <div className="battle-explain">
          <small>
            {counter ? "Opponent’s turn" : play ? "Your move" : lastRound ? "Final round" : "Your turn"}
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
            onClick={() => activeMove && commit(activeMove, v.helper?.id)}
          >
            {play
              ? counter
                ? "Countering…"
                : "Resolving…"
              : !activeMove
                ? "Select command"
                : activeMove === "Run"
                  ? "Run · " + v.odds + "%"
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
        {!e.battle && !play && (
          <details className="battle-quick">
            <summary>{quick}</summary>
            {children}
          </details>
        )}
        <details>
          <summary>Battle rules · Second Chance {rescue(g).chance}%</summary>
          <p>
            Empty resolve or escape in {roundLimit} rounds. Surviving opponents counter after each move.
            Repeating Strike or Crew Assist adds 50% to the counter. Choose a fresh command each round.
            Fewer opponents lower damage. Power raises Strike damage and resilience softens incoming
            hits. Run depends on health, stamina, active crew, opposition and intent. Select a crew
            portrait for assistance. Below 70 HP, a member sits out. At zero HP you need Second Chance to
            survive.
          </p>
          <p>{outcome} Quick decisions are available before your first command.</p>
        </details>
      </div>
    </>
  );
}
