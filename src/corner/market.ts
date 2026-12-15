import * as T from "three";
import { type World, group, paint, print, luminous, quarter, lamp, curb, lanternZ } from "./world";
import { label } from "./deli";

const enamel = 0x123b3b,
  brass = 0x9d6530,
  wood = 0x754328;
const amber = luminous(0xffad42, 3.3),
  ruby = luminous(0xff300b, 3.8);

function lantern(w: World, root: T.Group, x: number, y: number, z: number, gold: boolean) {
  const hook = group(root, x, y, z);
  w.pole(hook, 0, -0.15, 0, 0.012, 0.3, 0x272018);
  w.surface(hook, new T.SphereGeometry(0.215, 16, 12), 0, -0.51, 0, gold ? amber : ruby).scale.y = 1.23;
  for (const sign of [-1, 1]) w.pole(hook, 0, -0.51 + sign * 0.25, 0, 0.113, 0.065, brass);
  for (let i = -3; i <= 3; i++) {
    const r = 0.217 * Math.sqrt(1 - (i * 0.23) ** 2);
    w.pole(hook, 0, -0.51 + i * 0.061, 0, r, 0.012, 0x774024);
  }
  w.pole(hook, 0, -0.875, 0, 0.023, 0.197, 0xcb4015);
}

function gateway(w: World) {
  const bridge = group(w.build, 0, 0, lanternZ + 17.4);
  const post = 5.17;
  for (const side of [-1, 1]) {
    const x = side * post;
    w.solid(bridge, x, 3, 0, 0.31, 6, 0.31, enamel);
    for (const y of [0.38, 1.3, 4.8, 5.14, 5.79]) w.box(bridge, x, y, 0, 0.44, 0.098, 0.44, brass);
    w.pole(bridge, x, 6.42, 0, 0.163, 0.99, amber);
    w.pole(bridge, x, 6.95, 0, 0.23, 0.093, enamel);
    w.box(bridge, x * 0.84, 4.85, 0, 2.57, 0.176, 0.16, enamel).rotation.z = -side * 0.736;
  }
  w.box(bridge, 0, 5.79, 0, 11.56, 0.35, 0.43, enamel);
  w.box(bridge, 0, 5.97, 0, 11.63, 0.071, 0.53, amber);
  w.box(bridge, 0, 5.73, 0, 5.38, 1.03, 0.55, brass);
  for (const side of [-1, 1]) {
    const name = side === 1 ? "L A N T E R N  S T" : "B A Y  S T";
    w.panel(
      bridge,
      0,
      5.73,
      0.289 * side,
      5.26,
      0.93,
      label(name, "#ffdc85", "#082329", 6, 2.6),
    ).rotation.y = side === 1 ? 0 : Math.PI;
  }
  for (const z of [0, -4.4, -8.6]) {
    const high = z === 0 ? 5.41 : 6.86;
    const end = z === 0 ? post : 7.85;
    w.wire(
      bridge,
      [
        [-end, high, z],
        [0, high - 1.23, z],
        [end, high, z],
      ],
      0.027,
    );
    for (let i = -5; i <= 5; i++) {
      const x = (i * end) / 5.77;
      const y = high - 1.23 + 1.23 * (x / end) ** 2;
      lantern(w, bridge, x, y, z, i % 3 === 0);
    }
  }
  lamp(w.scene, 0, 4, lanternZ + 17.4, 0xff581c, 24, 10);
}

