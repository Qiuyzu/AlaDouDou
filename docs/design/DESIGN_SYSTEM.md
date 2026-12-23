# Design system · V4 baseline

## Current district control

Keep All Shanghai as the default native district select with English + Chinese district names; place a circular Go to city centre target icon above the circular +/− controls at the map edge. The target resets the camera without requesting geolocation. Use the shared inset SVG chevron, consistent icon gaps and 44px mobile touch targets. Selection fits real preserved district bounds and scopes Explore results. Saved/My trip lists stay cross-district while Canvas POIs respect the selected scope. On narrow screens the control fits the map width; open mobile sheets hide map controls as before. Existing watercolor/pixel artwork and reduced-motion mascot loops remain.


## Visual contract

Warm illustrated Shanghai: 50% watercolour and 50% pixel art is the confirmed target. V4 currently reads predominantly as textured watercolour with raster illustrations; the ratio is an art-review goal, not a measured implementation claim. Preserve the current composition and palette before introducing new pixel treatments. Landmarks use 2.5D depth through roofs, shadows and base anchoring; there is no 3D scene.

DouDou is the calico cat local guide in the brand; OuOu is the seagull shown in the desktop welcome panel. Sprite rights and source files are unverified. Keep both characters consistent across future layouts.

## Current tokens and layout

Values below mirror `src/app/styles.css`; historical art/encoding notes follow separately.

| Token | Value |
| --- | --- |
| Cream | #fff9ed |
| Paper | #fffdf6 |
| Ink | #442c20 |
| Muted | #806653 |
| Terracotta | #b94b31 |
| Jade | #24685d |
| Edge | 1px solid #67483024 |
| Spacing scale | 4 / 8 / 12 / 16 / 24 px |

Body: 14px system sans, line-height 1.5. Headings use Georgia; brand 29px desktop / 24px mobile (21px <=360px). Desktop header 72px; sidebar clamp(320px,28vw,384px). Compact layout: <=760px or <=960px wide with <=500px height. Mobile header 60px, bottom navigation 64px + safe bottom, sheet capped at 52% of remaining height; collapsed handle 48px. Standalone adds safe top. Real-device safe-area acceptance remains open.

Buttons generally have 44px targets; category chips are 40px-high horizontally scrollable controls. Map centre/+/- are 44px circles with accessible names. Focus outlines, status feedback, list alternatives to Canvas and reduced motion are required; full WCAG conformance has not been certified.

Runtime landmark files live in public/art/landmarks; atlas grids and decoration cells come from data/catalog/artwork.json. Mascots use public/art/mascots/guides.webp. Original PNGs remain outside public in data/artwork/original. No external font or startup tile service.

The PWA installer uses a compact expandable guide in Explore, with English Safari steps, storage/offline limits and update instructions. Install icons use a code-generated cream/terracotta pixel A monogram. Map controls hide while the mobile sheet is open. District filtering changes POIs, not the geographical street/water background.

## Historical artwork and visual review record

The following notes describe earlier iterations, filenames, counts and encoding experiments. They are retained for artwork provenance; current paths/configuration and counts are above and in the catalogue. Early statements about pending approval do not override later user acceptance. Advanced character-frame animation and final detailed likeness review remain open.

## Approved runtime compression

