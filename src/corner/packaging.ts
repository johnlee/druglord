import * as T from "three";
import { type World, paint, print, random } from "./world";

const products = [
  ["VELO", "TOMATO", "KETTLE CHIPS", "#a3191d", "#ffcf75"],
  ["Chime", "HONEY", "OAT CRUNCH", "#ffbe3f", "#502919"],
  ["FIELD", "GARDEN", "SEA SALT", "#156343", "#f2e3a9"],
  ["PACIFIC", "ORIGINAL", "SALTINES", "#0d5271", "#d8fffa"],
  ["LUNA", "VANILLA", "COOKIES", "#efddac", "#241532"],
  ["Salsa", "CHILI", "CORN CHIPS", "#d35021", "#fff7ba"],
  ["ICE", "FROSTED", "RICE PUFFS", "#68b5c8", "#fffbea"],
  ["Noir", "DARK", "CHOCOLATE", "#1c1b20", "#dba960"],
  ["POP!", "BUTTER", "POPCORN", "#d68424", "#fff5d3"],
];
export function packages(w: World) {
  const rng = random(135);
  // Nine original package designs share a texture and a single draw.
  const atlas = print(
    paint(1152, 1536, (c) => {
      products.forEach(([name, taste, type, base, ink], i) => {
        c.save();
        c.translate((i % 3) * 384, Math.floor(i / 3) * 512);
        c.fillStyle = base;
        c.fillRect(0, 0, 384, 512);
        c.fillStyle = ink;
        c.textAlign = "center";
        c.font = "bold 25px Arial";
        c.fillText("M E R C E R   &   C O", 192, 42);
        c.fillRect(35, 58, 314, 4);
        c.save();
        c.translate(192, 151);
        c.rotate(-0.1);
        c.font = "italic 1000 103px Georgia";
        c.fillText(name, 0, 0, 339);
        c.restore();
        c.font = "bold 36px Arial";
        c.fillText(taste, 192, 217);
        for (let j = 0; j < 17; j++) {
          const x = 192 + (rng() - 0.5) * 198;
          const y = 309 + (rng() - 0.5) * 86;
          c.fillStyle = j % 3 === 0 ? "#a6602e" : i === 7 ? "#63352a" : "#f8bf62";
          c.beginPath();
          c.ellipse(x, y, rng() * 21 + 25, rng() * 14 + 16, rng() * 3, 0, Math.PI * 2);
          c.fill();
          for (let k = 0; k < 6; k++) {
            c.fillStyle = "#ffffd868";
            c.fillRect(x - 12 + rng() * 23, y - 12 + rng() * 22, 4, 4);
          }
        }
        c.fillStyle = ink;
        c.font = "bold 34px Arial";
        c.fillText(type, 192, 439);
        c.font = "19px Arial";
        c.fillText("NET WT  4.2 OZ   (119 g)", 192, 479);
        const g = c.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, "#080405ca");
        g.addColorStop(0.36, "#160c0b48");
        g.addColorStop(0.69, "#00000012");
        g.addColorStop(1, "#0e0a0477");
        c.fillStyle = g;
        c.fillRect(0, 0, 384, 512);
        c.restore();
      });
    }),
    1.05,
  );
  function pack(
    root: T.Group,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    brand: number,
  ) {
    const plane = w.panel(root, x, y, z, width, h, atlas);
    const uv = plane.geometry.attributes.uv;
    for (let i = 0; i < 4; i++) {
      uv.setXY(
        i,
        ((brand % 3) + 0.01 + uv.getX(i) * 0.98) / 3,
        (2 - Math.floor(brand / 3) + 0.01 + uv.getY(i) * 0.98) / 3,
      );
    }
  }
  return pack;
}
