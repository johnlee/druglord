import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

// Keep the review copy portable, including textures, models and the Three.js notice.
const dir = "src/corner";
const assets = {};
for (const id of ["p11", "p18", "p39", "p4", "a7", "a9", "a13"]) {
  assets[id + ".webp"] =
    "data:image/webp;base64," + readFileSync("public/images/" + id + ".webp").toString("base64");
}
for (const file of readdirSync(dir + "/assets")) {
  if (!/\.(webp|glb)$/.test(file)) continue;
  const type = file.endsWith(".glb") ? "model/gltf-binary" : "image/webp";
  assets[file] = "data:" + type + ";base64," + readFileSync(dir + "/assets/" + file).toString("base64");
}
const result = await build({
  entryPoints: [dir + "/walk.ts"],
  bundle: true,
  minify: true,
  write: false,
  target: "es2022",
  define: {
    rainRecording: JSON.stringify(readFileSync(dir + "/assets/rain.mp3").toString("base64")),
    nightScore: JSON.stringify(readFileSync("public/audio/midnight-rush.mp3").toString("base64")),
  },
});
const html = readFileSync(dir + "/index.html", "utf8");
const code = "const cornerAssets=" + JSON.stringify(assets) + ";\n" + result.outputFiles[0].text;
mkdirSync("output/midnight", { recursive: true });
writeFileSync(
  "output/midnight/index.html",
  html.replace(
    "<!-- bundle -->",
    () =>
      "<script>" +
      code.replaceAll("</script", "<\\/script") +
      "</script><!-- " +
      readFileSync("public/three-LICENSE.txt", "utf8") +
      " -->",
  ),
);
console.log("Midnight on Mercer ready in output/midnight/index.html");
