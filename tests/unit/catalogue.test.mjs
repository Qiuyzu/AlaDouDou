import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { loadTypeScript } from "../../scripts/lib/load-typescript.mjs";
const root = fileURLToPath(new URL("../../", import.meta.url));
const { places, placeById, catalogueRecords, categories, districts, artwork, filters, buildCatalogue, filterPlaces, districtPlaceIds } = loadTypeScript(root + "src/domain/catalogue.ts");

test("catalogue references and artwork remain valid as content grows", () => {
  assert.equal(new Set(places.map(p => p.id)).size, places.length);
  assert.deepEqual(filters.slice(1), categories);
  for (const p of places) {
    assert.equal(placeById[p.id].id, p.id);
    assert(Number.isFinite(p.loc[0]) && Math.abs(p.loc[0]) <= 90);
    assert(Number.isFinite(p.loc[1]) && Math.abs(p.loc[1]) <= 180);
    assert(p.en && p.zh);
  }
  for (const sheet of artwork) {
    assert(sheet.columns > 1 && sheet.rows > 1 && sheet.columns * sheet.rows <= 18);
    assert(fs.existsSync(root + "public" + sheet.file));
  }
});
test("place IDs survive sparse numbering and reordered source records", () => {
  const sample = [97, 7].map((id, i) => ({ ...catalogueRecords[0], id, name: { en: "Place " + id, zh: "地点" + i } }));
  const result = buildCatalogue(sample);
  assert.deepEqual(result.map(p => p.id), [97, 7]);
  const lookup = Object.fromEntries(result.map(p => [p.id, p]));
  assert.equal(lookup[7].en, "Place 7");
  assert.deepEqual(buildCatalogue([...sample].reverse()).map(p => p.id), [7, 97]);
});
test("new categories work without fixed counts or category indices", () => {
  const extra = { id: "new-theme", label: "New theme" };
  const result = buildCatalogue([{ ...catalogueRecords[0], id: 101, categoryId: extra.id }], [...categories, extra]);
  assert.equal(result[0].category, extra.label);
  assert.equal(filterPlaces(result, { categoryId: extra.id }).length, 1);
});
test("search supports Chinese, apostrophe variants and combined district/category scope", () => {
  const sample = buildCatalogue([
    { ...catalogueRecords[0], id: 7, name: { en: "D’Angelo", zh: "测试街区" }, districtId: districts[0].id },
    { ...catalogueRecords[0], id: 97, name: { en: "Another walk", zh: "其他地点" }, districtId: districts[1].id },
  ]);
  assert.deepEqual(filterPlaces(sample, { query: "d'angelo" }).map(p => p.id), [7]);
  assert.deepEqual(filterPlaces(sample, { query: "测试街区", districtId: districts[0].id, categoryId: sample[0].categoryId }).map(p => p.id), [7]);
  assert.equal(filterPlaces(sample, { districtId: districts[1].id, query: "测试街区" }).length, 0);
  assert.equal(filterPlaces(places, { districtId: "all", categoryId: "all" }).length, catalogueRecords.length);
});
test("duplicate IDs or dangling references fail with an actionable error", () => {
  assert.throws(() => buildCatalogue([catalogueRecords[0], catalogueRecords[0]]), /unique/);
  assert.throws(() => buildCatalogue([{ ...catalogueRecords[0], districtId: "unknown" }]), /missing district/);
});
test("district view bounds come from the preserved boundary geometry", () => {
  const baseline = JSON.parse(fs.readFileSync(root + "data/baseline/map-v4.json", "utf8"));
  for (const district of districts) {
    const points = baseline.rings[district.boundaryIndex].flat();
    assert.equal(district.bounds.south, Math.min(...points.map(p => p[0])));
    assert.equal(district.bounds.north, Math.max(...points.map(p => p[0])));
    assert.equal(district.bounds.west, Math.min(...points.map(p => p[1])));
    assert.equal(district.bounds.east, Math.max(...points.map(p => p[1])));
  }
});

test("district camera scope hides every other district marker without mutating saved/trip IDs", () => {
  const source = places.map(p => p.id), before = [...source];
  for (const district of districts) {
    const expected = places.filter(p => p.districtId === district.id).map(p => p.id);
    assert.deepEqual(districtPlaceIds(source, district.id), expected);
    assert.deepEqual(districtPlaceIds([...source].reverse(), district.id), [...expected].reverse());
  }
  assert.deepEqual(source, before);
  assert.deepEqual(districtPlaceIds(source, "all"), source);
  assert.deepEqual(districtPlaceIds([999999], "all"), []);
});
