const rad = Math.PI / 180,
  unit = 2 ** 23 / 360,
  merc = (a: number) => Math.asinh(Math.tan(a * rad)) / rad;
export function project([lat, lng]: number[]) {
  return [(lng - 121.49) * unit, (merc(31.235) - merc(lat)) * unit];
}
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export type Group = { p: Path2D; l: number; r: number; t: number; b: number };
export function batch(rows: number[][][], cell = 1000, holes: number[][][][] = []) {
  const buckets = new Map<string, Group>();
  for (const [rowIndex, row] of rows.entries()) {
    if (!row.length) continue;
    let [a, b] = project(row[0]),
      k = Math.floor(a / cell) + ":" + Math.floor(b / cell);
    if (!buckets.has(k))
      buckets.set(k, { p: new Path2D(), l: a, r: a, t: b, b });
    const g = buckets.get(k)!;
    g.p.moveTo(a, b);
    for (let i = 1; i < row.length; i++) {
      let [x, y] = project(row[i]);
      g.p.lineTo(x, y);
      g.l = Math.min(x, g.l);
      g.r = Math.max(x, g.r);
      g.t = Math.min(y, g.t);
      g.b = Math.max(y, g.b);
    }
    for (const ring of holes[rowIndex] || []) {
      ring.map(project).forEach(([x, y], i) => i ? g.p.lineTo(x, y) : g.p.moveTo(x, y));
      g.p.closePath();
    }
  }
  return [...buckets.values()];
}
export type Point = number[];
export type Bounds = { l: number; r: number; t: number; b: number };
export type Feature = Bounds & { points: Point[]; holes: Point[][]; path: Path2D; seed: number };
export type Layers = { building: number[][][]; water: number[][][]; river: number[][][]; park: number[][][]; street: number[][][]; major: number[][][]; buildingHoles?: number[][][][]; waterHoles?: number[][][][] };
