import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const root = fileURLToPath(new URL("../", import.meta.url)), dist = path.join(root, "dist");
function walk(directory) { return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]); }
const files = walk(dist).filter(file => !file.includes(path.sep + "data" + path.sep) && !file.endsWith(path.sep + "sw.js"));
const inventory = files.map(file => "/" + path.relative(dist, file).split(path.sep).join("/")).sort();
const template = fs.readFileSync(path.join(root, "src/pwa/service-worker.js"), "utf8");
const hash = createHash("sha256").update(template);
for (const url of inventory) hash.update(url).update(fs.readFileSync(path.join(dist, url.slice(1))));
const version = hash.digest("hex").slice(0, 16);
const precache = inventory.filter(url => !url.startsWith("/art/landmarks/") && !url.endsWith(".json"));
const script = template.replace("__PWA_CONFIG__", JSON.stringify({ version, inventory, precache }));
fs.writeFileSync(path.join(dist, "sw.js"), script);
console.log(`PWA ${version}: ${precache.length} shell assets; map/landmark resources cache only when requested.`);
