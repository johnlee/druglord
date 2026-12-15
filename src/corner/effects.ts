import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { group, quarter, paint, print, random, type World } from "./world";
import { type Round, exit } from "./round";

// An original movie prop. The close-up and street views share one solid
// silhouette and palette. The near view adds enamel, etched art and patina.
export function movieProp(hero = false) {
  const prop = new T.Group();
  const grain = paint(512, 512, (c) => {
    const rng = random(613);
    c.fillStyle = "#b4b4b4";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rng() < 0.5 ? "#1918202a" : "#ffffed25";
      c.fillRect(rng() * 512, rng() * 512, 1 + rng() * 41, 0.23 + rng() * 0.92);
    }
    for (let i = 0; i < 110; i++) {
      const x = rng() * 512,
        y = rng() * 512;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + rng() * 24, y + (rng() - 0.5) * 16);
      c.lineWidth = rng() * 0.99;
      c.strokeStyle = "#e4dfd899";
      c.stroke();
    }
  });
  grain.colorSpace = T.NoColorSpace;
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.anisotropy = 8;
  const metal = (color: number, roughness: number, metalness: number) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      envMapIntensity: hero ? 1.04 : 0.83,
      roughnessMap: grain,
      bumpMap: hero ? grain : null,
      bumpScale: 0.0009,
      side: T.DoubleSide,
    });
  const blue = metal(0x545b65, 0.52, 0.66),
    ebony = metal(0x2c2a2c, 0.71, 0.56),
    brass = metal(0xb18754, 0.54, 0.7);
  const shape = new RoundedBoxGeometry(1, 1, 1, 3, 0.17);
  function part(x: number, y: number, z: number, w: number, h: number, d: number, mat: T.Material) {
    const piece = new T.Mesh(shape, mat);
    piece.position.set(x, y, z);
    piece.scale.set(w, h, d);
    prop.add(piece);
    return piece;
  }
  function silhouette(path: number[][], width: number, mat: T.Material) {
    const shape = new T.Shape(path.map(([z, y]) => new T.Vector2(-z, y)));
    const body = new T.ExtrudeGeometry(shape, {
      depth: width,
      bevelSegments: 4,
      bevelThickness: 0.0024,
      bevelSize: 0.0021,
      steps: 1,
    });
    body.translate(0, 0, -width / 2).rotateY(quarter);
    const uv = body.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 7);
    prop.add(new T.Mesh(body, mat));
  }
  silhouette(
    [
      [-0.043, 0.041],
      [-0.039, 0.064],
      [-0.027, 0.075],
      [0.168, 0.075],
      [0.193, 0.07],
      [0.197, 0.04],
      [0.17, 0.036],
      [0.017, 0.035],
      [-0.026, 0.034],
    ],
    0.037,
    blue,
  );
  silhouette(
    [
      [-0.054, 0.026],
      [-0.037, 0.033],
      [0.187, 0.032],
      [0.183, 0.019],
      [0.139, 0.012],
      [0.102, 0.011],
      [0.092, 0.003],
      [0.082, -0.018],
      [0.045, -0.022],
      [0.014, -0.017],
      [0.002, -0.084],
      [-0.042, -0.083],
      [-0.021, 0.002],
      [-0.026, 0.014],
    ],
    0.033,
    ebony,
  );
  part(0, 0.053, -0.044, 0.031, 0.022, 0.009, ebony);
  part(0, 0.081, 0.179, 0.007, 0.008, 0.013, ebony);
  for (const s of [-1, 1]) {
    part(s * 0.014, 0.077, -0.022, 0.015, 0.013, 0.024, ebony);
    part(s * 0.014, 0.077, -0.035, 0.004, 0.004, 0.002, brass);
    part(s * 0.0204, 0.062, 0.092, 0.002, 0.002, 0.196, ebony);
    part(s * 0.0204, 0.036, 0.088, 0.002, 0.0014, 0.204, brass);
    for (let i = 0; i < (hero ? 10 : 3); i++)
      part(s * 0.0208, 0.051, -0.029 + i * 0.0045, 0.002, 0.024, 0.0018, ebony).rotation.x = 0.32;
    if (hero) {
      part(s * 0.019, 0.015, 0.007, 0.006, 0.009, 0.031, blue);
      for (let k = 0; k < 3; k++) part(s * 0.022, 0.015, 0.003 + k * 0.004, 0.001, 0.006, 0.001, ebony);
      for (const z of [-0.009, 0.047]) {
        const medallion = new T.Mesh(new T.CylinderGeometry(0.0037, 0.0037, 0.004, 16), brass);
        medallion.rotation.z = quarter;
        medallion.position.set(s * 0.018, 0.024, z);
        prop.add(medallion);
      }
    }
  }
  const baked = new T.Group();
  for (const mat of [blue, ebony, brass]) {
    const parts = prop.children
      .filter((m): m is T.Mesh => m instanceof T.Mesh && m.material === mat)
      .map((m) => {
        m.updateMatrix();
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        return geo.applyMatrix4(m.matrix);
      });
    baked.add(new T.Mesh(mergeGeometries(parts), mat));
    for (const g of parts) g.dispose();
  }
  shape.dispose();
  if (hero) {
    const stamp = paint(1024, 176, (c) => {
      c.fillStyle = "#090d1177";
      c.fillRect(0, 0, 1024, 176);
      c.fillStyle = "#e2cc92";
      c.font = "bold 63px Georgia";
      c.fillText("M E R C E R", 215, 86);
      c.fillStyle = "#bead84";
      c.font = "bold 29px Georgia";
      c.fillText("P I C T U R E S    •    0 7", 229, 138);
      c.lineWidth = 4;
      c.strokeStyle = "#ccae73";
      c.beginPath();
      c.arc(105, 88, 61, 0, Math.PI * 2);
      c.stroke();
      c.font = "italic 82px Georgia";
      c.fillText("M", 66, 117);
      for (const y of [56, 87, 117]) c.fillRect(697, y, 262 - (y - 56) * 1.8, 3);
    });
    const tag = new T.Mesh(
      new T.PlaneGeometry(0.104, 0.017),
      new T.MeshStandardMaterial({ map: stamp, transparent: true, roughness: 0.54, metalness: 0.36 }),
    );
    tag.position.set(0.0212, 0.05, 0.08);
    tag.rotation.y = quarter;
    baked.add(tag);
  }
  return baked;
}

