import * as T from "three";
import { type World, group, paint, print, luminous, quarter, lamp, curb, random } from "./world";

import { packages } from "./packaging";

const white = 0xbebfae,
  metal = 0x344647,
  red = 0xb32518;
const warm = luminous(0xffefcf, 2.54),
  mint = luminous(0x48ffd2, 3.8);
export function label(text: string, fg: string, bg: string, aspect: number, power = 1, font = "Arial") {
  const h = 192,
    w = Math.floor(h * aspect);
  return print(
    paint(w, h, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = fg;
      c.font = "900 136px " + font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, w / 2, 104, w * 0.92);
    }),
    power,
    bg === "transparent",
  );
}
function fascia() {
  return print(
    paint(2048, 256, (c) => {
      c.fillStyle = "#122c2c";
      c.fillRect(0, 0, 2048, 256);
      for (const y of [14, 233]) {
        c.fillStyle = "#20d4aa";
        c.fillRect(0, y, 2048, 8);
        c.fillStyle = "#be452d";
        c.fillRect(0, y === 14 ? 2 : 248, 2048, 3);
      }
      c.fillStyle = "#fff1c4";
      c.beginPath();
      c.arc(131, 130, 82, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#122c2c";
      c.beginPath();
      c.arc(166, 104, 72, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#e85232";
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 12 : 39;
        c.lineTo(169 + Math.sin((i * Math.PI) / 4) * r, 107 + Math.cos((i * Math.PI) / 4) * r);
      }
      c.fill();
      c.font = "italic 1000 176px Arial";
      c.fillStyle = "#fff0c2";
      c.fillText("MOONLIGHT", 246, 194, 1070);
      c.fillStyle = "#ff5137";
      c.fillText("DELI", 1350, 194, 383);
      c.fillStyle = "#fff0c2";
      c.font = "900 117px Arial";
      c.fillText("24", 1810, 150);
      c.font = "700 56px Arial";
      c.fillText("HOURS", 1777, 209);
      for (let i = 0; i < 2048; i += 9) {
        c.fillStyle = "#00000012";
        c.fillRect(i, 0, 1, 256);
      }
    }),
    1.65,
  );
}
function poster(text: string, sub: string, cost: string, bg: string, fg: string) {
  return print(
    paint(384, 512, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, 384, 512);
      c.strokeStyle = fg;
      c.lineWidth = 6;
      c.strokeRect(10, 10, 364, 492);
      c.fillStyle = fg;
      c.textAlign = "center";
      c.font = "italic 900 90px Arial";
      c.fillText(text, 192, 116, 340);
      c.font = "700 39px Arial";
      c.fillText(sub, 192, 172, 330);
      c.font = "900 160px Arial";
      c.fillText(cost, 192, 354, 334);
      c.fillRect(24, 401, 336, 80);
      c.fillStyle = bg;
      c.font = "bold 50px Arial";
      c.fillText("ALL NIGHT", 192, 457);
    }),
    0.87,
  );
}
function tileFloor() {
  const rand = random(98);
  const map = paint(1024, 1024, (c) => {
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        c.fillStyle = (x + y) % 2 ? "#b3b6a3" : "#c0bfad";
        c.fillRect(x * 128 + 1, y * 128 + 1, 126, 126);
      }
    for (let i = 0; i < 50000; i++) {
      c.fillStyle = rand() > 0.5 ? "#33251818" : "#fff7ed30";
      c.fillRect(rand() * 1024, rand() * 1024, rand() * 3, rand() * 2);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(3.2, 2.5);
  return new T.MeshStandardMaterial({ map, roughness: 0.26 });
}

function storefront(w: World, parent: T.Group, width: number, front: boolean, brand: T.Material) {
  const door = 3.65;
  const panels = front
    ? [
        [0, door - 0.93],
        [door + 0.93, width],
      ]
    : [[0, width]];
  for (const [a, b] of panels) {
    const x = (a + b) / 2;
    w.solid(parent, x, 0.3, 0, b - a, 0.6, 0.22, w.brick, 3.4);
    w.box(parent, x, 0.63, 0.045, b - a, 0.065, 0.25, metal);
    w.box(parent, x, 1.81, 0, b - a, 2.34, 0.028, w.glass);
    const n = Math.ceil((b - a) / 1.65);
    for (let i = 0; i <= n; i++) {
      w.box(parent, a + ((b - a) * i) / n, 1.78, 0.025, 0.075, 2.55, 0.135, metal);
    }
    for (const h of [0.94, 1.02, 2.51]) {
      w.box(parent, x, h, 0.05, b - a, 0.048, 0.022, h === 1.02 ? 0xd9a536 : 0xa33529);
    }
    for (const y of [0.68, 2.88]) w.box(parent, x, y, -0.07, b - a, 0.033, 0.043, y > 1 ? warm : mint);
  }
  if (front) {
    w.box(parent, door, 2.76, 0, 1.87, 0.48, 0.12, metal);
    w.panel(
      parent,
      door,
      2.75,
      0.071,
      1.5,
      0.34,
      label("108    •    BAY ST", "#ffffe0", "#192321", 5, 1.1),
    );
    for (const side of [-1, 1]) {
      const leaf = group(parent, door + side * 0.93, 0, -0.03, side * 1.38);
      const x = -side * 0.45;
      w.box(leaf, x, 1.27, 0, 0.9, 2.48, 0.04, w.glass);
      for (const offset of [-0.43, 0.43]) w.box(leaf, x + offset, 1.25, 0, 0.055, 2.5, 0.07, metal);
      for (const y of [0.14, 2.44]) w.box(leaf, x, y, 0, 0.89, 0.16, 0.07, metal);
      w.pole(leaf, -side * 0.78, 1.15, 0.084, 0.025, 0.56, white);
      w.block(11.25 + side * 0.84, -8.04, 0.19, 0.92);
    }
    w.box(parent, door, 0.014, -1.21, 1.9, 0.024, 1.3, 0x1d2826);
    w.box(parent, 1.82, 2.16, -0.18, 1.29, 0.58, 0.1, 0x141519);
    const sign = print(
      paint(576, 256, (c) => {
        c.strokeStyle = "#43ebfb";
        c.lineWidth = 7;
        c.beginPath();
        c.ellipse(288, 128, 279, 116, 0, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = "#ff3620";
        c.lineWidth = 6;
        c.font = "italic 155px Arial";
        c.strokeText("OPEN", 66, 181, 440);
      }),
      4,
    );
    w.panel(parent, 1.82, 2.16, -0.12, 1.24, 0.53, sign);
    for (const x of [1.36, 2.28]) w.pole(parent, x, 2.69, -0.175, 0.008, 0.47, metal);
  }
  const offer = front
    ? poster("COFFEE", "FRESH BREW", "$1.50", "#933121", "#ffea9c")
    : poster("BAGELS", "BAKED DAILY", "$2", "#e8c759", "#182928");
  w.panel(parent, width - 1, 1.62, 0.09, 0.89, 1.17, offer);
  w.panel(
    parent,
    width - 2.56,
    1.58,
    0.091,
    0.7,
    0.95,
    poster("SODA", "ICE COLD", "99¢", "#274363", "#f6e5ba"),
  );
  const canopy = group(parent, front ? -1.37 : 0, 0, 0);
  width += 1.37;
  w.box(canopy, width / 2, 3.01, 0.58, width + 0.02, 0.17, 1.56, metal);
  w.box(canopy, width / 2, 3.62, 1.23, width, 1.16, 0.27, 0x17221f);
  w.panel(canopy, width / 2, 3.62, 1.372, width, 1.19, brand);
  for (let i = 1; i < width; i += 2.35) w.box(parent, i, 2.88, 0.82, 1.73, 0.068, 0.14, warm);
  w.box(canopy, width / 2, 3.03, 1.391, width, 0.045, 0.045, mint);
  w.box(canopy, width / 2, 4.26, 1.26, width + 0.08, 0.11, 0.43, w.trim);
}

function provisions(w: World, shop: T.Group) {
  const rand = w.rand;
  const pack = packages(w);
  const brands = [
    0xaf3324, 0xf5ad32, 0x539361, 0x227698, 0xede1b5, 0xdb643c, 0xa2cbd2, 0x253742, 0xd2a150,
  ];
  function stock(parent: T.Group, length: number, levels: number, drinks: boolean) {
    const n = Math.floor(length / (drinks ? 0.118 : 0.175));
    for (let row = 0; row < levels; row++) {
      const y = 0.21 + row * 0.325;
      w.box(parent, 0, y, 0, length, 0.04, 0.45, metal);
      w.box(parent, 0, y, 0.228, length, 0.038, 0.016, white);
      let color = brands[0],
        h = 0.2,
        brand = 0;
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5 - n / 2) * length) / n;
        if (j % 4 === 0) {
          brand = Math.floor(rand() * brands.length);
          color = brands[brand];
          h = 0.18 + rand() * 0.078;
          w.box(parent, x, y, 0.242, 0.073, 0.034, 0.01, 0xe89e28);
        }
        if (rand() < 0.04) continue;
        const z = 0.138 - rand() * 0.063;
        if (drinks) {
          w.pole(parent, x, y + h / 2 + 0.026, z, 0.047, h, color);
          w.pole(parent, x, y + h + 0.036, z, 0.025, 0.038, white);
          w.pole(parent, x, y + h + 0.06, z, 0.027, 0.019, red);
          pack(parent, x, y + h * 0.6, z + 0.051, 0.069, 0.084, brand);
          w.pole(parent, x, y + h * 0.6, z, 0.049, 0.071, j % 8 < 4 ? white : 0x374050);
        } else {
          w.box(parent, x, y + h / 2 + 0.023, z, 0.158, h, 0.19, color);
          pack(parent, x, y + h / 2 + 0.023, z + 0.096, 0.158, h, brand);
        }
      }
    }
  }
  for (const x of [6.48, 9.59]) {
    const shelf = group(shop, x, 0, -4.15, quarter);
    w.solid(shelf, 0, 0.8, 0, 3.67, 1.6, 0.92, 0x3a4643);
    for (const sign of [-1, 1]) {
      stock(group(shelf, 0, 0, 0.28 * sign, sign < 0 ? Math.PI : 0), 3.64, 5, false);
      w.box(shelf, sign * 1.83, 0.86, 0, 0.05, 1.68, 1, metal);
    }
    w.box(shelf, 0, 1.76, 0, 3.73, 0.09, 1.04, white);
    const end = group(shop, x, 0, -2.3);
    w.panel(end, 0, 1, 0.022, 0.75, 1.14, poster("CHIPS", "ANY FLAVOR", "2/$3", "#e0ab41", "#4c2d24"));
  }
  const titles = ["COLD DRINKS", "FRESH DAIRY", "ICE CREAM"];
  for (let i = 0; i < 3; i++) {
    const fridge = group(shop, 2.03 + i * 3.96, 0, -8.79);
    w.solid(fridge, 0, 1.21, 0, 3.9, 2.42, 0.9, 0x182225);
    const caseFront = group(fridge, 0, 0, 0.47);
    stock(caseFront, 3.72, 6, true);
    for (let j = 0; j <= 4; j++) {
      const x = (j - 2) * 0.95;
      w.box(caseFront, x, 1.18, 0.29, 0.055, 1.99, 0.062, metal);
      w.box(caseFront, x - 0.032, 1.19, 0.24, 0.024, 1.89, 0.015, luminous(0xa1e6ff, 2.1));
      if (j !== 0) w.pole(caseFront, x - 0.11, 1.16, 0.357, 0.017, 0.52, metal);
    }
    w.box(caseFront, 0, 1.15, 0.26, 3.73, 2, 0.012, w.glass);
    w.panel(caseFront, 0, 2.29, 0.29, 3.86, 0.42, label(titles[i], "#f1fffb", "#056577", 8, 1.45));
  }
  // The counter runs along the entry aisle. Leave room behind for the cashier.
  w.solid(shop, 1.93, 0.48, -4.22, 0.92, 0.96, 3.97, 0x5f412e);
  w.box(shop, 1.93, 0.99, -4.22, 1.05, 0.085, 4.03, 0x52504a);
  for (let i = 0; i < 22; i++) w.box(shop, 2.398, 0.46, -2.37 - 0.178 * i, 0.034, 0.82, 0.155, 0x714931);
  for (const y of [0.1, 0.91]) w.box(shop, 2.411, y, -4.22, 0.043, 0.06, 3.978, metal);
  for (const [id, z, size, angle] of [
    ["retail-cash-register", -3.65, 0.45, -quarter],
    ["drip-coffee-maker", -5.7, 0.59, quarter],
    ["wicker-fruit-basket", -2.62, 0.41, quarter],
  ] as const) {
    const { base } = w.model(id, 9.54, z - 7.6, size, angle);
    base.position.y += 1.032;
  }
  const price = label("$ 1.50", "#fff9d6", "#2e1911", 2.48, 0.8);
  for (let i = 0; i < 3; i++) {
    const size = i === 0 ? 7 : i === 1 ? 4 : 6;
    for (let j = 0; j < size; j++)
      w.pole(shop, 2.19, 1.097 + j * 0.027, -4.83 + i * 0.15, 0.061, 0.111, 0xb0a98b);
    w.pole(shop, 2.19, 1.154 + size * 0.027, -4.83 + i * 0.15, 0.066, 0.019, metal);
  }
  w.panel(shop, 2.44, 0.82, -4.57, 0.29, 0.14, price).rotation.y = quarter;
  w.panel(shop, 1.88, 0.59, -2.222, 0.83, 0.62, label("PAY HERE", "#fff1cf", "#b02919", 3, 1));
  w.box(shop, 1.91, 2.59, -4.98, 0.075, 0.77, 1.82, metal);
  w.panel(
    shop,
    1.97,
    2.593,
    -4.98,
    1.75,
    0.704,
    print(
      paint(896, 360, (c) => {
        c.fillStyle = "#122523";
        c.fillRect(0, 0, 896, 360);
        c.font = "italic bold 68px Georgia";
        c.fillStyle = "#ffc779";
        c.fillText("Moonlight Coffee", 44, 86);
        c.fillRect(44, 110, 800, 4);
        c.font = "500 43px Arial";
        c.fillStyle = "#fff2c7";
        [
          "House blend                       $1.50",
          "Iced latte                            $3.75",
          "Cold brew                          $2.95",
        ].forEach((s, i) => c.fillText(s, 49, 173 + i * 68));
      }),
      0.78,
    ),
  ).rotation.y = quarter;
  for (const z of [-4.16, -5.79]) w.pole(shop, 1.91, 3.04, z, 0.011, 0.28, metal);
  for (const [x, z, width, depth] of [
    [6.48, -4.15, 1.42, 4.26],
    [9.59, -4.15, 1.42, 4.26],
    [1.93, -4.22, 1.66, 4.56],
    [6.09, -8.81, 12, 2.31],
  ]) {
    const shade = paint(128, 128, (c) => {
      c.filter = "blur(8px)";
      c.fillStyle = "#080606";
      c.fillRect(13, 10, 102, 108);
    });
    const occlusion = new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    });
    w.panel(shop, x, 0.012, z, width, depth, occlusion).rotation.x = -quarter;
  }
}

