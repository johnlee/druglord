import { corner } from "./render";
import { bounds, height, inStore, lanternZ, sheltered } from "./world";
import { ambience } from "./sound";

const canvas = document.querySelector("canvas")!;
const panel = document.querySelector("section")!;
const heading = document.querySelector("h1")!;
const enter = document.querySelector<HTMLButtonElement>("#enter")!;
const sound = document.querySelector<HTMLButtonElement>("#sound")!;
const reset = document.querySelector<HTMLButtonElement>("#reset")!;
const hint = document.querySelector("aside")!;
const spawn = { x: 0.16, z: 4.64, yaw: 0.57, pitch: 0.095, jump: 0, vy: 0 };
const p = { ...spawn };
const keys = new Set<string>();
const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
let audio: ReturnType<typeof ambience> | undefined;
let muted = false,
  playing = false,
  dragging = false;
let seconds = 0,
  distance = 0,
  eye = 1.65,
  calls = 0,
  fps = 0;
let hideHint = 0,
  animation = 0,
  captureTime = 0;

function message(text: string) {
  hint.hidden = false;
  hint.textContent = text;
  clearTimeout(hideHint);
  hideHint = window.setTimeout(() => {
    hint.hidden = true;
  }, 3400);
}
function pause() {
  if (!playing) return;
  playing = false;
  cancelAnimationFrame(animation);
  audio?.enabled(false);
  keys.clear();
  dragging = false;
  hint.hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  heading.textContent = "Walk paused";
  reset.hidden = panel.hidden = false;
  enter.textContent = "Resume";
  enter.focus();
}
function toggle() {
  muted = !muted;
  audio?.enabled(!muted && playing);
  sound.textContent = muted ? "Sound off" : "Sound on";
  if (playing) message(sound.textContent);
}
function failed(error: unknown) {
  console.error(error);
  pause();
  panel.hidden = false;
  heading.textContent = "The street couldn't load";
  enter.disabled = false;
  enter.textContent = "Reload";
  enter.onclick = () => location.reload();
  sound.hidden = reset.hidden = true;
  const p = document.querySelector("p")!;
  p.textContent = "Check that your browser supports WebGL 2 and hardware acceleration.";
  p.hidden = false;
}

async function main() {
  const scene = await corner(canvas);
  function clear(x: number, z: number) {
    return (
      x >= bounds.west &&
      x <= bounds.east &&
      z >= bounds.north &&
      z <= bounds.south &&
      scene.blocks.every(
        ([cx, cz, w, d]) => Math.abs(x - cx) > w * 0.5 + 0.285 || Math.abs(z - cz) > d * 0.5 + 0.285,
      )
    );
  }
  const key = (name: string) => Number(keys.has(name));
  function look(dx: number, dy: number) {
    p.yaw += dx;
    p.pitch = Math.max(-1.36, Math.min(1.36, p.pitch - dy));
  }
  function move(dt: number) {
    seconds += dt;
    look(
      (key("ArrowRight") - key("ArrowLeft")) * dt * 1.71,
      (key("ArrowDown") - key("ArrowUp")) * dt * 1.39,
    );
    const forward = key("KeyW") - key("KeyS"),
      right = key("KeyD") - key("KeyA");
    const speed =
      ((key("ShiftLeft") || key("ShiftRight") ? 5 : 2.66) * dt) /
      Math.max(1, Math.hypot(forward, right));
    const sin = Math.sin(p.yaw),
      cos = Math.cos(p.yaw);
    const x = p.x,
      z = p.z;
    const dx = speed * (sin * forward + cos * right),
      dz = speed * (sin * right - cos * forward);
    if (clear(x + dx, z)) p.x += dx;
    if (clear(p.x, z + dz)) p.z += dz;
    p.vy -= 14.5 * dt;
    p.jump = Math.max(0, p.jump + p.vy * dt);
    if (!p.jump) p.vy = 0;
    distance += Math.hypot(p.x - x, p.z - z);
    eye += (1.65 + height(p.x, p.z) - eye) * Math.min(1, dt * 22);
  }
  function draw() {
    const bob = reduced || p.jump ? 0 : Math.sin(distance * 3.46) * 0.017;
    calls = scene.draw(p.x, eye + p.jump + bob, p.z, p.yaw, p.pitch, seconds);
  }
  function advance(ms: number) {
    if (!playing || !Number.isFinite(ms) || ms < 0) return;
    const start = distance;
    const n = Math.ceil(ms / 12);
    for (let i = 0; i < n; i++) move(ms / 1000 / n);
    if (!muted)
      audio?.update(
        p.x,
        p.z,
        p.yaw,
        p.jump ? 0 : distance - start,
        inStore(p.x, p.z),
        sheltered(p.x, p.z),
      );
    draw();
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
    animation = requestAnimationFrame(frame);
  }
  function start() {
    if (playing) return;
    playing = true;
    panel.hidden = true;
    canvas.focus();
    try {
      audio ??= ambience();
      audio.enabled(!muted);
    } catch {
      message("Audio unavailable");
    }
    try {
      canvas.requestPointerLock().catch(() => {
        if (playing) message("Drag to look or use the arrow keys");
      });
    } catch {
      message("Drag to look or use the arrow keys");
    }
    frames = 0;
    last = sample = performance.now();
    animation = requestAnimationFrame(frame);
  }
  canvas.onpointerdown = () => {
    dragging = true;
  };
  window.onpointerup = () => {
    dragging = false;
  };
  window.onmousemove = (e) => {
    if (!playing) return;
    // Some browsers send a synthetic cursor recenter when entering pointer lock.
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
    if (!playing) draw();
  };
  enter.onclick = start;
  sound.onclick = toggle;
  reset.onclick = () => {
    Object.assign(p, spawn);
    eye = 1.65;
    distance = 0;
    draw();
    start();
  };
  Object.assign(window, {
    advanceTime: advance,
    render_game_to_text: () =>
      JSON.stringify({
        mode: "free walk",
        playing,
        muted,
        axes: "+X east, -Z north, clockwise yaw in radians",
        p,
        shop: inStore(p.x, p.z),
        sheltered: sheltered(p.x, p.z),
        entrance: [11.25, -7.6],
        bounds,
        lanternMarket: [10.2, lanternZ - 7.6],
        seconds,
        calls,
        fps,
        blocks: scene.blocks,
      }),
  });
  draw();
  enter.disabled = false;
  enter.textContent = "Enter street";
  sound.hidden = false;
  document.querySelector("p")!.hidden = false;
}
canvas.addEventListener("webglcontextlost", () => failed("WebGL context lost"));
main().catch(failed);
