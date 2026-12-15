import { type World, group, luminous, paint, print, quarter } from "./world";
import * as T from "three";
import { label } from "./deli";

const dark = 0x121821,
  gold = 0xa28454;
const bulb = luminous(0xffac4d, 4.2);

function feature(w: World, id: string, title: string, color: string, credit: string) {
  const photo = w.assets.maps.get(id)!.image as HTMLImageElement;
  return print(
    paint(512, 810, (c) => {
      c.fillStyle = "#0d1115";
      c.fillRect(0, 0, 512, 810);
      c.drawImage(photo, -34, 34, 580, 580);
      const shade = c.createLinearGradient(0, 354, 0, 626);
      shade.addColorStop(0, "#13131800");
      shade.addColorStop(1, "#0d1115");
      c.fillStyle = shade;
      c.fillRect(0, 354, 512, 272);
      c.textAlign = "center";
      c.font = "800 20px Arial";
      c.fillStyle = "#f7e6b4";
      c.fillText(credit, 256, 26);
      c.fillStyle = color;
      c.font = "900 italic 100px Georgia";
      c.fillText(title, 256, 624, 472);
      c.fillStyle = "#dcdacb";
      c.font = "bold 22px Arial";
      c.fillText("F R I D A Y     •     S A T U R D A Y", 256, 693);
      c.fillRect(99, 720, 314, 1);
      c.font = "bold 30px Arial";
      c.fillText("8 PM   /   11 PM", 256, 766);
    }),
    1.05,
  );
}
function lightbox(w: World, face: T.Group, x: number, art: T.Material) {
  w.box(face, x, 1.58, 0.24, 1.42, 2.17, 0.27, dark);
  w.panel(face, x, 1.58, 0.38, 1.28, 2.025, art);
  w.box(face, x, 2.63, 0.416, 1.32, 0.028, 0.07, bulb);
}
function lobby(w: World, face: T.Group, n: number, backdrop: string) {
  const image = w.assets.maps.get(backdrop)!;
  const picture = print(image, backdrop === "a7" ? 0.48 : 0.93);
  for (let j = 0; j < n; j++) {
    const width = 10.84 / n;
    const x = 0.68 + width * (j + 0.5);
    w.panel(face, x, 1.66, -1.45, width, 3.09, picture);
    if (j !== 0) w.box(face, x - width / 2, 1.6, -0.79, 0.061, 3.24, 1.35, dark);
  }
  w.box(face, 6.1, 0.135, -0.72, 11.6, 0.16, 1.56, 0x433524);
  w.box(face, 6.1, 2.98, -0.72, 11.6, 0.31, 1.56, 0x4a4946);
  for (let i = 0; i < 7; i++) {
    const x = 1.28 + 1.6 * i;
    w.pole(face, x, 2.783, -0.62, 0.091, 0.086, bulb);
    w.box(face, x, 1.28, -0.36, 0.048, 2.19, 0.085, 0x322c23);
  }
  for (const x of [0.38, 11.82]) w.box(face, x, 1.56, -0.75, 0.76, 3.21, 1.97, w.plaster);
  for (const x of [5.76, 6.44]) {
    w.pole(face, x, 1.24, 0.331, 0.023, 0.58, gold);
    for (const y of [0.985, 1.495]) w.pole(face, x, y, 0.276, 0.017, 0.115, gold).rotation.x = quarter;
  }
}