The user reviewed the local PNG/q82 comparison and approved WebP q82 for guides, land and town sheets. Runtime uses public/*.webp at the original 1536x1024 dimensions; original PNGs remain unchanged as baseline assets. Sprite grids, crop margins, anchoring and layout are unchanged. Combined runtime image bytes: 1,179,354 (85.2% smaller than the original PNG total).

## Riverfront style study 01

Local study on the regular homepage, integrated into existing engine.ts, inspired by the user's Sunny Shanghai Riverfront Map reference. Retains real OSM street/building/water geometry and Web Mercator, rather than the reference's composed landmark geography. Adds coral/lavender/blue/teal roofs, cream building walls, miniature windows, warm embankment outlines, turquoise water with pixel-like highlights, green and occasional pink trees. Existing landmark WebP sheets and mascots remain. Ordinary buildings are procedural shapes, not yet individual hand-painted illustrations. The user has not yet accepted this new style.

## Unique destination artwork replacement

All 33 existing destinations now use distinct sprite cells. The two existing runtime files public/land.webp and public/town.webp were replaced with coordinated 3-column x 6-row transparent sheets (887x1774 each), encoded as WebP q88 with alpha quality 100. The original PNG sheets and guide mascots remain. Places 0–17 use land cells 0–17; places 18–32 use town cells 0–14. Town cells 15–17 are generic green tree, ferry and pink tree decorations; they are never POI substitutes. Canvas and React backgrounds share this mapping and use pixelated rendering.

Generation used built-in imagegen with the accepted pixel/handpainted style study as an image reference and researched destination appearance descriptions as the subject brief. It did not condition each sprite directly on a separately supplied photographic image. Source links below document the researched architecture/landscape; these are source-informed illustrations, not traced photographs, surveyed elevations or fully verified reconstructions. Per-place likeness review remains pending, and the user can flag inaccurate features for correction.

Prompt specification: create two transparent 3x6 square-cell atlases in consistent sunny 2.5D perspective; crisp stepped pixel contours, handpainted paper pigment, cream/coral/blue architecture, individually drawn windows and roofs; no text, no shared backdrop, no duplicate destination artwork. Each row-major cell receives its own real subject and defining features from the table. Distinguish Shanghai Tower from the World Financial Center, Longhua's seven-storey octagonal tower from Fangta's nine-storey square tower, garden halls from market gateways, and Disney's castle from Happy Valley's wooden coaster. Park/landscape sprites depict representative scenes rather than invented named buildings.

| Place | Sheet / cell | Researched visual subject / reference |
| --- | --- | --- |
| The Bund · 外滩 | land / 0 | [Customs House clock tower and domed waterfront facade](https://www.meet-in-shanghai.net/en/guide/exploring-the-depths-of-huangpu-764091/) |
| Yu Garden · 豫园 | land / 1 | [Yu Garden hall, rockery and pond](https://english.shanghai.gov.cn/en-ScenicSpots/index.html) |
| People’s Square · 人民广场 | land / 2 | [People’s Square fountain and planted plaza](https://www.meet-in-shanghai.net/en/guide/exploring-the-depths-of-huangpu-764091/) |
| Oriental Pearl Tower · 东方明珠广播电视塔 | land / 3 | [Pink spheres and tripod legs](https://english.shanghai.gov.cn/en-Citywalk/20231226/c3c795cf933a43b7a2538a372980d24f.html) |
| Shanghai Tower · 上海中心大厦 | land / 4 | [Twisting cylindrical glass tower with rounded crown](https://www.shanghaitower.com/news_2/14.html) |
| Nanjing Road · 南京路步行街 | land / 5 | [Historic department store and pedestrian train](https://english.shanghai.gov.cn/en-ScenicSpots/20231226/45172d56a204477195888159d4698ac8.html) |
| Yuyuan Bazaar · 豫园商城 | land / 6 | [Traditional shopping gateway and lanterns](https://english.shanghai.gov.cn/en-PlanANightOut/20231206/04f4626499ef46cab5a5862e577e3c68.html) |
| Yunnan South Road · 云南南路美食街 | land / 7 | [Historic food-street shopfronts; businesses relocated](https://www.shanghai.gov.cn/nw4411/20260211/11359d7cb6ef484c86b26abdc4bd05bc.html?siteId=1) |
| Shanghai Disneyland · 上海迪士尼乐园 | land / 8 | [Enchanted Storybook Castle](https://www.shanghaidisneyresort.com/zh-cn/experience/attraction/enchanted-storybook-castle) |
| Astronomy Museum · 上海天文馆 | land / 9 | [Orbital curved building, oculus and spherical theatre](https://fegw.sh.gov.cn/type3/20210805/4c11254ccf094ad99460390190bcca62.html) |
| Zhujiajiao · 朱家角古镇 | land / 10 | [Five-arch Fangsheng Bridge](https://www.zhujiajiao.com/cn/scenic/bridge/57_1120_666.html) |
| Jing’an Temple · 静安寺 | land / 11 | [Golden-roofed hall and ornamental pillar](https://www.meet-in-shanghai.net/cn/jingan-district/jingan-temple-382508/) |
| Tianzifang · 田子坊 | land / 12 | [Shikumen brick lane and stone doorways](https://mzj.sh.gov.cn/jicxx/20260825/1b9ab31394e940c394589e9657199420.html) |
| Xujiahui Park · 徐家汇公园 | land / 13 | [Pathe red villa and preserved factory chimney](https://www.shanghai.gov.cn/xuhui/index.html) |
| Longhua Temple · 龙华寺 | land / 14 | [Seven-storey octagonal Longhua Pagoda](https://www.xuhui.gov.cn/zfjg_qzfbm_daj_bmdt/20231026/525592.html) |
| Shanghai Zoo · 上海动物园 | land / 15 | [Zoo landscape and panda; representative park vignette](https://www.shcn.gov.cn/col6991/20260224/1305928.html) |
| Changfeng Park · 长风公园 | land / 16 | [Yinchu Lake, Tiebi Hill and rowing boat](https://www.shpt.gov.cn/cfjd-jiedaozhen/cfjg-sqzc-cfjd/20171110/277404.html) |
| North Sichuan Road Park · 四川北路公园 | land / 17 | [Compact urban park landscape; not a surveyed building elevation](https://www.shhk.gov.cn/xwzx/002006/20200921/6d8efe81-3f19-4718-b6c1-37d0fb0a8d79.html) |
| Gongqing Forest Park · 共青森林公园 | town / 0 | [Forest train in mature woodland](https://www.shanghai.gov.cn/ypwl/20260615/311f83104fb94f08be377409e07eec13.html) |
| Qibao Old Town · 七宝古镇 | town / 1 | [Qibao bell tower and canal bridge](https://www.meet-in-shanghai.net/cn/news/meet-shanghai-ancient-townqibao-ancient-town-256645/) |
| Gucun Park · 顾村公园 | town / 2 | [Cherry blossoms and ferris wheel](https://www.gucunpark.net/zt/2026yhj/news15.asp) |
| Guyi Garden · 古猗园 | town / 3 | [Garden hall, bamboo and lotus](https://lhsr.sh.gov.cn/gyxww/20210127/af6fcd95e37c4df09f3d9a8ec3b1fa15.html) |
| Auto Museum · 上海汽车博物馆 | town / 4 | [Curved glass volume, white bands and orange stripe](https://www.shautomuseum.com/Home/index/venuesOverview.html) |
| Fengjing Old Town · 枫泾古镇 | town / 5 | [Three bridges and canal-side houses](https://www.shanghai.gov.cn/nw17239/20261014/bc1788b3154e4a2d951b903328ef182b.html) |
| Jinshanzui Village · 金山嘴渔村 | town / 6 | [Fishing houses, drying fish and wooden boat](https://touch.shio.gov.cn/jsp/whjljd_detail.jsp?id=201) |
| Fangta Park · 方塔园 | town / 7 | [Nine-storey square pagoda](https://www.shanghai.gov.cn/sjwl/20260616/65d6dcf5e3df4c85a2fe5a67caf33ed1.html) |
| Happy Valley · 上海欢乐谷 | town / 8 | [Gu Mu You Long wooden rollercoaster](https://www.songjiang.gov.cn/xwzx/001001/20250625/35a92bca-30b5-4629-aa4f-2573d04d6d2e.html) |
| Kite Field · 中国海湾风筝放飞场 | town / 9 | [Open kite field and lotus; location/status need recheck](https://www.jfdaily.com/sgh/detail?id=4014947) |
| Mingzhu Lake · 明珠湖湿地公园 | town / 10 | [Lake, boardwalk and wetland birds](https://www.shcm.gov.cn/xwzx/002003/20260615/6a23ba53-7dcb-4538-bbb8-3aeb83311fcc.html) |
| Chongming Museum · 崇明区博物馆 | town / 11 | [Chongming Confucian Temple hall](https://www.shanghai.gov.cn/chongming/index.html) |
| Natural History Museum · 上海自然博物馆 | town / 12 | [Green nautilus roof and cellular facade](https://www.snhm.org.cn/gywm/bwgjj.htm) |
| China Art Museum · 中华艺术宫 | town / 13 | [Red inverted dougong crown on four columns](https://whlyj.sh.gov.cn/wbzx/20230720/afddc08a4e8148dfae7ed255ff552c87.html) |
| Wild Animal Park · 上海野生动物园 | town / 14 | [Safari bus, giraffe and zebra; representative real park experience](https://english.shanghai.gov.cn/en-ScenicSpots/20231205/ac82911b43d14df989ef083d558475b9.html) |

Current scope is the existing 33 POIs. Ordinary background buildings remain OSM-footprint illustrations; they have not all been individually photo-researched. Do not describe this change as a photographic reconstruction of every building in Shanghai. Yunnan South Road depicts a historic street with a relocation notice; the kite field has conflicting status/address sources and retains a visible check-before-travel notice.

## City Walk and Shopping atlas

public/citylife.webp is the only new project asset in this addition: one 3x4 transparent grid, q82 WebP, ten destination sprites and two unused decoration cells. Built-in imagegen prompt: matching crisp stepped pixel outlines and handpainted pigment; separate row-major cells for Anfu Road, Wukang Mansion, Xingfu Road, Yuyuan Road, Columbia Circle, IFC Mall, iapm Mall, HKRI Taikoo Hui, Plaza 66, Tian An 1000 Trees; real source-informed architectural features, no shared generic mall image. Generation used the existing accepted atlas as style reference and source-informed appearance descriptions, not individually photo-conditioned reconstruction. Sources and coordinate provenance are recorded with each new place.

## Waterfront atlas

Built-in imagegen produced one transparent 3x2 atlas, converted to public/waterfront.webp (q82, alpha_q100). Prompt: same crisp pixel outlines and handpainted pigment as the accepted atlas; row-major Xuhui Riverside steps/skate landscape, North Bund seed sculpture/terminal promenade, Yangpu Waterworks heritage/boardwalk, Gate M cement-factory hall/orange stairs, Long Museum concrete umbrella vaults/coal hopper, and TANK Shanghai five white cylinders/green mounds. Source-informed subject descriptions and accepted style reference were used, not individual photo-conditioned reconstruction. Each new record stores its source URL and pending likeness review. Waterfront vignettes are representative scenes, not a surveyed arrangement of every depicted element.

## Discovery atlas · built-in imagegen

Final runtime asset: public/discover.webp, q82 / alpha_q100, 877,644 bytes. Built-in tool used public/citylife.webp as a style-only reference and researched architectural descriptions; it did not ingest individual building photos. Detailed likeness review remains pending in each record.

Prompt specification: single transparent 3-column x 4-row atlas; equal cells, 8% empty margins, no labels/grid, consistent 2.5D oblique view, visibly stepped pixel clusters plus watercolour pigments and ink hatching. Row-major subjects: Xintiandi charcoal shikumen lanes/stone portal; Sinan red-brick double arched colonnades/ivy; Zhangyuan ornate carved gateway/grey-brick lanes; M50 sawtooth textile factory/graffiti; Rockbund Art Deco museum; Wuyi MIX320 market/metal bridge/garden house; Suhewan Tianhou Temple/Shenyu Lane/retail terraces; The Louis silver ship-shaped building/stacked trunks; HAUS NOWHERE Shanghai cream historic street facade/dark shop glazing; Fotografiska red-brick warehouse; Yongkang pastel cafe street/fruit stand; Tianai brick lane/love-letter postbox. Each destination uses a unique cell. These are representative illustrations, not surveyed assemblies of every depicted element. Source links and pin limitations live in places.json.

## UI controls and full-body mascot revision

Filters: one nowrap horizontal scroll row on all layouts; active state uses aria-pressed. Select: retain native menu, appearance:none, a 16px chevron inset 14px from the right, padding 11px 40px 11px 16px, 12px corner radius and minimum 44px height. Mobile sheet: 46px collapsed handle; its expanded content scrolls independently; selected place remains selected while collapsed.

Built-in imagegen replaced only public/guides.webp with a transparent 2x1 character atlas (DouDou left, OuOu right), 768x384, WebP q86/alpha_q100, 78,436 bytes. Original guides.png remains. Prompt: preserve the reference calico markings, sage explorer cap/camera/scarf/compass satchel and seagull sailor cap/grey wing tips/scarf; complete independent silhouettes, warm ink outlines and tactile watercolour texture; no circular mask, beige background, text or other mascot characters. CSS uses 200% 100% atlas sizing and no circular crop.

Possible future visual directions, proposed only: (A) Illustrated Field Guide — compact editorial headings, consistent 12px cards and a restrained cream/terracotta/jade palette; (B) Map First — floating search, compact detail cards and a two-state mobile sheet; (C) Shanghai Postcards — neighbourhood collections and illustrated walking-route cards. Keep the accepted pixel/watercolour map and real geographic positions in every direction. A desktop field-guide layout combined with B mobile interaction is the suggested starting point. No wholesale redesign or animation was implemented in this bug-fix pass.

## Sheet follow-up correction

Mobile sheet now participates in document layout rather than covering the map. Keep attribution aligned with the map/sheet seam in both states. Expanded details size to their content up to the height cap; remaining content scrolls inside the sheet. No fixed 55% footer positioning or duplicate media overrides. The previous CSS-only toggle hardening was insufficient to resolve the visible geometry problem.

Panel toggle icons use SVG chevrons rather than Unicode glyphs. Keep icon and label vertically centred, 8px apart, inside the existing 45px touch target. The chevron is decorative (aria-hidden); aria-expanded provides state. Expanded points down, collapsed points up.

## City-wide streets and water

Remove geographic rectangular clipping of the illustrated style. Reuse the accepted cream/ochre street palette with translucent edge washes, crisp light centres and a subtle major-road centre highlight. Water uses teal pigment, warm shoreline ink and pale pixel-ripple marks, clipped to existing polygons or stroked along supplied river lines. Tree sprites come from existing decorative atlas slots 33 and 35; sample real park geometry and roadside offsets rather than inventing a street grid. Trees are decorative, not an individual-tree survey; no unique landmark sprite is reused for ordinary buildings.

The same rules apply throughout supplied Shanghai geography, with zoom-dependent detail and viewport culling. Building roofs remain footprint-based procedural illustrations; missing outlying buildings/canals are not filled with invented data. Water/road crossing classification remains limited by the compact input data. No new raster assets or imagegen calls in this pass.

## Real geometry replaces previously empty districts

New OSM polygon chunks extend footprint-based building illustration outside the old downtown rectangle. Full water polygons and canal/river/stream/drain lines replace sparse baseline hydrography at detail zoom. Preserve courtyards and water islands as holes, not solid building/water fill. Use existing pixel/watercolour paints and independent landmark sprites. OSM itself still has unmapped areas; leave those honest rather than repeating a generic house or inventing a canal. Six-decimal rounding is for data encoding, not a claim of survey accuracy.

## Implemented Web UI direction

Desktop: cream field-guide sidebar (320–384px), restrained Georgia headlines, system-ui control/body text, small guide eyebrow and free-standing OuOu illustration. Search/categories form a sticky dock, categories stay in one horizontal scroll row. Place details use a quiet green/paper vignette, structured heading, separate body copy, day/add action row and equal navigation links. Saved/trip lists include short empty states.

Mobile: map-first two-row layout, 60px header, 64px bottom navigation plus safe area, 48px collapsed sheet, expanded sheet capped at 52% of available map/sheet height. The detail hero uses a 76px thumbnail and wrapping title. Mobile itinerary headings omit duplicate eyebrow/subtitle text so the first stop is visible at 320x640. Reorder/remove buttons are 44x44px; dropdowns retain native menus with a 16px SVG chevron inset 14px. Controls use 8px icon/text gaps and a 4px-based spacing scale (4/8/12/16/20/24). SVG icons are decorative, labels/states are accessible text.

Responsive rule shared with engine: width <=760px, or height <=500px and width <=960px. Avoid forced desktop panels on phone landscape. No external fonts or new raster assets. Keep OSM map painting and existing unique POI images.

Mascot idle animations: DouDou gently moves 1.5px/rotates 1.5 degrees over 5.5s; OuOu floats over a 4px range/rotates 2 degrees over 4.8s. Only transform animates; layout and Canvas are unaffected. prefers-reduced-motion:reduce disables both. These are the delivered lightweight motion layer; blinking/waving/wing poses and scene transitions need a separate approved animation-art pass.
