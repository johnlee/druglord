import * as T from "three";
import {
  type World,
  curb,
  group,
  quarter,
  lamp,
  luminous,
  paint,
  print,
  orionX,
  lanternZ,
} from "./world";
import { label } from "./deli";

const enamel = 0x142735,
  brass = 0xaf7844;
const gold = luminous(0xffba55, 3.7),
  blue = luminous(0x51f2ff, 3.8),
  rose = luminous(0xff3469, 3.6);
function board() {
  return print(
    paint(1024, 512, (c) => {
      c.fillStyle = "#08131e";
      c.fillRect(0, 0, 1024, 512);
      c.font = "bold 54px Arial";
      c.fillStyle = "#80fbff";
      c.fillText("NIGHT LINE    /    DEPARTURES", 32, 69);
      const stops = ["North Pier", "West Park", "Harbor Bay", "Lantern St", "Old Town"];
      stops.forEach((name, i) => {
        const y = 102 + i * 80;
        c.fillStyle = i % 2 ? "#0d1b25" : "#162a34";
        c.fillRect(17, y, 990, 72);
        c.font = "bold 41px monospace";
        c.fillStyle = "#ffbf69";
        c.fillText("00:" + String(i * 11 + 7).padStart(2, "0"), 32, y + 51);
        c.fillStyle = "#e7f3fa";
        c.fillText(name, 234, y + 51);
        c.fillStyle = i ? "#eedca3" : "#57f5c9";
        c.fillText(i ? "ON TIME" : "BOARDING", 694, y + 51);
        c.fillStyle = "#ffe196";
        c.fillText(String((i % 3) + 1), 942, y + 51);
      });
    }),
    1.52,
  );
}

function station(w: World) {
  const hall = group(w.build, orionX + 7.6, curb, -7.6);
  const sign = label("O R I O N    •    S T A T I O N", "#9dfaff", "#0c2431", 10, 2.7);
  const timetable = board();
  w.box(hall, 5.6, 4.64, -5.6, 13.31, 0.52, 13.31, enamel);
  for (let i = 0; i < 2; i++) {
    const s = i ? group(hall, 0, 0, -12.2, -quarter) : hall;
    const mid = i ? 6.6 : 5.6;
    w.solid(s, 6.1, 2.25, -12.1, 12.26, 4.5, 0.24, w.plaster);
    w.box(s, mid, 4.25, 0.89, 13.31, 1, 0.62, enamel);
    w.panel(s, mid, 4.25, 1.215, 9.8, 0.95, sign);
    for (const y of [3.72, 4.8]) w.box(s, mid, y, 1.16, 13.38, 0.067, 0.16, blue);
    for (const x of [0.16, 4.12, 8.08, 12.04]) {
      if (i === 1 && x > 12) continue;
      w.solid(s, x, 2, 0.08, 0.48, 4, 0.48, enamel);
      for (const y of [0.22, 0.47, 3, 3.4]) w.box(s, x, y, 0.08, 0.62, 0.114, 0.62, brass);
      w.box(s, x, 1.85, 0.334, 0.074, 2.1, 0.038, blue);
    }
    for (let j = 0; j < 3; j++) {
      const x = 2.12 + j * 3.96;
      w.box(s, x, 2.31, -11.88, 3.57, 2.04, 0.28, enamel);
      w.panel(s, x, 2.31, -11.71, 3.41, 1.76, timetable);
      w.box(s, x, 4.27, -6, 0.21, 0.21, 12, enamel);
      w.box(s, x, 4.14, -6, 0.1, 0.061, 11.7, blue);
      for (const side of [-1, 1]) {
        w.box(s, x + side * 1.59, 3.48, 0.12, 0.93, 0.146, 0.42, brass).rotation.z = side * 0.85;
      }
    }
    for (let j = 0; j < 7; j++) {
      w.box(s, 1.15 + 1.62 * j, 6.35, -0.74, 1.54, 3.1, 0.38, enamel);
      for (let k = 0; k < 3; k++)
        w.panel(
          s,
          0.75 + 1.62 * j + 0.397 * k,
          6.24,
          -0.532,
          0.308,
          2.61,
          luminous(k === 1 ? 0x73d2e7 : 0x337190, 1.19),
        );
    }
  }
  w.box(hall, 6.4, 8, -6.4, 12.2, 0.39, 12.2, brass);
  w.box(hall, 6.4, 8.24, -6.4, 12, 0.08, 12, blue);
  for (let j = 0; j < 4; j++)
    w.box(hall, 6.4, 8.7 + j * 0.72, -6.4, 11.2 - j * 2, 0.72, 11.2 - j * 2, w.brick);
  const logo = group(hall, 1.31, 6.67, -1.31, -quarter / 2);
  w.pole(logo, 0, 0, 1.21, 1.78, 0.4, enamel).rotation.x = quarter;
  w.surface(logo, new T.TorusGeometry(1.58, 0.055, 8, 56), 0, 0, 1.44, blue);
  w.panel(logo, 0, 0, 1.45, 1.91, 1.96, label("M", "#c5fcff", "transparent", 1, 3.2));
  const rail = group(hall, 5.92, 0, -6.2);
  w.solid(rail, 0, 0.46, 0, 4.1, 0.92, 0.77, enamel);
  for (let i = -2; i <= 2; i++) {
    w.box(rail, i * 0.8, 1, 0, 0.672, 0.12, 0.72, brass);
    w.pole(rail, i * 0.8, 1.68, 0, 0.036, 1.39, brass);
  }
  w.box(rail, 0, 2.6, 0, 4.09, 0.62, 0.46, enamel);
  const info = label("T I C K E T S", "#fff3bf", "#1c2a32", 8, 1.84);
  for (const side of [-1, 1])
    w.panel(rail, 0, 2.6, 0.24 * side, 3.87, 0.53, info).rotation.y = side > 0 ? 0 : Math.PI;
  for (const x of [50.1, 55.8]) {
    const { dims } = w.model("slatted-park-bench", x, -18.6, 1, 0);
    w.block(x, -18.6, dims.x, dims.z, 1.1);
  }
  for (const x of [51, 56]) lamp(w.scene, x, 3.76, -13, 0x80eaff, 36, 10);
}

