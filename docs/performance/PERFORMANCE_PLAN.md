# 地图和插画加载优化方案

## Current data/source separation

Refactor retains the dynamic renderer and hashed baseline asset. Readable canonical geography is about 83 MB on disk and never a browser request. Generated runtime chunks remain about 34 MB total, view-loaded; original PNGs moved outside public to prevent copying baseline-only images to dist. Compact one-line chunks are generated artifacts, not source editing files. No new image generation or quality reduction is part of this pass. A one-second public/mainland mobile load remains an unverified target.


以下为历史测量与迭代记录，保留当时 filenames、编码参数和结果，不代表所有图集的当前尺寸或编码设置。当前资源位置为 `public/art/`，原 PNG 在 `data/artwork/original/`；早期临时 comparison/cache 文件已移除，不能依赖它们复现实验。

最初完成研究和 local compression experiment；后续用户通过对比页确认 q82 画质可接受，现已将三个 runtime 图片引用切换为 public/*.webp，map engine 的绘制逻辑未改。详细数字在 ASSET_MEASUREMENTS.json。先保持设计工作，再按这里的顺序做可验证的小改动。

## 原始 V4 测量：当时大在哪里？

| 内容 | 当前体积 |
| --- | ---: |
| Production JS（含完整地理数据） | 5,513.90 kB raw / 1,387.73 kB gzip |
| 三张原 PNG | 7,983,912 bytes（7.98 MB） |
| 地图原 JSON | 5,268,497 bytes（5.27 MB） |
| Street layer，重新 minify 后 | 2,159,387 bytes |
| Building layer，重新 minify 后 | 1,600,586 bytes |
| Major roads，重新 minify 后 | 1,122,140 bytes |

Layer byte size 来自各 layer 独立 JSON serialization，数字不应与原文件机械相加。地图已包含在 JS 中，不能把 5.27 MB 又加一次算首屏总下载。gzip 是 build 估计，不代表当前 dev server 或未来 host 的实际 transfer；正式测试需看 Content-Encoding / Resource Timing。

原始 V4 在 module evaluation 时同步 JSON.parse 并建立 Path2D，然后才挂载 React；本轮已改为异步准备，详见末尾实施记录。网络下载、JS parse、geometry preparation、图片 decode 都会影响可用时间；仅换 storage host 不能消除这些成本。

## 图片压缩 experiment

使用本机已有 `cwebp`，原图尺寸 1536x1024 保持不变：

| 原图 | PNG bytes | Lossless WebP bytes | WebP q82 bytes |
| --- | ---: | ---: | ---: |
| guides.png | 2,472,474 | 1,839,040 | 188,088 |
| land.png | 2,776,446 | 2,083,428 | 544,622 |
| town.png | 2,734,992 | 1,681,670 | 446,644 |
| Total | 7,983,912 | 5,604,138 | 1,179,354 |

Lossless WebP 文件大小减少约 **29.8%**；q82 有损实验减少约 **85.2%**。这些是本项目实际 encode 结果，不是网上平均数。q82 已由用户在 local comparison tab 审核并接受；它仍是有损编码，不宣称数学／像素无损。相同尺寸的 WebP 仍会 decode 为较大的 bitmap；压缩 transfer 不等于减少同等比例的 decoded memory。

历史 Lossless 实验和 comparison page 曾保存在被 ignore 的 `.audit-assets/`，后已按用户要求移除；用户确认的 q82 文件已复制为 `public/guides.webp`、`public/land.webp`、`public/town.webp` 并由 app 使用。原 PNG 保留，正常 app 不请求它们。此次改动未 commit/push。重现方法（需要已有 cwebp，不要求所有开发者安装）：

```sh
mkdir -p .audit-assets
cwebp -quiet -lossless -m 6 data/artwork/original/land.png -o .audit-assets/land-lossless.webp
cwebp -quiet -q 82 -m 6 data/artwork/original/land.png -o .audit-assets/land-q82.webp
```

同样处理 guides.png/town.png。WebP 支持 lossless 和 lossy；future runtime 若要支持不兼容 browser，应有 PNG fallback。Canvas 的 Image loader 和 CSS background 不直接使用 picture element，需要分别设计 format fallback。[MDN image formats](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types)

## 推荐实施顺序

### 1. 首先优化 delivery，不重画插画

保留原 PNG；经审核后添加 WebP runtime derivatives，分别比较 lossless/q82/更高质量、mobile 768x512 sheet 与原尺寸。保持 3x2 cell、透明边缘和 base anchor，不随意裁图。若 pixel 部分需要精确边缘，优先 lossless。AVIF 可作为后续对照，需要实际 decode-time 和画质测试，不默认胜出。

不要把原始大图变成 Base64 放进 JS，也不要一口气 preload 全部图片。首屏所需的 character/landmark art优先加载，其余排队加载；map/list 提供自然的可用状态，图片失败时仍可找景点。

### 2. 让 app shell 不等待整座上海地图

将 raw geography 从 main JS 的同步 import 路径拆开，改为独立可 cache 的 asset；React shell/search 先可用。仅把整个文件改成一次 fetch 只能减少 JS parse 耦合，**不会自动减少总下载或总 geometry preparation**，因此还要下一步。

### 3. 按 region 和 zoom 做 Level of Detail（LOD）

- Municipality low zoom：简化 district rings、主要水域和必要主干道。
- 初始 Bund view：优先加载初始 viewport 相交的道路／建筑 detail。
- 用户 pan/zoom 到其他区域：再加载相邻 chunks，取消过时请求，限制并发和 memory。
- 保留同一 Web Mercator projection、place IDs、sprite bases 和 hit-test coordinates。

按 geometry 的 bounds 与 tile intersection 分配或 clip，不能只按第一点所在 cell 归类而遗漏跨界线段。保留缓冲区避免 tile seams，建立唯一 feature ID 防重绘，测试 polygon holes/fill rule。V4 的 batch 是绘制分组，不等于已经做了 network tile delivery。数据生成应可重复、可检查误差和 provenance；先尝试 JSON chunks，不急着引入新 map SDK 或复杂 vector tile stack。

### 4. 版本化 cache，之后再 offline

Vite imported assets 可生成 hashed filenames；public/ 文件保持原名原样复制，需显式版本策略。先确保 HTML/manifest 可 revalidate，再对 hash assets 设置 immutable cache。不要给会原地更新的 land.png 永久 cache。[Vite asset handling](https://vite.dev/guide/assets.html)

Service Worker／离线包是后续阶段，和 localStorage 不相同。离线下载由用户触发，显示大小和进度；不能为了预缓存又在首次打开下载全城。Geometry preparation 后续可评估 Worker，但 worker 内拆分与 Path2D serialization/transfer 需要实测；不要假设 Path2D 可直接跨 thread 传递。

## 图片应该保存在哪里？

**现阶段：GitHub version control + Pages 静态分发，足够简单。** 三张图总共 8 MB，不需要为了“快”就开新 storage。现有 PNG 也未接近 Pages 单文件 25 MiB 的限制。[Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

```mermaid
flowchart LR
    REPO[GitHub repository] -->|build after separate deploy authorisation| HOST[Cloudflare Pages CDN]
    HOST -->|small JS and first-view assets| VIEW[Browser initial map]
    HOST -->|on-demand region and zoom chunks| DETAIL[Additional detail]
    VIEW --> CACHE[Browser cache / later offline cache]
```

GitHub repository 不是访客必须经过的图片 API。不要把 raw.githubusercontent.com 或 GitHub API 作为网页 runtime 图床。Git LFS 解决版本控制的大文件问题，不是 CDN 加速，并且另有 storage/bandwidth quota；当前不用它。[Git LFS billing](https://docs.github.com/en/billing/concepts/product-billing/git-lfs)

如果以后图片增加很多、更新频繁或需要独立于 app 发布，再评估 R2 + `assets.<domain>`。R2 free tier 有限额，读写请求可超额收费；不能承诺永远免费。生产不使用有 rate limit 的 r2.dev 测试域；官方建议通过 custom domain 才能使用 cache。[R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/) / [R2 pricing](https://developers.cloudflare.com/r2/pricing/)

## 如何判断真的变快？

对同一 build 记录：cold/warm cache transfer bytes、initial map usable、first input response、JSON parse/path time、long tasks、gesture frame p50/p95、memory。至少选一台中低端 Android、一台 iPhone 和 desktop；大陆／海外分别测，不使用 local localhost 时间作全球速度结论。

建议第一轮目标（待设备／网络 baseline 后确认）：初始关键 transfer <=2 MB、map usable p75 <=5 s、gesture p95 <=33 ms。不是本次已经达到的指标。LCP 的通用目标是 p75 <=2.5 s，但 Canvas 地图可用性需自定义测量，不能只看 heading 已出现就算地图完成。[web.dev LCP guidance](https://web.dev/articles/optimize-lcp)

Acceptance：typecheck/build 和地图/收藏/行程回归通过；各 zoom 的 roads/water/buildings/sprites 对齐；加载 detail 时不中断 camera；断网和资源失败有反馈；对比截图由用户确认画质。没有这些证据，不报告“网站已经快 85%”——85% 只属于这次三张图片的编码大小实验。

## Cleanup update

The user-approved q82 assets remain in public/*.webp. Temporary .audit-assets comparisons/duplicates and .audit-npm-cache were deleted on user request. Commands above describe the original experiment; no experiment directory currently remains.

## Unique artwork update

The 1.18 MB q82 measurement above describes the previous six-cell sheets. They have since been replaced in place with 3x6 unique-place atlases at WebP q88/alpha_q100: land 806,036 bytes, town 906,010 bytes, guides unchanged 188,088 bytes; total 1,900,134 bytes. Compared with the original PNG total this is 76.2% smaller, but it represents more distinct artwork. Normal runtime still does not request preserved PNGs. No one-second startup result has been measured; the large raw-geography JS bundle remains.

## Expanded geographic coverage delivery

The 2026-12-21 supplement is 34.35 MB raw / 7.91 MB local gzip estimate across 295 view-selected data chunks, plus one manifest. It is not imported into the JavaScript bundle. Requests start at appropriate detail zoom with concurrency three and off-screen cache eviction. The original 5.55 MB JavaScript base/fallback bundle still needs separate optimisation; no one-second target has been demonstrated. Do not confuse source archive size (47.2 MB), all derived chunks, compressed estimates or observed local build duration with cold page-load measurements.

## Implemented performance pass · local production comparison

Implemented interface/map code splitting and asynchronous fetching of the unchanged baseline map. Main JS:5,558.06KB →273.17KB (~95.1% raw reduction); dynamic engine18.93KB. Observed encoded JS resources:1,400,629 →93,634 bytes. The full5,268,497-byte baseline is now its own hash-named asset, not eliminated. First observed all-resource transfer remained7,877,697 →7,878,078 bytes: the important delivery change is the interface no longer waiting for the entire geography, not a claim of95% less total download.

Production local1280x720, unthrottled, first observed build load then normal reloads: first map892/358.7/173.1ms before,822.3/312.7/161.1ms after. New shell-effect RAF355.1/63.1/30.5ms. Same native pan path: lower-order draw p95 18.8→14.6ms in24/23 samples. One new reload had82.3ms maximum; variability and tiny sample sizes prevent a universal speed claim. A390x844 browser check is not an iPhone benchmark. Full raw measurements, encoding estimates and scope limits are in ASSET_MEASUREMENTS.json.

Also reused prepared feature paths for batches, avoided repeated per-tree transform/state work, and preserved source geometry/holes/pixel anchors. No art recompression or geography reduction. Diagnostic mode ?perf=1 is local only with no telemetry; ordinary homepage benefits without the query. Async map opening has timeout/retry and synchronises interactions made while opening.

Remaining: finer base-road/overview LOD to actually reduce critical geographic transfer; first-view atlas delivery prioritisation; representative real iPhone CPU/gesture/heap/GPU-memory tests and controlled network runs before promising one-second startup or PWA offline capacity. Existing chunk-cache soft limit is not proof of a measured memory ceiling. No production deployment, cache-header configuration or mainland/overseas network validation occurred.