function dial() {
  return print(
    paint(512, 512, (c) => {
      c.translate(256, 256);
      c.fillStyle = "#ffecb0";
      c.beginPath();
      c.arc(0, 0, 252, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#1d1a15";
      for (let i = 0; i < 60; i++) {
        c.fillRect(i % 5 === 0 ? -5 : -2, -240, i % 5 === 0 ? 10 : 4, i % 5 === 0 ? 34 : 13);
        c.rotate(Math.PI / 30);
      }
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 54px Georgia";
      for (let i = 1; i <= 12; i++)
        c.fillText(String(i), Math.sin((i * Math.PI) / 6) * 173, -Math.cos((i * Math.PI) / 6) * 173);
      c.font = "bold 23px Georgia";
      c.fillText("MERCER", 0, 82);
      c.fillRect(-7, -117, 14, 133);
      c.rotate(Math.PI / 6);
      c.fillRect(-4, -184, 8, 204);
      c.beginPath();
      c.arc(0, 0, 16, 0, Math.PI * 2);
      c.fill();
    }),
    1.78,
    true,
  );
}

function clockTower(w: World, hall: T.Group) {
  const tower = group(hall, 2.14, 4.35, -2.14);
  w.box(tower, 0, 4.74, 0, 4.36, 9.48, 4.36, w.brick);
  const face = dial();
  for (let i = 0; i < 4; i++) {
    const side = group(tower, 0, 0, 0, quarter * i);
    for (const x of [-1.97, 1.97]) {
      w.box(side, x, 4.67, 2.21, 0.33, 9.34, 0.44, enamel);
      w.box(side, x, 4.64, 2.441, 0.047, 9.28, 0.03, amber);
    }
    for (let k = -2; k <= 2; k++) {
      w.box(side, k * 0.617, 2.09, 2.19, 0.43, 3.11, 0.076, 0x0d171d);
      w.panel(side, k * 0.617, 2.09, 2.24, 0.18, 2.84, luminous(0xff9f44, 1.8));
    }
    w.pole(side, 0, 6.91, 2.21, 1.76, 0.28, brass).rotation.x = quarter;
    w.pole(side, 0, 6.91, 2.36, 1.63, 0.072, enamel).rotation.x = quarter;
    w.panel(side, 0, 6.91, 2.418, 3.1, 3.1, face);
  }
  for (const y of [0.31, 4.09, 4.46, 9.26, 9.74]) {
    w.box(tower, 0, y, 0, 4.97, 0.26, 4.97, enamel);
    w.box(tower, 0, y + 0.13, 0, 4.86, 0.041, 4.86, amber);
  }
  w.surface(tower, new T.ConeGeometry(3.67, 3.91, 4), 0, 11.78, 0, enamel).rotation.y = quarter / 2;
  w.pole(tower, 0, 14.1, 0, 0.07, 1.45, brass);
  w.pole(tower, 0, 14.85, 0, 0.105, 0.19, ruby);
}

const produce = {
  ORCHARD: [
    ["Lemons", 0xffaf19],
    ["Apples", 0xac251b],
    ["Pears", 0xb8c92f],
    ["Oranges", 0xf58a1a],
  ],
  "FARM STAND": [
    ["Plums", 0x56344f],
    ["Limes", 0x57842d],
    ["Peaches", 0xe76432],
    ["Apricots", 0xe79541],
  ],
} as const;

function kiosk(
  w: World,
  root: T.Group,
  x: number,
  z: number,
  turn: number,
  title: keyof typeof produce,
  color: number,
) {
  const booth = group(root, x, 0, z, turn);
  w.solid(booth, 0, 0.463, 0, 3.07, 0.926, 1.32, wood);
  w.box(booth, 0, 0.976, 0, 3.22, 0.105, 1.42, brass);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 16; i++)
      w.box(
        booth,
        i * 0.19 - 1.42,
        0.433,
        sign * 0.666,
        0.17,
        0.818,
        0.037,
        i % 3 ? 0x895534 : 0x74422b,
      );
    for (const y of [0.076, 0.796]) w.box(booth, 0, y, sign * 0.696, 3.1, 0.097, 0.039, 0x522b1f);
  }
  for (const side of [-1, 1]) {
    w.box(booth, side * 1.49, 1.78, -0.54, 0.09, 1.93, 0.09, wood);
    lantern(w, booth, side * 1.33, 2.52, 0.46, true);
  }
  w.box(booth, 0, 2.68, 0, 3.47, 0.14, 1.71, color).rotation.x = 0.17;
  for (let i = -5; i <= 5; i++) {
    w.box(booth, i * 0.31, 2.55, 0.858, 0.304, 0.49, 0.056, color);
    w.box(booth, i * 0.31, 2.347, 0.89, 0.302, 0.029, 0.021, 0xfce6c7);
  }
  w.panel(booth, 0, 2.57, 0.898, 2.62, 0.4, label(title, "#ffedbf", "#301d1c", 6, 1.48, "Georgia"));
  for (let k = 0; k < 4; k++) {
    const crate = group(booth, k * 0.701 - 1.048, 1.076, 0.11);
    w.box(crate, 0, 0, 0, 0.67, 0.098, 0.85, wood);
    for (const side of [-1, 1]) {
      w.box(crate, side * 0.319, 0.093, 0, 0.036, 0.162, 0.85, 0xae7b44);
      w.box(crate, 0, 0.093, side * 0.408, 0.669, 0.162, 0.031, 0x956638);
    }
    const [name, fruit] = produce[title][k];
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 3; col++) {
        const stem = group(
          crate,
          (col - 1) * 0.185,
          0.145 + w.rand() * 0.028,
          (row - 1.5) * 0.19,
          w.rand() * Math.PI * 2,
        );
        const tint = new T.Color(fruit).offsetHSL((w.rand() - 0.5) * 0.035, 0, (w.rand() - 0.5) * 0.075);
        const radius = 0.083 + w.rand() * 0.011;
        const shape = w.surface(stem, new T.SphereGeometry(radius, 12, 9), 0, 0, 0, tint.getHex());
        if (name === "Lemons" || name === "Limes") shape.scale.x = 1.19;
        if (name === "Pears") shape.scale.y = 1.24;
        if (w.rand() < 0.57) {
          w.pole(stem, 0, radius, 0.0, 0.005, 0.044, 0x4b2923);
          w.surface(
            stem,
            new T.SphereGeometry(0.024, 6, 4),
            0.031,
            radius + 0.012,
            0,
            0x477133,
          ).scale.set(1.5, 0.24, 0.75);
        }
      }
    w.box(crate, 0, 0.095, 0.435, 0.338, 0.103, 0.032, 0x392b1e);
    w.panel(
      crate,
      0,
      0.095,
      0.453,
      0.316,
      0.085,
      label(name, "#291a13", "#ffe4ab", 3.8, 0.87, "Georgia"),
    );
  }
}