function plaza(w: World) {
  const center = group(w.build, orionX, curb, lanternZ);
  const sign = label("S T A R L I G H T   P I E R", "#ffe1a1", "#351129", 10, 2.3);
  const booth = group(center, 15.3, 0, -15.3);
  w.solid(booth, 0, 1.43, 0, 4.3, 2.86, 4.3, enamel);
  w.box(booth, 0, 3, 0, 5.03, 0.5, 5.03, 0x55142e);
  w.box(booth, 0, 3.31, 0, 4.98, 0.11, 4.98, rose);
  for (let i = 0; i < 2; i++) {
    const s = group(booth, 0, 0, 0, -i * quarter);
    w.panel(s, 0, 3, 2.53, 4.9, 0.46, sign);
    for (let j = -1; j <= 1; j++)
      w.panel(s, j * 1.33, 1.79, 2.156, 1.15, 1.44, luminous(0xffb478, 0.86));
    w.box(s, 0, 1.05, 2.19, 4.34, 0.1, 0.36, brass);
    for (let j = -7; j <= 7; j++) w.pole(s, j * 0.32, 2.69, 2.39, 0.064, 0.08, gold);
    for (let j = 0; j < 7; j++) {
      w.pole(s, j * 1.9 - 7.18, 0.56, -4.34, 0.074, 1.13, enamel);
      w.pole(s, j * 1.9 - 7.18, 1.18, -4.34, 0.107, 0.113, rose);
    }
    for (const y of [0.38, 1.02]) w.box(s, -1.48, y, -4.34, 11.5, 0.059, 0.07, brass);
    for (const x of [8, 18]) {
      const b = group(center, i ? x : 8, 0, i ? -8 : -x);
      if (i === 1 && x === 8) continue;
      w.solid(b, 0, 1.96, 0, 0.18, 3.92, 0.18, enamel);
      w.pole(b, 0, 3.95, 0, 0.291, 0.55, rose);
      w.pole(b, 0, 4.25, 0, 0.35, 0.09, brass);
    }
  }
  for (let side = 0; side < 2; side++) {
    const edge = group(center, 0, 0, 0, -side * quarter);
    const sign = side ? -1 : 1;
    w.box(edge, sign * 20, 1, -20.33, 25, 1.9, 0.47, w.brick);
    w.box(edge, sign * 20, 2, -20.33, 25, 0.066, 0.55, rose);
    for (let j = 0; j < 8; j++) {
      const x = sign * (8 + j * 3.3);
      w.box(edge, x, 2.33, -20.32, 0.42, 2, 0.43, enamel);
      w.pole(edge, x, 3.36, -20.32, 0.23, 0.23, gold);
    }
  }
  lamp(w.scene, 50, 3.83, -51, 0xff508c, 35, 10);
  for (const [x, z] of [
    [57.9, -50],
    [50, -57.9],
    [32.95, -11],
    [46.8, -28],
  ]) {
    w.model("potted-ficus-tree", x, z, 2.1, 0.19);
    w.block(x, z, 0.71, 0.74, 2.25);
  }
}

