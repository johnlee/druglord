import * as T from "three";
import {
  type World,
  group,
  paint,
  luminous,
  quarter,
  lamp,
  curb,
  crossings,
  lanternZ,
  isOuterApproach,
} from "./world";
import { label } from "./deli";

const steel = 0x384753,
  black = 0x111722,
  yellow = 0xf79520;

function signal(w: World, root: T.Group, go: boolean) {
  w.box(root, 0, 0, 0, 0.365, 1.02, 0.36, yellow);
  w.box(root, 0, 0, 0.18, 0.34, 0.98, 0.039, black);
  for (let i = 0; i < 3; i++) {
    const y = 0.317 - i * 0.317;
    const on = i === (go ? 2 : 0);
    w.pole(
      root,
      0,
      y,
      0.217,
      0.119,
      0.068,
      on ? luminous(go ? 0x11ffb7 : 0xff230d, 10) : 0x1c2024,
    ).rotation.x = quarter;
    w.surface(
      root,
      new T.CylinderGeometry(0.145, 0.149, 0.196, 18, 1, true, -quarter, Math.PI),
      0,
      y,
      0.298,
      black,
    ).rotation.x = -quarter;
  }
}

function intersection(w: World, quadrant: T.Group, i: number, crossStreet: string, avenue: string) {
  const pole = group(quadrant, 5.38, curb, -5.37);
  const warm = i % 2 === 1;
  const color = warm ? 0xffad5e : 0xc6ecff;
  w.solid(pole, 0, 0.33, 0, 0.31, 0.66, 0.31, steel, 7);
  w.pole(pole, 0, 3.54, 0, 0.087, 7.06, steel);
  for (const y of [0.67, 1.14, 2.79, 3.76, 5.3, 6.2]) w.pole(pole, 0, y, 0, 0.109, 0.067, black);
  w.wire(
    pole,
    [
      [0, 5.14, 0],
      [-0.28, 5.35, 0],
      [-1.26, 5.38, 0],
      [-3.3, 5.38, 0],
    ],
    0.05,
    steel,
  );
  w.wire(
    pole,
    [
      [0, 6.2, 0],
      [-3.1, 5.38, 0],
    ],
    0.022,
  );
  signal(w, group(pole, -3.04, 4.79, 0), warm);
  const lamphead = group(pole, 0, 0, 0, -quarter);
  w.wire(
    lamphead,
    [
      [0, 6.85, 0],
      [-0.2, 7.29, 0],
      [-0.86, 7.6, 0],
      [-2.16, 7.64, 0],
    ],
    0.058,
    steel,
  );
  w.box(lamphead, -2.28, 7.64, 0, 1.1, 0.17, 0.47, steel);
  w.box(lamphead, -2.28, 7.53, 0, 0.88, 0.067, 0.37, luminous(color, 10));
  const light = lamp(w.scene, 0, 0, 0, color, 63, 13);
  light.position.copy(lamphead.localToWorld(new T.Vector3(-2.28, 7.21, 0)));
  const placard = group(pole, 0, 0, 0, quarter);
  w.box(placard, 0, 2.36, 0.18, 0.48, 0.49, 0.35, black);
  w.panel(
    placard,
    0,
    2.36,
    0.361,
    0.44,
    0.43,
    label(warm ? "Ⅱ" : "↑", warm ? "#ff4d19" : "#f9f8d7", "#0a1010", 1, 4),
  );
  for (let j = 0; j < 2; j++) {
    const street = group(pole, 0, 3.18 + j * 0.38, 0, j * quarter);
    street.translateZ(0.15);
    const name = (i + j) % 2 ? avenue : crossStreet;
    w.box(street, 0.64, 0, 0, 1.56, 0.32, 0.084, 0xc0c9ad);
    const sign = label(name, "#fdfff2", "#075643", 5, 0.94);
    for (const side of [-1, 1])
      w.panel(street, 0.64, 0, 0.045 * side, 1.53, 0.286, sign).rotation.y = side > 0 ? 0 : Math.PI;
  }
  for (const x of [-13.9]) {
    const y = 6.5 + (i % 2);
    w.wire(
      quadrant,
      [
        [-8, y + 0.5, x],
        [0, y - 0.5, x - 0.74],
        [8, y + 0.5, x],
      ],
      0.018,
    );
    w.wire(
      quadrant,
      [
        [-8, y + 0.7, x],
        [0, y + 0.34, x + 0.02],
        [8, y + 0.48, x],
      ],
      0.012,
    );
  }
}
function barricades(w: World, root: T.Group, index: number) {
  // Low rails delineate the edge of the walking area without obscuring the avenue.
  const rail = group(root, 0, 0, -19.94);
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.3;
    const foot = group(rail, x, Math.abs(x) > 4.8 ? curb : 0, 0);
    w.pole(foot, 0, 0.444, 0, 0.064, 0.888, 0x28363c);
    w.pole(foot, 0, 0.69, 0, 0.069, 0.086, 0xcc6233);
    w.pole(foot, 0, 0.25, 0, 0.094, 0.5, black);
    w.pole(foot, 0, 0.058, 0, 0.158, 0.117, black);
    if (i !== 3) {
      w.wire(
        rail,
        [
          [x, 0.752, 0],
          [x + 1.15, 0.54, 0.022],
          [x + 2.3, 0.752, 0],
        ],
        0.022,
        0x81714a,
      );
    }
  }
  const offset = index % 2 ? 2.3 : -2.3;
  w.box(rail, offset, 0.91, 0, 1.21, 0.51, 0.083, 0x15171e);
  w.panel(rail, offset, 0.91, 0.043, 1.18, 0.48, label("CLOSED", "#261818", "#e6d4bd", 3, 0.41));
  for (const x of [offset - 1.1, offset + 1.1]) {
    const cone = group(rail, x, 0, 0.65);
    w.box(cone, 0, 0.04, 0, 0.39, 0.078, 0.39, black);
    w.surface(cone, new T.CylinderGeometry(0.04, 0.168, 0.62, 16), 0, 0.38, 0, 0xcf4812);
    w.surface(cone, new T.CylinderGeometry(0.079, 0.106, 0.122, 16), 0, 0.47, 0, 0xe0d8c2);
    const pos = cone.getWorldPosition(new T.Vector3());
    w.block(pos.x, pos.z, 0.38, 0.38, 0.65);
  }
}
function streetFurniture(w: World) {
  // Assets stand on the sidewalk. Their in-world dimensions also define the walk limits.
  const objects: [string, number, number, number, number][] = [
    ["potted-ficus-tree", -8.33, 6.62, 1.89, 1.5],
    ["potted-ficus-tree", -17.18, 6.62, 1.64, 1.49],
    ["metal-street-trash-can", 14.25, -5.36, 1.02, 1.77],
    ["metal-street-trash-can", -6.54, 7.19, 0.98, 0.46],
    ["slatted-park-bench", 6.43, 10.61, 1.01, -quarter],
    ["slatted-park-bench", -12.89, -6.66, 0.95, 0.02],
    ["open-cardboard-box", 13.61, -19.25, 0.48, 0.13],
    ["open-cardboard-box", 14.62, -19.33, 0.41, -0.43],
    ["open-cardboard-box", 10.36, -19.23, 0.35, 0.21],
    ["slatted-park-bench", -6.78, lanternZ + 10.31, 0.91, quarter],
    ["slatted-park-bench", 15.82, lanternZ + 6.62, 0.96, Math.PI],
    ["metal-street-trash-can", -5.36, lanternZ - 13.04, 1.04, 0.48],
    ["metal-street-trash-can", 5.35, lanternZ - 9.39, 0.99, -0.26],
    ["potted-ficus-tree", 6.72, lanternZ + 11.86, 1.67, 1.53],
    ["potted-ficus-tree", 6.72, lanternZ + 16.89, 1.81, 1.4],
  ];
  for (const [name, x, z, h, yaw] of objects) {
    const { base, dims } = w.model(name, x, z, h, yaw);
    shadow(w, base, dims.x * 0.88, dims.z * 0.88);
    const turn = Math.abs(Math.sin(yaw)) > 0.707;
    const width = name === "potted-ficus-tree" ? 0.74 : turn ? dims.z : dims.x;
    const depth = name === "potted-ficus-tree" ? 0.69 : turn ? dims.x : dims.z;
    w.block(x, z, width, depth, h + curb);
  }
}