export function nightMarket(w: World) {
  gateway(w);
  const hall = group(w.build, 7.6, curb, lanternZ - 7.6);
  const pane = print(
    paint(256, 128, (c) => {
      const glow = c.createRadialGradient(120, 95, 0, 125, 67, 149);
      glow.addColorStop(0, "#ffdc94");
      glow.addColorStop(0.78, "#ba7846");
      glow.addColorStop(1, "#613822");
      c.fillStyle = glow;
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = "#582c1730";
      for (let x = 0; x < 256; x += 4) c.fillRect(x, 0, 1, 128);
      c.fillStyle = "#231f19";
      for (const x of [62, 126, 190]) c.fillRect(x, 0, 4, 128);
    }),
    0.87,
  );
  const roof = 13.12;
  w.solid(hall, 6.11, 2.15, -12.14, 12.35, 4.3, 0.22, w.brick);
  w.solid(hall, 12.14, 2.15, -6.11, 0.22, 4.3, 12.35, w.brick);
  w.box(hall, 5.71, 4.18, -5.71, roof, 0.31, roof, enamel);
  w.box(hall, 7.6, 5.47, -7.6, 9.2, 2.42, 9.2, w.brick);
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? hall : group(hall, 0, 0, -12.2, -quarter);
    const center = i === 0 ? 5.71 : 6.49;
    w.box(side, center, 3.84, 0.58, roof, 0.98, 0.52, enamel);
    for (const y of [3.34, 4.34]) w.box(side, center, y, 0.82, roof, 0.063, 0.105, amber);
    w.panel(
      side,
      center,
      3.84,
      0.851,
      9.64,
      0.879,
      label("L A N T E R N    M A R K E T", "#ffda83", "#0b2526", 11, 2.26, "Georgia"),
    );
    for (let j = 0; j <= 3; j++) {
      const x = 0.16 + j * 3.96;
      if (i === 0 || j !== 3) {
        w.solid(side, x, 1.73, 0.02, 0.255, 3.46, 0.255, enamel);
        for (const y of [0.25, 2.94, 3.21]) w.box(side, x, y, 0.02, 0.34, 0.19, 0.34, brass);
      }
      if (j < 3) {
        for (const off of [1, 2, 3]) lantern(w, side, x + off, 3.28, 0.44, off === 2);
      }
    }
    for (let j = 0; j < 7; j++) {
      w.box(side, 1.08 + j * 1.64, 2.04, -11.98, 1.42, 2.97, 0.12, enamel);
      for (let k = 0; k < 4; k++)
        w.panel(side, 1.08 + j * 1.64, 1.07 + k * 0.66, -11.91, 1.19, 0.57, pane);
      w.box(side, 1.08 + j * 1.64, 0.69, -11.87, 1.52, 0.088, 0.29, wood);
    }
    for (const x of [1.22, 4.61, 7.89, 10.87]) {
      w.box(side, x, 3.94, -6, 0.16, 0.286, 12, wood);
    }
  }
  clockTower(w, hall);
  kiosk(w, hall, 4.51, -4.57, 0, "ORCHARD", 0x943720);
  kiosk(w, hall, 8.63, -7.32, -quarter, "FARM STAND", 0x226052);
  for (const x of [2.2, 6.33, 10.6]) {
    for (const z of [-2.14, -6.6, -10.25]) lantern(w, hall, x, 3.93, z, true);
  }
  for (const [x, z] of [
    [3.6, -2.3],
    [6.3, -7.48],
    [2.24, -9.7],
    [10.48, -2.3],
  ]) {
    lamp(w.scene, 7.6 + x, 3.43, lanternZ - 7.6 + z, 0xffbf70, 29, 8);
  }
  for (const [x, z, yaw] of [
    [9.95, lanternZ - 18.75, 0],
    [14.05, lanternZ - 18.75, 0],
    [18.86, lanternZ - 12.34, -quarter],
  ]) {
    const { dims } = w.model("slatted-park-bench", x, z, 0.96, yaw);
    w.block(x, z, yaw === 0 ? dims.x : dims.z, yaw === 0 ? dims.z : dims.x, 1.08);
  }
  for (const x of [8.71, 18.98]) {
    w.model("potted-ficus-tree", x, lanternZ - 17.37, 1.92, quarter);
    w.block(x, lanternZ - 17.37, 0.81, 0.8, 2.04);
  }
}
