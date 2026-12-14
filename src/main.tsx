import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  FolderOpen,
  BookOpen,
  Trophy,
  Settings,
  ChevronRight,
  Globe2,
  Store,
  Boxes,
  Wallet,
  Users,
  Radio,
  ChartSpline,
  House,
  HeartPulse,
  Flame,
  ArrowRight,
  MapPin,
  Menu,
  X,
  Plus,
  Volume2,
  VolumeX,
  Maximize,
  ChevronLeft,
  CalendarDays,
  CloudOff,
} from "lucide-react";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import {
  newGame,
  act,
  cities,
  modes,
  difficulties,
  goals,
  balance,
  type Game,
  type Action,
} from "./engine";
import {
  Overview,
  World,
  Market,
  Banking,
  Organization,
  Intelligence,
  Stats,
  Awards,
  portrait,
  money,
} from "./screens";
import { Encyclopedia, fact } from "./education";
import { list, save, erase, decode, download } from "./storage";
import { tone, audio } from "./sound";
const nav = {
  Overview: House,
  Market: Store,
  "World map": Globe2,
  Inventory: Boxes,
  Organization: Users,
  Banking: Wallet,
  Intelligence: Radio,
  Statistics: ChartSpline,
  Encyclopedia: BookOpen,
  Settings,
};
function Brand() {
  return (
    <div className="brand">
      <div>Druglord</div>
      <span>Global Empire</span>
    </div>
  );
}
function Setup({ start }: { start: (g: Game) => void }) {
  const [mode, setMode] = useState("Classic"),
    [diff, setDiff] = useState("Normal"),
    [seed, setSeed] = useState(""),
    [targets, setTargets] = useState(goals.slice(0, 2));
  return (
    <>
      <h1>New game</h1>
      <section>
        <h2>Campaign</h2>
        <div className="actions">
          {modes.map((m, i) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m} · {balance.limit[i] || "∞"}
              {balance.limit[i] ? "d" : ""}
            </button>
          ))}
        </div>
        <p>
          {mode === "Hardcore"
            ? "One autosave. Defeat is permanent. Manual saves and file recovery are disabled."
            : mode === "Sandbox"
              ? "No deadline. Retire when ready."
              : "Meet every selected goal by the final day."}
        </p>
        <h2>Difficulty</h2>
        <div className="actions">
          {difficulties.map((d) => (
            <button key={d} aria-pressed={diff === d} onClick={() => setDiff(d)}>
              {d}
            </button>
          ))}
        </div>
        <p>
          Start in New York · {money(balance.cash[difficulties.indexOf(diff)])} cash ·{" "}
          {money(balance.debt)} debt
        </p>
        <h2>Victory goals</h2>
        <div className="actions">
          {goals.map((a) => (
            <label key={a}>
              <input
                type="checkbox"
                checked={targets.includes(a)}
                onChange={() =>
                  setTargets(targets.includes(a) ? targets.filter((x) => x !== a) : [...targets, a])
                }
              />
              {a}
            </label>
          ))}
        </div>
        <label>
          World seed
          <input
            maxLength={80}
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="Random"
          />
        </label>
        <button
          className="gold full"
          disabled={!targets.length}
          onClick={() => start(newGame(seed || crypto.randomUUID(), mode, diff, targets))}
        >
          Begin campaign <ArrowRight />
        </button>
      </section>
    </>
  );
}
const defaults = { music: 0, sound: 0, reduced: false, large: false, contrast: false };
function prefs() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem("options") || "{}") } as typeof defaults;
  } catch {
    return defaults;
  }
}
function App() {
  const [game, put] = useState<Game>(),
    [page, setPage] = useState("Menu"),
    [inPlay, play] = useState(false),
    [index, pick] = useState(-1),
    [drawer, toggle] = useState(false);
  const [slots, refresh] = useState<Awaited<ReturnType<typeof list>>>([]),
    [warning, warn] = useState(""),
    [notice, notify] = useState(""),
    [options, change] = useState(prefs),
    [update, offer] = useState<ServiceWorker>();
  const timer = useRef(0);
  const [pending, writing] = useState(0);
  const [ready, loaded] = useState(false);
  const [cached, offline] = useState(false);
  const error = () =>
    warn("Storage unavailable. Changes may not persist. Export your game if available.");
  const reload = () =>
    list()
      .then((rows) => {
        refresh(rows);
        return rows;
      })
      .catch(error);
  function toast(message: string) {
    notify(message);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => notify(""), 3400);
  }
  function go(p: string, id = -1) {
    if (p === "Menu") play(false);
    setPage(p);
    pick(id);
    toggle(false);
    window.scrollTo(0, 0);
    notify("");
  }
  function persist(g: Game, slot = "Auto") {
    put(g);
    writing((n) => n + 1);
    save(g, slot)
      .then(() => {
        if (slot !== "Auto") toast("Saved to " + slot);
        return reload();
      })
      .catch(error)
      .finally(() => writing((n) => n - 1));
  }
  function open(g: Game, replace = false) {
    if (replace && game && !game.ending && !confirm("Replace the current autosave?")) return;
    persist(g);
    play(true);
    go(g.ending ? "Statistics" : "Overview");
  }
  function run(a: Action) {
    if (!game) return;
    const next = act(game, a);
    persist(next);
    if (next.ending) go("Statistics");
    else if (next.city !== game.city) go("Overview");
    if (next.encounter) tone([165, 110]);
    else if (next.rank > game.rank || next.ending) tone([330, 440, 660]);
    toast(next.message);
  }
  useEffect(() => {
    reload().then((rows) => {
      const row = rows?.find((s) => s.slot === "Auto");
      if (row && !row.game) warn("Autosave is damaged. Open Load game to recover another slot.");
      put(row?.game ?? undefined);
      loaded(true);
    });
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker.ready.then(() => offline(true));
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("./sw.js")
        .then((r) => {
          if (r.waiting) offer(r.waiting);
          r.onupdatefound = () => {
            const w = r.installing;
            if (w)
              w.onstatechange = () => {
                if (w.state === "installed" && navigator.serviceWorker.controller) offer(w);
              };
          };
        })
        .catch(() => warn("Offline caching failed. Reconnect and reload."));
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if (
        e.key === "f" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !/INPUT|SELECT/.test((e.target as Element).tagName)
      )
        fullscreen();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    document.documentElement.className = [
      options.large ? "large" : "",
      options.reduced ? "reduced" : "",
      options.contrast ? "contrast" : "",
    ].join(" ");
    try {
      localStorage.setItem("options", JSON.stringify(options));
    } catch {
      error();
    }
  }, [options]);
  useEffect(() => {
    Object.assign(window, {
      render_game_to_text: () =>
        JSON.stringify({
          page,
          ...(inPlay && game
            ? {
                ...game,
                factions: game.factions[game.city],
                log: game.log.slice(0, 3),
                history: undefined,
                worthHistory: undefined,
              }
            : {}),
        }),
      advanceTime: () => {},
    });
  });
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => toast("Fullscreen unavailable"));
  }
  function adjust(p: Partial<typeof options>) {
    const val = { ...options, ...p };
    change(val);
    audio(val.music, val.sound);
  }
  const hard = game?.mode === "Hardcore";
  const saves = (
    <section>
      <h2>Save management</h2>
      {hard && <p>Hardcore · Autosave only</p>}
      {["Auto", "Slot 1", "Slot 2", "Slot 3"].map((name) => {
        const s = slots.find((a) => a.slot === name);
        return (
          <div key={name} className="line">
            <b>{name}</b>
            <p>
              {s
                ? s.game
                  ? s.game.mode +
                    " · " +
                    cities[s.game.city].name +
                    " · Day " +
                    s.game.day +
                    " · " +
                    new Date(s.time).toLocaleString()
                  : "Damaged save · choose another slot"
                : "Empty"}
            </p>
            <div className="actions">
              {s?.game && <button onClick={() => open(s.game!, name !== "Auto")}>Load</button>}
              {game && !hard && name !== "Auto" && (
                <button
                  onClick={() => {
                    if (!s || confirm("Overwrite " + name + "?")) {
                      persist(game, name);
                    }
                  }}
                >
                  Save to {name}
                </button>
              )}
              {s && (
                <button
                  onClick={async () => {
                    if (confirm("Delete " + name + "?"))
                      try {
                        await erase(name);
                        if (name === "Auto") {
                          put(undefined);
                          go("Menu");
                        }
                        await reload();
                      } catch {
                        error();
                      }
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
      {game && !hard && <button onClick={() => download(game)}>Export JSON</button>}
      <label>
        Import JSON
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              if (file.size > 4e6) throw Error();
              const g = decode(JSON.parse(await file.text()));
              if (g.mode === "Hardcore") throw Error();
              open(g, true);
            } catch {
              toast("Invalid or restricted save. Current game unchanged.");
            }
          }}
        />
      </label>
    </section>
  );
  const settings = (
    <>
      <h1>Settings</h1>
      <div className="stack">
        <section>
          <h2>Sound & display</h2>
          {(["music", "sound"] as const).map((k) => (
            <label key={k}>
              {k === "music" ? "Ambient music" : "Sound effects"} · {options[k]}
              <input
                type="range"
                value={options[k]}
                onChange={(e) => adjust({ [k]: +e.target.value })}
              />
            </label>
          ))}
          {(["reduced", "large", "contrast"] as const).map((k, i) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={options[k]}
                onChange={() => adjust({ [k]: !options[k] })}
              />
              {["Reduced motion", "Larger type", "High contrast"][i]}
            </label>
          ))}
          <button onClick={() => confirm("Reset preferences?") && adjust(defaults)}>
            Reset preferences
          </button>
        </section>
        {saves}
      </div>
    </>
  );
  const g = game!,
    props = { g, go, run };
  const [read, mark] = useState<number[]>([]);
  function content() {
    switch (page) {
      case "New game":
        return <Setup start={(g) => open(g, true)} />;
      case "Load game":
        return saves;
      case "Settings":
        return settings;
      case "Achievements":
        return <Awards g={game} />;
      case "Encyclopedia":
        return (
          <>
            <h1>Encyclopedia</h1>
            <Encyclopedia
              initial={index}
              unlocked={game?.unlocked ?? read}
              onRead={(id) => {
                if (game && !game.unlocked.includes(id))
                  persist({ ...game, unlocked: [...game.unlocked, id] });
                else if (!game) mark([...new Set([...read, id])]);
              }}
            />
          </>
        );
      case "Market":
      case "Inventory":
        return (
          <Market
            {...props}
            inventory={page === "Inventory"}
            initial={page === "Inventory" ? g.inventory.findIndex(Boolean) : index}
          />
        );
      case "World map":
        return <World {...props} />;
      case "Banking":
        return <Banking {...props} />;
      case "Organization":
        return <Organization {...props} />;
      case "Intelligence":
        return <Intelligence {...props} />;
      case "Statistics":
        return <Stats {...props} />;
      default:
        return <Overview {...props} />;
    }
  }
  const muted = !options.music && !options.sound;
  const encounter = inPlay && game?.encounter;
  const menuItems = [
    ["New game", Plus],
    ["Continue game", Play],
    ["Load game", FolderOpen],
    ["Encyclopedia", BookOpen],
    ["Achievements", Trophy],
    ["Settings", Settings],
  ] as const;
  return (
    <div
      onPointerDownCapture={() => audio(options.music, options.sound)}
      onClickCapture={(e) => {
        if ((e.target as Element).closest("button")) tone();
      }}
    >
      {page === "Menu" ? (
        <div className="titleScreen">
          <div className="tools">
            <button
              aria-label={muted ? "Enable audio" : "Mute audio"}
              onClick={() => adjust(muted ? { music: 25, sound: 40 } : { music: 0, sound: 0 })}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </button>
            {document.fullscreenEnabled && (
              <button aria-label="Fullscreen" onClick={fullscreen}>
                <Maximize />
              </button>
            )}
          </div>
          <div className="front">
            <Brand />
            <div className="choices">
              {menuItems.map(([p, Icon]) => (
                <button
                  key={p}
                  disabled={!ready || (p === "Continue game" && !game)}
                  className={p === (game ? "Continue game" : "New game") ? "gold" : ""}
                  onClick={() => (p === "Continue game" ? open(g) : go(p))}
                >
                  <Icon />
                  {p}
                  <ChevronRight />
                </button>
              ))}
            </div>
          </div>
          <footer>
            <span>V 1.0　 /　 FICTIONAL SIMULATION {cached ? " · OFFLINE READY" : ""}</span>
            <span>
              <MapPin /> New York　·　40.71° N　74.00° W
            </span>
          </footer>
        </div>
      ) : !inPlay || !game ? (
        <div className="outside">
          <main>
            <button className="link" onClick={() => go("Menu")}>
              <ChevronLeft /> Main menu
            </button>
            {content()}
          </main>
        </div>
      ) : (
        <div className="shell">
          <aside className={drawer ? "show" : ""}>
            <button aria-label="Close navigation" className="mobile" onClick={() => toggle(false)}>
              <X />
            </button>
            <Brand />
            <nav>
              {Object.entries(nav).map(([p, Icon]) =>
                !g.ending || ["Statistics", "Settings", "Encyclopedia"].includes(p) ? (
                  <button key={p} className={page === p ? "active" : ""} onClick={() => go(p)}>
                    <Icon />
                    {p}
                  </button>
                ) : null,
              )}
            </nav>
            <button onClick={() => go("Menu")}>
              <ChevronLeft /> Main menu
            </button>
          </aside>
          <div className="workspace">
            <header>
              <div className="sync" aria-live="polite" data-testid="save-state">
                {pending ? "Saving…" : warning ? "Check storage" : "Saved"}
              </div>
              <span>
                <CalendarDays /> Day {g.day}
                {g.limit ? " / " + g.limit : ""}
              </span>
              <span className="desktop">
                <MapPin />
                {cities[g.city].name}
              </span>
              <b className="good">{money(g.cash)}</b>
              <span title="Health">
                <HeartPulse className="good" />
                {g.health}
              </span>
              <span title="Heat">
                <Flame className="bad" />
                {g.heat}
              </span>
              {!g.ending && (
                <button className="gold" onClick={() => run({ type: "advance" })}>
                  {g.day === g.limit ? "Finish" : "Next day"} <ArrowRight />
                </button>
              )}
            </header>
            <main key={page}>{content()}</main>
          </div>
          <div className="bottom">
            {!g.ending &&
              Object.entries(nav)
                .slice(0, 4)
                .map(([p, Icon]) => (
                  <button key={p} className={page === p ? "active" : ""} onClick={() => go(p)}>
                    <Icon />
                    {p}
                  </button>
                ))}
            <button onClick={() => toggle(true)}>
              <Menu />
              More
            </button>
          </div>
          {encounter && (
            <div className="shade">
              <dialog
                open
                aria-label="Encounter"
                ref={(el) => {
                  if (el && !el.matches(":modal")) {
                    el.close();
                    el.showModal();
                  }
                }}
                onCancel={(e) => e.preventDefault()}
              >
                <div className="person">
                  <img src={portrait(g.npcs[encounter.npc].portrait)} alt="" />
                  <div>
                    <small>
                      Day {g.day} · {g.npcs[encounter.npc].name}
                    </small>
                    <h2>{encounter.title}</h2>
                    <p>{encounter.description}</p>
                  </div>
                </div>
                {encounter.choices.map((a, id) => (
                  <button
                    className="full"
                    key={id}
                    disabled={!!a.disabled}
                    onClick={() => run({ type: "choice", id })}
                  >
                    {a.label} {a.disabled}
                  </button>
                ))}
                <details>
                  <summary>Health reference</summary>
                  <p>{fact(g.day % 23)}</p>
                </details>
              </dialog>
            </div>
          )}
        </div>
      )}
      {warning && (
        <button className="warning" onClick={() => warn("")}>
          <CloudOff />
          {warning} ×
        </button>
      )}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
      {update && (
        <button
          className="warning"
          onClick={() => {
            navigator.serviceWorker.oncontrollerchange = () => location.reload();
            update.postMessage("activate");
          }}
        >
          Update available · Reload
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
