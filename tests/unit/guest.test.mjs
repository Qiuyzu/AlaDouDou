import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadTypeScript } from "../../scripts/lib/load-typescript.mjs";
const root = fileURLToPath(new URL("../../", import.meta.url));
const { parseGuestState, loadGuestState, saveGuestState, exportGuestState, guestStorageKey } = loadTypeScript(root + "src/storage/guest.ts");
const { places } = loadTypeScript(root + "src/domain/catalogue.ts");
test("guest references are stable IDs, not array offsets", () => {
  assert.deepEqual(parseGuestState({ saved: [97, 7, 97, 0, "7"], days: [[7, 97], [999]] }, new Set([7, 97])), { saved: [97, 7], days: [[7, 97], []] });
});
test("legacy JSON loads and structurally invalid storage recovers", () => {
  const id = places[0].id;
  assert.deepEqual(loadGuestState({ getItem: () => JSON.stringify({ saved: [id], days: [[id]] }) }), { saved: [id], days: [[id]] });
  for (const value of ["{invalid", "null", '{"saved":{},"days":[]}']) assert.deepEqual(loadGuestState({ getItem: () => value }), { saved: [], days: [[]] });
  assert.deepEqual(loadGuestState({ getItem: () => { throw Error("denied"); } }), { saved: [], days: [[]] });
});
test("saving uses the same key and keeps valid multi-day content", () => {
  let key, value;
  const state = { saved: [places[0].id], days: [[places[0].id], []] };
  saveGuestState(state, { setItem: (k, v) => { key = k; value = v; } });
  assert.equal(key, guestStorageKey);
  assert.equal(JSON.parse(value).schemaVersion, 1);
  assert.deepEqual(loadGuestState({ getItem: () => value }), state);
});
test("future transport names stable place references without inventing ownership", () => {
  const id = places[0].id, result = exportGuestState({ saved: [id], days: [[id]] });
  assert.deepEqual(result.savedPlaceIds, ["place-" + id]);
  assert.equal(result.days[0].stops[0].placeId, "place-" + id);
  assert.equal(result.days[0].stops[0].position, 0);
  assert(!("userId" in result));
});
