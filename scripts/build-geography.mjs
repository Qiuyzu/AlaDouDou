import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { compileGeography, sha256 } from "./lib/geography.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const input = path.join(root, "data/geography/shanghai.json"), output = path.join(root, "public/data/geography");
const check = process.argv.includes("--check");
const raw = fs.readFileSync(input), sourceHash = sha256(raw);
const generatorHash = sha256(Buffer.concat(["scripts/build-geography.mjs", "scripts/lib/geography.mjs", "scripts/lib/load-typescript.mjs", "src/map/geometry.ts"].map(file => fs.readFileSync(path.join(root, file)))));
let previous = null;
for (const name of ["manifest.json", "manifest-20261221.json"]) {
  const file = path.join(output, name);
  if (fs.existsSync(file)) { previous = JSON.parse(fs.readFileSync(file, "utf8")); break; }
}
if (!check && previous?.canonicalSourceSha256 === sourceHash && previous?.generatorSha256 === generatorHash
  && [...previous.tiles, ...previous.waterTiles].every(entry => fs.existsSync(path.join(output, entry.file)))) {
  console.log("Geography is up to date; no source parsing or generated-file rewrites needed.");
  process.exit(0);
}
const source = JSON.parse(raw), buckets = compileGeography(source);
function write(name, content) {
  const file = path.join(output, name), bytes = Buffer.from(content);
  if (fs.existsSync(file) && fs.readFileSync(file).equals(bytes)) return;
  if (check) throw new Error("Generated data is stale or missing: " + name + ". Run npm run data:build");
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(file, bytes);
}
const version = String(source.metadata.version);
if (!/^[a-z0-9_-]+$/i.test(version)) throw new Error("Invalid dataset version");
const manifest = { ...source.metadata, canonicalSourceSha256: sourceHash, generatorSha256: generatorHash, tiles: [], waterTiles: [] };
let totalBytes = 0, totalGzipBytes = 0;
for (const [kind, group] of Object.entries(buckets)) for (const [key, tile] of [...group].sort(([a], [b]) => a.localeCompare(b, "en"))) {
  const raw = JSON.stringify(tile.data), hash = sha256(raw), file = (kind === "buildings" ? "buildings" : "water") + "-" + version + "-" + key + "-" + hash.slice(0, 12) + ".json";
  const bytes = Buffer.byteLength(raw), gzipBytes = gzipSync(raw).byteLength;
  write(file, raw); totalBytes += bytes; totalGzipBytes += gzipBytes;
  const entry = { file, bounds: tile.bounds, bytes, gzipBytes, sha256: hash };
  if (kind === "buildings") { entry.buildings = tile.data.building.length; manifest.tiles.push(entry); }
  else { entry.polygons = tile.data.water.length; entry.waterways = tile.data.river.length; manifest.waterTiles.push(entry); }
}
manifest.buildingPolygons = source.buildings.length;
manifest.water = { polygons: source.waterAreas.length, waterways: source.waterways.length };
manifest.totalBytes = totalBytes; manifest.totalGzipBytes = totalGzipBytes;
write("manifest.json", JSON.stringify(manifest));
if (!check && previous) {
  const keep = new Set([...manifest.tiles, ...manifest.waterTiles].map(entry => entry.file));
  for (const entry of [...previous.tiles, ...previous.waterTiles]) {
    if (!keep.has(entry.file) && /^(?:buildings|water)-[a-z0-9_-]+\.json$/i.test(entry.file)) {
      const file = path.join(output, entry.file); if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  }
  const legacy = path.join(output, "manifest-20261221.json"); if (fs.existsSync(legacy)) fs.unlinkSync(legacy);
}
console.log(`${check ? "Verified" : "Generated"} ${manifest.tiles.length} building + ${manifest.waterTiles.length} water chunks from the one readable source.`);
