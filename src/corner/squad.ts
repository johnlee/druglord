import * as T from "three";
import { type World, group, height, paint } from "./world";
import { distance } from "./routes";
import type { Actor, Round } from "./round";
import { movieProp } from "./effects";

// Per-costume seams, measured on the source models with feet on the ground.
// Each row follows the inside of the sleeve from cuff to shoulder.
const wardrobe = {
  "man-in-denim-jacket": [0.22, 0.21, 0.21, 0.198, 0.186],
  "man-with-dreadlocks": [0.233, 0.232, 0.211, 0.19, 0.188],
  "realistic-bearded-man": [0.25, 0.23, 0.23, 0.208, 0.198],
  "woman-in-tracksuit": [0.212, 0.19, 0.171, 0.165, 0.163],
  "police-officer-character": [0.252, 0.243, 0.234, 0.204, 0.184],
  "female-police-officer": [0.252, 0.25, 0.242, 0.208, 0.167],
  "man-in-varsity-jacket": [0.22, 0.216, 0.21, 0.205, 0.196],
  "man-with-buzz-cut": [0.257, 0.24, 0.238, 0.204, 0.202],
  "man-in-trench-coat": [0.237, 0.224, 0.205, 0.202, 0.189],
  "man-in-gray-suit": [0.213, 0.207, 0.201, 0.197, 0.18],
};
type Look = keyof typeof wardrobe;
function look(a: Actor, i: number): Look {
  if (a.ally)
    return (
      [
        "man-in-gray-suit",
        "realistic-bearded-man",
        "woman-in-tracksuit",
        "man-with-dreadlocks",
        "man-in-denim-jacket",
      ] as const
    )[i % 5];
  if (a.faction === "gang") return i % 2 ? "man-in-varsity-jacket" : "man-with-buzz-cut";
  if (a.faction === "police") return i % 2 ? "female-police-officer" : "police-officer-character";
  return i % 2 ? "man-in-gray-suit" : "man-in-trench-coat";
}
const smooth = T.MathUtils.smoothstep;
function tailor(w: World, name: Look) {
  const model = w.assets.objects.get(name)!.children[0] as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >;
  const geo = model.geometry.clone();
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox!.min.y, 0);
  const pos = geo.attributes.position;
  const bones = new T.Uint16BufferAttribute(new Uint16Array(pos.count * 4), 4);
  const weights = new T.Float32BufferAttribute(new Float32Array(pos.count * 4), 4);
  const fabric = new T.Float32BufferAttribute(new Float32Array(pos.count * 3), 3);
  const sleeve = wardrobe[name];
  const hand = new T.Vector3();
  let count = 0;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const side = x < 0 ? 0 : 1;
    const offset = side * 5 + 3;
    const k = T.MathUtils.clamp((y - 0.79) / 0.135, 0, 3.999);
    const seam = T.MathUtils.lerp(sleeve[Math.floor(k)], sleeve[Math.ceil(k)], k % 1);
    const forearm = name === "man-in-gray-suit" && !side ? 0 : 1;
    const arm =
      forearm *
      smooth(Math.abs(x) - seam, -0.0005, 0.0005) *
      Number(y > 0.68) *
      (1 - smooth(y, 1.305, 1.565));
    const leg = (1 - arm) * (1 - smooth(y, 0.827, 1.062));
    const head = smooth(y, 1.54, 1.683);
    const upper = 1 - leg - arm;
    const back = smooth(y, 0.96, 1.19);
    if (arm > 0) {
      const bend = smooth(y, 1.083, 1.254);
      bones.setXYZW(i, offset, offset + 1, 1, offset + 2);
      weights.setXYZW(i, arm * bend, arm * (1 - bend), upper, leg);
      if (side && arm > 0.65 && y > 0.847 && y < 0.912) {
        hand.add(new T.Vector3(x, y, z));
        count++;
      }
    } else if (leg > 0) {
      const knee = smooth(y, 0.429, 0.602),
        foot = 1 - smooth(y, 0.086, 0.203);
      bones.setXYZW(i, offset + 2, offset + 3, offset + 4, 0);
      weights.setXYZW(i, leg * knee, leg * (1 - knee - foot), leg * foot, upper);
    } else {
      bones.setXYZW(i, 0, 1, 2, 0);
      weights.setXYZW(i, 1 - back, back - head, head, 0);
    }
    const tint =
      (name === "man-in-gray-suit"
        ? Number(y > 0.12 && !((Math.abs(x) < 0.06 && y > 1.13 && z > 0.04) || (arm && y < 0.96)))
        : smooth(y, 0.84, 1.0)) *
      (1 - smooth(y, 1.545, 1.621));
    fabric.setXYZ(i, tint, 0, 0);
  }
  // The originals have no skeleton. Separate welded sleeve seams so turning
  // an arm cannot stretch a sheet of jacket across the character.
  const index = geo.index!;
  const triangles: number[] = [];
  for (let j = 0; j < index.count; j += 3) {
    const a = index.getX(j),
      b = index.getX(j + 1),
      c = index.getX(j + 2);
    const lift = (v: number) => ([3, 8].includes(bones.getX(v)) ? weights.getX(v) + weights.getY(v) : 0);
    const lo = Math.min(lift(a), lift(b), lift(c)),
      hi = Math.max(lift(a), lift(b), lift(c));
    if (hi - lo < 0.38 || Math.min(pos.getY(a), pos.getY(b), pos.getY(c)) > 1.347)
      triangles.push(a, b, c);
  }
  geo.setIndex(triangles);
  geo.setAttribute("skinIndex", bones);
  geo.setAttribute("skinWeight", weights);
  geo.setAttribute("color", fabric);
  return {
    geo,
    material: model.material,
    hand: count ? hand.divideScalar(count) : new T.Vector3(0.3, 0.88, 0),
  };
}

