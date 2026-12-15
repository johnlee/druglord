import * as T from "three";
import { blocks, edge, columns, planters } from "./sim";
import { paint, random } from "./lights";

const shops = [
  ["PACIFIC", "HOTEL", "#ff465f"],
  ["AURORA", "CLUB", "#00e6ff"],
  ["K O I", "RAMEN", "#ff5244"],
  ["NOVA", "ARCADE", "#18efff"],
  ["PALACE", "CINEMA", "#feb94d"],
  ["ATLAS", "METRO", "#50ffff"],
  ["NORTH", "PIER", "#eb927c"],
  ["MUSE", "GALLERY", "#b890ff"],
  ["SALT", "CAFÉ", "#ffd25f"],
  ["BAY", "RECORDS", "#f367e8"],
  ["JUNCTION", "TRANSIT", "#41cdff"],
  ["KITE", "MARKET", "#ff635b"],
  ["WEST", "GARAGE", "#ac9dff"],
  ["TIDE", "BATHS", "#2bffca"],
  ["VELVET", "LOUNGE", "#fd588c"],
  ["SOUTH", "DEPOT", "#ffad40"],
];
const iron = 0x192035,
  stone = 0x53637e,
  shade = 0x0c1221,
  amber = 0xffc06b;
function front(index: number) {
  const [name, trade, neon] = shops[index],
    rand = random(index + 8);
  return paint(768, 768, (c) => {
    const rect = (x: number, y: number, w: number, h: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    rect(0, 0, 768, 768, ["#393855", "#22324b", "#48384d", "#293f54"][index % 4]);
    for (let y = 0; y < 768; y += 8)
      for (let x = -16; x < 768; x += 32)
        rect(x + (y % 16) * 2, y, 31, 7, rand() < 0.5 ? "#02061630" : "#ad9ab710");
    for (let k = 0; k < 3; k++) {
      const top = k * 156 + 18;
      rect(0, top - 18, 768, 10, "#13182b");
      for (let j = 0; j < 6; j++) {
        const x = 18 + j * 126;
        rect(x - 4, top - 4, 102, 123, "#161929");
        const grad = c.createLinearGradient(0, top, 0, top + 114);
        const lit = rand() < 0.34;
        grad.addColorStop(0, lit ? "#ffce8e" : "#506287");
        grad.addColorStop(1, lit ? "#904350" : "#0e1b31");
        c.fillStyle = grad;
        c.fillRect(x, top, 94, 114);
        if (lit) for (let y = 0; y < rand() * 90; y += 6) rect(x, top + y, 94, 2, "#643c4aba");
        rect(x + 44, top, 5, 114, "#14192b");
        rect(x, top + 33, 94, 6, "#161d31");
        rect(x - 8, top + 115, 110, 5, "#746780");
        rect(x - 8, top + 120, 110, 10, "#101327");
        if ((index + k) % 3 === 0) {
          rect(x - 3, top + 72, 100, 5, "#0b1120");
          for (let n = 0; n < 13; n++) rect(x + n * 7.5, top + 77, 2, 38, "#0a1022");
        }
      }
    }
    rect(0, 477, 768, 291, "#0a0e1c");
    for (let i = 0; i < 7; i++) {
      const x = 12 + i * 108;
      const g = c.createLinearGradient(x, 581, x, 744);
      g.addColorStop(0, index % 2 ? neon : "#ffd392");
      g.addColorStop(0.32, index % 2 ? "#30547c" : "#aa5053");
      g.addColorStop(1, "#121527");
      c.fillStyle = g;
      c.fillRect(x, 581, 96, 161);
      rect(x, 604, 96, 5, "#111423");
      if (i !== 3 && (index === 1 || index === 3 || index === 14)) {
        // Club light columns and arcade display banks.
        rect(x, 610, 96, 135, "#091326");
        for (let k = 0; k < 10; k++) {
          const h = 20 + rand() * 85;
          rect(x + 6 + k * 9, 723 - h, 4, h, k % 3 ? neon : "#b53bff");
        }
        if (index === 3) {
          rect(x + 14, 630, 67, 98, "#141028");
          rect(x + 21, 635, 53, 38, "#776de6");
          rect(x + 17, 678, 62, 5, "#ff497d");
          rect(x + 28, 693, 40, 20, "#060b15");
        }
      } else if (i !== 3 && [0, 2, 8, 13].includes(index)) {
        // Warm pendant lamps, booth seating and etched glass.
        rect(x + 46, 608, 2, 18, "#37192a");
        c.fillStyle = "#ffedba";
        c.beginPath();
        c.arc(x + 47, 634, 10, 0, Math.PI * 2);
        c.fill();
        rect(x + 4, 687, 88, 47, "#4e2533");
        rect(x + 12, 680, 72, 6, "#171325");
        rect(x + 44, 681, 6, 60, "#171325");
        rect(x, 717, 96, 26, "#14132b");
        if (index === 2) for (let t = 0; t < 4; t++) rect(x + t * 24, 608, 21, 22, "#9c2839");
        if (index === 0) for (let t = 0; t < 4; t++) rect(x + t * 24, 608, 3, 135, "#37192a77");
      } else if (i !== 3 && [6, 10, 12, 15].includes(index)) {
        rect(x, 610, 96, 134, "#26314c");
        for (let y = 610; y < 744; y += 8) rect(x, y, 96, 2, "#151b29");
        rect(x, 679, 96, 9, neon);
      } else if (i !== 3) {
        for (let r = 0; r < 3; r++) {
          const y = 633 + r * 34;
          for (let j = 0; j < 8; j++) {
            const h = 6 + rand() * 15;
            rect(x + 4 + j * 11, y - h, 9, h, rand() > 0.5 ? "#211729" : "#342640");
          }
          rect(x, y, 96, 4, "#090e17");
          rect(x, y + 4, 96, 2, neon);
        }
      } else {
        rect(x + 8, 614, 80, 130, "#0c1628a0");
        rect(x + 77, 665, 4, 34, "#ffcc8f");
      }
      rect(x + 16, 586, 64, 4, "#ffffdd");
    }
    c.textAlign = "center";
    c.shadowColor = neon;
    c.shadowBlur = 20;
    c.fillStyle = neon;
    c.font = "900 68px sans-serif";
    for (let i = 0; i < 3; i++) c.fillText(name, 270, 551, 478);
    c.fillStyle = "#ffefdf";
    c.font = "bold 29px sans-serif";
    c.fillText(trade, 640, 537, 180);
    rect(0, 473, 768, 4, neon);
    rect(0, 565, 768, 4, neon);
    c.shadowBlur = 0;
    for (let x = 0; x < 768; x += 54) rect(x, 755, 46, 2, "#748494");
    for (let i = 0; i < 6500; i++) rect(rand() * 768, rand() * 768, rand() * 3, rand() * 2, "#03072230");
  });
}

export function district(
  scene: T.Scene,
  lamp: (x: number, y: number, z: number, c: number, size: number) => void,
  exit?: { x: number; z: number },
) {
  const textures: T.Texture[] = [],
    rand = random(17);
  const bodies = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), 6500);
  const bulbs = new T.InstancedMesh(bodies.geometry, new T.MeshBasicMaterial(), 3200);
  bodies.count = bulbs.count = 0;
  scene.add(bodies, bulbs);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    lit = false,
    angle = 0,
  ) {
    const batch = lit ? bulbs : bodies;
    matrix.makeRotationZ(angle);
    matrix.scale(new T.Vector3(w, h, d));
    matrix.setPosition(x, y, z);
    batch.setMatrixAt(batch.count, matrix);
    batch.setColorAt(batch.count++, color.setHex(c));
  }
  // Trim is split by facade to reject whole streets behind the camera.
  const spans: { start: number; end: number; x: number; z: number; normalX: number; normalZ: number }[] =
    [];
  const plane = new T.PlaneGeometry();
  function panel(map: T.Texture, x: number, y: number, z: number, w: number, h: number, yaw: number) {
    const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map }));
    m.position.set(x, y, z);
    m.scale.set(w, h, 1);
    m.rotation.y = yaw;
    scene.add(m);
  }
  function poster(text: string, tone: string, vertical = false) {
    const t = paint(vertical ? 128 : 512, vertical ? 640 : 128, (c) => {
      const w = c.canvas.width,
        h = c.canvas.height;
      c.fillStyle = "#091022";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = tone;
      c.shadowColor = tone;
      c.shadowBlur = 12;
      c.lineWidth = 5;
      c.strokeRect(6, 6, w - 12, h - 12);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "900 78px sans-serif";
      for (const fill of [tone, tone, "#fff8ef"]) {
        c.fillStyle = fill;
        if (vertical)
          Array.from(text).forEach((letter, i) =>
            c.fillText(letter, 64, 42 + ((i + 0.5) * 552) / text.length, 102),
          );
        else c.fillText(text, 256, 68, 466);
      }
    });
    textures.push(t);
    return t;
  }
  // A continuous ring of towers encloses the walkable streets.
  const skyline = paint(512, 1024, (c) => {
    c.fillStyle = "#141b35";
    c.fillRect(0, 0, 512, 1024);
    for (let y = 0; y < 1024; y += 26)
      for (let x = 0; x < 512; x += 18) {
        c.fillStyle = rand() < 0.7 ? "#263455" : rand() < 0.52 ? "#ffbd8d" : "#8ad9ff";
        c.fillRect(x, y, 14, 17);
      }
  });
  textures.push(skyline);
  const towers = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ map: skyline }),
    120,
  );
  let tower = 0;
  for (let i = 0; i < 100; i++) {
    const theta = i * 2.4,
      r = 70 + rand() * 40;
    const x = Math.sin(theta) * r,
      z = Math.cos(theta) * r;
    if (Math.max(Math.abs(x), Math.abs(z)) < 62) continue;
    const w = 7 + rand() * 10,
      h = 10 + rand() * 54;
    towers.setMatrixAt(tower++, matrix.makeScale(w, h, w).setPosition(x, h * 0.5, z));
    box(x, h + 0.9, z, w * 0.73, 1.8, w * 0.74, iron);
    box(x, h + 3, z, 0.15, 6, 0.15, stone);
    box(x, h + 6, z, 0.32, 0.4, 0.32, 0xff3355, true);
  }
  towers.count = tower;
  scene.add(towers);
  for (const side of [-1, 1]) {
    box(0, 0.65, side * (edge + 0.14), 109, 1.3, 0.28, iron);
    box(side * (edge + 0.14), 0.65, 0, 0.28, 1.3, 109, iron);
    for (let x = -52; x <= 52; x += 4) {
      box(x, 1.28, side * edge, 3.6, 0.06, 0.1, amber, true);
      box(side * edge, 1.28, x, 0.1, 0.06, 3.6, amber, true);
    }
  }
  blocks.forEach(([x, z, w, d], index) => {
    const height = [14, 14, 13, 15, 17, 11, 9, 16, 10, 12, 12, 9, 9, 17, 15, 10][index];
    const [name, trade, neon] = shops[index],
      accent = parseInt(neon.slice(1), 16);
    const facade = front(index);
    textures.push(facade);
    box(x, 0.075, z, w + 2.15, 0.15, d + 2.15, stone);
    box(x, height / 2, z, w, height, d, iron);
    box(x, height + 0.08, z, w + 0.42, 0.23, d + 0.42, shade);
    box(x, height + 0.22, z, w + 0.28, 0.075, d + 0.28, accent, true);
    box(x - 1, height + 1, z, 5, 2, 4, iron);
    for (let j = 0; j < 4; j++) box(x + 3, height + 0.35 + j * 0.35, z - 2, 2.5, 0.16, 2.5, stone);
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2,
        u = Math.round(Math.cos(a)),
        v = Math.round(Math.sin(a)),
        len = side % 2 ? d : w,
        r = (side % 2 ? w : d) / 2;
      function trim(
        t: number,
        y: number,
        b: number,
        width: number,
        h: number,
        depth: number,
        c: number,
        lit = false,
      ) {
        box(
          x + u * t + v * (r + b),
          y,
          z - v * t + u * (r + b),
          side % 2 ? depth : width,
          h,
          side % 2 ? width : depth,
          c,
          lit,
        );
      }
      const start = bodies.count;
      panel(facade, x + v * (r + 0.02), height / 2, z + u * (r + 0.02), len, height, a);
      trim(0, height * 0.38, 0.25, len, 0.22, 0.6, shade);
      trim(0, height * 0.38 - 0.12, 0.55, len, 0.055, 0.07, accent, true);
      trim(0, height * 0.25, 0.36, len, 0.18, 0.8, iron);
      trim(0, height * 0.25 - 0.09, 0.77, len, 0.06, 0.05, accent, true);
      for (let j = 0; j <= 7; j++)
        trim(-len / 2 + (j * len) / 7, height * 0.125, 0.12, 0.15, height * 0.25, 0.22, iron);
      for (let j = 0; j <= 6; j++) {
        const offset = -len / 2 + (j * len) / 6;
        trim(offset, height * 0.7, 0.12, 0.19, height * 0.6, 0.28, stone);
        if (j < 6 && index < 6)
          for (let k = 0; k < 3; k++) {
            trim(offset + len / 12, height * (0.42 + k * 0.204), 0.24, len / 6 - 0.12, 0.15, 0.48, iron);
          }
      }
      if (side === 2 || side === (x < 0 ? 3 : 1)) {
        // Rear service runs, condenser grilles and fire balconies.
        trim(-len * 0.36, height * 0.51, 0.17, 0.14, height * 0.97, 0.2, iron);
        for (let level = 0; level < 3; level++) {
          const floor = height * (0.42 + level * 0.205);
          trim(0, floor, 0.69, 5, 0.14, 1.35, shade);
          trim(0, floor + 0.95, 1.34, 5, 0.07, 0.06, stone);
          for (let k = -6; k <= 6; k++) trim(k * 0.4, floor + 0.5, 1.34, 0.05, 1, 0.05, iron);
          trim(len * 0.34, floor + 0.5, 0.36, 1.83, 0.9, 0.72, stone);
          for (let k = -3; k <= 3; k++)
            trim(len * 0.34, floor + 0.5 + k * 0.103, 0.75, 1.69, 0.047, 0.03, shade);
        }
      } else {
        const sx = x + u * (len * 0.34) + v * (r + 1.06),
          sz = z - v * (len * 0.34) + u * (r + 1.06);
        trim(len * 0.34, 6.2, 1.06, 0.38, 5.1, 1.27, shade);
        const blade = poster(index < 2 ? trade : name.replaceAll(" ", ""), neon, true);
        for (const dir of [-1, 1])
          panel(blade, sx + dir * u * 0.21, 6.2, sz - dir * v * 0.21, 1.23, 5, a + (dir * Math.PI) / 2);
        lamp(sx, 5, sz, accent, 5.3);
        lamp(x + v * (r + 0.95), height * 0.275, z + u * (r + 0.95), accent, 8.6);
      }
      spans.push({ start, end: bodies.count, x: x + v * r, z: z + u * r, normalX: v, normalZ: u });
    }
  });
  // Two suspended rail spans and a station clock over Junction Avenue.
  for (const z of [-26, 26]) {
    box(0, 6, z, 107, 0.65, 3, iron);
    for (const dz of [-1.51, 1.51]) {
      box(0, 6.23, z + dz, 107, 0.09, 0.08, 0x76caff, true);
      for (let j = -52; j < 53; j += 2)
        box(j, 6.87, z + dz, 2.26, 0.105, 0.13, stone, false, j % 4 ? 0.49 : -0.49);
      box(0, 7.45, z + dz, 107, 0.16, 0.15, iron);
    }
    for (const [x] of columns.filter((c) => c[1] === z)) {
      box(x, 3, z, 0.52, 6, 0.62, stone);
      box(x, 1, z, 0.59, 0.36, 0.7, amber, true);
      box(x, 5.4, z, 2.3, 0.36, 2.8, stone);
    }
    for (let i = -46; i < 50; i += 9) {
      box(i, 5.62, z, 2, 0.09, 0.31, 0xa4ffff, true);
      lamp(i, 5.48, z, 0x73edff, 3.7);
    }
    panel(poster(z < 0 ? "NORTH PIER" : "SOUTH LINE", "#6bedff"), 0, 6.6, z + 1.61, 8, 1.9, 0);
  }
  // High mast lamps, cross-street festoons and a lantern arcade.
  for (const side of [-1, 1])
    for (const z of [-42, -30, -17, -6, 6, 17, 30, 42]) {
      const x = side * 5.12;
      box(x, 2.47, z, 0.11, 4.95, 0.11, iron);
      box(x, 0.42, z, 0.26, 0.84, 0.26, iron);
      box(x - side * 0.8, 4.97, z, 1.69, 0.12, 0.15, stone, false, -side * 0.14);
      box(x - side * 1.6, 5.02, z, 0.84, 0.09, 0.33, 0xffdfa0, true);
      lamp(x - side * 1.6, 4.95, z, 0xffbb60, 3.5);
    }
  for (const z of [-16, -6, 6, 17]) {
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.72,
        y = 6.65 + i * i * 0.016;
      box(x, y, z, 0.76, 0.036, 0.045, shade, false, i * 0.043);
      box(x, y - 0.1, z, 0.035, 0.22, 0.035, iron);
      const c = i % 3 ? 0xffb65f : 0xff4758;
      box(x, y - 0.27, z, 0.135, 0.19, 0.135, c, true);
      lamp(x, y - 0.26, z, c, 1.34);
    }
  }
  // Raised cinema marquee.
  const clock = paint(512, 512, (c) => {
    c.fillStyle = "#111928";
    c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    c.strokeStyle = "#ffca85";
    c.lineWidth = 10;
    c.beginPath();
    c.arc(0, 0, 236, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#ffeccc";
    for (let i = 0; i < 60; i++) {
      c.rotate(Math.PI / 30);
      c.fillRect(-4, 179, 8, i % 5 === 0 ? 40 : 15);
    }
    c.rotate(0.86);
    c.fillRect(-7, -167, 14, 172);
    c.rotate(-1.77);
    c.fillRect(-10, -106, 20, 118);
  });
  textures.push(clock);
  box(-8, 16, -9, 3.8, 6, 3.8, iron);
  panel(clock, -8, 17, -7.06, 3.7, 3.7, 0);
  for (let i = 0; i < 6; i++) box(-8, 19 + 0.35 * i, -9, 4.4 - i * 0.61, 0.36, 4.4 - i * 0.61, stone);
  box(-8, 22, -9, 0.09, 3, 0.09, amber, true);
  // Pier wheel, visible above the northern rail line.
  for (let j = 0; j < 64; j++) {
    const theta = (j * Math.PI) / 32,
      cs = Math.cos(theta),
      sn = Math.sin(theta);
    for (const r of [10.3, 11.2])
      box(
        cs * r,
        15 + sn * r,
        -59,
        1.18,
        0.105,
        0.18,
        j % 4 ? 0xff784d : 0xffd591,
        true,
        theta + Math.PI * 0.5,
      );
    if (j % 4 === 0) {
      box(cs * 5.5, 15 + sn * 5.5, -59, 11, 0.1, 0.14, 0xffdf9d, true, theta);
      box(cs * 11.2, 14.5 + sn * 11.2, -58.5, 1.23, 1.16, 0.93, iron);
      box(cs * 11.2, 14.72 + sn * 11.2, -58, 1.06, 0.39, 0.11, 0xffae66, true);
    }
  }
  for (const i of [-1, 1]) box(i * 3, 7, -58, 0.42, 17, 0.65, stone, false, i * 0.38);
  panel(poster("PIER 09", "#ffc374"), 0, 15, -57.9, 5, 1.3, 0);
  // Inset trees and planters on the west promenade.
  const leaves = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshLambertMaterial({ flatShading: true }),
    200,
  );
  let leaf = 0;
  for (const [x, z] of planters) {
    box(x, 0.28, z, 1.46, 0.56, 1.53, iron);
    box(x, 1.78, z, 0.16, 3.56, 0.16, 0x462e36);
    for (const side of [-1, 1])
      box(x + side * 0.47, 2.7, z, 0.1, 1.68, 0.12, 0x462e36, false, -side * 0.58);
    for (let j = 0; j < 22; j++) {
      const dx = rand() * 3.5 - 1.75,
        dz = rand() * 3.5 - 1.75;
      leaves.setMatrixAt(
        leaf,
        matrix
          .makeScale(0.7 + rand() * 0.64, 0.65 + rand() * 0.5, 1.15)
          .setPosition(x + dx, 4.28 + rand() - 0.35 * (Math.abs(dx) + Math.abs(dz)), z + dz),
      );
      leaves.setColorAt(leaf++, color.setHex([0x832d62, 0xe75c88, 0xfe8e94, 0xd54e75][j % 4]));
    }
    lamp(x, 2.8, z, 0xff567a, 4);
  }
  leaves.count = leaf;
  scene.add(leaves);
  // Covered market, eastern square
  for (const z of [6, 10, 14, 18]) {
    box(35, 2.85, z, 4, 0.2, 3.8, 0x9c3247);
    for (let j = 0; j < 8; j++)
      box(33, 2.6, z - 1.75 + j * 0.5, 0.08, 0.45, 0.49, j % 2 ? 0xff6049 : 0xffd395, true);
    for (const dx of [-1.8, 1.8])
      for (const dz of [-1.7, 1.7]) box(35 + dx, 1.4, z + dz, 0.075, 2.8, 0.075, iron);
    lamp(34, 2.4, z, amber, 4);
  }
  if (exit) {
    box(exit.x, 0.025, exit.z, 5, 0.05, 4, 0x14af88, true);
    for (const dx of [-2.5, 2.5]) box(exit.x + dx, 2, exit.z, 0.16, 4, 0.16, 0x32ffae, true);
    panel(poster("↓  EXIT  ↓", "#4affaf"), exit.x, 3.8, exit.z + 0.12, 5, 1.1, 0);
    lamp(exit.x, 3.7, exit.z + 0.25, 0x00ff99, 6);
  }
  if (bodies.count > 6500 || bulbs.count > 3200)
    throw Error("District geometry exceeded batch capacity");
  const total = bodies.count,
    matrices = bodies.instanceMatrix.array.slice(),
    colors = bodies.instanceColor!.array.slice();
  bodies.frustumCulled = false;
  let previous = "";
  function update(x: number, z: number, yaw: number) {
    const key = [Math.round(x), Math.round(z), Math.round(yaw * 5)].join("/");
    if (key === previous) return;
    previous = key;
    let end = 0,
      count = 0;
    function copy(from: number, to: number) {
      bodies.instanceMatrix.array.set(matrices.subarray(from * 16, to * 16), count * 16);
      bodies.instanceColor!.array.set(colors.subarray(from * 3, to * 3), count * 3);
      count += to - from;
    }
    for (const span of spans) {
      const dx = x - span.x,
        dz = z - span.z;
      if (
        dx * span.normalX + dz * span.normalZ < -2 ||
        dx * dx + dz * dz > 2400 ||
        dx * Math.sin(yaw) - dz * Math.cos(yaw) > 14
      ) {
        copy(end, span.start);
        end = span.end;
      }
    }
    copy(end, total);
    bodies.count = count;
    bodies.instanceColor!.needsUpdate = bodies.instanceMatrix.needsUpdate = true;
  }
  return {
    update,
    dispose() {
      for (const t of textures) t.dispose();
      bodies.dispose();
      bulbs.dispose();
      towers.dispose();
      leaves.dispose();
    },
  };
}
