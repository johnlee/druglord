import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
const atlas = JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json"));
let path = "";
for (const { geometry: g } of feature(atlas, atlas.objects.countries).features) {
  if (!g) continue;
  for (const polygon of g.type === "MultiPolygon" ? g.coordinates : [g.coordinates])
    for (const line of polygon)
      path +=
        "M" +
        line.map(([x, y]) => [(180 + x).toFixed(1), (90 - y).toFixed(1)].join(",")).join(" ") +
        "Z";
}
writeFileSync(
  "public/world.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180"><path fill="#30464a" stroke="#142225" stroke-width=".2" d="' +
    path +
    '"/></svg>',
);
const icon =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0c1114"/><g stroke="#ecbf78" fill="none" stroke-width="3"><circle cx="50" cy="53" r="29"/><ellipse cx="50" cy="53" rx="13" ry="29"/><path d="M21 53h58M25 39h50M25 67h50"/></g><path fill="#ecbf78" stroke="#0c1114" stroke-width="3" d="M24 13l16 9L50 8l10 14 16-9-8 20H32z"/></svg>';
for (const size of [180, 192, 512])
  await sharp(Buffer.from(icon))
    .resize(size)
    .png()
    .toFile("public/icons/" + size + ".png");
