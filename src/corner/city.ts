import * as T from "three";
import {
  type World,
  group,
  paint,
  print,
  luminous,
  quarter,
  lamp,
  curb,
  random,
  lanternZ,
  orionX,
} from "./world";
import { label } from "./deli";
import { localShop, storefronts, type Shop } from "./fronts";

const iron = 0x202329,
  sill = 0x817164,
  brickTrim = 0x453336;
const red = luminous(0xff3020, 6);

function windows() {
  const rand = random(78);
  return ["#b87943", "#536c75", "#0d1c25", "#0d151c", "#112028", "#ffcf87", "#ad7456", "#9ac0c9"].map(
    (col, i) => {
      const map = paint(192, 320, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 320);
        g.addColorStop(0, col);
        g.addColorStop(1, "#0c151e");
        c.fillStyle = g;
        c.fillRect(0, 0, 192, 320);
        if (i === 5 || i === 0 || i === 6 || i === 7) {
          c.fillStyle = "#ffdea4";
          c.fillRect(90, 34, 65, 6);
          c.fillStyle = "#180f1073";
          c.fillRect(13, 0, 9, 320);
          c.fillStyle = "#1709095a";
          c.fillRect(0, 0, rand() * 76, 320);
          c.fillRect(130 + rand() * 34, 0, 68, 320);
        }
        const n = rand() * 260;
        for (let y = 0; y < n; y += 7) {
          c.fillStyle = "#09121c7c";
          c.fillRect(0, y, 192, 3);
          c.fillStyle = "#fffffa24";
          c.fillRect(0, y + 3, 192, 2);
        }
        c.fillStyle = "#071017";
        c.fillRect(0, 163, 192, 8);
        c.fillRect(93, 0, 5, 320);
        c.fillStyle = "#0000005a";
        c.fillRect(0, 0, 9, 320);
        c.fillRect(0, 0, 192, 14);
      });
      return print(map, i === 5 ? 1.7 : 0.83);
    },
  );
}

function escape(w: World, facade: T.Group, center: number, floors: number) {
  const landing = group(facade, center, 0, 0.01);
  for (let i = 0; i < floors; i++) {
    const y = 4.86 + 3.18 * i;
    for (let j = 0; j < 10; j++) w.box(landing, 0, y, 0.13 + j * 0.115, 4.18, 0.047, 0.056, iron);
    for (const x of [-2, 2]) {
      w.box(landing, x, y + 0.53, 0.63, 0.045, 0.054, 1.2, iron);
      w.box(landing, x, y + 1.02, 0.63, 0.05, 0.06, 1.22, iron);
      for (let j = 1; j < 8; j++) w.box(landing, x, y + 0.51, 0.135 * j, 0.025, 1, 0.026, iron);
      w.box(landing, x, y - 0.49, 0.58, 0.059, 0.072, 1.49, iron).rotation.x = -0.71;
    }
    for (const h of [0, 0.92, 1.04])
      w.box(landing, 0, y + h, 1.21, 4.18, h === 0 ? 0.16 : 0.055, 0.06, iron);
    for (let j = 0; j < 28; j++)
      w.box(landing, -2 + j * 0.148, y + 0.51, 1.21, 0.024, 1.02, 0.026, iron);
    if (i) {
      for (const z of [0.39, 1.04])
        w.box(landing, 0, y - 1.59, z, 3.98, 0.14, 0.05, iron).rotation.z = 0.924;
      for (let j = 0; j < 13; j++)
        w.box(landing, -1.18 + j * 0.184, y - 3.14 + j * 0.244, 0.72, 0.224, 0.038, 0.7, iron);
    } else {
      for (const x of [-1.78, -1.18]) w.box(landing, x, y - 0.36, 1.32, 0.044, 3.06, 0.063, iron);
      for (let j = 0; j < 11; j++)
        w.box(landing, -1.48, y - 1.82 + j * 0.28, 1.32, 0.56, 0.035, 0.039, iron);
    }
  }
}

function waterTower(w: World, roof: T.Group) {
  for (const x of [-1.15, 1.15])
    for (const z of [-1.15, 1.15]) {
      w.box(roof, x, 1.36, z, 0.13, 2.72, 0.13, iron);
      w.box(roof, 0, 1.4, z, 3.43, 0.1, 0.12, iron).rotation.z = x * 0.65;
    }
  w.pole(roof, 0, 4.68, 0, 1.82, 4.4, 0x513c31);
  for (let j = 0; j < 9; j++) w.pole(roof, 0, 2.66 + j * 0.5, 0, 1.85, 0.06, iron);
  w.surface(roof, new T.ConeGeometry(2.12, 1.35, 24), 0, 7.5, 0, 0x232c37);
  w.pole(roof, 0, 8.26, 0, 0.082, 0.19, red);
}