function grate(w: World, x: number, z: number) {
  const hole = group(w.build, x, 0.008, z);
  w.pole(hole, 0, 0, 0, 0.498, 0.01, black);
  w.pole(hole, 0, 0.01, 0, 0.455, 0.02, steel);
  for (let i = -6; i <= 6; i++) {
    const length = Math.sqrt(0.43 ** 2 - (0.06 * i) ** 2) * 2;
    w.box(hole, 0, 0.02, 0.06 * i, length, 0.01, 0.032, black);
  }
  for (let i = -3; i <= 3; i++)
    w.box(hole, 0.1 * i, 0.026, 0, 0.016, 0.01, 2 * Math.sqrt(0.43 ** 2 - (0.1 * i) ** 2), steel);
}
function shadow(w: World, foot: T.Group, width: number, depth: number) {
  const texture = paint(128, 128, (c) => {
    c.filter = "blur(9px)";
    c.fillStyle = "black";
    c.fillRect(19, 19, 90, 90);
  });
  const ao = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const shade = new T.Mesh(new T.PlaneGeometry(width * 1.42, depth * 1.42), ao);
  shade.rotation.x = -quarter;
  shade.position.y = 0.016;
  foot.add(shade);
}

function car(w: World, taxi: boolean) {
  const x = taxi ? 14.25 : -3.58,
    z = taxi ? -3.53 : 11.35;
  const { base, dims, model } = w.model(
    taxi ? "yellow-taxi-cab" : "black-sedan-car",
    x,
    z,
    taxi ? 4.76 : 4.89,
    taxi ? -quarter : 0,
    "z",
  );
  w.block(x, z, taxi ? dims.z : dims.x, taxi ? dims.x : dims.z, dims.y);
  shadow(w, base, dims.x, dims.z);
  if (taxi) {
    const roof = group(w.build, x, dims.y - 0.132, z, -quarter);
    w.box(roof, 0, 0, 0.02, 0.82, 0.24, 0.31, black);
    const taxiSign = label("T A X I", "#0b1014", "#ffc763", 3.34, 2.2);
    for (const side of [-1, 1])
      w.panel(roof, 0, 0, 0.02 + side * 0.161, 0.777, 0.212, taxiSign).rotation.y =
        side > 0 ? 0 : Math.PI;
  }
  // These are the lens positions in each GLB's local coordinates. Mask the
  // painted lenses directly so the lamp stays flush at grazing angles.
  model.traverse((node) => {
    if (node instanceof T.Mesh) {
      const mat = node.material as T.MeshStandardMaterial;
      mat.envMapIntensity = 1.5;
      mat.roughness = 0.38;
      mat.metalness = 0.69;
      mat.customProgramCacheKey = () => (taxi ? "cab-lamps" : "sedan-lamps");
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader =
          "varying vec3 localCar;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nlocalCar=position;",
          );
        const lens = taxi
          ? `
          if(localCar.z>.78){
            vec2 v=vec2(abs(localCar.x),localCar.y);
            float lens=1.-smoothstep(.009,.02,length((v-vec2(.241,-.025))*vec2(.83,1.)));
            float edge=1.-smoothstep(.004,.009,length((v-vec2(.303,-.028))*vec2(.75,.58)));
            totalEmissiveRadiance+=vec3(9.,7.6,5.3)*lens+vec3(5.,1.65,.08)*edge;
          }`
          : `
          if(localCar.z<-.76){
            vec2 v=vec2(abs(localCar.x),localCar.y);
            float tail=1.-smoothstep(.009,.018,length((v-vec2(.301,.073))*vec2(.83,.59)));
            totalEmissiveRadiance+=vec3(4.3,.048,.011)*tail;
          }`;
        shader.fragmentShader =
          "varying vec3 localCar;\n" +
          shader.fragmentShader.replace(
            "#include <emissivemap_fragment>",
            "#include <emissivemap_fragment>\n" + lens,
          );
      };
    }
  });
}
function idle(w: World, cashier: boolean) {
  const x = cashier ? 8.56 : -6.32,
    z = cashier ? -11.1 : -5.92;
  const { base, model } = w.model(
    cashier ? "cashier-character" : "woman-holding-umbrella",
    x,
    z,
    cashier ? 1.74 : 2.11,
    cashier ? 1.24 : 1.22,
  );
  shadow(w, base, 0.67, 0.46);
  base.visible = false;
  // Weight the upper body gradually. Shoes remain planted during weight shifts.
  const p = new T.Vector3();
  const mesh = model.children[0] as T.Mesh<T.BufferGeometry>;
  const position = mesh.geometry.attributes.position;
  const weights = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i).multiplyScalar(model.scale.y).add(model.position);
    weights[2 * i] = T.MathUtils.smoothstep(p.y, 0.04, 1.68);
    weights[2 * i + 1] = T.MathUtils.smoothstep(p.y, 1.24, 1.61);
  }
  const original = position.clone();
  return (time: number, show: boolean) => {
    base.visible = show;
    if (!show) return;
    const phase = time * (cashier ? 1.49 : 1.15);
    const shift = Math.sin(phase * 0.61) * 0.024;
    const breath = Math.cos(phase) * 0.009;
    const yaw = Math.sin(phase * 0.57) * 0.13;
    const tx = Math.sin(yaw),
      tz = Math.cos(yaw) - 1;
    for (let i = 0; i < position.count; i++) {
      const f = weights[i * 2],
        g = weights[i * 2 + 1];
      const x = original.getX(i),
        z = original.getZ(i);
      position.setXYZ(
        i,
        x + shift * f + g * (tz * x + tx * z),
        original.getY(i) + breath * f,
        z + g * (tz * z - tx * x),
      );
    }
    position.needsUpdate = true;
  };
}

