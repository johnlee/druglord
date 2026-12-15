import { cast, pulse } from "./cast";
import * as T from "three";
import { type Sim } from "./sim";

import { atmosphere, pavement } from "./lights";
import { district } from "./district";
export function view(canvas: HTMLCanvasElement, sim: Sim) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1, 0.035, 200);
  const reduced =
    document.documentElement.classList.contains("reduced") ||
    matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sky = atmosphere(scene, reduced);
  const road = pavement(scene);
  const city = district(scene, sky.lamp, sim.tour ? undefined : sim.exit);
  scene.add(camera, new T.HemisphereLight(0xc7dcff, 0x815786, 1.65));
  const sun = new T.DirectionalLight(0xffc392, 2.1);
  sun.position.set(-9, 10, -4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x58bbff, 1.9);
  rim.position.set(7, 2, 1);
  scene.add(rim);
  const crew = cast(scene, sim, reduced),
    gear = pulse(camera, sim, reduced);
  let widthLimit = 1600,
    last = 0,
    slow = 0;
  return {
    draw() {
      const now = performance.now();
      if (last && now - last > 38 && now - last < 500) slow++;
      else slow = Math.max(0, slow - 1);
      if (slow >= 5) {
        widthLimit = Math.max(720, widthLimit - 300);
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
      city.update(p.x, p.z, p.yaw);
      gear.update(camera.aspect, time);
      crew.update(time);
      sky.update(camera, time);
      gear.root.visible = crew.tags.visible = false;
      road.draw(renderer, camera, time);
      gear.root.visible = crew.tags.visible = !sim.tour;
      renderer.render(scene, camera);
      return renderer.info.render.calls;
    },
    dispose() {
      crew.dispose();
      city.dispose();
      sky.dispose();
      road.dispose();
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
