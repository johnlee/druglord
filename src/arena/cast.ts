import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paint } from "./lights";
import type { Sim } from "./sim";

const carbon = 0x141a29,
  black = 0x090e18,
  slate = 0x303749,
  white = 0xdbebff;
function batch(geometry: T.BufferGeometry, material: T.Material, n: number) {
  const group = new T.InstancedMesh(geometry, material, n);
  group.frustumCulled = false;
  group.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return group;
}

export function cast(scene: T.Scene, sim: Sim, reduced: boolean) {
  const count = sim.actors.length;
  const fabric = new T.MeshPhongMaterial({ specular: 0x313348, shininess: 14, flatShading: true });
  const soft = batch(new T.SphereGeometry(0.5, 9, 6), fabric, count * 48);
  const pads = batch(new RoundedBoxGeometry(1, 1, 1, 1, 0.16), fabric, count * 32);
  const neon = batch(pads.geometry, new T.MeshBasicMaterial(), count * 14);
  const groups = [soft, pads, neon];
  scene.add(...groups);
  const shadows = paint(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, "#000000fa");
    g.addColorStop(0.58, "#00031599");
    g.addColorStop(1, "#00031500");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const tags = new T.Group();
  scene.add(tags);
  const actors = sim.actors.map((a, index) => {
    const root = new T.Group(),
      body = new T.Group();
    root.add(body);
    const accent = a.ally ? 0x32ffdf : 0xff334e;
    const coat = a.ally
      ? [0x167183, 0x2d5889, 0x355f75][index % 3]
      : sim.kind === "police"
        ? 0x2a3952
        : sim.kind === "gang"
          ? 0x94233e
          : 0x8c5438;
    const parts: { node: T.Object3D; group: T.InstancedMesh; shade: T.Color }[] = [];
    function piece(
      parent: T.Object3D,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      tint: number,
      group = soft,
      angle = 0,
    ) {
      const node = new T.Object3D();
      node.position.set(x, y, z);
      node.scale.set(w, h, d);
      node.rotation.x = angle;
      parent.add(node);
      parts.push({ node, group, shade: new T.Color(tint) });
      return node;
    }
    // A layered jacket over a jointed pelvis, torso, collar and hood.
    piece(body, 0, 0.94, 0, 0.46, 0.3, 0.31, slate);
    piece(body, 0, 1.19, 0.01, 0.49, 0.59, 0.34, coat);
    piece(body, 0, 1.39, 0.035, 0.63, 0.42, 0.38, coat);
    piece(body, 0, 1.06, 0, 0.5, 0.083, 0.35, carbon, pads);
    piece(body, 0, 1.31, 0.2, 0.34, 0.33, 0.067, carbon, pads, 0.1);
    piece(body, 0, 1.41, 0.239, 0.24, 0.029, 0.019, accent, neon);
    piece(body, 0, 1.3, -0.155, 0.36, 0.43, 0.17, carbon, pads, -0.11);
    piece(body, 0, 1.33, -0.247, 0.29, 0.27, 0.04, slate, pads, -0.11);
    for (let j = 0; j < 3; j++)
      piece(body, 0, 1.33 - j * 0.039, -0.273, 0.17 - j * 0.035, 0.016, 0.012, accent, neon);
    piece(body, 0, 1.55, -0.02, 0.4, 0.21, 0.38, carbon);
    piece(body, 0, 1.575, -0.064, 0.41, 0.19, 0.36, coat);
    const head = new T.Group();
    head.position.set(0, 1.74, 0.06);
    body.add(head);
    piece(head, 0, 0.03, -0.012, 0.321, 0.37, 0.356, sim.kind === "gang" && !a.ally ? coat : carbon);
    piece(head, 0, -0.012, 0.064, 0.286, 0.295, 0.278, black);
    piece(head, 0, -0.072, 0.156, 0.192, 0.135, 0.095, slate, pads, -0.26);
    piece(head, 0, 0.028, 0.19, 0.239, 0.035, 0.035, accent, neon);
    piece(head, 0, 0.045, 0.2, 0.181, 0.008, 0.01, white, neon);
    if (!a.ally && sim.kind === "police") {
      piece(head, 0, 0.161, 0.009, 0.373, 0.132, 0.396, slate);
      piece(head, 0, 0.109, 0.15, 0.323, 0.031, 0.269, carbon);
    } else if (index % 2 === 1) piece(head, 0, 0.18, -0.092, 0.148, 0.15, 0.172, black);
    const joints = [-1, 1].map((side) => {
      piece(head, side * 0.156, 0.007, 0, 0.054, 0.161, 0.135, slate, pads);
      piece(head, side * 0.186, 0.015, 0, 0.012, 0.061, 0.023, accent, neon);
      piece(body, side * 0.173, 1.365, 0.159, 0.054, 0.393, 0.07, carbon, pads, 0.06).rotation.z =
        -0.16 * side;
      piece(body, side * 0.24, 1.038, 0, 0.101, 0.138, 0.202, black, pads);
      const arm = new T.Group();
      arm.position.set(0.29 * side, 1.45, 0.032);
      body.add(arm);
      piece(arm, 0, -0.03, 0, 0.215, 0.235, 0.241, slate);
      piece(arm, 0, -0.125, 0.076, 0.187, 0.367, 0.197, coat, soft, -0.52);
      piece(arm, 0, -0.13, 0.077, 0.192, 0.049, 0.204, accent, neon, -0.52);
      piece(arm, 0, -0.255, 0.143, 0.151, 0.16, 0.158, black);
      piece(arm, -side * 0.041, -0.212, 0.274, 0.144, 0.17, 0.321, slate, soft, -0.27).rotation.y =
        -side * 0.33;
      piece(arm, -side * 0.117, -0.17, 0.412, 0.151, 0.146, 0.18, carbon);
      const thigh = new T.Group(),
        shin = new T.Group();
      thigh.position.set(side * 0.121, 0.954, 0);
      thigh.rotation.z = side * 0.07;
      shin.position.set(0, -0.426, 0);
      root.add(thigh);
      thigh.add(shin);
      piece(thigh, 0, -0.203, 0, 0.215, 0.553, 0.248, slate);
      piece(thigh, side * 0.084, -0.19, -0.016, 0.081, 0.186, 0.204, carbon, pads);
      piece(thigh, 0, -0.307, 0, 0.196, 0.052, 0.218, black, pads);
      piece(shin, 0, 0, 0.018, 0.18, 0.184, 0.204, black);
      piece(shin, 0, 0, 0.107, 0.147, 0.171, 0.07, slate, pads);
      piece(shin, 0, -0.183, -0.016, 0.157, 0.403, 0.183, carbon);
      piece(shin, 0, -0.341, -0.02, 0.164, 0.189, 0.19, black, pads);
      piece(shin, 0, -0.414, 0.034, 0.174, 0.166, 0.301, carbon, pads);
      piece(shin, 0, -0.487, 0.045, 0.184, 0.052, 0.319, black, pads);
      piece(shin, 0, -0.419, -0.121, 0.107, 0.021, 0.011, accent, neon);
      return { arm, thigh, shin, side };
    });
    const flash = piece(body, 0.173, 1.293, 0.57, 0.21, 0.21, 0.22, accent, neon);
    const name = paint(512, 100, (c) => {
      c.textAlign = "center";
      c.shadowColor = "#000";
      c.shadowBlur = 8;
      c.font = "bold 52px sans-serif";
      c.fillStyle = a.ally ? "#73ffed" : "#ff7680";
      c.fillText(a.ally ? "+  " + a.name.toUpperCase() : "◆  " + sim.kind.toUpperCase(), 256, 57, 470);
      c.fillStyle = "#081225";
      c.fillRect(65, 75, 382, 18);
    });
    const label = new T.Sprite(new T.SpriteMaterial({ map: name, depthWrite: false, fog: false }));
    const hp = new T.Sprite(new T.SpriteMaterial({ color: accent, depthWrite: false, fog: false }));
    tags.add(label, hp);
    const shadow = new T.Mesh(
      new T.PlaneGeometry(1.6, 1.35),
      new T.MeshBasicMaterial({ map: shadows, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    return { root, body, head, joints, flash, label, hp, name, shadow, parts, stride: 0 };
  });
  return {
    tags,
    update(time: number) {
      for (const group of groups) group.count = 0;
      const p = sim.p;
      actors.forEach((actor, i) => {
        const a = sim.actors[i],
          { root, body, head, joints, label, hp, shadow, flash, parts } = actor;
        const distance = Math.hypot(p.x - a.x, p.z - a.z);
        label.visible = hp.visible = shadow.visible = a.hp > 0 && distance > 0.78;
        if (!label.visible) return;
        root.position.set(a.x, 0, a.z);
        root.rotation.y = a.facing;
        const moving = a.moving && !reduced;
        const phase = (a.ally ? 10 : 6) * time + i;
        actor.stride += ((moving ? 1 : 0) - actor.stride) * 0.2;
        const step = actor.stride;
        const bob = reduced
          ? 0
          : 0.013 * Math.sin(time * 3 + i) - 0.038 * Math.abs(Math.sin(phase)) * step;
        body.position.y = bob;
        body.rotation.y = reduced ? 0 : 0.08 * Math.cos(phase) * step;
        head.rotation.y = -body.rotation.y;
        for (const { arm, thigh, shin, side } of joints) {
          const walk = side * Math.sin(phase) * step;
          thigh.rotation.x = -0.13 + 0.48 * walk;
          shin.rotation.x = 0.18 + Math.max(0, side * Math.cos(phase)) * 0.63 * step;
          arm.rotation.x = -0.13 - 0.28 * walk - (a.flash > time && !reduced ? 0.28 : 0);
        }
        flash.visible = a.flash > time && !reduced;
        root.updateMatrixWorld();
        for (const { node, group, shade } of parts) {
          if (!node.visible) continue;
          group.setMatrixAt(group.count, node.matrixWorld);
          group.setColorAt(group.count++, shade);
        }
        shadow.position.set(a.x, 0.042, a.z);
        const size = Math.max(0.83, Math.min(3.8, distance * 0.19));
        label.position.set(a.x, 2.03 + size * 0.16, a.z);
        label.scale.set(size, size * 0.195, 1);
        hp.position.copy(label.position);
        hp.position.y -= 0.066 * size;
        hp.scale.set((size * 0.72 * a.hp) / a.health, 0.021 * size, 1);
      });
      for (const group of groups) {
        group.instanceMatrix.needsUpdate = true;
        if (group.instanceColor) group.instanceColor.needsUpdate = true;
      }
    },
    dispose() {
      shadows.dispose();
      for (const a of actors) {
        a.name.dispose();
        a.label.material.dispose();
        a.hp.material.dispose();
      }
      for (const g of groups) g.dispose();
    },
  };
}

// Floating energy core in a ceramic cuff. Drawn in camera space.
export function pulse(camera: T.Camera, sim: Sim, reduced: boolean) {
  const root = new T.Group();
  camera.add(root);
  const cold = new T.MeshBasicMaterial({ color: 0x46faff }),
    warm = new T.MeshBasicMaterial({ color: 0xffad50 });
  const alloy = new T.MeshPhongMaterial({
    color: 0x39465e,
    shininess: 48,
    specular: 0x9fb1bb,
    flatShading: true,
  });
  const shell = new T.MeshPhongMaterial({
    color: 0xe59e4f,
    specular: 0xffcb75,
    shininess: 40,
    flatShading: true,
  });
  const rubber = new T.MeshPhongMaterial({ color: 0x121626, shininess: 8 });
  const plate = new RoundedBoxGeometry(1, 1, 1, 2, 0.16);
  function mesh(geo: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
    const m = new T.Mesh(geo, material);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  }
  function casing(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: T.Material,
  ) {
    const m = mesh(plate, material, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const core = mesh(
    new T.IcosahedronGeometry(0.047, 0),
    new T.MeshBasicMaterial({ color: 0xcaffff }),
    0,
    0.091,
    -0.176,
  );
  const orbit = mesh(new T.TorusGeometry(0.066, 0.004, 6, 28), cold, 0, 0.091, -0.176);
  const halo = mesh(new T.TorusGeometry(0.085, 0.004, 6, 30, 4.7), warm, 0, 0.091, -0.176);
  for (const side of [-1, 1]) {
    casing(0.087 * side, 0.035, -0.09, 0.045, 0.12, 0.244, alloy).rotation.z = -side * 0.19;
    casing(0.097 * side, 0.066, -0.073, 0.036, 0.08, 0.164, shell).rotation.z = -side * 0.18;
    casing(0.093 * side, 0.103, -0.126, 0.013, 0.019, 0.17, cold);
    casing(0.064 * side, 0.035, 0.063, 0.052, 0.083, 0.152, rubber);
    for (let j = 0; j < 4; j++)
      casing(0.066 * side, 0.076, 0.018 + j * 0.025, 0.044, 0.018, 0.011, alloy).rotation.y =
        side * 0.26;
  }
  casing(0, 0, -0.027, 0.18, 0.117, 0.332, rubber);
  casing(0, 0.049, -0.032, 0.136, 0.048, 0.196, alloy);
  casing(0, 0.073, -0.027, 0.09, 0.015, 0.117, new T.MeshBasicMaterial({ color: 0x030d18 }));
  const meter = Array.from({ length: 6 }, (_, i) =>
    casing(0, 0.082, -0.073 + i * 0.018, 0.066, 0.004, 0.011, cold),
  );
  const sleeve = mesh(new T.CylinderGeometry(0.095, 0.133, 0.42, 12), alloy, 0, -0.053, 0.211);
  sleeve.rotation.x = -1.27;
  for (let j = 0; j < 4; j++) {
    const cuff = mesh(
      new T.CylinderGeometry(0.11, 0.113, 0.023, 16),
      [shell, rubber, cold, rubber][j],
      0,
      -0.024 - j * 0.007,
      0.113 + j * 0.021,
    );
    cuff.rotation.x = -1.27;
  }
  const moving = () =>
    sim.input.x || sim.input.z || ["KeyW", "KeyS", "KeyA", "KeyD"].some((k) => sim.keys.has(k));
  return {
    root,
    update(aspect: number, time: number) {
      const p = sim.p,
        shift = reduced ? 0 : Math.sin(time * 8) * (moving() ? 0.014 : 0.002);
      root.position.set(
        Math.min(0.265, aspect * 0.31) + shift,
        -0.318 + Math.abs(shift),
        -0.553 + (reduced ? 0 : Math.max(0, p.delay - 0.37) * 0.33),
      );
      root.rotation.set(0.029, 0.33, -0.12 + (reduced ? 0 : Math.max(p.reload, 0) * -0.29));
      const t = reduced ? 0 : time;
      orbit.rotation.set(0.95, t * 2, 0.18);
      halo.rotation.set(-0.48, 0.35, t * 1.3);
      core.rotation.set(t, t * 2, 0);
      core.scale.setScalar(
        p.healing > 0
          ? 1.2
          : reduced
            ? 1
            : 0.95 + 0.08 * Math.sin(t * 4) + Math.max(0, p.delay - 0.37) * 3,
      );
      cold.color.setHex(p.healing > 0 ? 0x45ff86 : p.reload > 0 ? 0xff5643 : 0x4efbff);
      meter.forEach((m, i) => {
        m.visible = i < p.ammo;
      });
    },
  };
}
