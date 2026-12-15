import { useState, useEffect, useRef, type ReactNode, type PointerEvent } from "react";
import {
  cities,
  ranks,
  pulses,
  setup,
  options,
  victoryCash,
  dollars,
  type Game,
  type Action,
} from "../engine";
import { cue, pauseScore } from "../sound";
import { blocks, simulation, type Sim, type Finish } from "./sim";
import type { Session } from "../corner/session";
import { live } from "./live";
import "./arena.css";
type Mode = "loading" | "ready" | "playing" | "paused" | "error";
export function Arena({
  g,
  run,
  desktop = true,
  children,
  muted,
  toggleAudio,
  pending,
  leaveTour,
}: {
  g: Game;
  run: (a: Action) => void;
  desktop?: boolean;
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
  const [plan, map] = useState(blocks);
  const labels = useRef<HTMLCanvasElement>(null),
    audioControl = useRef<((active: boolean) => void) | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    game = useRef<Sim | Session | null>(null),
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
    audioControl.current?.(false);
    pauseScore(true);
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
      graphics: { draw: () => number | undefined; dispose: () => void } | undefined;
    let sim: Sim | Session;
    const finish = (action: Finish) => {
      if (!cancelled) {
        pause();
        submit.current(action);
      }
    };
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
        hp: Math.ceil(p.hp),
        heal: p.healing > 0 ? "Healing" : "charge" in p ? (p.charge ? "Heal ×1" : "Used") : "HP",
        ammo: p.reload > 0 ? "Reload" : p.ammo + " / 6",
        foes: sim.actors.filter((a) => !a.ally && a.hp).length,
        allies: sim.actors.filter((a) => a.ally && a.hp).length,
      };
      paint((old) =>
        Object.entries(next).every(([k, v]) => v === old[k as keyof typeof old]) ? old : next,
      );
    }
    function advance(ms: number) {
      if (!playing.current || !Number.isFinite(ms) || ms <= 0) return;
      const count = Math.ceil(ms / 12);
      for (let i = 0; playing.current && i < count; i++) sim.tick(ms / 1000 / count);
      if (playing.current) draw();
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
    const timeout = window.setTimeout(fail, 60000);
    async function load(scene: NonNullable<typeof s>, element: HTMLCanvasElement) {
      // On a first installation a restored match can mount while the worker
      // is still taking control. Give its offline cache priority, with a
      // direct network fallback if installation is unavailable or slow.
      const worker = navigator.serviceWorker;
      if (location.protocol !== "file:" && worker && !worker.controller) {
        await new Promise<void>((resolve) => {
          function ready() {
            clearTimeout(timer);
            worker.removeEventListener("controllerchange", ready);
            resolve();
          }
          const timer = window.setTimeout(ready, 2400);
          worker.addEventListener("controllerchange", ready);
        });
        if (cancelled || failed) return;
      }
      if (scene.version === 3) {
        const { campaign } = await import("../corner/campaign");
        if (cancelled || failed || !element.isConnected || !labels.current) return;
        const view = await campaign(element, labels.current, scene, finish, tour);
        if (cancelled || failed || !element.isConnected) {
          view.dispose();
          return;
        }
        graphics = view;
        sim = view.sim;
        audioControl.current = view.setPlaying;
        map(sim.game.obstacles);
      } else {
        const { view } = await import("./render");
        if (cancelled || failed || !element.isConnected) return;
        sim = simulation(scene, finish, cue, tour);
        graphics = view(element, sim);
        map(blocks);
      }
      game.current = sim;
      draw();
      clearTimeout(timeout);
      set("ready");
      raf = requestAnimationFrame(frame);
    }
    load(s, el).catch((error) => {
      if (!cancelled) console.warn("Street loading failed", error);
      fail();
    });
    live.read = () => ({
      ...sim?.state(),
      calls,
      fps: elapsed ? Math.round((1000 * frames) / elapsed) : 0,
      playing: playing.current,
    });
    live.advance = advance;
    function key(ev: KeyboardEvent) {
      if (!playing.current) return;
      if (ev.key === "Escape") return pause();
      const code = ev.code === "Enter" ? "Fire" : ev.code;
      if (/^(Key[WASDHJ]|ShiftLeft|ShiftRight|Arrow.*|Space|Fire)$/.test(code)) {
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
      sim?.keys.delete("Fire");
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
      audioControl.current = null;
      game.current = null;
      pauseScore(false);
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
  const modern = info.version === 3;
  const title = (
    <>
      <small>{tour ? "Practice · Free walk" : cities[g.city].name + " · Day " + g.day}</small>
      <h2>{tour ? "Mercer Street" : e.title}</h2>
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
        {e.travelRank !== undefined && <small>Travel rivals · Easy · {ranks[e.travelRank]}</small>}
        <p>
          {info.enemies.length} opposing · {info.allies.length} crew · {pulses[info.tier].name}
        </p>
        <div className="encounter-modes" role="group" aria-label="Choose a minigame">
          <button disabled={pending} onClick={() => run({ type: "enterTiming" })}>
            <strong>Timing slider</strong>
            <b>+{dollars(victoryCash(g, "timing"))}</b>
            <small>Easy · Tap the moving marker</small>
          </button>
          <button disabled={pending || !desktop} onClick={() => run({ type: "enterScene" })}>
            <strong>3D shooter</strong>
            <b>+{dollars(victoryCash(g, "street"))}</b>
            <small>
              {desktop
                ? "Harder · Enter the city block"
                : "Needs WebGL 2, desktop pointer and 1024 × 600"}
            </small>
          </button>
          <button disabled>
            <strong>Coming soon</strong>
            <small>Highest reward tier</small>
          </button>
        </div>
        <small>Win bonuses only. No bonus for escape.</small>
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
    audioControl.current?.(true);
    pauseScore(false);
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
          (modern
            ? " Your remaining health carries over, up to your starting health. Concede?"
            : " Current injuries carry over. Concede?"),
      )
    ) {
      if (game.current) game.current.end("Conceded");
      else
        submit.current({
          type: "finishScene",
          key: info.key,
          result: "Conceded",
          hp: info.health,
          crew: Object.fromEntries(info.allies.map((n) => [n.id, n.health])),
        });
    }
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
      {modern && <canvas className="street-labels" ref={labels} aria-hidden="true" />}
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
            viewBox={modern ? "-21 -61 82 82" : "-57 -57 114 114"}
          >
            <path
              d={
                modern
                  ? "M-20 0H60 M0 -60V20 M-20 -40H60 M40 -60V20"
                  : "M-54 0H54 M0 -54V54 M-54 -25H54 M-54 25H54"
              }
              stroke="#5be9ff38"
              strokeWidth="3"
            />
            {plan.map(([x, z, w, d], i) => (
              <rect
                key={i}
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
            {modern &&
              game.current?.actors.map(
                (a) =>
                  a.hp > 0 &&
                  (a.ally ? (
                    <circle key={a.id} cx={a.x} cy={a.z} r="1.42" fill="#94d9f3" />
                  ) : (
                    <rect
                      key={a.id}
                      x={a.x - 1.5}
                      y={a.z - 1.5}
                      width="3"
                      height="3"
                      fill="#ff735a"
                      transform={"rotate(45 " + a.x + " " + a.z + ")"}
                    />
                  )),
              )}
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
                tour
                  ? { Jump: "Space" }
                  : modern
                    ? { Fire: "Fire", Jump: "Space", Sprint: "ShiftLeft" }
                    : { Fire: "Fire", Jump: "Space", Heal: "KeyH" },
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
              <p>3D unavailable. Check the connection and WebGL. Retry restarts this attempt.</p>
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
                  Explore at your own pace. Follow Mercer north to the market and Lantern east to the
                  pier. Pause to return to practice.
                </p>
              ) : (
                <p>
                  Clear the red diamonds or reach the green exit{modern ? " at the pier" : ""}. Reloading
                  restarts this attempt.
                </p>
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
                  {!tour &&
                    (modern
                      ? " · Click, J or Enter fire · Shift sprint"
                      : " · Click or Enter fire · H heal")}
                </p>
              )}
              {!tour && (
                <p>
                  {pulses[info.tier].name} · Automatic reload ·{" "}
                  {modern
                    ? "Health recovers up to 60% after 5 seconds without damage."
                    : "One heal (+35 HP)"}
                </p>
              )}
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
