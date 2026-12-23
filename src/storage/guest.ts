import { placeIds } from "../domain/catalogue";
export const guestStorageKey = "ala.phase0.1";
export type GuestState = { saved: number[]; days: number[][] };
export function parseGuestState(value: unknown, knownIds: ReadonlySet<number> = placeIds): GuestState {
  const state = value && typeof value === "object" ? value as Partial<GuestState> : {};
  const valid = (items: unknown): number[] => Array.isArray(items)
    ? [...new Set(items.filter((id): id is number => Number.isInteger(id) && knownIds.has(id)))] : [];
  return { saved: valid(state.saved), days: Array.isArray(state.days) && state.days.length ? state.days.map(valid) : [[]] };
}
export function loadGuestState(storage?: Pick<Storage, "getItem">): GuestState {
  try { return parseGuestState(JSON.parse((storage || localStorage).getItem(guestStorageKey) || "null")); }
  catch { return { saved: [], days: [[]] }; }
}
export function saveGuestState(value: GuestState, storage?: Pick<Storage, "setItem">) {
  (storage || localStorage).setItem(guestStorageKey, JSON.stringify({ schemaVersion: 1, ...parseGuestState(value) }));
}
/** Transport only: ownership/authentication must be supplied by the future backend. */
export function exportGuestState(value: GuestState) {
  const state = parseGuestState(value);
  return { schemaVersion: 1, savedPlaceIds: state.saved.map(id => "place-" + id),
    days: state.days.map((ids, position) => ({ position, stops: ids.map((id, position) => ({ placeId: "place-" + id, position })) })) };
}
