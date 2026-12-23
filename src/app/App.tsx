import React, { useState as state, useEffect, useRef } from "react";
import type { atlas, State } from "../map/engine";
import { places as P, placeById, filters, filterPlaces, districtById, districtPlaceIds } from "../domain/catalogue";
import { loadGuestState, saveGuestState } from "../storage/guest";
import { Glyph } from "../components/Glyph";
import { PlaceIcon as Icon } from "../components/PlaceIcon";
import { usePwa } from "../pwa/usePwa";
import { PwaGuide } from "../components/PwaGuide";
import { DistrictSelector } from "../components/DistrictSelector";
const initial = loadGuestState();
export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    map = useRef<Awaited<ReturnType<typeof atlas>> | null>(null),
    latestMapState = useRef<State | null>(null),
    latestDistrict = useRef("all"),
    latestSelect = useRef<(id: number) => void>(() => {});
  const [level, setLevel] = state("Shanghai"),
    [tab, T] = state(0),
    [id, I] = state(-1),
    [expanded, E] = state(false),
    [q, Q] = state(""),
    [cat, C] = state("all"),
    [districtId, setDistrictId] = state("all"),
    [plain, B] = state(false),
    [saved, A] = state<number[]>(initial?.saved || []),
    [days, D] = state<number[][]>(initial?.days || [[]]),
    [day, Y] = state(0),
    [toast, N] = state(""),
    [mapStatus, setMapStatus] = state<"loading" | "ready" | "error">("loading"),
    [mapAttempt, retryMap] = state(0);
  latestDistrict.current = districtId;
  const pwa = usePwa();
  const current = (days[day] || []).filter(id => !!placeById[id]),
    p = placeById[id],
    all = filterPlaces(P, { query: q, categoryId: cat, districtId }).map(place => place.id);
  const ids = (tab === 1 ? saved : tab === 2 ? current : all).filter(id => !!placeById[id]);
  const mapIds = districtPlaceIds(ids, districtId);
  function changeDistrict(value: string) {
    setDistrictId(value); I(-1); E(false); Q("");
    if (value === "all") map.current?.home();
    else if (districtById[value]) map.current?.fitBounds(districtById[value].bounds);
  }
  function select(i: number) {
    if (!placeById[i]) return;
    if (districtId !== "all" && placeById[i].districtId !== districtId) setDistrictId(placeById[i].districtId);
    I(i);
    E(true);
    map.current?.focus(i);
  }
  latestSelect.current = select;
  function change(t: number) {
    T(t);
    I(-1);
    E(t !== 0);
    Q("");
    C("all");
    if (t > 0) setDistrictId("all");
  }
  function toggle(i: number) {
    A((a) => (a.includes(i) ? a.filter((v) => v !== i) : [...a, i]));
  }
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const markShell = requestAnimationFrame(() => {
      if (canvas.current && new URLSearchParams(location.search).get("perf") === "1")
        canvas.current.dataset.shellMs = String(Math.round(performance.now() * 10) / 10);
    });
    setMapStatus("loading");
    import("../map/engine")
      .then(({ atlas }) => atlas(canvas.current!, id => latestSelect.current(id), setLevel, controller.signal))
      .then(renderer => {
        if (!active) { renderer.destroy(); return; }
        map.current = renderer;
        if (latestMapState.current) {
          renderer.update(latestMapState.current);
          if (latestMapState.current.selected >= 0) renderer.focus(latestMapState.current.selected);
          else if (latestDistrict.current !== "all" && districtById[latestDistrict.current]) renderer.fitBounds(districtById[latestDistrict.current].bounds);
        }
        setMapStatus("ready");
      })
      .catch(() => { if (active) setMapStatus("error"); })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeout);
      cancelAnimationFrame(markShell);
      map.current?.destroy();
      map.current = null;
    };
  }, [mapAttempt]);
  useEffect(() => {
    latestMapState.current = { ids: mapIds, selected: mapIds.includes(id) ? id : -1, saved, trip: tab === 2, plain };
    map.current?.update(latestMapState.current);
  }, [id, tab, day, days, q, cat, districtId, saved, plain]);
  useEffect(() => {
    try {
      saveGuestState({ saved, days });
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
        <Glyph name="search" />
        <input
          aria-label="Search Shanghai"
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
        {q && (
          <button className="search-clear" aria-label="Clear search" onClick={() => Q("")}>
            <Glyph name="close" />
          </button>
        )}
        <button className="mobile search-list" aria-label={expanded ? "Hide place list" : "Show place list"}
          aria-expanded={expanded} aria-controls="place-panel" onClick={() => E((open) => !open)}>
          <Glyph name="list" /><span>List</span>
        </button>
      </div>
      <div className="chips" role="group" aria-label="Place categories">
        {filters.map(filter => (
          <button
            key={filter.id}
            className={cat === filter.id ? "active" : ""}
            aria-pressed={cat === filter.id}
            onClick={() => {
              I(-1);
              T(0);
              C(filter.id);
              E(false);
              Q("");
            }}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <>
      <header>
        <strong>
          <i className="cat" role="img" aria-label="DouDou the calico cat" />
          Ala<span>DouDou</span>
        </strong>
        <div className="eyebrow">上海 · SHANGHAI</div>
        <button className="layers mobile" aria-pressed={plain} onClick={() => B(!plain)}>
          <Glyph name={plain ? "sparkle" : "layers"} />{plain ? "Show art" : "Streets only"}
        </button>
        <nav aria-label="Main navigation">
          {["Explore", "Saved", "My trip"].map((a, i) => (
            <button
              key={i}
              className={tab === i ? "active" : ""}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => {
                change(i);
                if (!i && districtId !== "all" && districtById[districtId]) map.current?.fitBounds(districtById[districtId].bounds);
                else if (!i) map.current?.central();
                else map.current?.home();
              }}
            >
              <Glyph name={i === 0 ? "compass" : i === 1 ? "heart" : "route"} />
              <span>{a}{i === 1 ? " " + saved.length : ""}</span>
            </button>
          ))}
        </nav>
      </header>
      <main className={expanded ? "sheet-open" : "sheet-closed"}>
        <section>
          <canvas
            aria-label="Shanghai map. Use List for all places."
            aria-busy={mapStatus === "loading"}
            ref={canvas}
          />
          {mapStatus !== "ready" && (
            <div className="map-status" role="status">
              <span>{mapStatus === "loading" ? "Opening Shanghai…" : "The map couldn’t load."}</span>
              {mapStatus === "error" && <button onClick={() => retryMap(attempt => attempt + 1)}>Try again</button>}
            </div>
          )}
          <div className="locator">
            <DistrictSelector value={districtId} onChange={changeDistrict} />
          </div>
          <button className="layers desktop" aria-pressed={plain} onClick={() => B(!plain)}>
            <Glyph name={plain ? "sparkle" : "layers"} />{plain ? "Show art" : "Streets only"}
          </button>
          <div className="step" role="group" aria-label="Map controls">
            <button className="recenter" aria-label="Go to city centre" title="Go to city centre"
              disabled={mapStatus !== "ready"}
              onClick={() => {
                E(false);
                I(-1);
                setDistrictId("all"); Q("");
                map.current?.central();
              }}
            >
              <Glyph name="centre" />
            </button>
            <button aria-label="Zoom in" disabled={mapStatus !== "ready"} onClick={() => map.current?.zoomBy(1)}>
              <Glyph name="plus" />
            </button>
            <button
              aria-label="Zoom out"
              disabled={mapStatus !== "ready"}
              onClick={() => map.current?.zoomBy(-1)}
            >
              <Glyph name="minus" />
            </button>
          </div>
          <footer>
            <span>{level} · </span>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              © OpenStreetMap contributors
            </a>{" "}
            ·{" "}
            <a
              href="https://opendatacommons.org/licenses/odbl/1-0/"
              target="_blank" rel="noopener noreferrer"
            >
              ODbL
            </a>{" "}
            ·{" "}
            <a
              href="https://datav.aliyun.com/portal/school/atlas/area_selector"
              target="_blank" rel="noopener noreferrer"
            >
              DataV
            </a>
          </footer>
        </section>
        <div className="mobile">{!tab && id < 0 && search}</div>
        <aside
          className={expanded ? "open" : "collapsed"}
          onKeyDown={(event) => {
            if (event.key === "Escape") E(false);
          }}
        >
          <div className="mobile handle">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="place-panel"
              onClick={() => E((open) => !open)}
            >
              <svg className="panel-chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="panel-label">
                {expanded
                  ? "Hide panel"
                  : p
                    ? p.en
                    : tab === 2
                      ? "Day " + (day + 1) + " · " + ids.length + " stops"
                      : tab
                        ? "Saved places"
                        : "Browse " + ids.length + " places"}
              </span>
            </button>
          </div>
          <article id="place-panel" key={id + ":" + tab}>
            {p ? (
              <>
                <div className="row">
                  <button className="back" onClick={() => I(-1)}>
                    <Glyph name="back" />Back to list
                  </button>
                  <button className="heart save-action" aria-label={saved.includes(id) ? "Unsave place" : "Save place"}
                    aria-pressed={saved.includes(id)} onClick={() => toggle(id)}>
                    <Glyph name="heart" />{saved.includes(id) ? "Saved" : "Save"}
                  </button>
                </div>
                <div className="place-hero">
                <div className={"cover pic" + id}>
                  <Icon i={id} />
                </div>
                <div className="place-heading">
                <small>{p.area} · Shanghai</small>
                <h1>{p.en}</h1>
                <button
                  className="copy"
                  aria-label="Copy Chinese place name"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText("上海市" + p.zh);
                      N("Chinese name copied");
                    } catch {
                      prompt("Copy place name", p.zh);
                    }
                  }}
                >
                  <span>{p.zh}</span><Glyph name="copy" />
                </button>
                </div>
                </div>
                <p className="place-tip">{p.tip}</p>
                <div className="row detail-actions">
                  {dayPicker}
                  <button
                    className="active"
                    onClick={() => {
                      if (!current.includes(id)) {
                        D((items) => items.map((a, j) => (day === j ? [...a, id] : a)));
                        N("Added to Day " + (day + 1));
                      }
                      change(2);
                    }}
                  >
                    <Glyph name={current.includes(id) ? "route" : "plus"} />
                    {current.includes(id) ? "View trip" : "Add to trip"}
                  </button>
                </div>
                <div className="links">
                  <a
                    href={
                      "https://uri.amap.com/search?keyword=" +
                      encodeURIComponent(p.zh) +
                      "&city=上海&src=AlaDouDou"
                    }
                    target="_blank" rel="noopener noreferrer"
                  >
                    Amap<Glyph name="external" />
                  </a>
                  <a
                    target="_blank" rel="noopener noreferrer"
                    href={
                      "https://api.map.baidu.com/place/search?query=" +
                      encodeURIComponent(p.zh) +
                      "&region=上海&output=html&src=webapp.aladoudou.guide"
                    }
                  >
                    Baidu<Glyph name="external" />
                  </a>
                </div>
              </>
            ) : (
              <>
                {!tab ? (
                  <>
                    <div className="desktop welcome">
                      <div>
                        <small>THE SHANGHAI FIELD GUIDE</small>
                        <h1>Let’s wander!</h1>
                      </div>
                      <i className="gull" role="img" aria-label="OuOu the seagull" />
                      <p>Little discoveries, at your own pace.</p>
                    </div>
                    <div className="desktop finder-dock">{search}</div>
                  </>
                ) : (
                  <div className="panel-heading">
                    <small>YOUR SHANGHAI NOTES</small>
                    <h1>{tab === 1 ? "Saved places" : "My trip"}</h1>
                    <p>{tab === 1 ? "A few favourites for another day." : "Your day, with room for a detour."}</p>
                  </div>
                )}
                {tab === 2 && (
                  <div className="row">
                    {dayPicker}
                    <button className="new-day"
                      onClick={() => {
                        Y(days.length);
                        D([...days, []]);
                      }}
                    >
                      <Glyph name="plus" />New day
                    </button>
                  </div>
                )}
                {!tab && <PwaGuide status={pwa} />}
                <div className="count">
                  {ids.length} {tab === 2 ? (ids.length === 1 ? "stop" : "stops") : ids.length === 1 ? "place" : "places"}{" "}
                  {tab > 0 ? "· on this device" : ""}
                </div>
                {!ids.length && (
                  <div className="empty-state">
                    <i className="gull" role="img" aria-label="OuOu the seagull" />
                    <h2>{tab === 1 ? "Keep a little Shanghai." : tab === 2 ? "Your next stop awaits." : "No places found."}</h2>
                    <p>{tab === 1 ? "Tap a heart on any place to keep it here." : tab === 2 ? "Explore the map and add a place to this day." : "Try another search, category or district. Choose All Shanghai to explore the whole city."}</p>
                  </div>
                )}
                {ids.map((i, j) => (
                  <div className="result" key={i}>
                    <button className="item" onClick={() => select(i)}>
                      {tab === 2 ? <b>{j + 1}</b> : <Icon i={i} />}
                      <span>
                        {placeById[i].en}
                        <em>
                          {placeById[i].zh} · {placeById[i].area}
                        </em>
                      </span>
                    </button>
                    {tab === 2 ? (
                      <div className="trip-actions">
                      {[-1, 1, 0].map((k, r) => (
                        <button
                          key={k}
                          disabled={k !== 0 && (j + k < 0 || j + k >= ids.length)}
                          aria-label={["Move up", "Move down", "Remove"][r]}
                          onClick={() => edit(j, k)}
                        >
                          <Glyph name={r === 0 ? "up" : r === 1 ? "down" : "close"} />
                        </button>
                      ))}
                      </div>
                    ) : (
                      <button
                        className="heart"
                        aria-label={(saved.includes(i) ? "Unsave " : "Save ") + placeById[i].en}
                        aria-pressed={saved.includes(i)}
                        onClick={() => toggle(i)}
                      >
                        <Glyph name="heart" />
                      </button>
                    )}
                  </div>
                ))}
              </>
            )}
          </article>
        </aside>
        {(!pwa.online || pwa.updateReady) && <div className="pwa-status" role="status">{!pwa.online ? "Offline · showing saved resources" : "Update ready · close and reopen to update"}</div>}
        {toast && <output role="status" aria-live="polite">{toast}</output>}
      </main>
    </>
  );
}