export function firstPerson(reduced: boolean, w: World) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(64, 1, 0.01, 2);
  scene.environment = w.scene.environment;
  scene.environmentIntensity = 0.75;
  const light = new T.DirectionalLight(0xffdbb3, 1.38);
  light.position.set(-1, 2, 1);
  const rim = new T.DirectionalLight(0x94baff, 2.74);
  rim.position.set(1, 1, -2);
  scene.add(light, rim, new T.HemisphereLight(0xbdd7ff, 0x623326, 0.86));
  const hand = group(scene, 0, 0, 0);
  const prop = movieProp(true);
  prop.rotation.y = Math.PI;
  hand.add(prop);
  const skin = w.assets.objects.get("closed-fist-hand")!.children[0] as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >;
  const palm = skin.clone();
  palm.material = skin.material.clone();
  palm.material.roughness = 0.91;
  palm.material.metalness = 0;
  palm.material.envMapIntensity = 0.25;
  palm.material.color.set(0xb9b1b2);
  // Open the sculpt slightly between the thumb and knuckles. Bake soft
  // contact shading into the hand, including the recess at the sleeve.
  palm.geometry = skin.geometry.clone();
  const verts = palm.geometry.attributes.position;
  const tones = new T.Float32BufferAttribute(new Float32Array(verts.count * 3), 3);
  const smooth = T.MathUtils.smoothstep;
  for (let i = 0; i < verts.count; i++) {
    const x = verts.getX(i),
      y = verts.getY(i),
      z = verts.getZ(i);
    const thumb = smooth(z, 0.21, 0.49) * smooth(x, -0.089, 0.175) * (1 - smooth(y, 0.54, 0.71));
    const fold = 1 - smooth(Math.abs(z - 0.16), 0.09, 0.53);
    const shade =
      (0.98 - 0.56 * fold * smooth(y, -0.31, 0.24) * (1 - smooth(y, 0.61, 0.88))) *
      (0.47 + 0.53 * smooth(y, -0.86, -0.41));
    tones.setXYZ(i, shade, shade * 0.975, shade * 0.94);
    verts.setXYZ(i, x + 0.09 * thumb, y - 0.22 * thumb, z + 0.168 * thumb);
  }
  palm.geometry.setAttribute("color", tones);
  palm.material.vertexColors = true;
  // A second, finer grain breaks up the broad highlights on the scan.
  const pores = paint(512, 512, (c) => {
    const noise = random(91),
      image = c.createImageData(512, 512);
    for (let j = 0; j < image.data.length; j += 4) {
      image.data[j] = image.data[j + 1] = image.data[j + 2] = 98 + noise() * 66;
      image.data[j + 3] = 255;
    }
    c.putImageData(image, 0, 0);
  });
  pores.colorSpace = T.NoColorSpace;
  pores.wrapS = pores.wrapT = T.RepeatWrapping;
  pores.repeat.set(3, 3);
  palm.material.normalMap = null;
  palm.material.bumpMap = pores;
  palm.material.bumpScale = 0.000054;
  palm.material.roughnessMap = pores;
  palm.material.roughness = 1.38;
  palm.geometry.computeVertexNormals();
  palm.rotation.set(-quarter, 0, quarter, "ZXY");
  palm.position.set(0.004, -0.041, 0.018);
  palm.scale.set(0.084, 0.093, 0.093);
  hand.add(palm);
  const coat = new T.MeshStandardMaterial({ color: 0x15161e, roughness: 0.83 });
  const gold = new T.MeshStandardMaterial({ color: 0xc28d44, metalness: 0.78, roughness: 0.31 });
  const cuff = new T.MeshStandardMaterial({ color: 0xaea59c, roughness: 0.92 });
  const arm = group(hand, 0.028, -0.058, 0.107);
  arm.rotation.set(-1.23, 0.19, -0.39);
  for (const [y, r, h, mat] of [
    [-0.151, 0.074, 0.25, coat],
    [-0.041, 0.069, 0.024, coat],
    [-0.024, 0.063, 0.024, cuff],
    [0.002, 0.051, 0.011, coat],
  ] as const) {
    const section = new T.Mesh(new T.CylinderGeometry(r, r + 0.006, h, 36), mat);
    section.position.y = y;
    arm.add(section);
  }
  const chain = new T.TorusGeometry(0.0068, 0.002, 7, 16);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const link = new T.Mesh(chain, gold);
    link.position.set(0.056 * Math.cos(a), 0.003, 0.056 * Math.sin(a));
    link.rotation.set(0, quarter - a, i % 2 ? 0.75 : -0.53, "YXZ");
    link.rotateX(i % 2 ? 0.55 : -0.55);
    arm.add(link);
  }

  const flash = new T.PointLight(0xffaa4f, 0, 0.91);
  flash.position.set(0, 0.083, -0.228);
  hand.add(flash);
  const flare = new T.Sprite(
    new T.SpriteMaterial({
      map: paint(192, 192, (c) => {
        const g = c.createRadialGradient(96, 96, 1, 96, 96, 90);
        g.addColorStop(0, "#ffffed");
        g.addColorStop(0.15, "#ffda87");
        g.addColorStop(0.55, "#ff8c2745");
        g.addColorStop(1, "#ec440000");
        c.fillStyle = g;
        c.fillRect(0, 0, 192, 192);
      }),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  flare.position.copy(flash.position);
  hand.add(flare);
  return (renderer: T.WebGLRenderer, aspect: number, game: Round, travel: number) => {
    if (game.tour) return;
    const t = reduced ? 0 : game.stats.time;
    const p = game.p,
      kick = reduced ? 0 : Math.max(0, p.delay - 0.065);
    const reload = Math.sin((p.reload * Math.PI) / 1.29);
    const shift = reduced ? 0 : Math.sin(travel * 3.46) * 0.006;
    rim.position.set(-Math.cos(p.yaw - 0.76), 0.91, Math.sin(p.yaw - 0.76));
    light.position.set(-Math.cos(p.yaw + 0.82), 1.3, Math.sin(p.yaw + 0.82));
    rim.color.setHex(p.x > 21 ? 0x82d7ff : p.z < -16 ? 0xff8b55 : 0x9cc6ff);
    hand.position.set(
      Math.min(0.195, aspect * 0.19) + shift,
      -0.182 + Math.abs(shift) + Math.sin(t * 2.4) * 0.002 - reload * 0.185,
      -0.47 + kick * 0.25,
    );
    hand.rotation.set(0.135 + kick * 0.88 + reload * 0.21, 0.337 + shift * 0.69, -0.091 - reload * 0.67);
    const flame = reduced ? 0 : Math.max(0, (p.delay - 0.171) / 0.069);
    flare.scale.setScalar(0.195 * flame);
    flare.visible = flame > 0;
    flash.intensity = flame * 0.36;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
  };
}

export function effects(scene: T.Scene, reduced: boolean) {
  const gate = group(scene, exit.x, 0.165, exit.z);
  const mint = new T.MeshBasicMaterial({
    color: new T.Color(0x9fd886).multiplyScalar(1.2),
    side: T.DoubleSide,
  });
  const ring = new T.Mesh(new T.RingGeometry(2.38, 2.48, 64), mint);
  ring.rotation.x = -quarter;
  gate.add(ring);
  const marker = new T.Mesh(
    new T.CylinderGeometry(2.47, 2.47, 2.56, 48, 1, true),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.064,
      depthWrite: false,
      color: 0xadd484,
      side: T.DoubleSide,
    }),
  );
  gate.add(marker);
  marker.position.y = 1.28;
  const arrow = new T.Mesh(new T.ConeGeometry(0.4, 0.63, 20), mint);
  gate.add(arrow);
  arrow.rotation.x = Math.PI;
  const flag = new T.Sprite(
    new T.SpriteMaterial({
      map: print(
        paint(512, 112, (c) => {
          c.fillStyle = "#161c14";
          c.fillRect(0, 0, 512, 112);
          c.fillStyle = "#d7f5b0";
          c.textAlign = "center";
          c.font = "bold 80px Arial";
          c.fillText("EXIT", 256, 86);
        }),
      ).map,
      depthWrite: false,
    }),
  );
  flag.scale.set(3.68, 0.8, 1);
  flag.position.y = 4.25;
  gate.add(flag);
  const spark = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.58, 0),
    new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    640,
  );
  spark.frustumCulled = false;
  scene.add(spark);
  const part = new T.Object3D(),
    start = new T.Vector3(),
    end = new T.Vector3();
  const color = new T.Color();
  return (camera: T.PerspectiveCamera, game: Round) => {
    gate.visible = !game.tour;
    arrow.position.y = 3.16 + (reduced ? 0 : Math.sin(game.stats.time * 3.5) * 0.12);
    arrow.rotation.y = reduced ? 0 : game.stats.time;
    spark.count = 0;
    function add(strength: number) {
      if (spark.count >= 640) return;
      part.updateMatrix();
      spark.setMatrixAt(spark.count, part.matrix);
      spark.setColorAt(spark.count++, color.clone().multiplyScalar(strength));
    }
    for (const shot of game.shots) {
      const age = game.stats.time - shot.at;
      color.setHex(0xffbc66);
      if (shot.kind === "player")
        start.set(0.15, -0.11, -0.62).applyQuaternion(camera.quaternion).add(camera.position);
      else start.set(shot.from.x, shot.y, shot.from.z);
      end.set(shot.to.x, shot.endY, shot.to.z);
      if (shot.kind === "foe" && end.distanceTo(camera.position) < 0.8) end.lerp(start, 0.13);
      if (age < 0.068 && !reduced && shot.kind !== "player") {
        part.position.copy(start).lerp(end, Math.min(0.34, 0.69 / start.distanceTo(end)));
        part.lookAt(end);
        const radius = (1 - age / 0.068) * 0.147;
        part.scale.set(radius, radius, 0.22);
        add(4.5);
      }
      if (reduced || end.distanceTo(camera.position) < 1.1) continue;
      for (let j = 0; j < (shot.hit ? 5 : 3); j++) {
        const angle = j * 7.18,
          r = age * (1 + (j % 4));
        part.position.copy(end);
        part.position.x += Math.cos(angle) * r;
        part.position.z += Math.sin(angle) * r;
        part.position.y += age * (3.52 - (j % 5)) - age * age * 6;
        part.scale.set(0.019, 0.037, 0.019).multiplyScalar(1 - age / 0.24);
        part.rotation.set(angle, j, angle * 0.74);
        add(1.7);
      }
    }
    spark.visible = spark.count > 0;
    spark.instanceMatrix.needsUpdate = true;
    if (spark.instanceColor) spark.instanceColor.needsUpdate = true;
  };
}
