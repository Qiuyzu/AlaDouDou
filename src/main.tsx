import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { atlas } from "./engine";
import P from "./places.json";
import "./style.css";
const key = "ala.phase0.1";
function load() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}
const initial = load(),
  filters = ["All", "Sights", "Nature", "Food"];
function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    map = useRef<ReturnType<typeof atlas> | null>(null);
  const [level, setLevel] = state("Shanghai"),
    [tab, T] = state(0),
    [id, I] = state(-1),
    [expanded, E] = state(false),
    [q, Q] = state(""),
    [cat, C] = state(0),
    [plain, B] = state(false),
    [saved, A] = state<number[]>(initial?.saved || []),
    [days, D] = state<number[][]>(initial?.days || [[]]),
    [day, Y] = state(0),
    [toast, N] = state("");
  const current = days[day],
    p = P[id],
    all = P.filter(
      (a) =>
        [a.en, a.zh, a.area, a.tip]
          .join(" ")
          .toLowerCase()
          .replaceAll("’", "'")
          .includes(q.toLowerCase().trim().replaceAll("’", "'")) &&
        (!cat ||
          cat ===
            ([6, 7, 19].includes(a.id) ? 3 : [5, 9].includes(a.icon) ? 2 : 1)),
    ).map((a) => a.id);
  const ids = tab === 1 ? saved : tab === 2 ? current : all;
  function select(i: number) {
    I(i);
    E(true);
    map.current?.focus(i);
  }
  function change(t: number) {
    T(t);
    I(-1);
    E(t !== 0);
    Q("");
    C(0);
  }
  function toggle(i: number) {
    A((a) => (a.includes(i) ? a.filter((v) => v !== i) : [...a, i]));
  }
  useEffect(() => {
    map.current = atlas(canvas.current!, select, setLevel);
    return () => map.current?.destroy();
  }, []);
  useEffect(() => {
    map.current?.update({ ids, selected: id, saved, trip: tab === 2, plain });
  }, [id, tab, day, days, q, cat, saved, plain]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ saved, days }));
    } catch {
      N("Browser storage unavailable");
    }
  }, [saved, days]);
  useEffect(() => {
    let t = setTimeout(() => N(""), 2300);
    return () => clearTimeout(t);
  }, [toast]);
  function edit(j: number, k: number) {
    let d = [...current];
    if (k === 0) d.splice(j, 1);
    else [d[j], d[j + k]] = [d[j + k], d[j]];
    D(days.map((a, i) => (i === day ? d : a)));
  }
  const dayPicker = (
    <select
      aria-label="Itinerary day"
      value={day}
      onChange={(e) => Y(+e.target.value)}
    >
      {days.map((_, i) => (
        <option key={i} value={i}>
          Day {i + 1}
        </option>
      ))}
    </select>
  );
  const search = (
    <div className="finder">
      <div className="input">
        <input
          type="search"
          placeholder="Search Shanghai · 搜索"
          value={q}
          onFocus={() => {
            T(0);
            I(-1);
            E(true);
          }}
          onChange={(e) => {
            Q(e.target.value);
            E(true);
          }}
        />
        <button
          onClick={() => {
            Q("");
            E(!expanded);
          }}
        >
          {expanded ? "×" : "List"}
        </button>
      </div>
      <div className="chips">
        {filters.map((name, i) => (
          <button
            key={name}
            className={cat === i ? "active" : ""}
            onClick={() => {
              I(-1);
              T(0);
              C(i);
              E(false);
              Q("");
              map.current?.home();
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <>
      <header>
        <strong>
          <i className="cat" />
          Ala<span>DouDou</span>
        </strong>
        <div className="eyebrow">上海 · SHANGHAI</div>
        <nav>
          {["Explore", "Saved", "My trip"].map((a, i) => (
            <button
              key={i}
              className={tab === i ? "active" : ""}
              onClick={() => {
                change(i);
                if (!i) map.current?.central();
                else map.current?.home();
              }}
            >
              {a}
              {i === 1 ? " " + saved.length : ""}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <section>
          <canvas
            aria-label="Shanghai map. Use List for all places."
            ref={canvas}
          />
          <div className="locator">
            <button
              onClick={() => {
                E(false);
                I(-1);
                map.current?.home();
              }}
            >
              All Shanghai
            </button>
            <button
              onClick={() => {
                E(false);
                I(-1);
                map.current?.central();
              }}
            >
              City centre
            </button>
          </div>
          <button className="layers" onClick={() => B(!plain)}>
            {plain ? "Show art" : "Streets only"}
          </button>
          <div className="step">
            <button aria-label="Zoom in" onClick={() => map.current?.zoomBy(1)}>
              +
            </button>
            <button
              aria-label="Zoom out"
              onClick={() => map.current?.zoomBy(-1)}
            >
              −
            </button>
          </div>
          <footer>
            <span>{level} · </span>
            <a href="https://www.openstreetmap.org/copyright" target="_blank">
              © OpenStreetMap contributors
            </a>{" "}
            ·{" "}
            <a
              href="https://opendatacommons.org/licenses/odbl/1-0/"
              target="_blank"
            >
              ODbL
            </a>{" "}
            ·{" "}
            <a
              href="https://datav.aliyun.com/portal/school/atlas/area_selector"
              target="_blank"
            >
              DataV
            </a>
          </footer>
        </section>
        <div className="mobile">{!tab && id < 0 && search}</div>
        <aside className={expanded ? "open" : ""}>
          <div className="mobile handle">
            <button onClick={() => E(!expanded)}>
              {expanded
                ? "⌄  Hide panel"
                : p
                  ? p.en + "  ↑"
                  : tab === 2
                    ? "Day " + (day + 1) + " · " + ids.length + " stops  ↑"
                    : tab
                      ? "Saved places  ↑"
                      : "Browse " + ids.length + " places  ↑"}
            </button>
          </div>
          <article key={id + ":" + tab}>
            {p ? (
              <>
                <div className="row">
                  <button className="back" onClick={() => I(-1)}>
                    ‹ Back to list
                  </button>
                  <button className="heart" onClick={() => toggle(id)}>
                    {saved.includes(id) ? "♥ Saved" : "♡ Save"}
                  </button>
                </div>
                <div className={"cover pic" + id}>
                  <Icon i={id} />
                </div>
                <small>{p.area} · Shanghai</small>
                <h1>{p.en}</h1>
                <button
                  className="copy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText("上海市" + p.zh);
                      N("Chinese name copied");
                    } catch {
                      prompt("Copy place name", p.zh);
                    }
                  }}
                >
                  {p.zh} ⧉
                </button>
                <p>{p.tip}</p>
                <div className="row">
                  {dayPicker}
                  <button
                    className="active"
                    onClick={() => {
                      if (!current.includes(id))
                        D(days.map((a, j) => (day === j ? [...a, id] : a)));
                      change(2);
                    }}
                  >
                    {current.includes(id) ? "View trip" : "＋ Add to trip"}
                  </button>
                </div>
                <div className="links">
                  <a
                    href={
                      "https://uri.amap.com/search?keyword=" +
                      encodeURIComponent(p.zh) +
                      "&city=上海&src=AlaDouDou"
                    }
                    target="_blank"
                  >
                    Amap →
                  </a>
                  <a
                    target="_blank"
                    href={
                      "https://api.map.baidu.com/place/search?query=" +
                      encodeURIComponent(p.zh) +
                      "&region=上海&output=html&src=webapp.aladoudou.guide"
                    }
                  >
                    Baidu →
                  </a>
                </div>
              </>
            ) : (
              <>
                {!tab ? (
                  <div className="desktop">
                    <div className="welcome">
                      <i className="gull" />
                      <small>上海 · 阿拉兜兜</small>
                      <h1>Let’s wander!</h1>
                    </div>
                    {search}
                  </div>
                ) : (
                  <h1>{tab === 1 ? "Saved places" : "My trip"}</h1>
                )}
                {tab === 2 && (
                  <div className="row">
                    {dayPicker}
                    <button
                      onClick={() => {
                        Y(days.length);
                        D([...days, []]);
                      }}
                    >
                      ＋ New day
                    </button>
                  </div>
                )}
                <div className="count">
                  {ids.length} {tab === 2 ? "stops · personal order" : "places"}{" "}
                  {tab > 0 ? "· on this device" : ""}
                </div>
                {!ids.length && (
                  <p>
                    {tab
                      ? "Explore the map and add a place."
                      : "Try “Bund” or “外滩”."}
                  </p>
                )}
                {ids.map((i, j) => (
                  <div className="result" key={i}>
                    <button className="item" onClick={() => select(i)}>
                      {tab === 2 ? <b>{j + 1}</b> : <Icon i={i} />}
                      <span>
                        {P[i].en}
                        <em>
                          {P[i].zh} · {P[i].area}
                        </em>
                      </span>
                    </button>
                    {tab === 2 ? (
                      [-1, 1, 0].map((k, r) => (
                        <button
                          key={k}
                          disabled={j + k < 0 || j + k >= ids.length}
                          aria-label={["Move up", "Move down", "Remove"][r]}
                          onClick={() => edit(j, k)}
                        >
                          {["↑", "↓", "×"][r]}
                        </button>
                      ))
                    ) : (
                      <button
                        className="heart"
                        aria-label={"Save " + P[i].en}
                        onClick={() => toggle(i)}
                      >
                        {saved.includes(i) ? "♥" : "♡"}
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </article>
        </aside>
        {toast && <output>{toast}</output>}
      </main>
    </>
  );
}
function Icon({ i }: { i: number }) {
  let n = P[i].icon;
  return (
    <i
      className="icon"
      style={{
        backgroundImage:
          "url(" +
          ((window as any).assets?.[n < 6 ? "land" : "town"] ||
            "./" + (n < 6 ? "land" : "town") + ".png") +
          ")",
        backgroundPosition:
          (n % 3) * 50 + "% " + (Math.floor(n / 3) % 2) * 100 + "%",
      }}
    />
  );
}
createRoot(document.querySelector("#root")!).render(<App />);
