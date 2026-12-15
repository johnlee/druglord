import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { paint, random } from "../arena/lights";

declare const cornerAssets: Record<string, string>;
export { paint, random };
export const curb = 0.12;
export const quarter = Math.PI / 2;
export const lanternZ = -40;
export const orionX = 40;
export const crossings = [0, orionX].flatMap((x) => [0, lanternZ].map((z) => ({ x, z })));
export const bounds = { west: -19.56, east: orionX + 19.56, north: lanternZ - 19.56, south: 19.56 };

// Approaches run counterclockwise from north. Never barricade an inner street.
export function isOuterApproach(x: number, z: number, direction: number) {
  return direction === (z === 0 ? 2 : 0) || direction === (x === 0 ? 1 : 3);
}
export function inStore(x: number, z: number) {
  return x > 7.6 && x < 19.8 && z < -7.6 && z > -17;
}
// Rain, pavement ripples and the listener share these roofs and awnings.
export const shelters = [
  [6.23, 19.8, -17, -6.23, 4.35],
  [-19.8, -7.54, -19.8, -5.86, 3.15],
  [-7.54, -5.86, -19.8, -7.58, 3.15],
  [-15.78, -11.62, 5.03, 7.6, 3.08],
  [-7.6, -5.35, 11, 16.4, 3.47],
  [6.75, 19.9, lanternZ - 19.9, lanternZ - 6.75, 4.9],
  [orionX + 6.5, orionX + 19.9, -19.9, -6.5, 5.1],
];
export const underRoofGLSL =
  "bool underRoof(vec3 p){return " +
  shelters
    .map((bounds) => {
      const [left, right, north, south, height] = bounds.map((n) => n.toFixed(3));
      return (
        "(p.x>" +
        left +
        " && p.x<" +
        right +
        " && p.z>" +
        north +
        " && p.z<" +
        south +
        " && p.y<" +
        height +
        ")"
      );
    })
    .join(" || ") +
  ";}";
export function sheltered(x: number, z: number) {
  return shelters.some(([left, right, north, south]) => x > left && x < right && z > north && z < south);
}
export function height(x: number, z: number) {
  return Math.min(Math.abs(x), Math.abs(x - orionX), Math.abs(z), Math.abs(z - lanternZ)) >= 4.8
    ? curb
    : 0;
}
export async function surfaces(files: Record<string, string> = cornerAssets) {
  const textures = new T.TextureLoader();
  const models = new GLTFLoader();
  const maps = new Map<string, T.Texture>();
  const objects = new Map<string, T.Group>();
  await Promise.all(
    Object.entries(files).map(async ([file, url]) => {
      if (file.endsWith(".glb")) {
        const gltf = await models.loadAsync(url);
        objects.set(file.slice(0, -4), gltf.scene);
        return;
      }
      const map = await textures.loadAsync(url);
      if (file.includes("diff") || /^[pa]\d/.test(file)) map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 8;
      map.wrapS = map.wrapT = T.RepeatWrapping;
      maps.set(file.slice(0, -5), map);
    }),
  );
  return { maps, objects };
}