function blade(w: World, parent: T.Group, text: string, color: string, y: number, x: number) {
  const h = text.length * 0.89 + 0.6;
  const sign = group(parent, x, y, 0.83, quarter);
  for (const side of [-1, 1]) {
    w.box(sign, 0, side * (h / 2 - 0.27), 0, 1.64, 0.094, 0.092, w.trim);
    w.box(sign, side * 0.64, 0, 0, 0.072, h + 0.13, 0.43, w.trim);
  }
  w.box(sign, 0, 0, 0, 1.26, h, 0.39, 0x231421);
  const map = paint(256, Math.round(200 * h), (c) => {
    c.fillStyle = "#110d16";
    c.fillRect(0, 0, 256, c.canvas.height);
    c.strokeStyle = color;
    c.lineWidth = 4;
    c.strokeRect(11, 13, 234, c.canvas.height - 26);
    c.shadowColor = color;
    c.shadowBlur = 22;
    c.font = "900 160px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineWidth = 7;
    for (const [i, ch] of [...text].entries()) c.strokeText(ch, 128, 157 + i * 178);
  });
  const material = print(map, 5);
  for (const signZ of [-1, 1])
    w.panel(sign, 0, 0, 0.201 * signZ, 1.26, h, material).rotation.y = signZ > 0 ? 0 : Math.PI;
}

function groundFloor(w: World, face: T.Group, width: number, name: Shop, color: string) {
  const length = width - 0.56;
  const center = width / 2;
  localShop(w, face, name);
  w.panel(face, center, 1.66, 0.15, length - 0.06, 2.62, w.glass);
  const count = Math.floor(length / 1.69);
  for (let j = 0; j <= count; j++)
    w.box(face, 0.28 + (length * j) / count, 1.57, 0.22, 0.126, 3.06, 0.224, w.trim);
  for (const h of [0.31, 2.55, 3.1]) w.box(face, center, h, 0.22, length, 0.085, 0.15, iron);
  w.box(face, center, 3.67, 0.34, length, 1.03, 0.74, iron);
  const lettering = storefronts[name].split("").join(" ");
  if (name !== "cinema")
    w.panel(
      face,
      center,
      3.67,
      0.724,
      Math.min(length, 9),
      0.9,
      label(lettering, color, "#10121c", 10, 2.8),
    );
  w.box(face, center, 3.12, 0.69, length, 0.037, 0.08, luminous(new T.Color(color).getHex(), 2.9));
  for (let i = 1; i < length; i += 2.4)
    w.box(face, i, 3.09, 0.51, 1.19, 0.045, 0.124, luminous(0xffc390, 2.4));
  if (name === "noodles" || name === "records") {
    const awning = w.box(face, center, 2.79, 0.92, length, 0.065, 1.68, 0x5b1418);
    awning.rotation.x = 0.32;
    w.box(face, center, 2.44, 1.7, length, 0.22, 0.053, 0x451318);
    for (let i = 0.37; i < width - 0.36; i += 0.52)
      w.box(face, i, 2.824, 0.922, 0.098, 0.022, 1.66, 0xdbc598).rotation.x = 0.32;
  }
}

