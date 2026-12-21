import raw from "./map.txt?raw";
const data = JSON.parse(raw) as Record<string, number[][][]> & {
  rings: number[][][][];
  labels: [string, number, number][];
};
import places from "./places.json";
const rad = Math.PI / 180,
  unit = 2 ** 23 / 360,
  merc = (a: number) => Math.asinh(Math.tan(a * rad)) / rad;
function project([lat, lng]: number[]) {
  return [(lng - 121.49) * unit, (merc(31.235) - merc(lat)) * unit];
}
const xy = places.map((p) => project(p.loc)),
  clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
type Group = { p: Path2D; l: number; r: number; t: number; b: number };
function batch(rows: number[][][], cell = 1000) {
  const buckets = new Map<string, Group>();
  for (const row of rows) {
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
  }
  return [...buckets.values()];
}
const shape = data.rings.map((r) => batch(r)),
  river = batch(data.river),
  water = batch(data.water),
  park = batch(data.park),
  major = batch(data.major),
  street = batch(data.street),
  buildings = batch(data.building, 270);
const names = data.labels.map(([s, y, x]) => ({
  s: String(s),
  pos: project([+y, +x]),
}));
const parkCenters = data.park.map((p) => project(p[0]));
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

export type State = {
  ids: number[];
  selected: number;
  saved: number[];
  trip: boolean;
  plain: boolean;
};
export function atlas(
  canvas: HTMLCanvasElement,
  pick: (id: number) => void,
  level: (text: string) => void,
) {
  const c = canvas.getContext("2d")!,
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  const tiles = ["land", "town"].map((name) => {
    let im = new Image();
    im.onload = request;
    im.src = (window as any).assets?.[name] || "./" + name + ".png";
    return im;
  });
  const texture = c.createPattern(pigment(), "repeat")!;
  const hit: { x: number; y: number; w: number; h: number; ids: number[] }[] =
    [];
  const city = project([31.26, 121.45]);
  const S = () => 2 ** (z - 15);
  function request() {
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
          (W - 58) / 31900,
          (H - (innerWidth <= 760 ? 200 : 130)) / 33800,
        ),
      );
    if (initial) {
      z = innerWidth <= 760 ? 13.95 : 15.07;
      x = 0;
      y = 0;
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
  function stamp(n: number, X: number, Y: number, r: number) {
    const im = tiles[Math.floor(n / 6)];
    if (!im.complete || !im.naturalWidth) return;
    let w = im.naturalWidth / 3,
      h = im.naturalHeight / 2;
    c.drawImage(
      im,
      (n % 3) * w + 3,
      (Math.floor(n / 3) % 2) * h + 3,
      w - 6,
      h - 6,
      X - r / 2,
      Y - r + 4,
      r,
      r,
    );
  }
  function draw() {
    frame = 0;
    let s = S(),
      lo = x - W / 2 / s,
      hi = x + W / 2 / s,
      top = y - H / 2 / s,
      bot = y + H / 2 / s;
    const plain = info.plain;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "#8cdce5";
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
              "#fae4bd",
              "#ffe6c2",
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
    layer(park, "#aed994");
    layer(water, "#67c9dc");
    layer(river, "#50bbd3", clamp(3 * s, 2.2, 10));
    const st = clamp(2.4 * s, 1, 12),
      ma = clamp(5 * s, 1.5, 17);
    layer(street, "#d5ab7c", st + 1.3, (z - 12) * 0.34);
    layer(major, "#cc9362", ma + 1.8, (z - 10) * 0.32);
    layer(street, "#fffbea", st, (z - 11.7) * 0.64);
    layer(major, "#fff5cb", ma, (z - 9) * 0.58);
    if (z > 14) {
      const alpha = clamp((z - 14) * 0.65);
      layer(buildings, plain ? "#dfd8c7" : "#d69d74", 0, alpha * 0.72);
      c.translate(0, -Math.min(4, 5 / s));
      layer(buildings, plain ? "#eae5d9" : "#ffcf9d", 0, alpha);
      layer(buildings, "#fff6da", 0.85, alpha);
    }
    c.restore();
    if (!plain) {
      c.save();
      c.globalAlpha = 0.59;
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
        stamp(5, a, b, clamp(17 + z - 9, 17, 26));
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
          stamp(5, a, b, 31);
        }
        c.globalAlpha = 1;
        for (let pt of [
          [31.54, 121.99],
          [31.68, 121.68],
          [30.675, 121.63],
        ]) {
          let [a, b] = px(project(pt));
          stamp(8, a, b, 49);
        }
      }
    }
    let buckets: { X: number; Y: number; ids: number[] }[] = [];
    const sorted = [...info.ids].sort(
      (a, b) => Number(b === info.selected) - Number(a === info.selected),
    );
    for (let i of sorted) {
      let [X, Y] = px(xy[i]),
        near = buckets.find(
          (t) =>
            Math.abs(t.X - X) < (innerWidth <= 760 ? 59 : 76) &&
            Math.abs(t.Y - Y) < (innerWidth <= 760 ? 58 : 74),
        );
      if (near && z < 17.3) near.ids.push(i);
      else buckets.push({ X, Y, ids: [i] });
    }
    const occupied: number[][] =
      innerWidth <= 760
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
              innerWidth <= 760 ? 81 : 113,
              (innerWidth <= 760 ? 45 : 60) + clamp((z - 11) / 5) * 50,
            );
      if (!plain) {
        if (ids.length > 3 && i === 0) {
          stamp(0, X - r * 0.27, Y, r * 0.78);
          stamp(1, X + r * 0.25, Y, r * 1.15);
        } else stamp(places[i].icon, X, Y, r);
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
        a = places[i],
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
        ids.some((j) => places[j].area !== a.area)
      )
        label = X < W / 2 ? "West" : "South";
      c.font = "bold " + (innerWidth <= 760 ? 13 : 15) + "px Georgia";
      let w = c.measureText(label).width + 20,
        l = clamp(X, w / 2 + 3, W - w / 2 - 3);
      if (X < 0 || X > W) continue;

      if (i === 3 && !plain && !sel && z < 15.5)
        Y -= innerWidth <= 760 ? 116 : 148;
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
      if (space(a, b, 42, 34)) stamp(8, a, b + 17, 44);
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
      let t = reduced ? 1 : clamp((now - start) / ms),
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
    central: () => go(0, 0, innerWidth <= 760 ? 14 : 15, 700),
    focus(i: number) {
      let [a, b] = xy[i],
        t = Math.max(15, z);
      go(a, b + (innerWidth <= 760 ? H * 0.13 : 0) / 2 ** (t - 15), t);
    },
    update(s: State) {
      info = s;
      request();
    },
    destroy() {
      resize.disconnect();
      cancel();
      cancelAnimationFrame(frame);
    },
  };
}