// Bake the rim and spokes together and counter-rotate the passenger cabins.
function wheel(w: World) {
  const frame = group(w.build, 59.96, 0, -59.96, -quarter / 2);
  for (const side of [-1, 1])
    for (const k of [-1, 1]) {
      w.box(frame, side * 4.49, 9.52, k * 1.35, 0.54, 21.06, 0.73, enamel).rotation.z = side * 0.442;
      w.box(frame, side * 4.49, 9.52, k * 1.75, 0.095, 21, 0.08, blue).rotation.z = side * 0.442;
    }
  const axis = group(w.scene, 59.96, 19, -59.96, -quarter / 2);
  const rim = new T.Group(),
    seat = new T.Group();
  const rotor = group(axis, 0, 0, 0);
  for (const z of [-0.99, 0.99]) {
    for (const radius of [14.05, 15.8]) {
      w.surface(rim, new T.TorusGeometry(radius, 0.135, 7, 96), 0, 0, z, enamel);
      w.surface(
        rim,
        new T.TorusGeometry(radius, 0.072, 7, 96),
        0,
        0,
        z + 0.162,
        radius > 15 ? rose : gold,
      );
    }
  }
  const seats: T.Group[] = [];
  w.box(seat, 0, -0.61, 0, 1.64, 0.86, 1.82, 0x581728);
  w.box(seat, 0, 0.21, 0, 1.47, 0.84, 1.54, luminous(0xffc875, 1.83));
  for (const x of [-0.67, 0, 0.67]) w.box(seat, x, 0.19, 0, 0.072, 1, 1.62, enamel);
  w.box(seat, 0, 0.75, 0, 1.79, 0.234, 1.84, enamel);
  w.box(seat, 0, -0.96, 0, 1.65, 0.092, 1.88, rose);
  const cabin = new T.Group();
  w.batch(seat, cabin);
  for (let i = 0; i < 20; i++) {
    const a = (i * Math.PI) / 10;
    const spoke = group(rim, 0, 0, 0);
    spoke.rotation.z = a;
    for (const z of [-0.99, 0.99]) {
      w.box(spoke, 0, 8, z, 0.16, 16, 0.16, enamel);
      w.box(spoke, 0, 8, z + 0.1, 0.056, 15.62, 0.06, i % 2 ? rose : blue);
      w.box(spoke, 1.92, 14.64, z, 0.12, 4.92, 0.13, brass).rotation.z = -1.19;
    }
    for (let j = 0; j < 6; j++) w.box(spoke, 0, 14 + j * 0.32, 1.2, 0.13, 0.11, 0.16, gold);
    const car = cabin.clone();
    axis.add(car);
    seats.push(car);
  }
  w.pole(rim, 0, 0, 0, 2.84, 2.7, enamel).rotation.x = quarter;
  for (const r of [1.98, 2.63]) w.surface(rim, new T.TorusGeometry(r, 0.093, 8, 48), 0, 0, 1.42, blue);
  w.panel(rim, 0, 0, 1.49, 2.91, 2.91, label("✦", "#ff7194", "transparent", 1, 4));
  w.batch(rim, rotor);
  return (time: number) => {
    rotor.rotation.z = time * 0.061;
    seats.forEach((c, i) => {
      const a = (i * Math.PI) / 10 + rotor.rotation.z;
      c.position.set(-Math.sin(a) * 15.8, Math.cos(a) * 15.8 - 0.77, 0);
    });
  };
}

export function orion(w: World) {
  station(w);
  plaza(w);
  for (const [x, z, yaw] of [
    [26.4, 3.55, quarter],
    [36.49, -18.31, 0],
    [21.6, -43.57, -quarter],
    [43.58, -28.21, Math.PI],
  ]) {
    const { dims, model } = w.model("black-sedan-car", x, z, 4.69, yaw, "z");
    model.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.material = obj.material.clone();
        obj.material.color.set(x > 35 ? 0xb1dfe9 : 0xea9c7e);
      }
    });
    const turn = Math.abs(yaw) === quarter;
    w.block(x, z, turn ? dims.z : dims.x, turn ? dims.x : dims.z, dims.y);
  }
  return wheel(w);
}