function blockFaces(w: World, panes: T.Material[], centerZ: number, centerX = 0) {
  const east = centerX === orionX;
  const north = centerZ === lanternZ;
  const tenants: Shop[][] = east
    ? north
      ? [[], ["radio", "radio"], ["arcade", "arcade"], ["sweets", "sweets"]]
      : [[], ["cafe", "cafe"], ["audio", "audio"], ["studio", "studio"]]
    : north
      ? [[], ["diner", "sundaes"], ["books", "books"], ["gallery", "gallery"]]
      : [[], ["noodles", "records"], ["hotel", "cinema"], ["club", "laundry"]];
  const hues = east
    ? north
      ? ["", "#ffb344", "#998aff", "#ff7acb"]
      : ["", "#ff8866", "#d8fc66", "#83b8ff"]
    : north
      ? ["", "#4cffff", "#ffad44", "#fa56c4"]
      : ["#ff3318", "#ff5b33", "#3ddbf5", "#eb5481"];
  const signs = east
    ? north
      ? ["", "FM", "PLAY", "SODA"]
      : ["", "BEAN", "HIFI", "FOTO"]
    : north
      ? ["", "DINER", "BOOKS", "ART"]
      : ["DELI", "EATS", "HOTEL", "BAR"];
  // Each northeast corner has its own interior or plaza.
  for (let i = north || east ? 1 : 0; i < 4; i++) {
    const rot = group(w.build, centerX, curb, centerZ, i * quarter);
    const b = group(rot, 7.6, 0, -7.6);
    const width = 12.2,
      depth = i === 0 ? 9.4 : 12.2;
    const floors = (east ? (north ? [0, 6, 3, 4] : [0, 3, 6, 2]) : north ? [0, 2, 5, 4] : [5, 4, 7, 3])[
        i
      ],
      top = 4.3 + floors * 3.18;
    const mat = (i % 2 === 0) !== (north !== east) ? w.brick : w.plaster;
    if (i !== 0) {
      const center = b.localToWorld(new T.Vector3(width / 2, 0, -depth / 2));
      w.block(center.x, center.z, width + 0.37, depth + 0.37);
      w.box(b, width / 2 + 0.76, 2, -depth / 2 - 0.76, width - 1.52, 4, depth - 1.52, mat);
      w.box(b, 0.41, 1.66, -0.41, 1.17, 3.32, 1.17, mat);
    }
    w.box(b, width / 2, (top + 3.2) / 2, -depth / 2, width, top - 3.2, depth, mat);
    for (const y of [4.27, top - 0.42, top - 0.16, top + 0.06]) {
      const over = y === top + 0.06 ? 0.86 : 0.46;
      w.box(b, width / 2, y, -depth / 2, width + over, 0.17, depth + over, y === 4.27 ? sill : iron);
    }
    if (i === 0 || i === 3) waterTower(w, group(b, 4, top, -4.2));
    for (let j = 0; j < 2; j++) {
      const wall = j ? group(b, 0, 0, -depth, -quarter) : b;
      const length = j ? depth : width;
      const n = Math.floor(length / 2.18);
      if (i !== 0) groundFloor(w, wall, length, tenants[i][j], hues[i]);
      for (let f = 0; f < floors; f++) {
        for (let k = 0; k < n; k++) {
          const x = ((k + 0.5) * length) / n,
            y = f * 3.18 + 5.92;
          w.box(wall, x, y, 0.045, 1.46, 2.15, 0.085, brickTrim);
          w.box(wall, x, y, 0.082, 1.28, 1.99, 0.092, 0x090f16);
          w.panel(wall, x, y, 0.135, 1.125, 1.84, panes[Math.floor(w.rand() * panes.length)]);
          w.box(wall, x, y - 0.003, 0.156, 1.14, 0.054, 0.05, iron);
          w.box(wall, x, y - 1.07, 0.12, 1.56, 0.152, 0.37, sill);
          w.box(wall, x, y + 1.12, 0.071, 1.66, 0.18, 0.31, brickTrim);
          if (w.rand() < 0.25) {
            w.box(wall, x, y - 0.74, 0.32, 0.86, 0.47, 0.54, 0x87867c);
            for (let l = 0; l < 6; l++)
              w.box(wall, x, y - 0.9 + l * 0.061, 0.6, 0.76, 0.026, 0.026, iron);
          }
        }
      }
      for (const x of [0.16, length - 0.19]) {
        w.pole(wall, x, top / 2 + 2.1, 0.19, 0.065, top - 4.1, w.trim);
        for (let y = 4.64; y < top; y += 2.91) w.pole(wall, x, y, 0.19, 0.086, 0.08, iron);
      }
      const lowDiner = north && i === 1;
      if (!lowDiner && (!j || i === 1)) escape(w, wall, length * 0.6, floors);
      if (!j || i === 2) blade(w, wall, signs[i], hues[i], 7.38, 0.53);
    }
    const c = new T.Color(hues[i]);
    const glow = lamp(w.scene, 0, 0, 0, c.getHex(), 27, 8.9);
    glow.position.set(8.05, 5.66, -5.89).applyAxisAngle(new T.Vector3(0, 1, 0), i * quarter);
    glow.position.z += centerZ;
    glow.position.x += centerX;
  }
}
export function buildings(w: World) {
  const panes = windows();
  blockFaces(w, panes, 0);
  blockFaces(w, panes, lanternZ);
  blockFaces(w, panes, 0, orionX);
  blockFaces(w, panes, lanternZ, orionX);
  w.solid(w.build, 14, 6, -20.14, 13, 12, 0.24, w.brick);
  for (const z of [-17.22, -19.92]) {
    for (const y of [2.8, 3.2, 3.52])
      w.pole(w.build, 13.62, y, z, 0.079, 12.36, w.trim).rotation.z = quarter;
  }
  w.box(w.build, 17.9, 1.42, -17.04, 1.51, 2.59, 0.18, w.trim);
  w.box(w.build, 17.9, 3.05, -17.24, 0.89, 0.082, 0.25, luminous(0xffce83, 4));
  lamp(w.scene, 17.9, 2.96, -17.58, 0xff9e56, 9, 4.9);
}