export function deli(w: World) {
  const shop = group(w.build, 7.6, curb, -7.6);
  w.solid(shop, 6.1, 1.8, -9.29, 12.2, 3.6, 0.22, w.plaster);
  w.solid(shop, 12.1, 1.8, -4.7, 0.2, 3.6, 9.4, w.plaster);
  w.panel(shop, 6.1, 0.009, -4.7, 12.2, 9.4, tileFloor()).rotation.x = -quarter;
  w.box(shop, 6.1, 3.26, -4.7, 12.2, 0.16, 9.4, 0x444442);
  for (let i = 0; i <= 12; i++) w.box(shop, i, 3.172, -4.7, 0.025, 0.02, 9.4, 0x606050);
  for (let i = 0; i <= 9; i++) w.box(shop, 6.1, 3.172, -i, 12.2, 0.02, 0.024, 0x606050);
  for (const x of [1.5, 4.5, 7.5, 10.5])
    for (const z of [-1.5, -4.5, -7.5]) {
      w.box(shop, x, 3.105, z, 0.43, 0.092, 1.93, metal);
      w.box(shop, x, 3.05, z, 0.36, 0.04, 1.89, warm);
    }
  const brand = fascia();
  storefront(w, shop, 12.2, true, brand);
  storefront(w, group(shop, 0, 0, -9.4, -quarter), 9.4, false, brand);
  provisions(w, shop);
  for (const x of [10.7, 16.65])
    for (const z of [-10.14, -14.53]) lamp(w.scene, x, 2.99, z, 0xffe6c8, 13.5, 6.1);
  lamp(w.scene, 11.25, 2.88, -6.41, 0xffcd85, 12, 5.6);
}
