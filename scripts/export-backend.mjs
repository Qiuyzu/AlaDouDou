import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = name => JSON.parse(fs.readFileSync(path.join(root, "data/catalog", name + ".json"), "utf8"));
const output = { schemaVersion: 1, purpose: "Public catalogue transport; not a deployed database or private-user export", tables: {
  categories: read("categories"),
  districts: read("districts").map(d => ({ id: d.id, name_en: d.name.en, name_zh: d.name.zh, administrative_code: d.administrativeCode, bounds: d.bounds })),
  places: read("places").map(p => ({ id: "place-" + p.id, legacy_id: p.id, name_en: p.name.en, name_zh: p.name.zh,
    district_id: p.districtId, category_id: p.categoryId, description: p.description,
    latitude: p.location.latitude, longitude: p.location.longitude, published: true,
    artwork: p.art, coordinate_source: p.coordinateSource || null })),
  artwork_sheets: read("artwork"),
} };
const directory = path.join(root, "data/exports"); fs.mkdirSync(directory, { recursive: true });
fs.writeFileSync(path.join(directory, "catalogue-backend.json"), JSON.stringify(output, null, 2) + "\n");
console.log("Exported public catalogue to data/exports/catalogue-backend.json; no cloud connection or private user data.");
