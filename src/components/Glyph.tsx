export type GlyphName = "search" | "close" | "list" | "compass" | "heart" | "route" | "sparkle" | "layers" | "plus" | "minus" | "back" | "copy" | "external" | "up" | "down" | "centre" | "install" | "share";
export function Glyph({ name }: { name: GlyphName }) {
  const paths: Record<GlyphName, string> = {
    centre: "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2v3M12 19v3M2 12h3M19 12h3",
    install: "M12 3v12m-4-4 4 4 4-4M5 16v5h14v-5",
    share: "M12 15V2m-4 4 4-4 4 4M7 9H4v13h16V9h-3",
    search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 12L21 21",
    close: "m6 6 12 12M18 6 6 18",
    list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
    compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4 5-2 6-6 2 2-6Z",
    heart: "M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
    route: "M5 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5 6v7a3 3 0 0 0 3 3h8a3 3 0 0 0 0-6H9M19 18v-2",
    sparkle: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z",
    layers: "m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
    plus: "M12 5v14M5 12h14", minus: "M5 12h14", back: "m14 6-6 6 6 6",
    copy: "M9 9h11v12H9ZM15 9V3H3v12h6", external: "M14 3h7v7M21 3 10 14M10 3H3v18h18v-7",
    up: "m6 15 6-6 6 6", down: "m6 9 6 6 6-6",
  };
  return <svg className="glyph" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
