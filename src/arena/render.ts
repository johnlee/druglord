import * as T from "three";
import { blocks, type Sim } from "./sim";

// One instanced batch for the street and skyline. All artwork is generated locally.
export function view(canvas: HTMLCanvasElement, sim: Sim) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.035, 150);
  const reduced =
    document.documentElement.classList.contains("reduced") ||
    matchMedia("(prefers-reduced-motion:reduce)").matches;
  scene.fog = new T.FogExp2(0xe38b96, 0.019);
  scene.add(camera, new T.HemisphereLight(0xffe5ff, 0x969ad6, 1.85));
  const sun = new T.DirectionalLight(0xffc089, 2.2);
  sun.position.set(-8, 10, -5);
  scene.add(sun);
  const sky = document.createElement("canvas");
  sky.width = 8;
  sky.height = 256;
  const ctx = sky.getContext("2d")!,
    gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#342867");
  gradient.addColorStop(0.26, "#b35b91");
  gradient.addColorStop(0.5, "#ffaf79");
  gradient.addColorStop(1, "#ffd79d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 8, 256);
  const skyTexture = new T.CanvasTexture(sky);
  skyTexture.colorSpace = T.SRGBColorSpace;
  scene.background = skyTexture;
  const cube = new T.BoxGeometry(),
    mat = new T.MeshLambertMaterial();
  const city = new T.InstancedMesh(cube, mat, 6000),
    matrix = new T.Matrix4(),
    tint = new T.Color();
  let count = 0;
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    city.setMatrixAt(count, matrix.makeScale(w, h, d).setPosition(x, y, z));
    city.setColorAt(count++, tint.setHex(color));
  }
  const textures = [skyTexture];
  function sign(
    text: string,
    color: string,
    x: number,
    y: number,
    z: number,
    angle: number,
    w: number,
    h: number,
    parent: T.Object3D = scene,
  ) {
    const paint = document.createElement("canvas");
    paint.width = 512;
    paint.height = 112;
    const c = paint.getContext("2d")!;
    c.fillStyle = "#101426";
    c.fillRect(0, 0, 512, 112);
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = 6;
    c.strokeRect(4, 4, 504, 104);
    c.font = "bold 72px sans-serif";
    c.textAlign = "center";
    c.shadowColor = color;
    c.shadowBlur = 10;
    c.fillText(text, 256, 82, 475);
    const map = new T.CanvasTexture(paint);
    map.colorSpace = T.SRGBColorSpace;
    textures.push(map);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
    m.position.set(x, y, z);
    m.rotation.y = angle;
    parent.add(m);
    return m;
  }
  const dark = 0x20243f,
    night = 0x323452,
    cyan = 0x50ffff,
    rose = 0xff517b,
    gold = 0xffbc5a;
  box(0, -0.12, 0, 48, 0.24, 48, 0x37344c);
  for (let i = -20; i <= 20; i += 4) {
    box(0, 0.012, i, 0.11, 0.02, 1.8, 0xf4bd69);
    for (const side of [-1, 1]) {
      box(side * 4.9, 0.012, i, 0.1, 0.02, 3.97, 0x91819a);
      box(i, 0.012, side * 3.5, 3.97, 0.02, 0.1, 0x91819a);
    }
  }
  for (let i = -4; i <= 4; i++)
    for (const side of [-1, 1]) box(i, 0.018, side * 4, 0.52, 0.025, 1.75, 0xab99a1);
  // Facades share local coordinates along each wall.
  blocks.forEach(([x, z, w, d], index) => {
    const height = [10, 14, 13, 9][index],
      neon = [rose, cyan, gold, 0xdb6cff][index];
    box(x, height / 2, z, w, height, d, [0x643858, 0x304668, 0x643f53, 0x393458][index]);
    box(x, height + 0.16, z, w + 0.3, 0.32, d + 0.3, dark);
    box(x + 1, height + 1, z, 4, 2, 3, night);
    box(x, 0.06, z, w + 1.6, 0.12, d + 1.6, 0x635574);
    for (let side = 0; side < 4; side++) {
      const angle = (side * Math.PI) / 2,
        u = Math.round(Math.cos(angle)),
        v = Math.round(Math.sin(angle));
      const length = side % 2 ? d : w,
        edge = (side % 2 ? w : d) / 2;
      function facade(
        a: number,
        y: number,
        b: number,
        width: number,
        h: number,
        depth: number,
        color: number,
      ) {
        box(
          x + u * a + v * (edge + b),
          y,
          z - v * a + u * (edge + b),
          side % 2 ? depth : width,
          h,
          side % 2 ? width : depth,
          color,
        );
      }
      facade(0, 1.58, 0.03, length, 3.1, 0.08, dark);
      facade(0, 3.45, 0.22, length, 0.36, 0.56, night);
      facade(0, 3.48, 0.516, length, 0.085, 0.04, neon);
      for (let j = -length / 2 + 1; j < length / 2; j += 2) {
        facade(j, 1.55, 0.1, 1.8, 2.45, 0.1, Math.abs(j) < 1.2 ? night : 0xaf7268);
        facade(j, 2.47, 0.17, 1.75, 0.24, 0.04, gold);
        facade(j, 0.8, 0.17, 1.77, 0.85, 0.04, 0x46405b);
        facade(j, 1.55, 0.17, 0.055, 2.5, 0.04, dark);
        for (let y = 5; y < height - 0.6; y += 2.35) {
          facade(j, y, 0.06, 1.28, 1.51, 0.13, (Math.floor(y + j) + index + side) % 4 ? dark : 0xffad72);
          facade(j, y - 0.68, 0.18, 1.47, 0.13, 0.36, night);
          facade(j, y + 0.2, 0.14, 1.35, 0.09, 0.05, night);
        }
      }
      sign(
        ["LUNA • 24", "ORBIT", "SUNSET INN", "ECHO CLUB"][index],
        "#" + neon.toString(16),
        x + v * (edge + 0.57),
        3.17,
        z + u * (edge + 0.57),
        angle,
        4.8,
        1,
      );
    }
  });
  for (const side of [-1, 1]) {
    for (let i = -20; i <= 20; i += 4) {
      box(side * 22.5, 1.3, i, 0.9, 2.6, 4, night);
      box(i, 1.3, side * 22.5, 4, 2.6, 0.9, night);
      for (let j = 0; j < 2; j++) {
        const h = 5 + Math.abs(Math.sin(i * 3.67 + side + j) * 17),
          offset = 31 + j * 9;
        const tower = (
          a: number,
          y: number,
          b: number,
          w: number,
          height: number,
          d: number,
          color: number,
        ) => (j ? box(b, y, a, d, height, w, color) : box(a, y, b, w, height, d, color));
        tower(i, h / 2, side * offset, 4, h, 6, night);
        tower(i, h + 0.7, side * offset, 3, 1.4, 4, dark);
        tower(i, h + 2, side * offset, 0.07, 3, 0.07, dark);
        for (let y = 4; y < h; y += 2)
          tower(i, y, side * (offset - 3), 3.1, 0.35, 0.08, Math.round(y + i) % 6 ? 0xad708d : gold);
      }
    }
    for (const z of [-16, -6, 6, 15]) {
      const x = side * 5.7;
      box(x, 2.2, z, 0.13, 4.4, 0.13, dark);
      box(x - side * 0.52, 4.35, z, 1.22, 0.14, 0.19, dark);
      box(x - side * 0.86, 4.23, z, 0.72, 0.12, 0.32, 0xffffab);
    }
  }
  // Service doors, utility ducts and a striped loading apron in the east court.
  for (let i = 0; i < 3; i++) {
    box(21.98, 1.24, -7 + i * 4, 0.18, 2.48, 3.4, 0x916489);
    for (let j = 0; j < 8; j++) box(21.87, 0.28 + j * 0.27, -7 + i * 4, 0.06, 0.06, 3.4, night);
    box(21, 0.02, -9 + i * 4, 2, 0.04, 0.12, gold);
  }
  sign("SERVICE 03", "#ffbe64", 21.7, 3, -3, -Math.PI / 2, 5, 1);
  // Illuminated canopy, roof beacons, sidewalk planters and suspended bulbs.
  for (const side of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const x = side * (6.42 + Math.abs(i) * 0.3),
        z = i * 7.6;
      box(x, 0.27, z, 0.69, 0.52, 1.68, dark);
      for (let leaf = -1; leaf <= 1; leaf++)
        box(x, 0.71, z + leaf * 0.49, 0.55, 0.55 + 0.18 * Math.cos(leaf + i), 0.54, 0x25665f);
    }
    for (let j = -8; j <= 8; j++) {
      const y = 5.2 + j * j * 0.012,
        z = side * 5;
      box(j * 0.76, y, z, 0.78, 0.05, 0.05, dark);
      box(j * 0.76, y - 0.15, z, 0.15, 0.25, 0.15, j % 3 === 0 ? rose : 0xffdf92);
    }
  }
  for (let i = 0; i < 7; i++) {
    box(-10, 10.5 + i * 0.35, -11, 4 - i * 0.45, 0.35, 4 - i * 0.45, night);
  }
  box(-10, 14, -11, 0.08, 3, 0.08, dark);
  box(-10, 15.55, -11, 0.24, 0.24, 0.24, rose);
  const { exit } = sim;
  box(exit.x, 0.04, exit.z, 5, 0.08, 4, 0x0ac880);
  for (const dx of [-2.5, 2.5]) box(exit.x + dx, 2, exit.z, 0.16, 4, 0.16, 0x32ffae);
  sign("↓  EXIT  ↓", "#48ffbb", exit.x, 3.7, exit.z, 0, 5, 1.1);
  city.count = count;
  scene.add(city);
  function part(
    parent: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    glow = false,
  ) {
    const m = new T.Mesh(
      cube,
      glow ? new T.MeshBasicMaterial({ color }) : new T.MeshLambertMaterial({ color }),
    );
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  // Batch articulated cast parts so a large roster costs two geometry draws.
  const cloth = new T.InstancedMesh(cube, mat, 320);
  const light = new T.InstancedMesh(cube, new T.MeshBasicMaterial(), 160);
  for (const group of [cloth, light]) {
    group.frustumCulled = false;
    group.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(group);
  }
  const people = sim.actors.map((a) => {
    const root = new T.Group();
    scene.add(root);
    const accent = a.ally ? cyan : rose;
    const coat = a.ally
      ? 0x147a99
      : sim.kind === "police"
        ? 0x37456a
        : sim.kind === "gang"
          ? 0x9e335d
          : 0x884735;
    part(root, 0, 1.08, 0, 0.68, 0.86, 0.46, coat);
    part(root, 0, 0.82, 0.02, 0.7, 0.12, 0.5, dark);
    part(root, 0, 1.72, 0, 0.48, 0.48, 0.46, dark);
    part(root, 0, 1.74, 0.235, 0.45, 0.1, 0.03, accent, true);
    part(root, 0, 1.98, 0, 0.55, 0.12, 0.52, coat);
    part(root, 0, 1.36, 0.24, 0.57, 0.085, 0.035, accent, true);
    const legs = [-1, 1].map((side) => {
      part(root, side * 0.42, 1.27, 0.13, 0.2, 0.48, 0.32, coat);
      part(root, side * 0.41, 1.13, 0.4, 0.21, 0.22, 0.42, dark);
      return part(root, side * 0.19, 0.38, 0, 0.28, 0.76, 0.34, dark);
    });
    const flash = part(root, 0.41, 1.13, 0.64, 0.22, 0.22, 0.22, accent, true);
    const bar = part(root, 0, 2.22, 0, 1, 0.077, 0.04, accent, true);
    const tag = sign(
      a.ally ? "+ " + a.name : "◆ " + sim.kind.toUpperCase(),
      a.ally ? "#50ffff" : "#ff8594",
      0,
      2.54,
      0,
      0,
      1.9,
      0.4,
      root,
    );
    part(root, 0, 0.026, 0, 1.15, 0.015, 0.81, 0x252139);
    const parts = root.children.filter(
      (node): node is T.Mesh<T.BoxGeometry, T.MeshBasicMaterial | T.MeshLambertMaterial> =>
        node instanceof T.Mesh && node.geometry === cube,
    );
    for (const part of parts) root.remove(part);
    return { root, legs, flash, bar, parts, tag };
  });
  const glove = new T.Group();
  camera.add(glove);
  part(glove, 0, 0, 0, 0.19, 0.21, 0.53, dark);
  part(glove, 0, 0.1, -0.1, 0.15, 0.07, 0.32, 0x9681a6);
  part(glove, 0, 0.14, -0.1, 0.033, 0.02, 0.29, cyan, true);
  for (const side of [-1, 1]) {
    part(glove, 0.107 * side, 0.03, -0.13, 0.04, 0.13, 0.35, 0x6b526e);
    part(glove, 0.107 * side, 0.03, -0.29, 0.055, 0.14, 0.065, gold, true);
  }
  const spark = part(glove, 0, 0.08, -0.37, 0.12, 0.12, 0.15, cyan, true);
  let widthLimit = 1200,
    last = 0,
    slow = 0;
  return {
    draw() {
      const now = performance.now();
      if (last && now - last > 38 && now - last < 150) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow >= 9) {
        widthLimit = Math.max(780, widthLimit - 210);
        slow = 0;
      }
      last = now;
      const scale = Math.min(1, widthLimit / Math.max(1, canvas.clientWidth));
      const w = Math.round(canvas.clientWidth * scale),
        h = Math.round(canvas.clientHeight * scale);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const { p } = sim,
        { time } = sim.state();
      camera.position.set(p.x, 1.55 + p.y, p.z);
      camera.rotation.set(p.pitch, -p.yaw, 0, "YXZ");
      glove.position.set(
        Math.min(0.29, camera.aspect * 0.29),
        -0.37,
        -0.55 + (reduced ? 0 : Math.max(0, p.delay - 0.37) * 0.5),
      );
      glove.rotation.y = 0.18;
      spark.visible = p.delay > 0.41 && !reduced;
      cloth.count = light.count = 0;
      people.forEach(({ root, legs, bar, flash, parts, tag }, i) => {
        const a = sim.actors[i];
        root.visible = a.hp > 0 && Math.hypot(a.x - p.x, a.z - p.z) > 1;
        if (!root.visible) return;
        root.position.set(a.x, 0, a.z);
        root.rotation.y = a.facing;
        tag.rotation.y = Math.atan2(p.x - a.x, p.z - a.z) - root.rotation.y;
        bar.rotation.y = tag.rotation.y;
        bar.scale.x = a.hp / a.health;
        flash.visible = !reduced && a.flash > time;
        if (!reduced)
          legs.forEach((leg, j) => {
            leg.rotation.x = a.moving ? Math.sin(time * 9 + i + j * Math.PI) * 0.48 : 0;
          });
        root.updateMatrix();
        for (const part of parts) {
          if (!part.visible) continue;
          part.updateMatrix();
          const batch = part.material instanceof T.MeshBasicMaterial ? light : cloth;
          batch.setMatrixAt(batch.count, matrix.multiplyMatrices(root.matrix, part.matrix));
          batch.setColorAt(batch.count++, part.material.color);
        }
      });
      for (const group of [cloth, light]) {
        group.instanceMatrix.needsUpdate = true;
        if (group.instanceColor) group.instanceColor.needsUpdate = true;
      }
      renderer.render(scene, camera);
      return renderer.info.render.calls;
    },
    dispose() {
      for (const actor of people) for (const node of actor.parts) node.material.dispose();
      cloth.dispose();
      light.dispose();
      city.dispose();
      mat.dispose();
      textures.forEach((t) => t.dispose());
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
