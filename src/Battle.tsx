import { useLayoutEffect, useState, useRef, type ReactNode } from "react";
import { Footprints, HeartPulse, Shield, Users, Zap } from "lucide-react";
import {
  battleView,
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
import { portrait, money } from "./screens";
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
  children,
}: {
  g: Game;
  play?: Playback;
  commit: (move: Command, ally?: string) => void;
  children: ReactNode;
}) {
  const e = g.encounter!;
  const [selected, select] = useState<Command>("Strike");
  const [ally, choose] = useState<string>();
  const v = battleView(g, ally);
  const activeMove =
    (selected === "Crew assist" && (!v.helper || (ally !== undefined && v.helper.id !== ally))) ||
    (!v.stamina && (selected === "Strike" || selected === "Crew assist"))
      ? "Guard"
      : selected;
  const selectedPortrait = activeMove === "Crew assist" ? v.helper?.portrait : undefined;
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
        <span>{e.kind === "collector" ? "Debt " + money(g.debt) : "Threat " + e.danger}</span>
      </div>
      <div className="battle-opponent">
        <div>
          <h2>{heading}</h2>
          <span>
            {v.standing} {v.standing === 1 ? "opponent" : "opponents"}
          </span>
        </div>
        <Meter label="Resolve" value={v.resolve} total={v.limit} />
        <div className="battle-intent">
          <strong>{intents[v.intent]}</strong>
          <span>
            {v.incoming}–{v.incoming + 6} damage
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
        <div className="battle-feedback" role="status">
          {play
            ? play.move === "Run"
              ? "Running…"
              : play.move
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
          <small>{lastRound ? "Final round" : "Your turn"}</small>
          <h3>{activeMove}</h3>
          {activeMove === "Crew assist" && v.crew.length > 1 && (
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
          <p>{descriptions[activeMove]}</p>
          <div>{lastRound ? "Clear resolve or escape now to avoid a setback." : outcome}</div>
          <button className="gold" disabled={!!play} onClick={() => commit(activeMove, v.helper?.id)}>
            {play
              ? "Resolving…"
              : activeMove === "Run"
                ? "Run · " + v.odds + "%"
                : "Confirm " + activeMove}
          </button>
        </div>
        <div className="battle-party">
          <small>Your side · {v.crew.length + 1}</small>
          <Meter label="You" value={g.health} total={maxHealth(g)} />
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
                    choose(n.id);
                    select("Crew assist");
                  }}
                >
                  <img src={portrait(n.portrait)} alt="" />
                  <Meter label={n.name} value={n.health} total={100} />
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
            Empty resolve or escape in {roundLimit} rounds. Fewer opponents lower damage. Power raises
            Strike damage and resilience softens incoming hits. Run depends on health, stamina, active
            crew, opposition and intent. Select a crew portrait for assistance. Below 70 HP, a member
            sits out. At zero HP you need Second Chance to survive.
          </p>
          <p>{outcome} Quick decisions are available before your first command.</p>
        </details>
      </div>
    </>
  );
}
