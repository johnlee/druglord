import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

// Keep the review copy portable, including textures, models and the Three.js notice.
const dir = "src/corner";
import { assets, rain } from "./inline-assets.mjs";
const result = await build({
  entryPoints: [dir + "/walk.ts"],
  bundle: true,
  minify: true,
  write: false,
  target: "es2022",
  define: {
    rainRecording: JSON.stringify(rain),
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
