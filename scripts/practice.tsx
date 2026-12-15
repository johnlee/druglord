import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Arena } from "../src/arena/Arena";
import { live } from "../src/arena/live";
import { newGame, incident, step, act, type Encounter } from "../src/engine";
import { audio, battleMusic } from "../src/sound";
function create(kind: Encounter["kind"]) {
  const g = newGame("practice");
  step(g, { type: "hire", id: 0 });
  if (kind === "collector") {
    g.debt = 1000;
    g.collection = { due: 1, stage: 0 };
  }
  g.encounter = incident(g, kind);
  step(g, { type: "enterScene" });
  return g;
}
function Practice() {
  const tour = location.hash === "#walk";
  const [g, put] = useState(() =>
    create(
      location.hash === "#police" ? "police" : location.hash === "#collector" ? "collector" : "gang",
    ),
  );
  const [muted, mute] = useState(true);
  function toggleAudio() {
    battleMusic(true);
    audio(muted ? 0.35 : 0, muted ? 0.55 : 0);
    mute(!muted);
  }
  return (
    <dialog
      className="battle"
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(e) => e.preventDefault()}
    >
      {g.encounter ? (
        <Arena
          leaveTour={
            tour
              ? () => {
                  location.hash = "gang";
                }
              : undefined
          }
          g={g}
          pending={false}
          muted={muted}
          toggleAudio={toggleAudio}
          run={(a) => put(act(g, a))}
          children={null}
        />
      ) : (
        <section className="brief">
          <small>Practice · No campaign changes</small>
          <h2>{g.outcome?.title ?? "Defeated"}</h2>
          <p>Play again</p>
          {(["gang", "police", "collector"] as const).map((kind) => (
            <button className="full gold" key={kind} onClick={() => put(create(kind))}>
              {kind === "gang" ? "Rivals" : kind === "police" ? "Police" : "Collector"}
            </button>
          ))}
          <button
            className="full"
            onClick={() => {
              location.hash = "walk";
            }}
          >
            Free walk
          </button>
        </section>
      )}
    </dialog>
  );
}
window.addEventListener("hashchange", () => location.reload());
Object.assign(window, {
  advanceTime: (ms: number) => live.advance?.(ms),
  render_game_to_text: () => JSON.stringify(live.read?.() ?? {}),
});
createRoot(document.getElementById("root")).render(<Practice />);
