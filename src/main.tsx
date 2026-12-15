import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  FolderOpen,
  BookOpen,
  Trophy,
  Settings,
  ChevronRight,
  Plane,
  ChartNoAxesCombined,
  Wallet,
  Users,
  History,
  ArrowRight,
  MapPin,
  Menu,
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
  battleView,
  commands,
  restricted,
  act,
  cities,
  newGameDifficulties,
  balance,
  type Game,
  type Action,
} from "./engine";
import { World, Popup, money } from "./screens";
import { Assets } from "./Assets";
import { Day } from "./Day";
import { Rules } from "./Rules";
import { Guide } from "./Guide";
import { Market, localView } from "./Market";
import "./market.css";
import { Interlude, Organization, Moment } from "./Survival";
import { Hall, Career } from "./Career";
import { Encyclopedia } from "./education";
import { hall, list, save, erase, decode, download } from "./storage";
import { live } from "./arena/live";
import { advanceTiming, timingState } from "./Timing";
import { useDesktopEncounters } from "./useDesktopEncounters";
import { tone, audio, sunset } from "./sound";
const nav = {
  Market: ChartNoAxesCombined,
  Travel: Plane,

  Organization: Users,
  Assets: Wallet,

  Career: History,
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
  const [diff, setDiff] = useState("Normal"),
    [seed, setSeed] = useState("");
  return (
    <>
      <h1>New game</h1>
      <section>
        <p>Start solo. Build your organization, survive encounters and unlock retirement on day 250.</p>{" "}
        <h2>Difficulty</h2>
        <div className="actions">
          {newGameDifficulties.map((d) => (
            <button key={d} aria-pressed={diff === d} onClick={() => setDiff(d)}>
              {d}
            </button>
          ))}
        </div>
        <p>
          Start in New York · {money(balance.cash[newGameDifficulties.indexOf(diff)])} cash ·{" "}
          {money(balance.debt)} debt
        </p>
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
          onClick={() => start(newGame(seed || crypto.randomUUID(), diff, crypto.randomUUID()))}
        >
          Begin career <ArrowRight />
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
  const desktop = useDesktopEncounters();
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
  const [view, viewMarket] = useState(localView(0));
  const [day, plan] = useState<Action>();
  const [help, guide] = useState(false);
  const timer = useRef(0);
  const [archives, setArchives] = useState<Game[]>([]);
  const lastAction = useRef({ at: -1000, type: "" });
  function retire() {
    if (confirm("Retire permanently and archive this career?")) run({ type: "retire" });
  }

  const [failedAuto, failed] = useState<Game>();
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
    if (p === "Market" && id >= 0) viewMarket(localView(id));
    if (p === "Menu") play(false);
    if (p === "Hall of Fame") hall().then(setArchives).catch(error);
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
        if (slot === "Auto") failed(undefined);
        if (slot !== "Auto") toast("Saved to " + slot);
        refresh((rows) => [{ slot, time: Date.now(), game: g }, ...rows.filter((s) => s.slot !== slot)]);
      })
      .catch(() => {
        if (slot === "Auto") failed(g);
        error();
      })
      .finally(() => writing((n) => n - 1));
  }
  function open(g: Game, replace = false) {
    if (
      replace &&
      slots.some((s) => s.slot === "Auto" && !s.game?.ending) &&
      !confirm("Replace the current autosave?")
    )
      return;
    persist(g);
    play(true);
    viewMarket(localView(g.city));
    go(g.ending ? "Career" : "Market");
  }
  function run(a: Action) {
    if (["advance", "travel", "work", "hospital", "rest"].includes(a.type)) plan(a);
    else commit(a);
  }
  function commit(a: Action) {
    if (!game) return;
    if (a.type === "finishScene" && a.key !== game.encounter?.scene?.key) return;
    const now = performance.now();
    if (
      lastAction.current.type === a.type &&
      now - lastAction.current.at < 310 &&
      ["choice", "travel", "work", "hospital", "rest", "advance", "upgrade"].includes(a.type)
    )
      return;
    lastAction.current = { type: a.type, at: now };

    const next = act(game, a);
    persist(next);
    if (next.day !== game.day || next.city !== game.city) viewMarket(localView(next.city));
    if (next.ending) go("Career");
    else if (next.day !== game.day || restricted(next) || restricted(game) || a.type === "ack")
      go("Market");
    if (next.ending === "Retired in luxury") sunset();
    else if (next.encounter && !game.encounter) tone([165, 110]);
    else if (next.rank > game.rank && !next.report) tone([330, 440, 660]);
    if (!next.encounter && !next.report && !next.ending && !["ack", "continue"].includes(a.type))
      toast(next.message);
    else notify("");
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
                battle:
                  game.encounter && (!desktop || game.encounter.meter)
                    ? { ...battleView(game), commands, timing: timingState() }
                    : undefined,
                arena: live.read?.(),
                trends: undefined,
                rested: undefined,
                timeline: undefined,
                transactions: undefined,
                news: undefined,
                crimes: undefined,
                npcs: game.npcs.filter((n) => n.hired),
                log: game.log.slice(0, 3),
                history: undefined,
                events: undefined,
                activity: undefined,
                marketView: view,
                worthHistory: undefined,
              }
            : {}),
        }),
      advanceTime: (ms: number) => {
        advanceTiming(ms);
        live.advance?.(ms);
      },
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

  const saves = (
    <section>
      <h2>Save management</h2>

      {["Auto", "Slot 1", "Slot 2", "Slot 3"].map((name) => {
        const s = slots.find((a) => a.slot === name);
        return (
          <div key={name} className="line">
            <b>{name}</b>
            <p>
              {s
                ? s.game
                  ? s.game.difficulty +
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
              {game && name !== "Auto" && (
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
      {game && <button onClick={() => download(game)}>Export JSON</button>}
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
              if (file.size > 64e6) throw Error();
              const g = decode(JSON.parse(await file.text()));

              open(g, true);
            } catch {
              toast("Invalid save. Current game unchanged.");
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
              {k === "music" ? "Music" : "Sound effects"} · {options[k]}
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
        <Rules active={game?.difficulty} />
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
      case "Hall of Fame":
        return <Hall games={archives} />;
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
        return restricted(g) ? (
          <Interlude {...props} />
        ) : (
          <Market {...props} view={view} setView={viewMarket} />
        );
      case "Travel":
        return <World {...props} initial={index} />;
      case "Assets":
        return <Assets {...props} />;
      case "Organization":
        return <Organization {...props} />;
      case "Career":
        return <Career g={g} retire={retire} />;
      default:
        return null;
    }
  }
  const muted = !options.music && !options.sound;
  const toggleAudio = () => adjust(muted ? { music: 35, sound: 50 } : { music: 0, sound: 0 });
  const locked = game && restricted(game) && !game.ending;
  const available = (p: string) =>
    (!game?.ending && !locked) ||
    ["Career", "Settings", "Encyclopedia"].includes(p) ||
    (locked && p === "Market");
  const tabs = Object.entries(nav)
    .filter(([p]) => available(p))
    .map(([p, Icon]) => (
      <button
        key={p}
        aria-label={p}
        title={p}
        className={["Settings", "Encyclopedia"].includes(p) ? "utility" : "tab"}
        aria-current={page === p ? "page" : undefined}
        onClick={() => go(p)}
      >
        <Icon />
        <span>{p}</span>
      </button>
    ));
  const menuItems = [
    ["New game", Plus],
    ["Continue game", Play],
    ["Load game", FolderOpen],
    ["Encyclopedia", BookOpen],
    ["Hall of Fame", Trophy],
    ["Settings", Settings],
  ] as const;
  return (
    <div
      onKeyDownCapture={() => audio(options.music, options.sound)}
      onPointerDownCapture={() => audio(options.music, options.sound)}
      onClickCapture={(e) => {
        if ((e.target as Element).closest("button") && !(e.target as Element).closest(".battle")) tone();
      }}
    >
      {page === "Menu" ? (
        <div className="titleScreen">
          <div className="tools">
            <button aria-label={muted ? "Enable audio" : "Mute audio"} onClick={toggleAudio}>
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
            <span>V 1.2　 /　 FICTIONAL SIMULATION {cached ? " · OFFLINE READY" : ""}</span>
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
        <div className="play">
          <div className="mast">
            <nav>
              <button className="wordmark" aria-label="Main menu" onClick={() => go("Menu")}>
                <Brand />
              </button>
              {tabs}
              <button className="more" aria-label="More" title="More" onClick={() => toggle(true)}>
                <Menu />
              </button>
              <div className="date">
                <CalendarDays />
                Day {g.day}
              </div>
              {!g.ending && (
                <button className="gold" onClick={() => run({ type: "advance" })}>
                  Next day <ArrowRight />
                </button>
              )}
            </nav>
            <span
              className={pending || warning ? "sync" : "sr-only"}
              aria-live="polite"
              data-testid="save-state"
            >
              {pending ? "Saving…" : warning ? "Check storage" : "Saved"}
            </span>
          </div>
          <main className={page === "Market" && !locked ? "exchange" : ""} key={page}>
            {content()}
          </main>
          <div className="dock">{tabs.filter((t) => t.props.className === "tab")}</div>
          {drawer && (
            <Popup title="More" close={() => toggle(false)}>
              <div className="actions">
                <button
                  onClick={() => {
                    toggle(false);
                    guide(true);
                  }}
                >
                  How to play
                </button>
                <button onClick={() => go("Encyclopedia")}>Encyclopedia</button>
                <button onClick={() => go("Settings")}>Settings</button>
                <button onClick={() => go("Menu")}>Main menu</button>
              </div>
            </Popup>
          )}
          {help && (
            <Popup title="How to play" close={() => guide(false)}>
              <Guide g={g} desktop={desktop} />
            </Popup>
          )}
          {day && (
            <Day
              g={g}
              action={day}
              close={() => plan(undefined)}
              commit={() => {
                plan(undefined);
                commit(day);
              }}
            />
          )}
          {failedAuto === g && (g.encounter || g.outcome || g.ending) ? (
            <dialog
              ref={(el) => {
                if (el && !el.open) el.showModal();
              }}
              onCancel={(ev) => ev.preventDefault()}
            >
              <h2>Autosave unavailable</h2>
              <p>
                Keep this window open. Free browser storage and retry, or export the current campaign for
                recovery.
              </p>
              <button
                disabled={pending > 0}
                onClick={() => {
                  warn("");
                  persist(g);
                }}
              >
                Retry save
              </button>
              <button onClick={() => download(g)}>Export campaign</button>
            </dialog>
          ) : (
            <Moment
              desktop={desktop}
              pending={pending > 0}
              muted={muted}
              toggleAudio={toggleAudio}
              g={g}
              key={g.id}
              retire={retire}
              run={run}
            />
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
