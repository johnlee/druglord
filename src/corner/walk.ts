import { corner } from "./render";
import { bounds, height, inStore, lanternZ, sheltered } from "./world";
import { ambience } from "./sound";
import { type Mode, exit, modes, round } from "./round";
import { clear } from "./routes";
import { display } from "./hud";

const canvas = document.querySelector<HTMLCanvasElement>("#street")!;
const panel = document.querySelector("section")!;
const heading = document.querySelector("h1")!;
const status = document.querySelector("#status")!;
const brief = document.querySelector("#brief")!;
const controls = document.querySelector("#controls")!;
const enter = document.querySelector<HTMLButtonElement>("#enter")!;
const sound = document.querySelector<HTMLButtonElement>("#sound")!;
const reset = document.querySelector<HTMLButtonElement>("#reset")!;
const change = document.querySelector<HTMLButtonElement>("#switch")!;
const roster = document.querySelector("select")!;
const hint = document.querySelector("aside")!;
const keys = new Set<string>();
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
let audio: ReturnType<typeof ambience> | undefined;
let muted = false,
  playing = false,
  dragging = false;
let seconds = 0,
  travel = 0,
  eye = 1.65,
  calls = 0,
  fps = 0;
let hideHint = 0,
  animation = 0,
  captureTime = 0,
  queued = false,
  quiet = 0;

function message(text: string) {
  hint.hidden = false;
  hint.textContent = text;
  clearTimeout(hideHint);
  hideHint = window.setTimeout(() => {
    hint.hidden = true;
  }, 3000);
}
function stop() {
  playing = false;
  cancelAnimationFrame(animation);
  clearTimeout(quiet);
  keys.clear();
  queued = dragging = false;
  hint.hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  panel.hidden = false;
}
function toggle() {
  muted = !muted;
  audio?.enabled(!muted && playing);
  sound.textContent = muted ? "Sound off" : "Sound on";
  if (playing) message(sound.textContent);
}
let failed = false;
function fail(error: unknown) {
  console.error(error);
  failed = true;
  stop();
  audio?.enabled(false);
  heading.textContent = "The street couldn't load";
  enter.disabled = false;
  enter.textContent = "Reload";
  enter.onclick = () => location.reload();
  sound.hidden = reset.hidden = change.hidden = roster.hidden = true;
  brief.textContent = "Check that your browser supports WebGL 2 and hardware acceleration.";
  controls.textContent = "";
}

