import records from "../../data/catalog/places.json";
import categoryData from "../../data/catalog/categories.json";
import districtData from "../../data/catalog/districts.json";
import artworkData from "../../data/catalog/artwork.json";

export type District = { id: string; name: { en: string; zh: string }; administrativeCode: number; bounds: { south: number; west: number; north: number; east: number }; boundaryIndex: number; boundarySource: string };
export type Category = { id: string; label: string };
export type ArtworkSheet = { id: string; file: string; columns: number; rows: number; decorations?: Record<string, number> };
export type PlaceRecord = { id: number; name: { en: string; zh: string }; districtId: string; categoryId: string; description: string; location: { latitude: number; longitude: number }; art: { sheet: string; cell: number; subject: string; reference: string; review: string }; coordinateSource?: unknown };
export const categories: Category[] = categoryData;
export const districts: District[] = districtData;
export const artwork: ArtworkSheet[] = artworkData;
export const districtById = Object.fromEntries(districts.map(district => [district.id, district]));
export const artworkById = Object.fromEntries(artwork.map(sheet => [sheet.id, sheet]));
export const catalogueRecords = records as PlaceRecord[];
export const filters = [{ id: "all", label: "All" }, ...categories];
export const decorationIcons = Object.fromEntries(artwork.flatMap((sheet, index) =>
  Object.entries(sheet.decorations || {}).map(([name, cell]) => [name, index * 18 + cell]))) as Record<"greenTree" | "ferry" | "pinkTree", number>;

/** Keep the editable catalogue descriptive; adapt it to the existing renderer at this boundary. */
export function buildCatalogue(source: readonly PlaceRecord[], categoryList = categories, districtList = districts, sheets = artwork) {
  const seen = new Set<number>();
  return source.map(record => {
    if (!Number.isInteger(record.id) || record.id < 0 || seen.has(record.id)) throw new Error("Place IDs must be unique nonnegative integers");
    seen.add(record.id);
    const district = districtList.find(item => item.id === record.districtId);
    const category = categoryList.find(item => item.id === record.categoryId);
    const sheetIndex = sheets.findIndex(item => item.id === record.art.sheet);
    if (!district || !category || sheetIndex < 0) throw new Error("Place references missing district, category or artwork: " + record.id);
    const sheet = sheets[sheetIndex];
    if (!Number.isInteger(record.art.cell) || record.art.cell < 0 || record.art.cell >= sheet.columns * sheet.rows) throw new Error("Invalid artwork cell: " + record.id);
    return { ...record, en: record.name.en, zh: record.name.zh, area: district.name.en, districtZh: district.name.zh,
      tip: record.description, category: category.label, loc: [record.location.latitude, record.location.longitude] as [number, number],
      icon: sheetIndex * 18 + record.art.cell };
  });
}
export const places = buildCatalogue(catalogueRecords);
export type Place = (typeof places)[number];
export const placeById = Object.fromEntries(places.map(place => [place.id, place]));
export const placeIds = new Set(places.map(place => place.id));
export function filterPlaces(source: readonly Place[], options: { query?: string; categoryId?: string; districtId?: string } = {}) {
  const normalise = (value: string) => value.toLowerCase().replace(/[’‘]/g, "'").trim();
  const query = normalise(options.query || "");
  return source.filter(place => (!options.categoryId || options.categoryId === "all" || place.categoryId === options.categoryId)
    && (!options.districtId || options.districtId === "all" || place.districtId === options.districtId)
    && normalise([place.en, place.zh, place.area, place.districtZh, place.tip].join(" ")).includes(query));
}

/** One visibility contract for list IDs and Canvas markers, also on Saved/Trip. */
export function districtPlaceIds(ids: readonly number[], districtId: string) {
  return ids.filter(id => !!placeById[id] && (districtId === "all" || placeById[id].districtId === districtId));
}
