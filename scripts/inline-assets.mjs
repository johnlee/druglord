import { readFileSync, readdirSync } from "node:fs";

// Developer-only single-file previews share the production street artwork.
const dir = "src/corner";
export const assets = {};
for (const id of ["p11", "p18", "p39", "p4", "a7", "a9", "a13"]) {
  assets[id + ".webp"] =
    "data:image/webp;base64," + readFileSync("public/images/" + id + ".webp").toString("base64");
}
for (const file of readdirSync(dir + "/assets")) {
  if (!/\.(webp|glb)$/.test(file)) continue;
  const type = file.endsWith(".glb") ? "model/gltf-binary" : "image/webp";
  assets[file] = "data:" + type + ";base64," + readFileSync(dir + "/assets/" + file).toString("base64");
}
export const rain = readFileSync(dir + "/assets/rain.mp3").toString("base64");