export const storefronts = {
  noodles: "KING • NOODLES",
  records: "VINYL ROOM",
  hotel: "MARLOWE HOTEL",
  cinema: "BAY CINEMA",
  club: "BLUE HOUR",
  laundry: "DRY CLEANING",
  diner: "COMET DINER",
  cafe: "EMBER COFFEE",
  audio: "HIGH FIDELITY",
  studio: "SILVER STUDIO",
  radio: "ORION FM   97.2",
  arcade: "NIGHT ARCADE",
  sweets: "STARLIGHT SODA",
  sundaes: "MALTS • SUNDAES",
  books: "ATLAS BOOKS",
  gallery: "PRISM GALLERY",
};
export type Shop = keyof typeof storefronts;
export function localShop(w: World, face: T.Group, name: Shop) {
  if (name === "arcade") {
    lobby(w, face, 4, "a7");
    const neon = luminous(0x817dff, 4);
    for (const x of [1.8, 3.58, 5, 7.2, 8.62, 10.4]) {
      w.box(face, x, 0.97, -0.68, 0.972, 1.89, 0.85, dark);
      w.box(face, x, 1.85, -0.54, 1.02, 0.348, 0.96, 0x502578);
      w.box(face, x, 1.03, -0.24, 0.99, 0.13, 0.49, 0x32234a);
      w.box(face, x, 1.1, -0.01, 1, 0.033, 0.041, neon);
      w.box(face, x, 1.45, -0.24, 0.79, 0.474, 0.047, luminous(x < 6 ? 0x1ce9fb : 0xff238f, 1.8));
      for (let i = 0; i < 6; i++)
        w.box(
          face,
          x + (w.rand() - 0.5) * 0.67,
          1.27 + 0.32 * w.rand(),
          -0.2,
          0.044,
          0.041,
          0.047,
          0xffffff,
        );
      w.pole(face, x - 0.234, 1.17, -0.123, 0.036, 0.16, 0xe84357);
    }
  } else if (name === "radio") {
    lobby(w, face, 4, "a9");
    for (let i = 0; i < 50; i++) {
      const h = 0.18 + w.rand() * 1.66;
      w.box(
        face,
        1.18 + i * 0.201,
        1.44,
        -0.181,
        0.115,
        h,
        0.115,
        luminous(i % 3 ? 0xff8732 : 0xff4365, 1.46),
      );
    }
  } else if (name === "books") {
    lobby(w, face, 3, "a13");
    const shelves = print(
      paint(1024, 512, (c) => {
        c.fillStyle = "#261914";
        c.fillRect(0, 0, 1024, 512);
        const colors = ["#c3693d", "#38464b", "#7c3230", "#b7a373", "#337375", "#503536"];
        for (let i = 0; i < 5; i++) {
          const floor = 99 + i * 102;
          for (let x = 0; x < 1024; ) {
            const width = 10 + w.rand() * 26,
              h = 50 + w.rand() * 40;
            c.fillStyle = colors[Math.floor(w.rand() * colors.length)];
            c.fillRect(x, floor - h, width - 2, h);
            c.fillStyle = "#fff2b472";
            c.fillRect(x + 2, floor - h + 7, width - 6, 2);
            c.fillRect(x + 2, floor - 10, width - 6, 3);
            x += width;
          }
        }
      }),
      0.83,
    );
    for (const x of [2.95, 9.25]) {
      w.panel(face, x, 1.43, -0.52, 4.11, 2.18, shelves);
      for (let i = 0; i <= 5; i++) w.box(face, x, 0.34 + 0.437 * i, -0.4, 4.17, 0.052, 0.31, 0x60412b);
    }
    w.panel(face, 6.09, 1.82, 0.19, 1.32, 0.43, label("RARE & USED", "#27211c", "#f2c66a", 4, 0.92));
  } else if (name === "gallery" || name === "studio") {
    lobby(w, face, 4, "a13");
    for (const [index, id] of (name === "gallery"
      ? ["p18", "p11", "p4", "p39"]
      : ["a7", "a13", "a9", "a7"]
    ).entries()) {
      const x = [1.96, 4.35, 7.88, 10.24][index];
      w.box(face, x, 1.5, -0.39, 2.1, 2.47, 0.2, 0xdeb68f);
      w.panel(face, x, 1.53, -0.279, 1.8, 1.8, print(w.assets.maps.get(id)!, 1.06));
      w.box(face, x, 2.68, -0.21, 0.98, 0.04, 0.16, bulb);
    }
  } else if (name === "diner" || name === "sundaes" || name === "cafe" || name === "sweets") {
    lobby(w, face, 3, "a9");
    for (const x of [2.62, 6.1, 9.58]) {
      w.box(face, x, 1.02, -0.69, 1.66, 0.075, 0.76, 0xf2cdb0);
      w.pole(face, x, 0.56, -0.69, 0.065, 0.87, w.trim);
      for (const side of [-1, 1]) {
        w.box(face, x + side * 1.14, 0.49, -0.71, 0.62, 0.55, 1.18, 0x9f1f2b);
        w.box(face, x + side * 1.4, 1.09, -0.71, 0.16, 0.85, 1.18, 0xb32933);
        w.pole(face, x + side * 0.42, 1.17, -0.66, 0.066, 0.22, 0xe6bc81);
      }
      w.pole(face, x, 2.51, -0.64, 0.018, 0.74, dark);
      w.surface(face, new T.CylinderGeometry(0.14, 0.35, 0.27, 20), x, 2.14, -0.64, bulb);
    }
    for (const y of [0.32, 0.47, 2.96])
      w.box(
        face,
        6.1,
        y,
        0.36,
        11.8,
        0.041,
        0.05,
        luminous(
          y === 0.47 ? 0xff2152 : name === "cafe" ? 0xffaf53 : name === "sweets" ? 0xf865ae : 0x21ede6,
          3.3,
        ),
      );
  } else if (name === "cinema") {
    lobby(w, face, 3, "a13");
    const art = [
      feature(w, "p11", "Afterglow", "#ff6049", "A  F I L M  B Y  J O  L E E"),
      feature(w, "p39", "NORTH", "#c4e9ee", "S E V E N  P I E R S  P I C T U R E S"),
      feature(w, "p18", "Elsewhere", "#ffb647", "M A R A   G R E E N"),
    ];
    [1.43, 3.24, 9.01, 10.78].forEach((x, i) => lightbox(w, face, x, art[i % 3]));
    w.box(face, 6.1, 3.29, 1.09, 5.39, 0.35, 2.28, 0x0c2435);
    w.box(face, 6.1, 3.84, 2.14, 5.39, 0.78, 0.19, 0x0c2435);
    w.panel(
      face,
      6.1,
      3.84,
      2.243,
      5.27,
      0.75,
      label("B A Y   C I N E M A", "#81e9ff", "#0c1720", 7, 2.56),
    );
    w.panel(
      face,
      6.1,
      3.29,
      2.244,
      5.23,
      0.312,
      label("AFTERGLOW   •   NOW SHOWING", "#211f20", "#fff0ce", 14, 1.42),
    );
    for (let i = 0; i < 34; i++) {
      w.pole(face, 3.53 + 0.155 * i, 3.075, 2.14, 0.039, 0.086, bulb);
    }
  } else if (name === "club") {
    lobby(w, face, 3, "a9");
    const art = feature(w, "p4", "S O U L", "#ff749c", "B L U E    H O U R    L I V E");
    lightbox(w, face, 2.16, art);
    lightbox(w, face, 10.02, art);
    for (let j = 0; j < 4; j++) {
      const x = 4.61 + 1.02 * j;
      w.pole(face, x, 1.84, -0.83, 0.062, 1.21, gold);
      w.pole(face, x, 1.26, -0.83, 0.26, 0.037, 0x722c28);
    }
  } else if (name === "records" || name === "audio") {
    lobby(w, face, 3, "a9");
    for (let j = 0; j < 8; j++) {
      const disk = group(face, 1.43 + j * 1.34, 1.87, -0.23);
      w.pole(disk, 0, 0, 0, 0.445, 0.052, dark).rotation.x = quarter;
      w.pole(disk, 0, 0, 0.031, 0.143, 0.012, j % 2 ? 0xd4a036 : 0x8a1e23).rotation.x = quarter;
    }
  } else if (name === "noodles") {
    lobby(w, face, 3, "a9");
    for (const x of [1.28, 2.72, 4.16, 8.04, 9.48, 10.92]) {
      w.pole(face, x, 2.47, 1.07, 0.02, 0.7, dark);
      w.surface(
        face,
        new T.SphereGeometry(0.233, 20, 12),
        x,
        2.07,
        1.07,
        luminous(0xff450d, 2.7),
      ).scale.y = 1.26;
      for (const side of [-1, 1]) w.pole(face, x, 2.07 + 0.281 * side, 1.07, 0.105, 0.075, dark);
      for (let j = -4; j <= 4; j++)
        w.pole(face, x, 2.07 + j * 0.05, 1.07, 0.236 * Math.sqrt(1 - (j * 0.17) ** 2), 0.009, 0x612a19);
    }
  } else if (name === "laundry") {
    lobby(w, face, 3, "a7");
    w.panel(face, 6.08, 2.084, 0.251, 1.63, 0.48, label("C L O S E D", "#ffe9c4", "#96333d", 4, 0.85));
  } else {
    lobby(w, face, 4, "a13");
    w.box(face, 6.09, 2.84, 1.24, 4.16, 0.5, 2.58, 0x102123);
    w.panel(face, 6.09, 2.84, 2.54, 3.9, 0.41, label("M A R L O W E", "#ffdd91", "#132121", 9, 1.28));
    for (const x of [4.18, 8]) {
      w.pole(face, x, 1.45, 2.28, 0.049, 2.9, gold);
      const p = face.localToWorld(new T.Vector3(x, 0, 2.28));
      w.block(p.x, p.z, 0.12, 0.12);
    }
  }
}