async function main() {
  const scene = await corner(canvas);
  if (failed) return;
  const hud = display(document.querySelector<HTMLCanvasElement>("#hud")!, scene.camera);
  const requested = location.hash.slice(1);
  function create(mode: Mode) {
    return round(scene.blocks, mode, (cue, pos) => {
      if (!muted) audio?.cue(cue, pos);
    });
  }
  let game = create(Object.hasOwn(modes, requested) ? (requested as Mode) : "all");
  let p = game.p;
  function menu(paused = false) {
    const { tour, stats } = game,
      result = stats.result;
    const count = game.crewCount() + " crew  ·  " + game.remaining() + " opponents";
    status.textContent = tour ? "Free Walk   /   Orion district" : "Shooting mode   /   " + count;
    heading.textContent = result
      ? result === "Escape"
        ? "Escaped at the pier"
        : result
      : paused
        ? tour
          ? "Walk paused"
          : "Match paused"
        : "Midnight on Mercer";
    brief.textContent = result
      ? Math.floor(seconds / 60) +
        ":" +
        String(Math.floor(seconds % 60)).padStart(2, "0") +
        "   ·   " +
        stats.outs +
        " opponents down   ·   " +
        stats.tagged +
        " hits from " +
        stats.fired +
        " shots   ·   " +
        Math.ceil(p.hp) +
        " HP"
      : tour
        ? "Explore Mercer Street, Lantern Market, Orion Station and Starlight Pier."
        : "Defeat all opponents or reach the green exit at Starlight Pier.";
    controls.textContent =
      (tour ? "" : "Click or J to fire   ·   Auto reload   ·   ") +
      "WASD move   ·   Mouse or arrows look   ·   Shift run   ·   Space jump   ·   F fullscreen   ·   M sound   ·   Esc pause";
    enter.textContent = result
      ? "Play again"
      : paused
        ? "Resume"
        : tour
          ? "Enter street"
          : "Start shooting";
    enter.disabled = false;
    sound.hidden = change.hidden = false;
    reset.hidden = !paused || !!result;
    reset.textContent = tour ? "Return to start" : "Restart match";
    change.textContent = tour ? "Shooting mode" : "Free Walk";
    roster.hidden = tour || (paused && !result);
    if (!tour) roster.value = game.mode;
    panel.hidden = false;
  }
  const held = (code: string) => Number(keys.has(code));
  function look(dx: number, dy: number) {
    p.yaw += dx;
    p.pitch = Math.max(-1.36, Math.min(1.36, p.pitch - dy));
  }
  function move(dt: number) {
    seconds += dt;
    look(
      (held("ArrowRight") - held("ArrowLeft")) * dt * 1.71,
      (held("ArrowDown") - held("ArrowUp")) * dt * 1.39,
    );
    const forward = held("KeyW") - held("KeyS"),
      right = held("KeyD") - held("KeyA");
    const speed =
      ((held("ShiftLeft") || held("ShiftRight") ? (game.tour ? 5 : 6) : game.tour ? 2.66 : 3.65) * dt) /
      Math.max(1, Math.hypot(forward, right));
    const sin = Math.sin(p.yaw),
      cos = Math.cos(p.yaw),
      x = p.x,
      z = p.z;
    const dx = speed * (sin * forward + cos * right),
      dz = speed * (sin * right - cos * forward);
    if (dx && clear(game.obstacles, x + dx, z)) p.x += dx;
    if (dz && clear(game.obstacles, p.x, z + dz)) p.z += dz;
    p.vy -= 14.5 * dt;
    p.jump = Math.max(0, p.jump + p.vy * dt);
    if (!p.jump) p.vy = 0;
    travel += Math.hypot(p.x - x, p.z - z);
    eye += (1.65 + height(p.x, p.z) - eye) * Math.min(1, dt * 22);
    game.tick(dt, queued || keys.has("Fire") || keys.has("KeyJ"));
    queued = false;
  }
  function draw() {
    const bob = reduced || p.jump ? 0 : Math.sin(travel * 3.46) * 0.017;
    calls = scene.draw(p.x, eye + p.jump + bob, p.z, p.yaw, p.pitch, seconds, game, travel);
    hud(game, playing && !game.stats.result);
  }
  function pause() {
    if (!playing) return;
    stop();
    audio?.enabled(false);
    hud(game, false);
    menu(true);
    enter.focus();
  }
  function advance(ms: number) {
    if (!playing || !Number.isFinite(ms) || ms < 0) return;
    const before = travel;
    const steps = Math.ceil(ms / 12);
    for (let i = 0; i < steps && !game.stats.result; i++) move(ms / 1000 / steps);
    if (!muted) {
      audio?.update(
        p.x,
        p.z,
        p.yaw,
        p.jump ? 0 : travel - before,
        inStore(p.x, p.z),
        sheltered(p.x, p.z),
      );
      audio?.intensity(
        game.tour || game.stats.result ? 0 : seconds - game.stats.hurt < 3 || p.delay > 0 ? 0.32 : 0.17,
      );
    }
    draw();
    if (game.stats.result) {
      stop();
      menu();
      enter.focus();
      quiet = window.setTimeout(() => audio?.enabled(false), 1380);
    }
  }
  let last = 0,
    frames = 0,
    sample = 0;
  function frame(now: number) {
    if (!playing) return;
    advance(Math.max(0, Math.min(now - last, 90)));
    last = now;
    frames++;
    if (now - sample >= 950) {
      fps = Math.round((frames * 1000) / (now - sample));
      frames = 0;
      sample = now;
    }
    if (playing) animation = requestAnimationFrame(frame);
  }
  function select(mode: Mode) {
    stop();
    audio?.enabled(false);
    game = create(mode);
    p = game.p;
    eye = 1.65;
    travel = seconds = fps = 0;
    draw();
    menu();
  }
  function start() {
    if (playing || failed) return;
    if (game.stats.result) select(game.mode);
    playing = true;
    panel.hidden = true;
    canvas.focus();
    try {
      audio ??= ambience();
      audio.enabled(!muted);
    } catch {
      message("Audio unavailable");
    }
    const fallback = () => {
      if (playing)
        message(
          game.tour ? "Drag to look or use the arrow keys" : "Right-drag to look or use the arrow keys",
        );
    };
    try {
      canvas.requestPointerLock().catch(fallback);
    } catch {
      fallback();
    }
    frames = 0;
    last = sample = performance.now();
    animation = requestAnimationFrame(frame);
  }
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (!playing) return;
    if (e.button === 0 && !game.tour) {
      queued = true;
      keys.add("Fire");
    }
    if (e.button === 2 || game.tour) dragging = true;
  };
  window.onpointerup = (e) => {
    if (e.button === 0) keys.delete("Fire");
    if (e.button === 2 || game.tour) dragging = false;
  };
  window.onpointercancel = () => {
    keys.delete("Fire");
    dragging = false;
  };
  window.onmousemove = (e) => {
    if (!playing) return;
    if (document.pointerLockElement === canvas) {
      if (performance.now() - captureTime < 120) return;
    } else if (!dragging) return;
    look(e.movementX * 0.0022, e.movementY * 0.0022);
  };
  document.onpointerlockchange = () => {
    if (!document.pointerLockElement) pause();
    else if (!playing) document.exitPointerLock();
    else captureTime = performance.now();
  };
  window.onblur = pause;
  document.onvisibilitychange = () => {
    if (document.hidden) pause();
  };
  window.onkeydown = (e) => {
    if (!playing || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === "Escape") pause();
    if (e.code === "KeyJ") queued = true;
    if (e.code === "Space" && !p.jump) p.vy = 4.4;
    if (e.code === "KeyM") toggle();
    if (e.code === "KeyF") {
      const fullscreen = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
      fullscreen.catch(() => message("Fullscreen unavailable"));
    }
  };
  window.onkeyup = (e) => keys.delete(e.code);
  window.onresize = () => {
    if (!playing && !failed) draw();
  };
  enter.onclick = start;
  sound.onclick = toggle;
  reset.onclick = () => {
    select(game.mode);
    start();
  };
  roster.onchange = () => select(roster.value as Mode);
  change.onclick = () => {
    select(game.tour ? (roster.value as Mode) : "walk");
    start();
  };
  Object.assign(window, {
    advanceTime: advance,
    render_game_to_text: () =>
      JSON.stringify({
        mode: game.tour ? "free walk" : "shooting",
        lineup: game.mode,
        playing,
        muted,
        axes: "+X east, -Z north, clockwise yaw in radians",
        p,
        shop: inStore(p.x, p.z),
        sheltered: sheltered(p.x, p.z),
        entrance: [11.25, -7.6],
        bounds,
        lanternMarket: [10.2, lanternZ - 7.6],
        station: [50, -7.6],
        exit: game.tour ? null : exit,
        crew: game.crewCount(),
        foes: game.remaining(),
        stats: game.stats,
        actors: game.actors.map(({ id, name, faction, x, z, hp, ally }) => ({
          id,
          name,
          faction,
          x,
          z,
          hp,
          ally,
        })),
        seconds,
        calls,
        fps,
        blocks: game.obstacles,
      }),
  });
  draw();
  menu();
}
canvas.addEventListener("webglcontextlost", () => fail("WebGL context lost"));
main().catch(fail);
