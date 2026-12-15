import { useState, useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import { cities, pulses, setup, options, type Game, type Action } from "../engine";
import { cue } from "../sound";
import { blocks, simulation, type Sim } from "./sim";
import { live } from "./live";
import "./arena.css";
type Mode = "loading" | "ready" | "playing" | "paused" | "error";
export function Arena({
  g,
  run,
  children,
  muted,
  toggleAudio,
  pending,
  leaveTour,
}: {
  g: Game;
  run: (a: Action) => void;
  children: ReactNode;
  muted: boolean;
  toggleAudio: () => void;
  pending: boolean;
  leaveTour?: () => void;
}) {
  const tour = !!leaveTour;
  const e = g.encounter!,
    s = e.scene;
  const [mode, set] = useState<Mode>("loading"),
    [attempt, retry] = useState(0);
  const [assist, help] = useState(true);
  const [bearing, turn] = useState(0);
  const [effect, show] = useState("");
  const touch = navigator.maxTouchPoints > 0;
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const [hud, paint] = useState({
    hp: 0,
    ammo: "",
    heal: "",
    foes: 0,
    allies: 0,
    x: 0,
    z: 0,
    yaw: 0,
    distance: 0,
  });
  const canvas = useRef<HTMLCanvasElement>(null),
    game = useRef<Sim | null>(null),
    playing = useRef(false);
  const submit = useRef(run);
  submit.current = run;
  function pause() {
    if (!playing.current) return;
    playing.current = false;
    const sim = game.current;
    if (sim) {
      sim.keys.clear();
      sim.input.x = sim.input.z = 0;
    }
    pointer.current = null;
    set("paused");
    if (document.pointerLockElement) document.exitPointerLock();
  }
  useEffect(() => {
    const el = canvas.current;
    if (!s || !el || pending) return;
    let cancelled = false,
      failed = false,
      raf = 0,
      last = 0,
      graphics: ReturnType<typeof import("./render").view> | undefined;
    const sim = simulation(
      s,
      (a) => {
        if (!cancelled) {
          pause();
          submit.current(a);
        }
      },
      cue,
      tour,
    );
    game.current = sim;
    const fail = () => {
      if (!cancelled) {
        failed = true;
        pause();
        set("error");
        cancelAnimationFrame(raf);
      }
    };
    let calls = 0,
      frames = 0,
      elapsed = 0;
    function draw() {
      calls = graphics?.draw() ?? 0;
      const { p, exit } = sim;
      const { time, hit, hurt } = sim.state();
      turn(Math.round(((Math.atan2(exit.x - p.x, p.z - exit.z) - p.yaw) * 180) / Math.PI));
      show(hit > time ? "hit" : hurt > time ? "hurt" : "");
      const x = Math.round(p.x),
        z = Math.round(p.z),
        yaw = Math.round((p.yaw * 180) / Math.PI);
      const next = {
        x,
        z,
        yaw,
        distance: Math.round(Math.hypot(exit.x - p.x, exit.z - p.z)),
        hp: p.hp,
        heal: p.healing > 0 ? "Healing" : p.charge ? "Heal ×1" : "Used",
        ammo: p.reload > 0 ? "Reload" : p.ammo + " / 6",
        foes: sim.actors.filter((a) => !a.ally && a.hp).length,
        allies: sim.actors.filter((a) => a.ally && a.hp).length,
      };
      paint((old) =>
        Object.entries(next).every(([k, v]) => v === old[k as keyof typeof old]) ? old : next,
      );
    }
    function advance(ms: number) {
      if (!playing.current) return;
      for (let i = 0; i < ms; i += 1000 / 60) sim.tick(Math.min(1 / 60, (ms - i) / 1000));
      draw();
    }
    function frame(now: number) {
      try {
        if (playing.current) {
          frames++;
          elapsed += now - last;
        }
        advance(Math.min(100, now - last));
        last = now;
        raf = requestAnimationFrame(frame);
      } catch {
        fail();
      }
    }
    const timeout = window.setTimeout(fail, 20000);
    import("./render")
      .then(({ view }) => {
        if (cancelled || failed || !el?.isConnected) return;
        clearTimeout(timeout);
        graphics = view(el!, sim);
        draw();
        set("ready");
        raf = requestAnimationFrame(frame);
      })
      .catch(fail);
    live.read = () => ({
      ...sim.state(),
      calls,
      fps: elapsed ? Math.round((1000 * frames) / elapsed) : 0,
      playing: playing.current,
    });
    live.advance = advance;
    function key(ev: KeyboardEvent) {
      if (!playing.current) return;
      if (ev.key === "Escape") return pause();
      const code = ev.code === "Enter" ? "Fire" : ev.code;
      if (/^(Key[WASDH]|Arrow.*|Space|Fire)$/.test(code)) {
        ev.preventDefault();
        if (ev.type === "keyup") sim.keys.delete(code);
        else if (!ev.repeat) {
          sim.keys.add(code);
          sim.tick(0);
        }
      }
    }
    function lock() {
      if (!document.pointerLockElement) pause();
      else if (!playing.current) document.exitPointerLock();
    }
    function mouse(ev: MouseEvent) {
      if (playing.current && (document.pointerLockElement === el || (!touch && ev.target === el)))
        sim.look(ev.movementX * 0.002, -ev.movementY * 0.002);
    }
    function release() {
      sim.keys.delete("Fire");
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    document.addEventListener("mousemove", mouse);
    window.addEventListener("mouseup", release);
    document.addEventListener("pointerlockchange", lock);
    el.addEventListener("webglcontextlost", fail);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      playing.current = false;
      cancelAnimationFrame(raf);
      graphics?.dispose();
      delete live.read;
      delete live.advance;
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
      document.removeEventListener("mousemove", mouse);
      window.removeEventListener("mouseup", release);
      document.removeEventListener("pointerlockchange", lock);
      el.removeEventListener("webglcontextlost", fail);
      if (document.pointerLockElement === el) document.exitPointerLock();
    };
  }, [s, attempt, pending, tour]);
  const info = s ?? setup(g);
  const title = (
    <>
      <small>{tour ? "Practice · Free walk" : cities[g.city].name + " · Day " + g.day}</small>
      <h2>{tour ? "North Pier district" : e.title}</h2>
    </>
  );
  if (!s)
    return (
      <div className="brief opening">
        <div
          className="verdict-art"
          data-kind={e.kind}
          style={{ backgroundImage: "url(./images/duels.webp)" }}
        />
        {title}
        <p>
          {info.enemies.length} opposing · {info.allies.length} crew · {pulses[info.tier].name}
        </p>
        <button disabled={pending} className="gold full" onClick={() => run({ type: "enterScene" })}>
          Enter city block
        </button>
        <details className="battle-quick">
          <summary>
            {e.kind === "police"
              ? "Accept penalty or appeal"
              : e.kind === "collector"
                ? "Payment and negotiation"
                : "Negotiate or hire a mediator"}
          </summary>
          {children}
        </details>
      </div>
    );
  function start() {
    if (game.current) game.current.input.assist = touch && assist;
    playing.current = true;
    set("playing");
    if (matchMedia("(pointer:fine)").matches)
      canvas.current?.requestPointerLock?.()?.catch(() => {
        /* Cursor-limited mouse aim remains available. */
      });
  }
  function concede() {
    const c = options(g).choices[1];
    if (
      confirm(
        (e.kind === "collector"
          ? "Debt remains and the next visit is scheduled."
          : "Lose $" +
            c.loss +
            " and " +
            c.items +
            " units." +
            (e.kind === "police" ? " You will enter custody." : "")) +
          " Current injuries carry over. Concede?",
      )
    )
      game.current?.end("Conceded");
  }
  function stick(ev: PointerEvent<HTMLButtonElement>) {
    const el = ev.currentTarget,
      sim = game.current;
    if (!sim) return;
    if (ev.type === "pointerdown") el.setPointerCapture(ev.pointerId);
    if (!el.hasPointerCapture(ev.pointerId) && ev.type === "pointermove") return;
    const r = el.getBoundingClientRect(),
      reset = ev.type === "lostpointercapture";
    const x = reset ? 0 : ev.clientX - r.x - r.width / 2,
      z = reset ? 0 : r.y + r.height / 2 - ev.clientY;
    const scale = Math.max(29, Math.hypot(x, z));
    sim.input.x = x / scale;
    sim.input.z = z / scale;
    el.style.setProperty("--dx", sim.input.x * 28 + "px");
    el.style.setProperty("--dy", -sim.input.z * 28 + "px");
  }
  return (
    <div className="arena" data-touch={touch} data-effect={mode === "playing" ? effect : ""}>
      <canvas
        key={attempt}
        ref={canvas}
        onPointerDown={(ev) => {
          if (ev.pointerType === "mouse" || !playing.current) return;
          ev.currentTarget.setPointerCapture(ev.pointerId);
          pointer.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
        }}
        onPointerMove={(ev) => {
          const last = pointer.current;
          if (!last || last.id !== ev.pointerId) return;
          game.current?.look((ev.clientX - last.x) * 0.005, (last.y - ev.clientY) * 0.005);
          last.x = ev.clientX;
          last.y = ev.clientY;
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
        onMouseDown={(ev) => {
          if (!ev.button && playing.current && (!touch || matchMedia("(pointer:fine)").matches)) {
            game.current?.keys.add("Fire");
            game.current?.tick(0);
          }
        }}
      />
      {mode === "playing" ? (
        <>
          {!tour && (
            <svg className="reticle" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 4v6 M16 22v6 M4 16h6 M22 16h6" stroke="currentColor" strokeWidth="2" />
              <circle cx="16" cy="16" r="1.4" fill="currentColor" />
            </svg>
          )}
          <svg
            className="overview"
            aria-label="Street plan with your position and the exit"
            viewBox="-57 -57 114 114"
          >
            <path d="M-54 0H54 M0 -54V54 M-54 -25H54 M-54 25H54" stroke="#5be9ff38" strokeWidth="3" />
            {blocks.map(([x, z, w, d]) => (
              <rect
                key={x + "," + z}
                x={x - w / 2}
                y={z - d / 2}
                width={w}
                height={d}
                rx="1"
                fill="#65788e"
                stroke="#95afc7"
                strokeWidth=".5"
              />
            ))}
            {!tour && (
              <g transform={"translate(" + game.current?.exit.x + " " + game.current?.exit.z + ")"}>
                <circle r="6" fill="#33ffbd47" />
                <path d="M-4 4V-4H4V4" stroke="#53ffd1" strokeWidth="2.8" fill="none" />
              </g>
            )}
            <g transform={"translate(" + hud.x + " " + hud.z + ") rotate(" + hud.yaw + ")"}>
              <path d="M0 0L-14 -19H14Z" fill="#fff6" />
              <path d="M0 -6L5 5L0 3L-5 5Z" stroke="#111" fill="white" />
            </g>
          </svg>
          {!tour && (
            <>
              <div className="readout">
                <div className="vitals">
                  <strong>✚ {hud.hp}</strong>
                  <i>
                    <b style={{ width: (hud.hp / info.max) * 100 + "%" }} />
                  </i>
                  <span>{hud.heal}</span>
                </div>
                <div className="counts">
                  <span>
                    ◆ {hud.foes} FOE{hud.foes === 1 ? "" : "S"}
                  </span>
                  <span>+ {hud.allies} CREW</span>
                  <b>{hud.ammo}</b>
                </div>
              </div>
              <div className="bearing">
                <span style={{ transform: "rotate(" + bearing + "deg)" }}>↑</span> EXIT · {hud.distance}{" "}
                m
              </div>
            </>
          )}
          {touch && (
            <>
              <button
                aria-label="Move"
                className="stick"
                onPointerDown={stick}
                onPointerMove={stick}
                onLostPointerCapture={stick}
              >
                <i />
              </button>
              {Object.entries(
                tour ? { Jump: "Space" } : { Fire: "Fire", Jump: "Space", Heal: "KeyH" },
              ).map(([label, key]) => (
                <button
                  key={key}
                  className={"pad " + label}
                  onPointerDown={(ev) => {
                    ev.currentTarget.setPointerCapture(ev.pointerId);
                    game.current?.keys.add(key);
                    game.current?.tick(0);
                  }}
                  onLostPointerCapture={() => game.current?.keys.delete(key)}
                >
                  {label}
                </button>
              ))}
            </>
          )}
          <button className="pause" onClick={pause}>
            Pause
          </button>
        </>
      ) : (
        <section className="brief">
          {title}
          {mode === "error" ? (
            <>
              <p>3D unavailable. Check WebGL. Retry restarts this attempt.</p>
              <button
                onClick={() => {
                  set("loading");
                  retry((i) => i + 1);
                }}
              >
                Retry
              </button>
            </>
          ) : (
            <>
              {tour ? (
                <p>
                  Explore at your own pace. Head north to the pier or east to the covered market. Pause
                  to return to practice.
                </p>
              ) : (
                <p>Defeat red diamonds or reach the green exit. Reloading restarts this attempt.</p>
              )}
              {touch ? (
                <>
                  <p>Left stick to move · Drag the street to look</p>
                  {!tour && (
                    <button aria-pressed={assist} onClick={() => help(!assist)}>
                      Aim assist {assist ? "on" : "off"}
                    </button>
                  )}
                </>
              ) : (
                <p>
                  WASD move · Mouse or arrows look · Space jump · Esc pause{" "}
                  {!tour && " · Click or Enter fire · H heal"}
                </p>
              )}
              {!tour && <p>{pulses[info.tier].name} · Automatic reload · One heal (+35 HP)</p>}
              {!tour && info.allies.length > 0 && (
                <details>
                  <summary>Cyan + allies · {info.allies.length}</summary>
                  {info.allies.map((a) => (
                    <div key={a.id}>
                      {a.name} · {game.current?.actors.find((n) => n.id === a.id)?.hp ?? a.health} HP
                    </div>
                  ))}
                </details>
              )}
              <button className="gold full" disabled={pending || mode === "loading"} onClick={start}>
                {mode === "paused" ? "Resume" : mode === "loading" ? "Loading…" : "Start"}
              </button>
            </>
          )}
          <button onClick={toggleAudio}>{muted ? "Enable" : "Mute"} battle audio</button>
          <button disabled={pending || mode === "loading"} onClick={leaveTour ?? concede}>
            {tour ? "Return to practice" : "Concede"}
          </button>
        </section>
      )}
    </div>
  );
}
