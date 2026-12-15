import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== "sw.js")
  .map((f) => f.parentPath.slice(4) + "/" + f.name)
  // Hidden OS metadata can be omitted by uploads or denied by the host.
  .filter((file) => !file.split("/").some((part) => part.startsWith(".")))
  .sort();
const hash = createHash("sha256").update(readFileSync(import.meta.filename));
for (const file of files) hash.update(file).update(readFileSync("dist" + file));
writeFileSync(
  "dist/sw.js",
  `
const prefix="empire-"+self.registration.scope, current=prefix+"${hash.digest("hex").slice(0, 16)}"
self.oninstall=e=>e.waitUntil(caches.open(current).then(c=>c.addAll(${JSON.stringify(files.map((f) => "." + f))})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onmessage=e=>{if(e.data==="activate")self.skipWaiting()}
self.onfetch=e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(current).then(async c=>(await c.match(e.request.mode==="navigate"?"./index.html":e.request.url,{ignoreVary:true}))||fetch(e.request)))}
`,
);
