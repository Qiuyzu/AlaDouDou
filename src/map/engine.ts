import baseMapUrl from "../../data/baseline/map-v4.json?url";
const profiling = new URLSearchParams(location.search).get("perf") === "1";
type BaseData = Record<string, number[][][]> & {
  rings: number[][][][];
  labels: [string, number, number][];
  building: number[][][];
  water: number[][][];
  park: number[][][];
  street: number[][][];
  river: number[][][];
  major: number[][][];
};
import { places, placeById, artwork, decorationIcons } from "../domain/catalogue";
import { project, clamp, batch, type Group, type Bounds, type Layers } from "./geometry";
import { illustratedCity } from "./illustration";
const compactLayout = matchMedia("(max-width: 760px), (max-height: 500px) and (max-width: 960px)");
const xy: Record<number, number[]> = Object.fromEntries(places.map(place => [place.id, project(place.loc)]));
type PreparedBase = Awaited<ReturnType<typeof buildBase>>;
let preparedBase: Promise<PreparedBase> | null = null;
function prepareGeography(signal?: AbortSignal) {
  if (!preparedBase) preparedBase = buildBase(signal).catch(error => { preparedBase = null; throw error; });
  return preparedBase;
}
async function buildBase(signal?: AbortSignal) {
  const response = await fetch(baseMapUrl, { signal });
  if (!response.ok) throw new Error("Base map unavailable");
  const raw = await response.text();
  let geographyPreparedMs = 0;
  function timed<T>(work: () => T) {
    const start = performance.now(), result = work();
    geographyPreparedMs += performance.now() - start;
    return result;
  }
  async function yieldToInterface() {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    if (signal?.aborted) throw new DOMException("Map opening cancelled", "AbortError");
  }
  const data = timed(() => JSON.parse(raw) as BaseData);
  await yieldToInterface();
  const { shape, park } = timed(() => ({ shape: data.rings.map(r => batch(r)), park: batch(data.park) }));
  await yieldToInterface();
  const { major, street } = timed(() => ({ major: batch(data.major), street: batch(data.street) }));
  await yieldToInterface();
  const cityArt = timed(() => illustratedCity(data, project));
  const { buildings, water, river } = timed(() => cityArt.groups());
  const names = data.labels.map(([s, y, x]) => ({ s: String(s), pos: project([+y, +x]) }));
  const parkCenters = data.park.map(p => project(p[0]));
  return { shape, park, major, street, buildings, water, river, names, cityArt, parkCenters, geographyPreparedMs };
}
// Pigment variations are surface texture only, never extra roads or water.
function pigment() {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const t = tile.getContext("2d")!,
    out = t.createImageData(512, 512);
  let seed = 124;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const ramp = new Float32Array(512 * 512);
  for (let n = 4; n <= 256; n *= 2) {
    let noise = Float32Array.from({ length: n * n }, () => rand() - 0.5);
    for (let a = 0; a < 512; a++)
      for (let b = 0; b < 512; b++) {
        let u = (a * n) / 512,
          v = (b * n) / 512,
          l = Math.floor(u),
          r = (l + 1) % n,
          j = Math.floor(v),
          k = (j + 1) % n;
        u -= l;
        v -= j;
        ramp[b * 512 + a] +=
          ((noise[j * n + l] * (1 - u) + noise[j * n + r] * u) * (1 - v) +
            (noise[k * n + l] * (1 - u) + noise[k * n + r] * u) * v) *
          Math.pow(4 / n, 0.38);
      }
  }
  for (let i = 0; i < ramp.length; i++) {
    let v = 128 + 140 * ramp[i] + (rand() - 0.5) * 45;
    out.data.set([v, v, v, 255], 4 * i);
  }
  t.putImageData(out, 0, 0);
  return tile;
}