// The far streets step down into the mist, with recessed shops and working
// lights at road level. A second layer of taller towers breaks the roofline.
function distantFacades(w: World) {
  return [0, 1, 2, 3].map((style) =>
    print(
      paint(512, 1024, (c) => {
        const rng = random(719 + style);
        c.fillStyle = ["#080f18", "#101c28", "#0b141b", "#081423"][style];
        c.fillRect(0, 0, 512, 1024);
        for (let j = 0; j < 32; j++) {
          c.fillStyle = "#0b1119";
          c.fillRect(0, j * 32, 512, 3);
          const strip = rng() > 0.82;
          for (let i = 0; i < 16; i++) {
            const on = strip || rng() > 0.78;
            c.fillStyle = on ? (rng() < 0.38 ? "#ffb46b" : "#9cdaed") : "#213349";
            c.globalAlpha = on ? 0.11 + 0.81 * rng() : 0.28;
            c.fillRect(i * 32 + 4, j * 32 + 5, style % 2 ? 24 : 16, style < 2 ? 17 : 10);
            c.fillStyle = "#0e1826";
            c.fillRect(i * 32 + 16, j * 32, 2, 32);
            if (rng() > 0.4) c.fillRect(i * 32 + 9, j * 32 + 15, 16, 8);
          }
        }
      }),
      0.92,
    ),
  );
}

function avenue(w: World, row: T.Group, side: number, i: number, panes: T.Material[], extra = false) {
  const names = [
    "ORCHARD LAUNDRY",
    "PARK   •   24 HRS",
    "MERCER BOOKS",
    "SEASIDE ROOMS",
    "ELM PHARMACY",
    "UNION BAKERY",
    "REGENT",
    "GRAND HOTEL",
    "NORTH STAR",
    "JUNIPER TAXI",
    "ALDER MUSIC",
    "ROSE CAFE",
    "MILKY WAY",
    "SKYLINE ROOMS",
    "GEM COFFEE",
    "RADIAL CLUB",
  ];
  const inks = ["#e88e63", "#8df0f5", "#eecb85", "#db5562"];
  const id = (extra ? [12, 8, 14, 10][i] : i * 2) + (side > 0 ? 1 : 0);
  // Leave open sky above the pier. Pull its two perimeter shops behind the wheel.
  if ((extra && i === 0 && side > 0) || (i === 3 && side < 0 && extra)) {
    row = group(row, 0, 0, -14.5);
  }
  const wall = group(row, side * 7.59, 0, side > 0 ? -33.3 : -20.32, -side * quarter);
  w.box(wall, 6.5, 7.94, -6.18, 13, 15.88, 12.36, id % 3 === 0 ? w.plaster : w.brick);
  for (const y of [3.56, 15.9]) w.box(wall, 6.5, y, 0.14, 13, 0.24, 0.9, iron);
  for (let j = 0; j < 6; j++) {
    const x = 1.12 + j * 2.15;
    w.box(wall, x, 1.75, 0.11, 1.96, 2.74, 0.24, iron);
    w.panel(wall, x, 1.68, 0.25, 1.76, 2.35, panes[(id + j) % 8]);
    for (let f = 0; f < 4; f++) {
      const y = 5.17 + 2.88 * f;
      w.panel(wall, x, y, 0.013, 1.18, 1.88, panes[Math.floor(w.rand() * panes.length)]);
      w.box(wall, x, y - 1, 0.12, 1.37, 0.135, 0.32, sill);
    }
  }
  const color = inks[id % 4];
  w.panel(wall, 6.5, 3.59, 0.615, 10.6, 0.95, label(names[id], color, "#100e14", 10, 1.32));
  w.box(wall, 6.5, 3.02, 0.39, 12, 0.042, 0.37, luminous(new T.Color(color).getHex(), 1.72));
  blade(
    w,
    wall,
    [
      "WASH",
      "P",
      "BOOKS",
      "INN",
      "RX",
      "BAKE",
      "FILM",
      "HOTEL",
      "STAR",
      "TAXI",
      "MUSIC",
      "CAFE",
      "MILK",
      "INN",
      "GEM",
      "CLUB",
    ][id],
    color,
    6.29,
    side > 0 ? 11.8 : 1.21,
  );
  for (let k = 0; k < 4; k++) {
    const x = side * (7.62 + w.rand() * 2);
    const z = -33 - k * 11;
    const h = 14 + w.rand() * 24;
    w.box(row, x + side * 6, (h + 4) / 2, z - 5.36, 12, h - 4, 10.74, panes[8 + ((i + k) % 4)]);
    w.box(row, x + side * 6, 2, z - 5.36, 12, 4, 10.74, iron);
    const tint = k % 2 === 0 ? 0x60bce8 : 0xff653b;
    for (let l = 0; l < 7; l++) {
      const light = w.rand() * 0.22;
      const window = group(row, x - side * 0.21, 1.77, z - 0.9 - l * 1.55, -side * quarter);
      w.panel(window, 0, 0, 0, 1.28, 2.56, panes[Math.floor(w.rand() * 8)]);
      w.box(window, 0, 1.52, 0.04, 1.49, 0.1, 0.08, luminous(tint, light));
    }
    w.pole(row, side * 4.5, 3.64, z, 0.063, 7.28, iron);
    w.box(row, side * 3.63, 7.23, z, 1.86, 0.096, 0.141, iron);
    w.box(row, side * 3.02, 7.16, z, 0.72, 0.12, 0.43, luminous(k % 2 ? 0xffad64 : 0xa6eaff, 7));
    if (k === 0) {
      const pos = row.localToWorld(new T.Vector3(side * 1.66, 0, z - 5.24));
      const car = w.model(
        "black-sedan-car",
        pos.x,
        pos.z,
        4.63,
        i * quarter + (side > 0 ? Math.PI : 0),
        "z",
      );
      car.base.position.y = 0;
      car.model.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.material = obj.material.clone();
          obj.material.color.set(side < 0 ? 0xbaddec : 0x9e8384);
        }
      });
    }
    for (const off of [-0.74, 0.74]) {
      w.box(
        row,
        side * (1.66 + off),
        side > 0 ? 0.897 : 0.666,
        z - 3.05,
        0.26,
        0.093,
        0.26,
        luminous(side > 0 ? 0xff471c : 0xffecad, 7),
      );
    }
  }
}