export function group(parent: T.Object3D, x: number, y: number, z: number, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
export function place<G extends T.BufferGeometry>(
  parent: T.Object3D,
  geo: G,
  material: T.Material,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
export function lamp(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  color: number,
  power: number,
  reach: number,
) {
  const light = new T.PointLight(color, power, reach, 1.8);
  light.position.set(x, y, z);
  parent.add(light);
  return light;
}
export function luminous(color: number, strength: number) {
  return new T.Color(color).multiplyScalar(strength);
}
export function print(map: T.Texture, brightness = 1, cutout = false) {
  return new T.MeshBasicMaterial({
    map,
    color: new T.Color().setScalar(brightness),
    alphaTest: cutout ? 0.4 : 0,
  });
}
type Finish = number | T.Color | T.Material;

// Geometry used for the walk is static. Batch the small details by material after
// assembling them in local building coordinates. Keep models and rain separate.
export class World {
  readonly scene = new T.Scene();
  readonly blocks: number[][] = [];
  readonly build = new T.Group();
  readonly matte = new T.MeshLambertMaterial({ vertexColors: true });
  readonly lit = new T.MeshBasicMaterial({ vertexColors: true });
  readonly glass = new T.MeshPhongMaterial({
    color: 0x183948,
    shininess: 84,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  });
  readonly brick: T.MeshStandardMaterial;
  readonly plaster: T.MeshLambertMaterial;
  readonly trim = new T.MeshStandardMaterial({ color: 0x34434c, roughness: 0.48, metalness: 0.58 });
  readonly rand = random(410);
  constructor(readonly assets: Awaited<ReturnType<typeof surfaces>>) {
    this.brick = new T.MeshStandardMaterial({
      map: assets.maps.get("dark_brick_wall_diff"),
      normalMap: assets.maps.get("dark_brick_wall_nor_gl"),
      roughness: 0.78,
    });
    this.plaster = new T.MeshLambertMaterial({ map: assets.maps.get("concrete_wall_007_diff") });
  }
  block(x: number, z: number, width: number, depth: number, top = 24) {
    this.blocks.push([x, z, width, depth, top]);
  }
  solid(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Finish,
    top?: number,
  ) {
    const mesh = this.box(parent, x, y, z, w, h, d, finish);
    const p = mesh.getWorldPosition(new T.Vector3());
    const turned = Math.abs(mesh.matrixWorld.elements[0]) < 0.5;
    this.block(p.x, p.z, turned ? d : w, turned ? w : d, top ?? p.y + h / 2);
    return mesh;
  }
  surface(parent: T.Object3D, geo: T.BufferGeometry, x: number, y: number, z: number, finish: Finish) {
    if (typeof finish === "object" && "isMaterial" in finish) return place(parent, geo, finish, x, y, z);
    const col = new T.Color(finish);
    const count = geo.attributes.position.count;
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i, col.r, col.g, col.b);
    geo.setAttribute("color", colors);
    return place(parent, geo, typeof finish === "number" ? this.matte : this.lit, x, y, z);
  }
  box(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Finish,
  ) {
    const geo = new T.BoxGeometry(w, h, d);
    if (finish === this.brick || finish === this.plaster) {
      const uv = geo.attributes.uv;
      for (let i = 0; i < 24; i++) {
        const face = Math.floor(i / 8);
        const tile = finish === this.brick ? 1.52 : 3.1;
        uv.setXY(
          i,
          (uv.getX(i) * (face === 0 ? d : w)) / tile,
          (uv.getY(i) * (face === 1 ? d : h)) / tile,
        );
      }
    }
    return this.surface(parent, geo, x, y, z, finish);
  }
  panel(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number, finish: Finish) {
    return this.surface(parent, new T.PlaneGeometry(w, h), x, y, z, finish);
  }
  pole(parent: T.Object3D, x: number, y: number, z: number, r: number, h: number, finish: Finish) {
    return this.surface(parent, new T.CylinderGeometry(r, r, h, 16), x, y, z, finish);
  }
  wire(parent: T.Object3D, points: number[][], r = 0.012, finish: Finish = 0x11151c) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
    return this.surface(parent, new T.TubeGeometry(path, 20, r, 6), 0, 0, 0, finish);
  }
  model(name: string, x: number, z: number, size: number, angle: number, axis: "x" | "y" | "z" = "y") {
    const model = this.assets.objects.get(name)!.clone();
    const bounds = new T.Box3().setFromObject(model);
    const scale = size / bounds.getSize(new T.Vector3())[axis];
    const center = bounds.getCenter(new T.Vector3());
    const base = group(this.scene, x, height(x, z), z, angle);
    model.scale.setScalar(scale);
    model.position.set(-center.x, -bounds.min.y, -center.z).multiplyScalar(scale);
    base.add(model);
    const dims = bounds.getSize(new T.Vector3()).multiplyScalar(scale);
    return { model, base, dims };
  }
  batch(source = this.build, destination: T.Object3D = this.scene) {
    source.updateMatrixWorld(true);
    const families = new Map<T.Material, T.BufferGeometry[]>();
    source.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      const geo: T.BufferGeometry = obj.geometry;
      geo.applyMatrix4(obj.matrixWorld);
      const list = families.get(obj.material) ?? [];
      list.push(geo);
      families.set(obj.material, list);
    });
    for (const [material, geos] of families) {
      const merged = mergeGeometries(geos);
      destination.add(new T.Mesh(merged, material));
      for (const g of geos) g.dispose();
    }
    source.clear();
  }
}
