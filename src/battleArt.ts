type Point = [number, number];
function runner(
  ctx: CanvasRenderingContext2D,
  t: number,
  x: number,
  y: number,
  size: number,
  coat: string,
) {
  const c = ctx;
  c.save();
  c.translate(x, y - Math.abs(Math.sin(t)) * 5 * size);
  c.scale(size, size);
  const point = (p: Point, angle: number, len: number): Point => [
    p[0] + Math.sin(angle) * len,
    p[1] + Math.cos(angle) * len,
  ];
  function line(a: Point, b: Point, w: number, color: string) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  }
  const hip: Point = [0, 0],
    shoulder: Point = [12, -44];
  for (let side of [-1, 1]) {
    const phase = t + (side === 1 ? 0 : Math.PI),
      s = Math.sin(phase),
      v = Math.cos(phase),
      color = side === 1 ? "#16212f" : "#0b111b";
    const knee = point(hip, 0.32 + s * 0.87, 38),
      foot = point(knee, -0.52 + 0.92 * s + 0.58 * v, 39);
    line(hip, knee, 16, color);
    line(knee, foot, 11, color);
    line(foot, [foot[0] + 13, foot[1] - 2], 9, "#080e16");
    if (side === 1) {
      line(hip, shoulder, 33, coat);
      line([18, -51], [21, -65], 14, "#231b1c");
      c.fillStyle = "#bc8467";
      c.beginPath();
      c.ellipse(22, -68, 12, 15, 0.2, 0, Math.PI * 2);
      c.fill();
      line([10, -67], [16, -78], 15, "#141519");
      line([16, -78], [31, -78], 10, "#141519");
    }
    const elbow = point(shoulder, -0.4 - 0.9 * s, 28),
      hand = point(elbow, 1.22 - 0.9 * s, 27);
    line(shoulder, elbow, 12, coat);
    line(elbow, hand, 10, coat);
    line(hand, [hand[0] + 2, hand[1] - 1], 10, "#cb9370");
  }
  c.restore();
}

function chase(
  ctx: CanvasRenderingContext2D,
  t: number,
  count: number,
  result?: { progress: number; escaped: boolean },
) {
  const f = result?.progress ?? 0;
  ctx.fillStyle = "#0a1a29";
  ctx.fillRect(0, 0, 1250, 470);
  for (let j = 0; j < 2; j++) {
    const w = 110 + j * 40;
    for (let i = 0; i < 15; i++) {
      const x = ((i * w - ((t * (120 + 260 * j)) % (15 * w)) + 15 * w) % (15 * w)) - w,
        y = 80 + j * 60 + ((i * 177) % 135);
      ctx.fillStyle = j ? "#0a121d" : "#1b3442";
      ctx.fillRect(x, y, w - 4, 405 - y);
      for (let k = 0; k < 20; k++) {
        ctx.fillStyle = k % 3 ? "#93c4ca40" : "#ffbb675e";
        ctx.fillRect(x + 12 + (k % 4) * 24, y + 12 + Math.floor(k / 4) * 25, 10, 14);
      }
    }
  }
  ctx.fillStyle = "#233e4a";
  ctx.fillRect(0, 375, 1250, 95);
  for (let j = 0; j < 70; j++) {
    ctx.fillStyle = j % 3 ? "#78d7e539" : "#f8b57062";
    ctx.fillRect(((j * 311 + 2500 - ((990 * t) % 1400)) % 1400) - 100, 378 + ((j * 43) % 91), 40 + j, 3);
  }
  const columns = Math.min(6, count);
  const x = 500 + columns * 55 + (result?.escaped ? f ** 2 * 1340 : -f * 220);
  const coats = ["#156463", "#324158", "#514965", "#635547", "#555d6e", "#76523a"];
  for (let i = count - 1; i >= 0; i--) {
    const row = Math.floor(i / 6);
    runner(
      ctx,
      t * (15 + row) + i,
      x - 85 * (1 + (i % 6)) + row * 32,
      330 - row * 37,
      1.04 - row * 0.14,
      coats[i % 6],
    );
  }
  runner(ctx, t * 16, x, 330, 1.14, "#983c3d");
}