// Cross-section of a felt hat with a curled brim, grosgrain band and
// pinched crown. Each ring fits the same local head space.
function fedora(neck: T.Bone, ally: boolean, i: number) {
  const hat = group(neck, 0, 0.242, 0.006);
  hat.rotation.set(0.066 + (i % 3) * 0.043, 0, -0.085 + 0.03 * (i % 4));
  const felt = new T.MeshStandardMaterial({
    color: ally ? 0x28252f : 0x372b24,
    roughness: 0.94,
    side: T.DoubleSide,
  });
  const band = new T.MeshStandardMaterial({
    color: ally ? 0x64413b : 0x191713,
    roughness: 0.61,
    side: T.DoubleSide,
  });
  const curves = [
    [
      [0.103, 0],
      [0.132, 0.001],
      [0.162, 0.005],
      [0.181, 0.012],
      [0.183, 0.014],
      [0.182, 0.017],
      [0.159, 0.012],
      [0.127, 0.01],
      [0.122, 0.025],
      [0.111, 0.103],
      [0.103, 0.122],
      [0.093, 0.131],
      [0.077, 0.128],
      [0.062, 0.111],
      [0.041, 0.097],
      [0, 0.094],
    ],
    [
      [0.125, 0.016],
      [0.125, 0.02],
      [0.121, 0.047],
      [0.12, 0.049],
    ],
  ];
  for (const [id, profile] of curves.entries()) {
    const cloth = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      42,
    );
    const p = cloth.attributes.position;
    for (let v = 0; v < p.count; v++) {
      const x = p.getX(v),
        y = p.getY(v),
        z = p.getZ(v);
      const pinch = smooth(y, 0.048, 0.109) * smooth(z, 0.014, 0.103);
      p.setXYZ(
        v,
        x * (0.958 - 0.23 * pinch),
        y - 0.029 * smooth(z, 0.087, 0.176) + 0.013 * pinch,
        z * 1.063,
      );
    }
    cloth.computeVertexNormals();
    hat.add(new T.Mesh(cloth, id ? band : felt));
  }
}

