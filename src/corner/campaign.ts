import type { Setup } from "../engine";
import type { Finish } from "../arena/sim";
import { effectLevel } from "../sound";
import { display } from "./hud";
import { corner } from "./render";
import { session } from "./session";
import { ambience } from "./sound";
import { inStore, sheltered } from "./world";

declare const practiceAssets: Record<string, string>;

// Vite fingerprints the same models the preview embeds. Keep them as
// separate requests so the PWA can cache them next to its other resources.
function resources() {
  if (typeof practiceAssets !== "undefined") return practiceAssets;
  const files = import.meta.glob<string>("./assets/*.{glb,webp,mp3}", {
    query: "?url",
    import: "default",
    eager: true,
  });
  const assets: Record<string, string> = {};
  for (const [path, url] of Object.entries(files)) assets[path.slice(9)] = url;
  for (const id of ["p4", "p11", "p18", "p39", "a7", "a9", "a13"])
    assets[id + ".webp"] = "./images/" + id + ".webp";
  return assets;
}

export async function campaign(
  canvas: HTMLCanvasElement,
  labels: HTMLCanvasElement,
  setup: Setup,
  finish: (action: Finish) => void,
  tour: boolean,
) {
  const { "rain.mp3": rain, ...files } = resources();
  const street = await corner(canvas, files);
  try {
    const overlay = display(labels, street.camera);
    let sound: ReturnType<typeof ambience> | undefined;
    let last = 0;
    const sim = session(
      setup,
      street.blocks,
      finish,
      (id, point) => {
        if (id !== "Victory" && id !== "Escape" && id !== "Defeat") sound?.cue(id, point);
      },
      tour,
    );
    return {
      sim,
      setPlaying(active: boolean) {
        if (active && effectLevel() && !sound) {
          try {
            sound = ambience(rain);
          } catch {
            /* Audio is optional. */
          }
        }
        sound?.volume(effectLevel());
        sound?.enabled(active && !!effectLevel());
      },
      draw() {
        const { p, eye, time, travel } = sim.state();
        const bob = street.reduced || p.jump ? 0 : Math.sin(travel * 3.46) * 0.017;
        const calls = street.draw(p.x, eye + p.jump + bob, p.z, p.yaw, p.pitch, time, sim.game, travel);
        overlay(sim.game, true, true);
        sound?.update(
          p.x,
          p.z,
          p.yaw,
          p.jump ? 0 : travel - last,
          inStore(p.x, p.z),
          sheltered(p.x, p.z),
        );
        last = travel;
        return calls;
      },
      dispose() {
        sound?.dispose();
        street.dispose();
      },
    };
  } catch (e) {
    street.dispose();
    throw e;
  }
}