import type { Encounter, turnEffects } from "./engine";
const costumes = [
  4, 3, 0, 8, 0, 1, 9, 5, 2, 6, 9, 10, 2, 4, 10, 0, 1, 7, 8, 3, 2, 10, 9, 3, 2, 8, 7, 5, 4, 3, 9, 6, 11,
  7, 8, 2, 3, 0, 1, 11, 6, 4, 8, 7, 1,
];
const scene = new Image(),
  cast = new Image();
scene.src = "./images/duels.webp";
cast.src = "./images/lineup.webp";
const rows = { collector: 0, police: 1, gang: 2 };
const extra = { collector: 14, police: 12, gang: 16 };
export type Playback = ReturnType<typeof turnEffects> & {
  counter: boolean;
  duration: number;
  reduced: boolean;
};
export function paintBattle(
  canvas: HTMLCanvasElement,
  kind: Encounter["kind"],
  standing: number,
  portraits: number[],
  play?: Playback,
  selectedPortrait?: number,
  running = false,
) {
  const ctx = canvas.getContext("2d")!;
  const bg = document.createElement("canvas");
  bg.width = 1250;
  bg.height = 470;
  const c = bg.getContext("2d")!;
  const still =
    document.documentElement.classList.contains("reduced") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0,
    stopped = false;
  function actor(id: number, x: number, y: number, h: number, highlight = false, variant = 0) {
    const w = h * 0.5;
    c.save();
    c.translate(x, y);
    c.fillStyle = "#02060bb0";
    c.beginPath();
    c.ellipse(0, 0, w * 0.42, h * 0.026, 0, 0, Math.PI * 2);
    c.fill();
    if (highlight) {
      c.strokeStyle = "#6affda";
      c.shadowColor = "#3cffe3";
      c.shadowBlur = 18;
      c.lineWidth = 5;
      c.stroke();
    }
    if (variant)
      c.filter =
        "brightness(" + (variant % 2 ? 0.79 : 1.16) + ") saturate(" + (variant % 2 ? 0.65 : 1.15) + ")";
    c.drawImage(cast, (id % 6) * 209, Math.floor(id / 6) * 418, 209, 416, -w / 2, -h, w, h);
    c.restore();
  }
  let impactX = 956,
    impactY = 222;
  function assemble() {
    if (stopped || !scene.naturalWidth || !cast.naturalWidth) return;
    c.drawImage(scene, 0, rows[kind] * 418, 1254, 416, 0, 0, 1250, 470);
    // Depth rows keep both leads visible as larger parties fill the street.
    for (let i = 0; i < standing - 1; i++) {
      const [x, y, h] = [
        [140, 408, 339],
        [435, 395, 312],
        [60, 450, 361],
        [520, 438, 340],
      ][i];
      actor(extra[kind] + (i % 2), x, y, h, false, Math.floor(i / 2));
    }
    const slots =
      portraits.length <= 4
        ? [
            [1110, 412, 345],
            [809, 395, 320],
            [1193, 450, 375],
            [711, 442, 363],
          ]
        : [
            [1102, 336, 270],
            [815, 330, 271],
            [1200, 337, 270],
            [717, 331, 258],
            [630, 333, 270],
            [1155, 383, 277],
            [767, 379, 280],
            [1057, 387, 285],
            [666, 381, 273],
            [864, 387, 285],
            [1195, 459, 306],
            [720, 451, 300],
            [1104, 451, 298],
            [619, 454, 301],
            [817, 456, 304],
          ];
    portraits.forEach((portrait, i) => {
      const [x, y, h] = slots[i];
      const duplicates = portraits.slice(0, i).filter((p) => costumes[p] === costumes[portrait]).length;
      actor(costumes[portrait], x, y, h, portrait === selectedPortrait, duplicates);
    });
    const selected = portraits.findIndex((p) => p === selectedPortrait);
    if (selected >= 0) {
      const [x, y, h] = slots[selected];
      impactX = x;
      impactY = y - h * 0.56;
      c.save();
      c.translate(x, y - h - 8);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-16, -22);
      c.lineTo(16, -22);
      c.closePath();
      c.fillStyle = "#70ffdc";
      c.fill();
      c.strokeStyle = "#152e2d";
      c.lineWidth = 3;
      c.stroke();
      c.restore();
    }
    ctx.drawImage(bg, 0, 0);
  }
  const start = performance.now();
  function draw(now: number) {
    if (stopped) return;
    const f = play ? Math.min(1, (now - start) / play.duration) : 0;
    ctx.drawImage(bg, 0, 0);
    if (running) chase(ctx, now / 1000, portraits.length);
    else if (play?.counter) {
      const color = "#ff7058";
      const reach = Math.min(1, f / 0.34);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
      ctx.globalAlpha = Math.max(0, 1 - f * 1.9);
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(301, 222);
      ctx.lineTo(301 + (impactX - 301) * reach, 222 + (impactY - 222) * reach);
      ctx.stroke();
      if (reach === 1) {
        const progress = (f - 0.34) / 0.66;
        ctx.translate(impactX, impactY);
        ctx.globalAlpha = Math.max(0, 1 - progress);
        for (let i = 0; i < 16; i++) {
          ctx.rotate(Math.PI / 8);
          ctx.beginPath();
          const radius = 30 + progress * 105;
          ctx.moveTo(radius, 0);
          ctx.lineTo(radius + (i % 2 ? 25 : 58), 0);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 62 + progress * 93, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = Math.min(1, 3 * (1 - progress));
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.font = "bold 64px system-ui";
        ctx.fillText("−" + play.damage, 0, 8 - 76 * progress);
      }
      ctx.restore();
    } else if (play?.move === "Run")
      chase(ctx, now / 1000, portraits.length, { progress: f, escaped: play.escaped });
    else if (play && (play.hit || play.move === "Recover")) {
      const heal = play.move === "Recover";
      const x = heal ? 956 : 289;
      ctx.save();
      ctx.globalAlpha = Math.sin(f * Math.PI);
      ctx.strokeStyle = heal ? "#6effcb" : play.critical ? "#ffda58" : "#ffdb8c";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 7;
      for (let i = 0; i < 13; i++) {
        const a = (i * 2 * Math.PI) / 13;
        const r = 40 + (play.critical ? 172 : 95) * f;
        ctx.beginPath();
        if (heal) {
          const y = 406 - f * 300 - i * 6,
            px = x + Math.cos(a) * 85;
          ctx.moveTo(px - 10, y);
          ctx.lineTo(px + 10, y);
          ctx.moveTo(px, y - 10);
          ctx.lineTo(px, y + 10);
        } else {
          ctx.moveTo(x + r * Math.cos(a), 220 + r * Math.sin(a));
          ctx.lineTo(x + 1.5 * r * Math.cos(a), 220 + 1.5 * r * Math.sin(a));
        }
        ctx.stroke();
      }
      if (!heal) {
        ctx.font = play.critical ? "900 84px system-ui" : "bold 64px system-ui";
        ctx.textAlign = "center";
        ctx.fillStyle = play.critical ? "#fff1a6" : "#fff";
        ctx.fillText("−" + play.hit, x, 247 - 93 * f);
      }
      ctx.restore();
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#c5e9ff54";
    ctx.beginPath();
    for (let i = 0; i < 170; i++) {
      const y = ((i * 89 + now * (0.35 + (i % 4) * 0.08)) % 510) - 30,
        x = ((i * 637) % 1350) - y * 0.17;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 18);
    }
    ctx.stroke();
    frame = requestAnimationFrame(draw);
  }
  scene.addEventListener("load", assemble);
  cast.addEventListener("load", assemble);
  assemble();
  if (!still) frame = requestAnimationFrame(draw);
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    scene.removeEventListener("load", assemble);
    cast.removeEventListener("load", assemble);
  };
}
