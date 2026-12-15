import * as T from "three";
import { type Round, exit } from "./round";
import { distance } from "./routes";
import { height } from "./world";

const mint = "#94d9f3",
  rose = "#ff735a",
  cream = "#fff3d6",
  green = "#abdc87",
  gold = "#efc482";
export function display(canvas: HTMLCanvasElement, camera: T.Camera) {
  const c = canvas.getContext("2d")!;
  let w = 0,
    h = 0,
    scale = 0;
  const project = new T.Vector3(),
    front = new T.Vector3();
  const map = document.createElement("canvas");
  map.width = map.height = 320;
  let last: Round | undefined;
  function chart(game: Round) {
    const ctx = map.getContext("2d")!;
    ctx.fillStyle = "#071522";
    ctx.fillRect(0, 0, 320, 320);
    ctx.fillStyle = "#243a4b";
    for (const i of [80, 240]) {
      ctx.fillRect(i - 28, 0, 56, 320);
      ctx.fillRect(0, i - 28, 320, 56);
    }
    ctx.fillStyle = "#416071";
    for (const [x, z, width, depth] of game.obstacles)
      ctx.fillRect(4 * (x + 20 - width / 2), 4 * (z + 60 - depth / 2), 4 * width, 4 * depth);
    last = game;
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    color = cream,
    align: CanvasTextAlign = "left",
    bold = 700,
  ) {
    c.fillStyle = color;
    c.font = bold + " " + size + "px system-ui, sans-serif";
    c.textAlign = align;
    c.fillText(text, x, y);
  }
  function panel(x: number, y: number, width: number, depth: number) {
    c.fillStyle = "rgba(17,14,13,.83)";
    c.strokeStyle = "#d2f4ff47";
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(x, y, width, depth, 3);
    c.fill();
    c.stroke();
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function diamond(x: number, y: number, r: number, color: string) {
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 4);
    c.fillStyle = color;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.restore();
  }
  function arrow(x: number, y: number, angle: number, r: number, color: string) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -r);
    c.lineTo(r * 0.74, 0.78 * r);
    c.lineTo(0, r * 0.41);
    c.lineTo(-r * 0.74, 0.78 * r);
    c.closePath();
    c.fill();
    c.restore();
  }
  return (game: Round, show: boolean, labelsOnly = false) => {
    canvas.hidden = !show || game.tour;
    if (canvas.hidden) return;
    if (game !== last) chart(game);
    const ratio = Math.min(2, devicePixelRatio);
    const ui = Math.min(1.25, Math.max(0.64, Math.min(innerWidth / 1280, innerHeight / 780)));
    if (w !== innerWidth / ui || h !== innerHeight / ui || scale !== ui * ratio) {
      w = innerWidth / ui;
      h = innerHeight / ui;
      scale = ui * ratio;
      canvas.width = innerWidth * ratio;
      canvas.height = innerHeight * ratio;
      c.setTransform(scale, 0, 0, scale, 0, 0);
    }
    c.clearRect(0, 0, w, h);
    const { p, stats, actors } = game,
      t = stats.time,
      cx = w * 0.5,
      cy = h * 0.5;
    const hurt = 1 - (t - stats.hurt) * 2;
    if (hurt > 0) {
      c.save();
      c.translate(cx, cy);
      c.rotate(stats.source - p.yaw);
      c.globalAlpha = hurt;
      c.strokeStyle = rose;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, 0, 85, -1.91, -1.22);
      c.stroke();
      c.restore();
      const edge = c.createRadialGradient(cx, cy, h * 0.3, cx, cy, Math.hypot(cx, cy));
      edge.addColorStop(0, "#ff103300");
      edge.addColorStop(1, "rgba(255,18,58," + hurt * 0.56 + ")");
      c.fillStyle = edge;
      c.fillRect(0, 0, w, h);
    }
    camera.getWorldDirection(front);
    const occupied: { x: number; y: number }[] = [];
    for (const a of actors.filter((a) => a.hp).sort((a, b) => distance(a, p) - distance(b, p))) {
      const d = distance(a, p);
      if (d < 0.86 || d > 35) continue;
      project.set(a.x, height(a.x, a.z) + 2.06, a.z);
      if ((a.x - p.x) * front.x + (a.z - p.z) * front.z < 0.4) continue;
      project.project(camera);
      if (Math.abs(project.x) > 1 || Math.abs(project.y) > 1 || !game.visible(p, a)) continue;
      const x = cx + project.x * cx,
        y = cy - project.y * cy - 5,
        col = a.ally ? mint : rose;
      if (occupied.some((b) => Math.abs(b.x - x) < 27 && Math.abs(b.y - y) < 16)) continue;
      const full = d < 16 && !occupied.some((b) => Math.abs(b.x - x) < 107 && Math.abs(b.y - y) < 36);
      occupied.push({ x, y });
      c.save();
      c.shadowColor = "#010818";
      c.shadowBlur = 4;
      if (full) {
        const name = a.ally ? a.name.split(" ")[0] : a.name;
        c.fillStyle = "#0d0e12ad";
        c.fillRect(x - (name.length * 4.3 + 14), y - 22, 28 + name.length * 8.6, 16);
        label((a.ally ? "+  " : "◆  ") + name.toUpperCase(), x, y - 9, 11.5, col, "center", 850);
        c.fillStyle = "#030c17";
        c.fillRect(x - 28, y - 5, 56, 5);
        c.fillStyle = col;
        c.fillRect(x - 27, y - 4, (54 * a.hp) / a.health, 3);
      } else if (a.ally) label("+", x, y, 17, mint, "center");
      else diamond(x, y - 4, 3.7, rose);
      c.restore();
    }
    if (labelsOnly) return;
    const mapSize = w > 800 ? 151 : 112,
      left = 24,
      top = 24;
    panel(left - 4, top - 4, mapSize + 8, mapSize + 8);
    c.save();
    c.translate(left, top);
    c.drawImage(map, 0, 0, mapSize, mapSize);
    const mx = (x: number) => ((x + 20) * mapSize) / 80,
      my = (z: number) => ((z + 60) * mapSize) / 80;
    for (const a of actors)
      if (a.hp) {
        if (a.ally) dot(mx(a.x), my(a.z), 2.35, mint);
        else diamond(mx(a.x), my(a.z), 2.69, rose);
      }
    diamond(mx(exit.x), my(exit.z), 6, green);
    diamond(mx(exit.x), my(exit.z), 3, "#103e2c");
    arrow(mx(p.x), my(p.z), p.yaw, 10, "#04111d");
    arrow(mx(p.x), my(p.z), p.yaw, 8, "#ffffff");
    label("N", mapSize - 8, 14, 10, "#ecfbff", "center");
    c.restore();
    const dir = Math.atan2(exit.x - p.x, p.z - exit.z) - p.yaw;
    const dx = w < 850 ? w - 208 : cx - 92;
    panel(dx, 21, 184, 43);
    arrow(dx + 23, 42, dir, 11, green);
    label("PIER EXIT", dx + 44, 47, 13, green);
    label(Math.ceil(distance(exit, p)) + " m", dx + 166, 48, 16, cream, "right");
    if (w >= 850) {
      panel(w - 230, 21, 208, 43);
      label("+  " + game.crewCount() + " CREW", w - 215, 48, 13, mint);
      label("◆  " + game.remaining() + " FOES", w - 38, 48, 13, rose, "right");
    } else {
      label("+ " + game.crewCount() + "   ◆ " + game.remaining(), w - 26, 88, 15, cream, "right");
    }
    panel(21, h - 92, 237, 68);
    const col = p.hp <= 30 ? rose : p.healing ? green : mint;
    label("+", 35, h - 58, 24, col);
    label(String(Math.ceil(p.hp)), 61, h - 59, 24);
    label(p.healing ? "RECOVERING" : "HEALTH", 241, h - 61, 12, col, "right");
    c.fillStyle = "#465362";
    c.fillRect(37, h - 47, 204, 7);
    c.fillStyle = col;
    c.fillRect(37, h - 47, (204 * p.hp) / game.maxHP, 7);
    panel(w - 220, h - 92, 199, 68);
    label(p.reload ? "RELOADING" : "AMMO", w - 204, h - 61, 13, p.reload ? gold : mint);
    label(p.ammo + " / 6", w - 38, h - 59, 20, cream, "right");
    for (let j = 0; j < 6; j++) {
      c.fillStyle = j < p.ammo ? gold : "#465362";
      c.fillRect(w - 204 + j * 28, h - 47, 24, 7);
    }
    if (p.reload) {
      c.fillStyle = gold;
      c.fillRect(w - 204, h - 47, (1 - p.reload / 1.29) * 164, 7);
    }
    c.save();
    c.translate(cx, cy);
    const hit = stats.hit > t;
    c.shadowColor = "#000";
    c.shadowBlur = 4;
    dot(0, 0, 2.4, hit ? rose : "#fff");
    if (hit) c.rotate(Math.PI / 4);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = hit ? gold : "#ecfff9";
      c.fillRect(7 + p.delay * 11, -1.15, hit ? 10 : 6, 2.3);
      c.rotate(Math.PI / 2);
    }
    if (hit) c.rotate(-Math.PI / 4);
    if (stats.eliminated > t) label("OPPONENT OUT", 0, 53, 12, gold, "center");
    c.restore();
  };
}
