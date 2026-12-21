# Design system · V4 baseline

## Visual contract

Warm illustrated Shanghai: 50% watercolour and 50% pixel art is the confirmed target. V4 currently reads predominantly as textured watercolour with raster illustrations; the ratio is an art-review goal, not a measured implementation claim. Preserve the current composition and palette before introducing new pixel treatments. Landmarks use 2.5D depth through roofs, shadows and base anchoring; there is no 3D scene.

DouDou is the calico cat local guide in the brand; OuOu is the seagull shown in the desktop welcome panel. Sprite rights and source files are unverified. Keep both characters consistent across future layouts.

## Existing tokens

| Use | Value |
| --- | --- |
| Cream surface | #fff9eb |
| Primary ink | #452719 |
| Active / accent | #bd4626 |
| Edge | 1px solid #6e422533 |
| Hover | #f7e5cd |
| Eyebrow text | #895337 |
| Water background / river | #8cdce5 / #50bbd3 |
| Park | #aed994 |
| Trip / cluster green | approximately #1b665b / #17645b |

Body is 15 px system sans-serif; headings/brand Georgia, 900 weight, 32 px desktop and 23 px mobile. Eyebrows are 11 px, bold, uppercase with 1.5 px tracking. Pills generally use 24 px radius; image covers 16 px; mobile sheet top corners 21 px. Texture combines seeded Canvas pigment with an SVG turbulence overlay. Avoid external font dependencies.

## Layout and interaction

Desktop (>760 px): 72 px header; 350 px left sidebar; remaining width map; persistent navigation. Mobile (<=760 px): 54 px header; bottom navigation 57 px plus safe area; map plus collapsible sheet capped at 55% height. Search/chips overlay map; expanded sheet hides fit/zoom controls. Attribution remains visible above the sheet. Respect dynamic viewport height and device safe areas.

Maintain All Shanghai, City centre, Streets only/Show art, +/- controls, Explore/Saved/My trip, list alternatives to canvas selection, bilingual details, name copying, navigation links and per-day editing. Camera easing is functional feedback; advanced decorative animation is deferred.

Sprites: guides.png, land.png, town.png are each 1536x1024. Place sheets contain six cells each. Generic category reuse must not be represented as venue-accurate illustration. Preserve baseline anchors and crop margins when optimising assets.

## Acceptance for future UI work

Compare municipality, central streets, selected landmark, saved list and multi-day trip views on mobile and desktop. English titles stay primary and Chinese names remain selectable/copyable. Aim for >=44 px touch targets and WCAG AA contrast; current chips are 39 px and some controls are smaller, so compliance is not established. Provide visible keyboard focus, accessible search labels, selected-state announcements and live save/error feedback. Ensure list-based access to all places; a canvas aria-label alone does not make its landmarks keyboard accessible.