export function street(w: World) {
  streetFurniture(w);
  for (const { x: centerX, z: centerZ } of crossings) {
    for (let i = 0; i < 4; i++) {
      const quadrant = group(w.build, centerX, 0, centerZ, i * quarter);
      intersection(
        w,
        quadrant,
        i,
        centerZ === lanternZ ? "Lantern St" : "Bay St",
        centerX ? "Orion Ave" : "Mercer St",
      );
      if (isOuterApproach(centerX, centerZ, i)) barricades(w, quadrant, i);
      for (const [x, z, yaw] of [
        [4.8, -12.42, 0],
        [12.42, -4.8, quarter],
      ]) {
        const edge = group(quadrant, x, 0, z, yaw);
        for (let j = -6; j <= 6; j++) {
          w.box(edge, 0.068, 0.052, j * 1.166, 0.136, 0.128, 1.16, w.plaster);
        }
      }
      for (const z of [-7.6, -10, -12.4]) {
        w.pole(quadrant, 5.14, 0.55, z, 0.069, 0.9, steel);
        w.pole(quadrant, 5.14, 0.92, z, 0.074, 0.068, 0xc5b481);
        const center = quadrant.localToWorld(new T.Vector3(5.14, 0, z));
        w.block(center.x, center.z, 0.15, 0.15, 1.01);
      }
    }
  }
  grate(w, 2.1, lanternZ - 3.32);
  grate(w, -2.65, lanternZ + 15.07);
  grate(w, -1.89, -5.86);
  grate(w, 4, -0.08);
  car(w, true);
  car(w, false);
  for (const [name, x, z, h, angle, width, depth] of [
    ["red-fire-hydrant", 8.62, -5.22, 0.86, 0.25, 0.45, 0.47],
    ["city-commuter-bicycle", -9.58, 6.89, 1.13, quarter - 0.07, 1.77, 0.48],
    ["green-metal-dumpster", 11.88, -19.23, 1.49, 0, 1.7, 1.17],
  ] as const) {
    const { base } = w.model(name, x, z, h, angle);
    shadow(w, base, width, depth);
    w.block(x, z, width, depth, h + curb);
  }
  const cashier = idle(w, true),
    pedestrian = idle(w, false);
  let last = -1,
    visible = false;
  return (time: number, show: boolean) => {
    if (show === visible && (!show || Math.abs(time - last) < 1 / 30)) return;
    visible = show;
    cashier(time, show);
    pedestrian(time, show);
    last = time;
  };
}