export function skyline(w: World) {
  const rand = w.rand;
  const facades = distantFacades(w);
  const panes = [...windows(), ...facades];
  for (let i = 0; i < 4; i++) {
    const x = i === 3 ? orionX : 0,
      z = i === 0 ? lanternZ : 0;
    const dx = i % 2 ? 0 : orionX,
      dz = i % 2 ? lanternZ : 0;
    const row = group(w.build, x, 0, z, quarter * i);
    const extension = group(w.build, x + dx, 0, z + dz, i * quarter);
    for (const side of [-1, 1]) {
      avenue(w, row, side, i, panes);
      avenue(w, extension, side, i, panes, true);
    }
    for (let j = -6; j <= 6; j++) {
      const h = 32 + rand() * 52,
        z = -73 + rand() * 16;
      if (Math.abs(j) <= 1 || Math.abs(j * 14 - (i < 2 ? 40 : -40)) < 18) continue;
      w.box(row, j * 14, h / 2, z, 13.82, h, 14.6, facades[Math.floor(rand() * 4)]);
      w.box(row, j * 14, h + 2, z, 8.4, 4, 6.9, 0x0e1922);
      w.pole(row, j * 14, h + 6, z, 0.12, 9, iron);
      w.pole(row, j * 14, h + 10.55, z, 0.15, 0.27, red);
    }
    for (let k = -2; k <= 2; k++) {
      const h = 12 + rand() * 11;
      w.box(row, k * 7, h / 2, -74 + rand() * 8, 6.9, h, 5.8, facades[(k + 3) % 4]);
      w.box(row, k * 7, h + 0.81, -70, 5.3, 2.3, 4.8, 0x0d151d);
    }
    const tall = group(row, i % 2 ? 12 : -12, 0, -59);
    for (let k = 0; k < 4; k++) {
      w.box(tall, 0, 12 + 2.72 * k, 0, 14 - k * 3, 24, 13 - k * 3, facades[2]);
      for (const edge of [-1, 1]) {
        w.box(
          tall,
          edge * (6.98 - k * 1.5),
          22.6 + k * 2.72,
          6.48 - k * 1.5,
          0.17,
          2.7,
          0.17,
          luminous(0xffba71, 2),
        );
      }
    }
    w.pole(tall, 0, 34.89, 0, 0.18, 5.5, 0x1c2836);
    w.pole(tall, 0, 37.6, 0, 0.23, 0.39, red);
  }
}