export function runners(w: World, reduced: boolean) {
  const templates = new Map<Look, ReturnType<typeof tailor>>();
  const shade = paint(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "#000000e8");
    g.addColorStop(0.52, "#03071493");
    g.addColorStop(1, "#00000000");
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
  });
  const shadowGeo = new T.PlaneGeometry(1.33, 0.96);
  const shadowMat = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false });
  const prop = movieProp();
  function fit(name: Look, i: number, a: Actor) {
    let template = templates.get(name);
    if (!template) {
      template = tailor(w, name);
      templates.set(name, template);
    }
    const root = group(w.scene, 0, 0, 0);
    const mat = template.material.clone();
    mat.envMapIntensity = 0.42;
    mat.metalness = 0.02;
    mat.roughness = 0.94;
    mat.normalScale.setScalar(0.86);
    mat.side = T.DoubleSide;
    const geo = template.geo.clone();
    const tint = new T.Color(
      [0xc0d6e9, 0xf3e4cc, 0x9eadbf, 0xd0a280, 0xb98885, 0x818a88, 0x9da8be][i % 7],
    );
    if (name.includes("police")) tint.set(0xc9daff);
    if (name === "man-in-gray-suit" && a.ally) tint.set(i === 0 ? 0x545764 : 0x4f3d43);
    const colors = geo.attributes.color as T.BufferAttribute;
    const felt = name === "man-in-gray-suit" || (name === "man-in-trench-coat" && i % 3 !== 0);
    const sport = (name === "man-in-varsity-jacket" || name === "realistic-bearded-man") && i % 3 !== 0;
    if (mat.map) mat.map.anisotropy = 4;
    for (let v = 0; v < colors.count; v++) {
      const k = colors.getX(v);
      const shade = felt || sport ? 1 - 0.61 * smooth(geo.attributes.position.getY(v), 1.691, 1.833) : 1;
      colors.setXYZ(
        v,
        shade * (1 - k + k * tint.r),
        shade * (1 - k + k * tint.g),
        shade * (1 - k + k * tint.b),
      );
    }
    mat.vertexColors = true;
    const body = new T.SkinnedMesh(geo, mat);
    body.boundingSphere = new T.Sphere(new T.Vector3(0, 0.94, 0), 1.74);
    root.add(body);
    const bones: T.Bone[] = [];
    function bone(parent: T.Object3D, x: number, y: number, z: number) {
      const node = new T.Bone();
      node.position.set(x, y, z);
      parent.add(node);
      bones.push(node);
      return node;
    }
    const base = bone(body, 0, 0, 0),
      spine = bone(base, 0, 1, 0),
      neck = bone(spine, 0, 0.573, 0);
    const joints = [-1, 1].map((s) => {
      const arm = bone(spine, s * 0.216, 0.464, 0),
        elbow = bone(arm, s * 0.047, -0.306, 0);
      const hip = bone(base, s * 0.122, 0.945, 0),
        knee = bone(hip, 0, -0.43, 0),
        foot = bone(knee, 0, -0.41, 0);
      return { arm, elbow, hip, knee, foot, s };
    });
    body.bind(new T.Skeleton(bones));
    if (felt) fedora(neck, a.ally, i);
    else if (sport) {
      const cap = group(neck, 0, 0.253, 0.012);
      const wool = new T.MeshPhongMaterial({ color: a.ally ? 0x252331 : 0x682433, shininess: 6 });
      const top = new T.Mesh(
        new T.SphereGeometry(0.129, 22, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
        wool,
      );
      top.scale.set(0.91, 0.91, 1.09);
      const brim = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.012, 24), wool);
      brim.position.set(0, -0.013, 0.116);
      brim.scale.z = 0.82;
      brim.rotation.x = 0.125;
      cap.add(top, brim);
    }
    const shadow = new T.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    root.add(shadow);
    const item = prop.clone();
    item.scale.setScalar(0.88);
    root.add(item);
    const palm = template.hand.clone();
    const held = new T.Vector3();
    const size =
      (name.startsWith("woman") || name.startsWith("female") ? 0.899 : 0.948) + 0.012 * (i % 4);
    root.scale.setScalar(size);
    return { root, body, mat, joints, spine, neck, item, palm, held, name, stance: 1, last: -1 };
  }
  const pool = new Map<string, ReturnType<typeof fit>>();
  return (game: Round) => {
    for (const a of pool.values()) a.root.visible = false;
    const t = game.stats.time;
    game.actors.forEach((a, i) => {
      const d = distance(a, game.p);
      const fade = a.hp ? 0 : Math.min(1, (t - a.down) / 0.67);
      if (fade >= 1 || d < 0.72 || d > 59) return;
      const name = look(a, i),
        id = `${a.faction}-${name}-${i}`;
      let rig = pool.get(id);
      if (!rig) {
        rig = fit(name, i, a);
        pool.set(id, rig);
      }
      const { root, body, mat, spine, neck, joints, item, palm, held } = rig;
      root.visible = true;
      root.position.set(a.x, height(a.x, a.z), a.z);
      root.rotation.y = a.facing;
      const phase = a.travel * 4.63 + i,
        step = reduced ? 0 : Math.min(1, a.speed * 0.52);
      const breath = reduced ? 0 : Math.sin(t * 2.58 + i);
      const kick = reduced ? 0 : Math.max(0, a.flash - t) * 1.27;
      const ready = a.target !== -2 || t < 2.6;
      const goal = ready ? 1 : 0.23;
      rig.stance =
        rig.last < 0 || rig.last > t || reduced
          ? goal
          : T.MathUtils.damp(rig.stance, goal, 10, t - rig.last);
      rig.last = t;
      const firing = rig.stance;
      const tilt = ((i % 4) - 1.5) * 0.041;
      const bend = fade * 0.81;
      const weight = Math.cos(phase) * step;
      const drop =
        0.016 +
        (0.027 + (i % 4) * 0.013) * firing +
        0.012 * step -
        0.024 * step * Math.abs(Math.cos(phase)) +
        0.004 * breath;
      body.position.set(0.038 * weight, -drop - 0.67 * fade, 0);
      spine.rotation.set(
        0.068 + 0.095 * firing + 0.157 * step + bend + 0.011 * breath - kick * 0.36,
        step * 0.088 * Math.cos(phase) - (0.21 + tilt) * firing,
        tilt + 0.029 * weight,
      );
      neck.rotation.set(-spine.rotation.x * 0.81, (0.23 + tilt) * firing + 0.047 * breath, -tilt * 0.78);
      for (const { arm, elbow, hip, knee, foot, s } of joints) {
        const stride = name === "man-in-trench-coat" ? 0.6 : 1;
        const swing = s * Math.sin(phase) * step;
        // A two-link leg solve keeps the planted shoe level as the weight
        // shifts. The travelling foot lifts only on its forward half cycle.
        const reach = stride * (s * (0.109 + 0.023 * (i % 3)) * (1 - step) + swing * 0.286);
        const lift = Math.max(0, s * weight) * 0.154 * stride;
        const vertical = 0.84 - drop - lift;
        const length = Math.min(0.84, Math.hypot(reach, vertical));
        const angle = (a: number, b: number, c: number) =>
          Math.acos(T.MathUtils.clamp((a * a + b * b - c * c) / (2 * a * b), -1, 1));
        hip.rotation.x = -Math.atan2(reach, vertical) - angle(0.43, length, 0.41) - bend;
        hip.rotation.z = s * (0.082 + 0.03 * firing) * (1 - step);
        knee.rotation.x = Math.PI - angle(0.43, 0.41, length) + 1.48 * fade;
        foot.rotation.x = -hip.rotation.x - knee.rotation.x + 0.135 * swing;
        foot.rotation.z = -hip.rotation.z;
        foot.rotation.y = s * (0.112 + 0.07 * firing);
        if (s === 1) {
          arm.rotation.set(
            -0.012 - (1.294 + tilt * 2) * firing + 0.107 * swing,
            0.091,
            -0.067 + 0.17 * tilt,
          );
          elbow.rotation.set(-0.76 + (0.31 + tilt * 1.8) * firing - kick, -0.121, -0.092);
        } else {
          arm.rotation.set(-0.177 + 0.492 * swing + 0.061 * firing + 1.34 * tilt, 0.09, -0.162);
          elbow.rotation.set(-0.22 - (0.65 + 5 * tilt) * firing - 0.37 * step, -0.047, 0.45 + tilt);
        }
      }
      root.updateMatrixWorld(true);
      const bone = joints[1].elbow;
      held.copy(palm).applyMatrix4(body.skeleton.boneInverses[9]).applyMatrix4(bone.matrixWorld);
      root.worldToLocal(held);
      item.position.copy(held);
      item.position.y += 0.01;
      item.position.z += 0.032;
      item.rotation.set((1 - firing) * 1.07 - kick + 0.018 * breath, -0.085, tilt * 0.8);
      item.visible = fade === 0;
      mat.emissive.setHex(a.struck > t ? 0x803414 : 0x050505);
      mat.opacity = 1 - fade;
      mat.transparent = fade > 0;
    });
  };
}
