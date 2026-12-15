import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { assets, rain } from "./inline-assets.mjs";
const result = await build({
  define: { "import.meta.glob": "undefined" },
  entryPoints: ["scripts/practice.tsx"],
  bundle: true,
  minify: true,
  write: false,
  outfile: "game.js",
  jsx: "automatic",
  plugins: [
    {
      name: "practice",
      setup(api) {
        api.onLoad({ filter: /arena\.css$/ }, () => ({ contents: "", loader: "empty" }));
      },
    },
  ],
});
mkdirSync("output/practice", { recursive: true });
const js = result.outputFiles[0].text
  .replace(
    "./audio/midnight-rush.mp3",
    "data:audio/mpeg;base64," + readFileSync("public/audio/midnight-rush.mp3").toString("base64"),
  )
  .replaceAll("</script", "<\\/script");
const css = readFileSync(
  "dist/assets/" + readdirSync("dist/assets").find((s) => s.endsWith(".css")),
  "utf8",
).replace(/@font-face\s*\{[^}]*\}/g, "");
writeFileSync(
  "output/practice/index.html",
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="icon" href="data:,"><title>Druglord · Practice</title><style>' +
    css +
    ' :root{--display:system-ui}</style><div id="root"></div><script>' +
    "const practiceAssets=" +
    JSON.stringify({ ...assets, "rain.mp3": "data:audio/mpeg;base64," + rain }) +
    ";" +
    js +
    "</script><!-- " +
    readFileSync("public/three-LICENSE.txt", "utf8") +
    " -->",
);
