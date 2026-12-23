import { clamp, type Bounds, type Feature, type Group, type Layers, type Point } from "./geometry";
import { decorationIcons } from "../domain/catalogue";

export function illustratedCity(data: Layers, project: (p: number[]) => number[]) {
  function feature(row: number[][], seed: number, closed = true, inner: number[][][] = []): Feature {
    const points = row.map(project), path = new Path2D();
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    points.forEach(([x, y], i) => {
      if (i) path.lineTo(x, y); else path.moveTo(x, y);
      l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y);
    });
    if (closed) path.closePath();
    const holes = inner.map(ring => ring.map(project));
    for (const ring of holes) {
      ring.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
      path.closePath();
    }
    return { points, holes, path, seed, l, r, t, b };
  }
  function overlaps(a: Bounds, b: Bounds) {
    return a.r >= b.l && a.l <= b.r && a.b >= b.t && a.t <= b.b;
  }
  // Index actual feature extents, including features crossing cell boundaries.
  function index<T extends Bounds>(items: T[]) {
    const size = 512, bins = new Map<string, T[]>(), broad: T[] = [];
    for (const item of items) {
      const l = Math.floor(item.l / size), r = Math.floor(item.r / size);
      const t = Math.floor(item.t / size), b = Math.floor(item.b / size);
      if ((r - l + 1) * (b - t + 1) > 256) { broad.push(item); continue; }
      for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) {
        const key = x + ":" + y;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key)!.push(item);
      }
    }
    return (view: Bounds) => {
      const found = new Set<T>();
      for (const item of broad) if (overlaps(item, view)) found.add(item);
      for (let y = Math.floor(view.t / size); y <= Math.floor(view.b / size); y++)
        for (let x = Math.floor(view.l / size); x <= Math.floor(view.r / size); x++)
          for (const item of bins.get(x + ":" + y) || [])
            if (overlaps(item, view)) found.add(item);
      return [...found];
    };
  }
  const buildings = data.building.map((row, i) => feature(row, i, true, data.buildingHoles?.[i]));
  const waters = data.water.map((row, i) => feature(row, i, true, data.waterHoles?.[i]));
  const parks = data.park.map((row, i) => feature(row, i));
  const rivers = data.river.map((row, i) => feature(row, i, false));
  const findBuildings = index(buildings), findWater = index(waters), findRivers = index(rivers);
  function inside(x: number, y: number, f: Feature) {
    if (x < f.l || x > f.r || y < f.t || y > f.b) return false;
    function inRing(points: Point[]) {
      let yes = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [a, b] = points[i], [u, v] = points[j];
        if ((b > y) !== (v > y) && x < (u - a) * (y - b) / (v - b) + a) yes = !yes;
      }
      return yes;
    }
    return inRing(f.points) && !f.holes.some(inRing);
  }
  type Tree = Bounds & { x: number; y: number; seed: number; pink: boolean };
  const trees: Tree[] = [], occupied = new Set<string>();
  function tree(x: number, y: number, seed: number, pink = false) {
    const key = Math.floor(x / 18) + ":" + Math.floor(y / 18);
    if (occupied.has(key)) return;
    const point = { l: x, r: x, t: y, b: y };
    if (findWater(point).some(f => inside(x, y, f)) || findBuildings(point).some(f => inside(x, y, f))) return;
    occupied.add(key); trees.push({ ...point, x, y, seed, pink });
  }
  for (const park of parks) {
    // Large parks receive a coarser sampling instead of unbounded dense grids.
    const step = Math.max(26, Math.sqrt((park.r - park.l) * (park.b - park.t) / 2500));
    for (let y = park.t + 9; y < park.b; y += step)
      for (let x = park.l + 9; x < park.r; x += step) {
        const seed = Math.abs(Math.floor(x * 17 + y * 31));
        const a = x + seed % 7 - 3, b = y + seed % 5 - 2;
        if (inside(a, b, park)) tree(a, b, seed, seed % 13 === 0);
      }
  }
  function streetTrees(rows: number[][][], stride: number) {
    for (let i = 0; i < rows.length; i += stride) {
      const pts = rows[i].map(project);
      for (let j = 1; j < pts.length; j++) {
        const [x, y] = pts[j - 1], [a, b] = pts[j], len = Math.hypot(a - x, b - y);
        if (len < 16) continue;
        for (let d = 12; d < len; d += 42) {
          const side = i % 2 ? 1 : -1;
          tree(x + (a - x) * d / len - (b - y) / len * 8 * side,
            y + (b - y) * d / len + (a - x) / len * 8 * side,
            i + j + Math.floor(d), i % 29 === 0);
        }
      }
    }
  }
  streetTrees(data.street, 3);
  const findTrees = index(trees);
  let ripplePattern: CanvasPattern | null = null;
  function water(c: CanvasRenderingContext2D, s: number, z: number, view: Bounds) {
    if (z < 12.5) return;
    const visible = findWater(view), streams = findRivers(view), wet = new Path2D();
    for (const f of visible) wet.addPath(f.path);
    c.save(); c.globalAlpha = clamp((z - 12.5) * 0.8);
    c.lineJoin = "round";
    c.strokeStyle = "#b39c76"; c.lineWidth = 5 / s; c.stroke(wet);
    c.strokeStyle = "#ffedc4"; c.lineWidth = 2.5 / s; c.stroke(wet);
    // Polygon water masks undifferentiated crossing lines: this dataset has no bridge/tunnel tags.
    c.fillStyle = "#1cb4c7"; c.fill(wet);
    if (!ripplePattern) {
      const tile = document.createElement("canvas"); tile.width = 64; tile.height = 48;
      const t = tile.getContext("2d")!;
      t.fillStyle = "#eaffdf99"; t.fillRect(8, 9, 9, 1); t.fillRect(38, 29, 6, 1);
      t.fillStyle = "#8ce0d291"; t.fillRect(24, 19, 12, 1); t.fillRect(53, 42, 7, 1);
      t.fillStyle = "#f4fff5bd"; t.fillRect(9, 8, 4, 1); t.fillRect(39, 28, 3, 1);
      ripplePattern = c.createPattern(tile, "repeat");
    }
    if (z > 13.2 && ripplePattern) {
      ripplePattern.setTransform(new DOMMatrix().scale(1 / s));
      c.fillStyle = ripplePattern; c.fill(wet);
      c.strokeStyle = ripplePattern; c.lineWidth = clamp(3 * s, 2.2, 10) / s;
      for (const f of streams) c.stroke(f.path);
    }
    c.restore();
  }
  function detail(c: CanvasRenderingContext2D, s: number, z: number, view: Bounds,
    treeSprite?: (kind: number, x: number, y: number) => boolean, buildingsVisible = true, treesVisible = true) {
    if (z < 13.8) return;
    const padding = 45 / s;
    const extent = { l: view.l - padding, r: view.r + padding, t: view.t - padding, b: view.b + padding };
    const roofs = ["#e69076", "#769ec2", "#a799c4", "#e0b56d", "#d7b990", "#70b6b1"];
    c.save(); c.globalAlpha = Math.min(1, (z - 13.8) * 0.85);
    for (const f of buildingsVisible ? findBuildings(extent).sort((a, b) => a.b - b.b) : []) {
      const w = f.r - f.l, dep = f.b - f.t;
      if (w * s < 2 || dep * s < 2) continue;
      const height = Math.min(25 / s, 7 + f.seed % 5 * 2.8), dx = -height * 0.32, dy = -height;
      c.save(); c.translate(3 / s, 3 / s); c.fillStyle = "#695e4838"; c.fill(f.path); c.restore();
      for (let j = 1; j < f.points.length; j++) {
        const [a, b] = f.points[j - 1], [x, y] = f.points[j];
        c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.lineTo(x + dx, y + dy); c.lineTo(a + dx, b + dy); c.closePath();
        c.fillStyle = x > a ? "#f9e5b9" : "#c5b7a2"; c.fill();
        c.strokeStyle = "#96795970"; c.lineWidth = 0.55 / s; c.stroke();
        const length = Math.hypot(x - a, y - b) * s;
        if (z > 14.9 && length > 8) {
          const n = Math.min(10, Math.floor(length / 6)); c.fillStyle = f.seed % 3 ? "#4f7e99" : "#8b807e";
          for (let k = 1; k < n; k++) c.fillRect(a + (x - a) * k / n + dx * 0.5 - 0.8 / s, b + (y - b) * k / n + dy * 0.58, 1.6 / s, 2.4 / s);
        }
      }
      c.save(); c.translate(dx, dy); c.fillStyle = roofs[f.seed % roofs.length]; c.fill(f.path);
      c.strokeStyle = "#fff6dd"; c.lineWidth = 1 / s; c.stroke(f.path);
      if (w * s > 11 && dep * s > 8) {
        c.save(); c.clip(f.path); c.strokeStyle = "#ffffff40"; c.lineWidth = 0.7 / s;
        for (let y = f.t + 4 / s; y < f.b; y += 5 / s) { c.beginPath(); c.moveTo(f.l, y); c.lineTo(f.r, y); c.stroke(); }
        c.fillStyle = "#f9edcc"; c.fillRect((f.l + f.r) / 2 - 2 / s, (f.t + f.b) / 2 - 2 / s, 4 / s, 3 / s); c.restore();
      }
      c.restore();
    }
    if (treesVisible && z > 14.15) {
      const visible = findTrees(extent).sort((a, b) => a.y - b.y);
      const stride = Math.max(1, Math.ceil(visible.length / 700));
      for (const t of visible) {
        if (t.seed % stride) continue;
        treeSprite?.(t.pink ? decorationIcons.pinkTree : decorationIcons.greenTree, t.x, t.y);
      }
    }
    c.restore();
  }
  function blocked(x: number, y: number) {
    const point = { l: x, r: x, t: y, b: y };
    return findWater(point).some(f => inside(x, y, f)) || findBuildings(point).some(f => inside(x, y, f));
  }
  let cachedGroups: { buildings: Group[]; water: Group[]; river: Group[] } | null = null;
  function groups() {
    if (cachedGroups) return cachedGroups;
    function grouped(features: Feature[], cell: number) {
      const bins = new Map<string, Group>();
      for (const f of features) {
        if (!f.points.length) continue;
        const [x, y] = f.points[0], key = Math.floor(x / cell) + ":" + Math.floor(y / cell);
        if (!bins.has(key)) bins.set(key, { p: new Path2D(), l: f.l, r: f.r, t: f.t, b: f.b });
        const group = bins.get(key)!;
        group.p.addPath(f.path);
        group.l = Math.min(group.l, f.l); group.r = Math.max(group.r, f.r);
        group.t = Math.min(group.t, f.t); group.b = Math.max(group.b, f.b);
      }
      return [...bins.values()];
    }
    cachedGroups = { buildings: grouped(buildings, 270), water: grouped(waters, 1000), river: grouped(rivers, 1000) };
    return cachedGroups;
  }
  return { water, detail, blocked, groups };
}
