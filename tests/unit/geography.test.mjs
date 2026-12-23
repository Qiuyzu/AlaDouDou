import test from "node:test";
import assert from "node:assert/strict";
import { compileGeography } from "../../scripts/lib/geography.mjs";
const point = (latitude, longitude) => ({ latitude, longitude });
const ring = (a, b) => [point(a, a + 90), point(a, b + 90), point(b, b + 90), point(b, a + 90), point(a, a + 90)];
const fixture = () => ({ metadata: { schemaVersion: 1, runtimeCellSize: 2048 },
  buildings: [{ id: "building-fixture", exteriorRing: ring(31, 31.02), interiorRings: [ring(31.005, 31.01)] }],
  waterAreas: [{ id: "water-fixture", exteriorRing: ring(31.1, 31.12), interiorRings: [ring(31.105, 31.11)] }],
  waterways: [{ id: "stream-fixture", points: [point(31.2, 121.2), point(31.3, 121.4)] }],
});
test("named coordinates round-trip into runtime geometry including holes", () => {
  const source = fixture(), before = JSON.stringify(source), result = compileGeography(source);
  const buildings = [...result.buildings.values()].flatMap(x => x.data.building);
  assert.equal(buildings.length, source.buildings.length);
  assert.equal([...result.buildings.values()][0].data.buildingHoles[0].length, 1);
  assert.deepEqual(buildings[0][0], [31, 121]);
  assert.equal(JSON.stringify(source), before);
  for (const group of Object.values(result)) for (const tile of group.values()) {
    assert(tile.bounds.l <= tile.bounds.r && tile.bounds.t <= tile.bounds.b);
  }
});
test("geography compilation is deterministic and does not lock imported feature counts", () => {
  const source = fixture(); source.metadata.importedCounts = { buildings: 999 };
  const serialise = value => JSON.stringify(Object.fromEntries(Object.entries(value).map(([key, map]) => [key, [...map]])));
  assert.equal(serialise(compileGeography(source)), serialise(compileGeography(source)));
});
test("invalid coordinates, open rings and duplicate IDs are reported", () => {
  const bad = fixture(); bad.buildings[0].exteriorRing[0].latitude = "bad";
  assert.throws(() => compileGeography(bad), /latitude\/longitude/);
  const invalidSize = fixture(); invalidSize.metadata.runtimeCellSize = 0;
  assert.throws(() => compileGeography(invalidSize), /runtimeCellSize/);
  const missingPoint = fixture(); missingPoint.waterways[0].points[0] = null;
  assert.throws(() => compileGeography(missingPoint), /latitude\/longitude/);
  const open = fixture(); open.buildings[0].exteriorRing.pop();
  assert.throws(() => compileGeography(open), /closed/);
  const duplicate = fixture(); duplicate.waterways[0].id = duplicate.buildings[0].id;
  assert.throws(() => compileGeography(duplicate), /duplicate/);
});