type GeoTile = { file: string; bounds: Bounds; bytes: number };
type GeoManifest = { version: string; tiles: GeoTile[]; waterTiles: GeoTile[] };
type GeoPayload = Partial<Layers>;
type LoadedGeometry = {
  art: ReturnType<typeof illustratedCity>;
  buildings: Group[];
  water: Group[];
  river: Group[];
};
export type State = {
  ids: number[];
  selected: number;
  saved: number[];
  trip: boolean;
  plain: boolean;
};
export async function atlas(
  canvas: HTMLCanvasElement,
  pick: (id: number) => void,
  level: (text: string) => void,
  signal?: AbortSignal,
) {
  const { shape, park, major, street, buildings, water, river, names, cityArt, parkCenters, geographyPreparedMs } = await prepareGeography(signal);
  if (signal?.aborted) throw new DOMException("Map opening cancelled", "AbortError");
  const setupStart = performance.now();
  const renderSamples: number[] = [];
  let firstMapMs = 0, firstArtMs = 0, chunkPreparationMs = 0;
  const c = canvas.getContext("2d")!,
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 0,
    H = 0,
    dpr = 1,
    x = 0,
    y = 0,
    z = 15,
    low = 8,
    frame = 0,
    anim = 0,
    last = "",
    target = 0;
  let info: State = {
    ids: places.map((p) => p.id),
    selected: -1,
    saved: [],
    trip: false,
    plain: false,
  };
  const tiles = artwork.map(sheet => {
    const image = new Image();
    image.onload = request;
    image.src = (window as any).assets?.[sheet.id] || sheet.file;
    return image;
  });
  const texture = c.createPattern(pigment(), "repeat")!;
  const hit: { x: number; y: number; w: number; h: number; ids: number[] }[] =
    [];
  const geographyAbort = new AbortController();
  let disposed = false, manifestLoading = false, manifestRetryAt = 0, pendingGeometry = 0;
  let geographyManifest: GeoManifest | null = null;
  const geometryCache = new Map<string, LoadedGeometry>();
  const geometryPending = new Set<string>(), geometryRetryAt = new Map<string, number>();
  function overlapsView(a: Bounds, b: Bounds) {
    return a.r >= b.l && a.l <= b.r && a.b >= b.t && a.t <= b.b;
  }
  function loadGeography(view: Bounds, zoom: number) {
    const prefix = "/data/geography/";
    if (!geographyManifest && !manifestLoading && Date.now() >= manifestRetryAt) {
      manifestLoading = true;
      fetch(prefix + "manifest.json", { signal: geographyAbort.signal, cache: "no-cache" })
        .then(response => { if (!response.ok) throw new Error("Map index unavailable"); return response.json(); })
        .then((manifest: GeoManifest) => {
          if (!Array.isArray(manifest.tiles) || !Array.isArray(manifest.waterTiles)) throw new Error("Invalid map index");
          geographyManifest = manifest;
        })
        .catch(() => { manifestRetryAt = Date.now() + 30000; })
        .finally(() => { manifestLoading = false; request(); });
    }
    const padding = 45 / S();
    const extent = { l: view.l - padding, r: view.r + padding, t: view.t - padding, b: view.b + padding };
    const hydro = zoom >= 12.5 ? (geographyManifest?.waterTiles || []).filter(tile => overlapsView(tile.bounds, extent)) : [];
    const structures = zoom >= 13.8 ? (geographyManifest?.tiles || []).filter(tile => overlapsView(tile.bounds, extent)) : [];
    const needed = [...hydro, ...structures].sort((a, b) => {
      const distance = (v: Bounds) => Math.hypot((v.l + v.r) / 2 - x, (v.t + v.b) / 2 - y);
      return distance(a.bounds) - distance(b.bounds);
    });
    const activeFiles = new Set(needed.map(tile => tile.file));
    for (const tile of needed) {
      const cached = geometryCache.get(tile.file);
      if (cached) { geometryCache.delete(tile.file); geometryCache.set(tile.file, cached); }
    }
    // Retain visible chunks, but release old off-screen Path2D/index allocations.
    for (const file of geometryCache.keys()) {
      if (geometryCache.size <= 16) break;
      if (!activeFiles.has(file)) geometryCache.delete(file);
    }
    for (const tile of needed) {
      if (pendingGeometry >= 3) break;
      if (geometryCache.has(tile.file) || geometryPending.has(tile.file) || Date.now() < (geometryRetryAt.get(tile.file) || 0)) continue;
      if (!/^(?:buildings|water)-[a-z0-9_-]+\.json$/i.test(tile.file)) continue;
      geometryPending.add(tile.file); pendingGeometry++;
      fetch(prefix + tile.file, { signal: geographyAbort.signal })
        .then(response => { if (!response.ok) throw new Error("Map detail unavailable"); return response.json(); })
        .then((part: GeoPayload) => {
          if (disposed) return;
          const chunkStart = profiling ? performance.now() : 0;
          const source: Layers = { building: [], water: [], river: [], park: [], street: [], major: [], ...part };
          const art = illustratedCity(source, project);
          geometryCache.set(tile.file, { art, ...art.groups() });
          if (profiling) chunkPreparationMs += performance.now() - chunkStart;
        })
        .catch(() => { geometryRetryAt.set(tile.file, Date.now() + 30000); })
        .finally(() => { geometryPending.delete(tile.file); pendingGeometry--; request(); });
    }
    const ready = (tiles: GeoTile[]) => !!geographyManifest && tiles.every(tile => geometryCache.has(tile.file));
    const waterReady = zoom >= 12.5 && ready(hydro), buildingsReady = zoom >= 13.8 && ready(structures);
    return {
      waterReady, buildingsReady,
      water: waterReady ? hydro.map(tile => geometryCache.get(tile.file)!) : [],
      buildings: buildingsReady ? structures.map(tile => geometryCache.get(tile.file)!) : [],
    };
  }
  const city = project([31.26, 121.45]);
  const S = () => 2 ** (z - 15);
  function request() {
    if (disposed) return;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function setSize() {
    const initial = W === 0;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    low =
      15 +
      Math.log2(
        Math.min(
          Math.max(80, W - 58) / 31900,
          Math.max(80, H - 56) / 33800,
        ),
      );
    if (initial) {
      z = compactLayout.matches ? 14.4 : 15.1;
      [x, y] = project([31.2375, 121.4945]);
    }
    z = clamp(z, low, 17.5);
    request();
  }
  const resize = new ResizeObserver(setSize);
  resize.observe(canvas);
  setSize();
  function px(pt: number[]) {
    return [W / 2 + (pt[0] - x) * S(), H / 2 + (pt[1] - y) * S()];
  }
  function stamp(n: number, X: number, Y: number, r: number, scale = 1) {
    const im = tiles[Math.floor(n / 18)];
    if (!im.complete || !im.naturalWidth) return;
    const sheet = artwork[Math.floor(n / 18)];
    const w = im.naturalWidth / sheet.columns, h = im.naturalHeight / sheet.rows;
    const smoothing = c.imageSmoothingEnabled, size = r / scale;
    c.imageSmoothingEnabled = false;
    c.drawImage(
      im,
      ((n % 18) % sheet.columns) * w,
      Math.floor((n % 18) / sheet.columns) * h,
      w,
      h,
      X - size / 2,
      Y - size + 4 / scale,
      size,
      size,
    );
    c.imageSmoothingEnabled = smoothing;
  }
  const setupMs = performance.now() - setupStart;
  function draw() {
    const renderStart = profiling ? performance.now() : 0;
    frame = 0;
    let s = S(),
      lo = x - W / 2 / s,
      hi = x + W / 2 / s,
      top = y - H / 2 / s,
      bot = y + H / 2 / s;
    const plain = info.plain;
    const view = { l: lo, r: hi, t: top, b: bot };
    const geography = loadGeography(view, z);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = !plain ? "#70d3da" : "#8cdce5";
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(W / 2 - x * s, H / 2 - y * s);
    c.scale(s, s);
    function layer(g: Group[], color: string, stroke = 0, alpha = 1) {
      if (alpha <= 0) return;
      c.globalAlpha = clamp(alpha);
      c.fillStyle = c.strokeStyle = color;
      c.lineWidth = stroke / s;
      for (let a of g)
        if (a.r >= lo && a.l <= hi && a.b >= top && a.t <= bot) {
          if (stroke) c.stroke(a.p);
          else c.fill(a.p);
        }
      c.globalAlpha = 1;
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    shape.forEach((g, i) =>
      layer(
        g,
        plain
          ? "#faf6e8"
          : [
              "#f5edce",
              "#f6edcf",
              "#f6e5b8",
              "#f3e6bd",
              "#ece9b4",
              "#ffdfb6",
              "#e6eab8",
            ][i % 7],
      ),
    );
    c.setLineDash([4 / s, 4 / s]);
    shape.forEach((g) => layer(g, "#a98f66", 1, (13 - z) * 0.19));
    c.setLineDash([]);
    layer(park, !plain ? "#acd27c" : "#aed994");
    for (const hydro of geography.waterReady ? geography.water : [{ water, river }]) {
      layer(hydro.water, plain ? "#67c9dc" : "#28b7c9");
      layer(hydro.river, plain ? "#50bbd3" : "#34b6c5", clamp(3 * s, 2.2, 10));
    }
    const st = clamp(2.4 * s, 1, 12),
      ma = clamp(5 * s, 1.5, 17);
    if (!plain) {
      // A translucent wash beneath the crisp edges follows the original paths.
      layer(street, "#d6af7c", st + 4.5, clamp((z - 12.5) * 0.16, 0, 0.22));
      layer(major, "#d6a470", ma + 6, clamp((z - 11) * 0.12, 0, 0.24));
    }
    layer(street, "#d5ab7c", st + 1.3, (z - 12) * 0.34);
    layer(major, "#cc9362", ma + 1.8, (z - 10) * 0.32);
    layer(street, "#fffbea", st, (z - 11.7) * 0.64);
    layer(major, "#fff5cb", ma, (z - 9) * 0.58);
    if (!plain) {
      layer(major, "#fffbea", Math.max(0.7, ma * 0.24), clamp((z - 13) * 0.16, 0, 0.32));
    }
    if (!plain) {
      if (geography.waterReady) for (const chunk of geography.water) chunk.art.water(c, s, z, view);
      else cityArt.water(c, s, z, view);
    }
    if (z > 14) {
      c.save();
      const alpha = clamp((z - 14) * 0.65);
      const visibleBuildings = geography.buildingsReady ? geography.buildings.map(chunk => chunk.buildings) : [buildings];
      for (const group of visibleBuildings) layer(group, plain ? "#dfd8c7" : "#d69d74", 0, alpha * 0.72);
      c.translate(0, -Math.min(4, 5 / s));
      for (const group of visibleBuildings) {
        layer(group, plain ? "#eae5d9" : "#ffcf9d", 0, alpha);
        layer(group, "#fff6da", 0.85, alpha);
      }
      c.restore();
    }
    const blockingGeometry = [...geography.water, ...geography.buildings];
    if (!plain) cityArt.detail(c, s, z, view, (kind, X, Y) => {
      const treeSheet = tiles[Math.floor(decorationIcons.greenTree / 18)];
      if (!treeSheet.complete || !treeSheet.naturalWidth) return false;
      if (blockingGeometry.some(chunk => chunk.art.blocked(X, Y))) return true;
      stamp(kind, X, Y, clamp(23 + (z - 15) * 4, 17, 32), s);
      return true;
    }, !geography.buildingsReady);
    if (!plain) for (const chunk of geography.buildings) chunk.art.detail(c, s, z, view, undefined, true, false);
    c.restore();
    if (!plain) {
      c.save();
      c.globalAlpha = 0.23;
      c.globalCompositeOperation = "overlay";
      c.fillStyle = texture;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    if (!plain) {
      let used: number[][] = [];
      for (let pt of parkCenters) {
        let [a, b] = px(pt);
        if (
          a < 0 ||
          a > W ||
          b < 0 ||
          b > H ||
          used.some(([u, v]) => Math.hypot(u - a, v - b) < 58)
        )
          continue;
        used.push([a, b]);
        stamp(decorationIcons.greenTree, a, b, clamp(17 + z - 9, 17, 26));
      }
      if (z < 11.8) {
        c.globalAlpha = clamp(11.8 - z);
        for (let pt of [
          [31.725, 121.42],
          [31.641, 121.55],
          [31.558, 121.73],
          [31.38, 121.21],
          [31.14, 121.16],
          [30.99, 121.37],
          [30.99, 121.61],
          [31.11, 121.84],
          [31.47, 121.31],
        ]) {
          let [a, b] = px(project(pt));
          stamp(decorationIcons.greenTree, a, b, 31);
        }
        c.globalAlpha = 1;
        for (let pt of [
          [31.54, 121.99],
          [31.68, 121.68],
          [30.675, 121.63],
        ]) {
          let [a, b] = px(project(pt));
          stamp(decorationIcons.ferry, a, b, 49);
        }
      }
    }
    let buckets: { X: number; Y: number; ids: number[] }[] = [];
    canvas.dataset.placeIds = JSON.stringify(info.ids);
    const sorted = [...info.ids].sort(
      (a, b) => Number(b === info.selected) - Number(a === info.selected),
    );
    for (let i of sorted) {
      let [X, Y] = px(xy[i]),
        near = buckets.find(
          (t) =>
            Math.abs(t.X - X) < (compactLayout.matches ? 59 : 76) &&
            Math.abs(t.Y - Y) < (compactLayout.matches ? 58 : 74),
        );
      if (near && z < 17.3) near.ids.push(i);
      else buckets.push({ X, Y, ids: [i] });
    }
    const occupied: number[][] =
      compactLayout.matches
        ? [
            [W / 2, 48, W, 96],
            [W / 2, H - 55, W, 110],
          ]
        : [
            [142, 36, 285, 62],
            [W - 85, 36, 170, 62],
          ];
    function space(a: number, b: number, w: number, h: number) {
      if (
        occupied.some(
          ([u, v, l, m]) =>
            Math.abs(u - a) * 2 < l + w + 5 && Math.abs(v - b) * 2 < m + h + 4,
        )
      )
        return false;
      occupied.push([a, b, w, h]);
      return true;
    }
    hit.length = 0;
    let onscreen = buckets.filter(
      (g) => g.X > -100 && g.X < W + 100 && g.Y > -50 && g.Y < H + 140,
    );
    function pill(
      X: number,
      Y: number,
      width: number,
      height: number,
      r: number,
      bg: string,
    ) {
      c.beginPath();
      c.roundRect(X - width / 2, Y - height / 2, width, height, r);
      c.fillStyle = bg;
      c.fill();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let { X, Y, ids } of onscreen) {
      let i = ids[0],
        sel = i === info.selected,
        r = plain
          ? 20
          : Math.min(
              compactLayout.matches ? 110 : 155,
              (compactLayout.matches ? 55 : 75) + clamp((z - 11) / 5) * 80,
            );
      if (!plain) {
        stamp(placeById[i].icon, X, Y, r);
      }
      let multi = ids.length > 1,
        txt = multi
          ? String(ids.length)
          : info.trip
            ? String(info.ids.indexOf(i) + 1)
            : info.saved.includes(i)
              ? "♥"
              : "";
      let A = multi ? X + r * 0.29 : X,
        B = multi ? Y - r * 0.6 : Y;
      pill(A, B, txt ? 28 : 15, txt ? 28 : 15, 15, "#57382499");
      pill(A, B - 1, txt ? 27 : 14, txt ? 27 : 14, 15, "#fff8e6");
      pill(
        A,
        B - 1,
        txt ? 22 : 10,
        txt ? 22 : 10,
        14,
        sel ? "#973020" : multi ? "#17645b" : "#e4562b",
      );
      c.font = "bold 13px system-ui";
      c.fillStyle = "white";
      c.fillText(txt, A, B - 1);
      occupied.push([X, Y - r * 0.5, Math.max(30, r * 0.67), r * 0.86]);
      hit.push({
        x: X,
        y: Y - r * 0.42,
        w: Math.max(44, r * 0.91),
        h: r + 24,
        ids,
      });
    }
    for (let { X, Y, ids } of onscreen) {
      let i = ids[0],
        a = placeById[i],
        many = ids.length > 1,
        sel = i === info.selected;
      let label = many
        ? ids.includes(0) && z < 13
          ? "City centre"
          : a.area
        : a.en;
      if (z < 10 && !many) label = a.area;
      if (many && z > 12) label = a.en;
      if (
        many &&
        z < 11 &&
        !ids.includes(0) &&
        ids.some((j) => placeById[j].area !== a.area)
      )
        label = X < W / 2 ? "West" : "South";
      c.font = "bold " + (compactLayout.matches ? 13 : 15) + "px Georgia";
      let w = c.measureText(label).width + 20,
        l = clamp(X, w / 2 + 3, W - w / 2 - 3);
      if (X < 0 || X > W) continue;

      if (!space(l, Y + 21, w, 24) && !sel) {
        let a = [l - w * 0.29, l + w * 0.29].find(
          (a) => a > w / 2 && a < W - w / 2 && space(a, Y + 21, w, 24),
        );
        if (a == null) continue;
        l = a;
      }
      pill(l, Y + 23, w, 25, 10, "#63483055");
      pill(l, Y + 21, w, 25, 10, sel ? "#ad3721" : "#fffae9");
      c.fillStyle = sel ? "white" : "#422c1e";
      c.fillText(label, l, Y + 21);
      hit.push({ x: l, y: Y + 21, w, h: 30, ids });
    }
    if (z > 12.7) {
      c.font = "600 11px system-ui";
      c.lineWidth = 3;
      c.lineJoin = "round";
      c.strokeStyle = "#fff9edeb";
      c.fillStyle = "#806452";
      for (let { s: name, pos } of names) {
        if (pos[0] < lo || pos[0] > hi || pos[1] < top || pos[1] > bot)
          continue;
        let [X, Y] = px(pos);
        if (
          X < 50 ||
          X > W - 50 ||
          !space(X, Y, c.measureText(name).width + 32, 32)
        )
          continue;
        c.strokeText(name, X, Y);
        c.fillText(name, X, Y);
      }
    }
    if (!plain && z >= 13.5) {
      let [a, b] = px(project([31.2322, 121.4941]));
      if (space(a, b, 42, 34)) stamp(decorationIcons.ferry, a, b + 17, 44);
    }
    if (z < 13.7) {
      c.font = "bold 12px Georgia";
      c.lineWidth = 3;
      c.strokeStyle = "#fff9ede0";
      c.fillStyle = "#855032";
      for (let [text, lat, lng] of [
        ["Chongming", 31.645, 121.6],
        ["Jiading", 31.38, 121.259],
        ["Qingpu", 31.15, 121.136],
        ["Pudong", 31.115, 121.73],
        ["Songjiang", 31.021, 121.225],
        ["Fengxian", 30.93, 121.54],
        ["Baoshan", 31.394, 121.48],
        ["Minhang", 31.086, 121.42],
        ["Huangpu", 31.215, 121.48],
        ["Hongkou", 31.268, 121.49],
        ["Yangpu", 31.298, 121.52],
        ["Xuhui", 31.176, 121.427],
        ["Changning", 31.211, 121.375],
        ["Putuo", 31.25, 121.395],
        ["Jing’an", 31.25, 121.45],
        ["Jinshan", 30.893, 121.28],
      ] as [string, number, number][]) {
        let [a, b] = px(project([lat, lng]));
        if (
          a > 40 &&
          a < W - 40 &&
          b > 28 &&
          b < H - 32 &&
          space(a, b, 98, 32)
        ) {
          c.strokeText(text, a, b);
          c.fillText(text, a, b);
        }
      }
    }
    let label = z < 10.8 ? "Shanghai" : z < 13.8 ? "Districts" : "Street view";
    if (label !== last) {
      level(label);
      last = label;
    }
    if (profiling) {
      const now = performance.now();
      firstMapMs ||= now;
      if (tiles[0].naturalWidth) firstArtMs ||= now;
      renderSamples.push(now - renderStart);
      if (renderSamples.length > 120) renderSamples.shift();
      const sorted = [...renderSamples].sort((a, b) => a - b);
      const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const scripts = resources.filter(entry => /\.js(?:$|\?)/.test(entry.name));
      const round = (value: number) => Math.round(value * 10) / 10;
      canvas.dataset.performance = JSON.stringify({
        geographyMs: round(geographyPreparedMs), setupMs: round(setupMs), firstMapMs: round(firstMapMs),
        firstArtMs: round(firstArtMs), drawSamples: sorted.length,
        drawP50Ms: round(sorted[Math.floor((sorted.length - 1) * .5)] || 0),
        drawP95Ms: round(sorted[Math.floor((sorted.length - 1) * .95)] || 0),
        drawMaxMs: round(sorted[sorted.length - 1] || 0), chunkPreparationMs: round(chunkPreparationMs),
        loadedChunks: geometryCache.size, pendingChunks: pendingGeometry,
        detailReady: geography.waterReady && geography.buildingsReady,
        scriptBytes: scripts.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
        transferBytes: resources.reduce((sum, entry) => sum + entry.transferSize, 0),
        resourceCount: resources.length,
      });
    }
  }
  function cancel() {
    cancelAnimationFrame(anim);
    anim = 0;
  }
  function go(tx: number, ty: number, tz: number, ms = 590, anchor?: number[]) {
    cancel();
    let a = x,
      b = y,
      k = z,
      start = performance.now();
    target = clamp(tz, low, 17.5);
    function tick(now: number) {
      let t = reduced.matches ? 1 : clamp((now - start) / ms),
        u = t * (2 - t);
      z = k + (target - k) * u;
      if (anchor) {
        x = a + anchor[0] * (1 / 2 ** (k - 15) - 1 / S());
        y = b + anchor[1] * (1 / 2 ** (k - 15) - 1 / S());
      } else {
        let f =
          (u * 2 ** (target - 15)) /
          ((1 - u) * 2 ** (k - 15) + u * 2 ** (target - 15));
        x = a + (tx - a) * f;
        y = b + (ty - b) * f;
      }
      if (!frame) draw();
      anim = t < 1 ? requestAnimationFrame(tick) : 0;
    }
    anim = requestAnimationFrame(tick);
  }
  function zoomBy(d: number, X = W / 2, Y = H / 2) {
    go(x, y, (anim && Math.abs(target - z) < 1.8 ? target : z) + d, 235, [
      X - W / 2,
      Y - H / 2,
    ]);
  }
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoomBy(
      -clamp((e.deltaY * (e.deltaMode ? 18 : 1)) / 215, -1, 1),
      e.offsetX,
      e.offsetY,
    );
  };
  const pointers = new Map<number, number[]>();
  let moved = false;
  function midpoint() {
    let [a, b] = pointers.values();
    return b
      ? [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          Math.hypot(a[0] - b[0], a[1] - b[1]),
        ]
      : [a[0], a[1], 0];
  }
  canvas.onpointerdown = (e) => {
    cancel();
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.offsetX, e.offsetY]);
    moved = pointers.size > 1;
  };
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    let [a, b, d] = midpoint(),
      s = S();
    if (!moved && Math.hypot(a - e.offsetX, b - e.offsetY) < 4) return;
    pointers.set(e.pointerId, [e.offsetX, e.offsetY]);
    moved = true;
    let [u, v, r] = midpoint();
    if (d && r) z = clamp(z + Math.log2(r / d), low, 17.5);
    x += (a - W / 2) / s - (u - W / 2) / S();
    y += (b - H / 2) / s - (v - H / 2) / S();
    x = clamp(x, -16500, 16500);
    y = clamp(y, -16700, 16400);
    request();
  };
  canvas.onpointerup = (e) => {
    pointers.delete(e.pointerId);
    if (moved) return;
    let a = hit.find(
      (g) =>
        Math.abs(e.offsetX - g.x) < g.w / 2 &&
        Math.abs(e.offsetY - g.y) < g.h / 2,
    );
    if (!a) return;
    if (a.ids.length === 1 || a.ids[0] === info.selected) pick(a.ids[0]);
    else {
      let [tx, ty] = xy[a.ids[0]];
      go(tx, ty, z + 2.15);
    }
  };
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
  return {
    zoomBy,
    home: () => go(city[0], city[1], low, 700),
    central: () => {
      const [a, b] = project([31.2375, 121.4945]);
      go(a, b, (compactLayout.matches ? 14.4 : 15.1), 700);
    },
    fitBounds(bounds: { south: number; west: number; north: number; east: number }) {
      const [left, top] = project([bounds.north, bounds.west]);
      const [right, bottom] = project([bounds.south, bounds.east]);
      const scale = Math.min(Math.max(80, W - 80) / Math.max(1, right - left), Math.max(80, H - 80) / Math.max(1, bottom - top));
      go((left + right) / 2, (top + bottom) / 2, 15 + Math.log2(scale), 650);
    },
    focus(i: number) {
      if (!xy[i]) return;
      let [a, b] = xy[i],
        t = Math.max(15, z);
      go(a, b, t);
    },
    update(s: State) {
      info = { ...s, ids: s.ids.filter(id => !!xy[id]), selected: xy[s.selected] ? s.selected : -1 };
      request();
    },
    destroy() {
      disposed = true;
      geographyAbort.abort();
      geometryCache.clear();
      resize.disconnect();
      cancel();
      cancelAnimationFrame(frame);
    },
  };
}

