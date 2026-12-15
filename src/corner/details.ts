import { type World, group, paint, print, quarter, random, curb, crossings } from "./world";
import { label } from "./deli";

function alley(w: World) {
  const end = group(w.build, 19.89, curb, -18.48, -quarter);
  w.solid(end, 0, 2.12, 0, 3.18, 4.24, 0.28, w.brick);
  w.box(end, 0, 1.32, 0.18, 2.16, 2.62, 0.12, 0x142229);
  for (let i = 0; i < 26; i++) w.box(end, 0, 0.16 + i * 0.091, 0.265, 2.05, 0.08, 0.07, 0x424640);
  w.panel(end, 0, 1.34, 0.304, 0.92, 0.54, label("DELIVERIES", "#172024", "#f0c978", 3, 0.39));
  const wall = group(w.build, 0, curb, -20);
  const paper = print(
    paint(1024, 512, (c) => {
      const rand = random(435);
      const ink = ["#c1ae88", "#6c3d29", "#211e25", "#af8939"];
      c.fillStyle = "#333633";
      c.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 31; i++) {
        c.save();
        c.translate(rand() * 1156 - 140, rand() * 573 - 150);
        c.rotate(rand() * 0.23 - 0.08);
        c.fillStyle = ink[i % 4];
        c.fillRect(0, 0, 138, 206);
        c.fillStyle = i % 4 === 2 ? "#9b9b88" : "#1e1e1a";
        c.textAlign = "center";
        c.font = "bold 38px Arial";
        c.fillText(["MIDNITE", "ON AIR", "BLUES", "LOST"][i % 4], 69, 45, 129);
        c.beginPath();
        c.arc(69, 105, rand() * 31 + 16, 0, Math.PI * 2);
        c.fill();
        for (let j = 0; j < 5; j++) c.fillRect(9, 156 + j * 8, 119 * rand(), 3);
        c.restore();
      }
      for (let i = 0; i < 50000; i++) {
        c.fillStyle = rand() < 0.5 ? "#ffd3b133" : "#0b121544";
        c.fillRect(rand() * 1024, rand() * 512, rand() * 5, rand() * 5);
      }
    }),
    0.16,
  );
  w.panel(wall, 10.32, 1.62, 0.032, 4.52, 1.89, paper);
  for (let i = 0; i < 4; i++) {
    const vent = group(wall, 14.13 + i * 1.47, 2.07, 0.28);
    w.box(vent, 0, 0, 0, 1.12, 0.81, 0.6, 0x564f44);
    w.pole(vent, 0, 0, 0.328, 0.34, 0.08, 0x192225).rotation.x = quarter;
    for (let j = -6; j <= 6; j++) w.box(vent, 0, j * 0.049, 0.385, 0.72, 0.014, 0.039, w.trim);
    w.box(vent, 0.425, 0, 0.32, 0.17, 0.68, 0.03, 0x857e70);
    w.wire(
      vent,
      [
        [0.62, 1.21, -0.19],
        [0.56, -0.21, 0.04],
        [0.43, -0.65, 0],
        [0.36, -0.72, -0.21],
      ],
      0.024,
    );
  }
  for (const x of [8.17, 13.34, 19.1]) w.pole(wall, x, 3.81, 0.137, 0.079, 7.65, w.trim);
  for (let i = 0; i < 4; i++)
    w.wire(
      wall,
      [
        [8.1, 4.8, 0.22],
        [10.05, 4.12 + i * 0.147, 1.78],
        [12.4, 4.95, 2.98],
      ],
      0.016,
    );
  for (const n of [0, 1]) {
    const side = group(w.build, 7.94 + n * 0.11, 0, -16.99, Math.PI);
    w.pole(side, 0, 4.18, 0.22, 0.05, 7.8, w.trim);
    w.wire(
      side,
      [
        [0, 0.36, 0.22],
        [0, 0.21, 0.29],
        [0, 0.2, 0.39],
      ],
      0.056,
      w.trim,
    );
  }
}
function drains(w: World, centerX: number, centerZ: number) {
  for (let i = 0; i < 4; i++) {
    const corner = group(w.build, centerX, 0, centerZ, i * quarter);
    for (const offset of [-7.75, -16.78]) {
      const grate = group(corner, 4.61, 0.009, offset);
      w.box(grate, 0, 0, 0, 0.36, 0.017, 0.88, w.trim);
      for (let k = 0; k < 13; k++)
        w.box(grate, 0, 0.012, k * 0.063 - 0.379, 0.29, 0.019, 0.038, 0x0b1012);
      for (const end of [-1, 1]) w.box(grate, 0, 0.014, 0.19 * end, 0.33, 0.021, 0.015, 0x5e6261);
    }
    for (const x of [-5.72, 5.72]) {
      const tactile = group(corner, x, curb + 0.007, -5.13);
      w.box(tactile, 0, 0, 0, 1.58, 0.012, 0.53, 0x8b6a38);
      for (let k = 0; k < 19; k++)
        for (let j = 0; j < 6; j++) {
          w.box(tactile, k * 0.081 - 0.727, 0.01, j * 0.082 - 0.21, 0.028, 0.011, 0.028, 0xaba165);
        }
    }
  }
}
function cornerStand(w: World) {
  const sign = group(w.build, 13.07, curb, -6.47, -0.54);
  w.block(13.07, -6.47, 0.71, 0.71);
  for (const side of [-1, 1]) {
    const board = group(sign, 0, 0.55, side * 0.122, side < 0 ? Math.PI : 0);
    board.rotation.x = -0.204;
    w.box(board, 0, 0.057, 0, 0.64, 0.93, 0.054, 0x76533a);
    for (const x of [-0.32, 0.32]) w.box(board, x, 0, 0, 0.043, 1.087, 0.079, 0x9c734a);
    w.panel(
      board,
      0,
      0.054,
      0.032,
      0.571,
      0.848,
      print(
        paint(384, 540, (c) => {
          c.fillStyle = "#142320";
          c.fillRect(0, 0, 384, 540);
          c.strokeStyle = "#d8cd96";
          c.lineWidth = 5;
          c.strokeRect(13, 13, 358, 514);
          c.textAlign = "center";
          c.fillStyle = "#f9edd3";
          c.font = "italic bold 68px Georgia";
          c.fillText("Hot coffee", 192, 107, 322);
          c.fillStyle = "#ceb279";
          c.font = "bold 29px Arial";
          c.fillText("FRESH ALL NIGHT", 192, 166);
          c.beginPath();
          c.arc(267, 292, 38, 0, Math.PI * 2);
          c.stroke();
          c.fillStyle = "#f9edd3";
          c.beginPath();
          c.roundRect(121, 237, 149, 129, [8, 8, 51, 51]);
          c.fill();
          c.fillRect(98, 371, 183, 8);
          c.font = "bold 89px Georgia";
          c.fillText("$1.50", 192, 479);
        }),
        0.91,
      ),
    );
  }
}
export function details(w: World) {
  alley(w);
  for (const { x, z } of crossings) drains(w, x, z);
  cornerStand(w);
  const rng = random(88);
  for (let i = 0; i < 112; i++) {
    const x = (rng() - 0.5) * 35,
      z = (4.16 + rng() * 0.52) * (i % 2 ? 1 : -1);
    const leaf = group(w.build, x, 0.012, z, rng() * Math.PI);
    const size = rng() * 0.068 + 0.049;
    const color = [0x734523, 0xb17332, 0x765733, 0x463a21][i % 4];
    for (const side of [-1, 1]) {
      w.box(leaf, side * size * 0.21, 0, 0, size * 0.46, 0.006, size * 1.22, color).rotation.z =
        side * 0.16;
    }
  }
}
