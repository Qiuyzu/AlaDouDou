import { createHash } from "node:crypto";
import { loadTypeScript } from "./load-typescript.mjs";
import { fileURLToPath } from "node:url";
const { project } = loadTypeScript(fileURLToPath(new URL("../../src/map/geometry.ts", import.meta.url)));
export const sha256 = value => createHash("sha256").update(value).digest("hex");
function coordinates(points, label, ring = false, outer = true) {
  if (!Array.isArray(points) || points.length < (ring ? 4 : 2)) throw new Error(label + ": too few coordinates");
  const row = points.map((point, i) => {
    if (!point || !Number.isFinite(point.latitude) || Math.abs(point.latitude) > 90 || !Number.isFinite(point.longitude) || Math.abs(point.longitude) > 180)
      throw new Error(label + "[" + i + "]: expected latitude/longitude numbers");
    return [point.latitude, point.longitude];
  });
  if (ring) {
    if (row[0][0] !== row.at(-1)[0] || row[0][1] !== row.at(-1)[1]) throw new Error(label + ": ring must be closed");
    const area = row.slice(1).reduce((sum, p, i) => sum + row[i][1] * p[0] - p[1] * row[i][0], 0);
    if ((area > 0) !== outer) row.reverse();
  }
  return row;
}
export function compileGeography(source) {
  if (source.metadata?.schemaVersion !== 1) throw new Error("Unsupported geography schemaVersion");
  const size = source.metadata.runtimeCellSize ?? 2048;
  if (!Number.isFinite(size) || size <= 0) throw new Error("runtimeCellSize must be a positive number");
  const buckets = { buildings: new Map(), water: new Map() }, ids = new Set();
  function add(feature, collection, kind, index) {
    const label = collection + "[" + index + "]";
    if (typeof feature.id !== "string" || !feature.id || ids.has(feature.id)) throw new Error(label + ": duplicate/missing stable id");
    ids.add(feature.id);
    const line = kind === "river";
    const row = coordinates(line ? feature.points : feature.exteriorRing, label, !line);
    const holes = line ? [] : (feature.interiorRings || []).map((ring, i) => coordinates(ring, label + ".interiorRings[" + i + "]", true, false));
    const projected = row.map(project), b = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
    for (const [x, y] of projected) { b.l = Math.min(b.l, x); b.r = Math.max(b.r, x); b.t = Math.min(b.t, y); b.b = Math.max(b.b, y); }
    const key = Math.floor((b.l + b.r) / (2 * size)) + "_" + Math.floor((b.t + b.b) / (2 * size));
    const group = kind === "building" ? buckets.buildings : buckets.water;
    if (!group.has(key)) group.set(key, { bounds: { ...b }, data: kind === "building" ? { building: [], buildingHoles: [] } : { water: [], waterHoles: [], river: [] } });
    const tile = group.get(key); tile.data[kind].push(row);
    if (!line) tile.data[kind === "building" ? "buildingHoles" : "waterHoles"].push(holes);
    for (const field of ["l", "t"]) tile.bounds[field] = Math.min(tile.bounds[field], b[field]);
    for (const field of ["r", "b"]) tile.bounds[field] = Math.max(tile.bounds[field], b[field]);
  }
  for (const [collection, kind] of [["buildings", "building"], ["waterAreas", "water"], ["waterways", "river"]]) {
    if (!Array.isArray(source[collection])) throw new Error("Missing " + collection + " array");
    source[collection].forEach((feature, i) => add(feature, collection, kind, i));
  }
  return buckets;
}
