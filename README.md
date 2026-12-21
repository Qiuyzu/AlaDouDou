# AlaDouDou · 阿拉兜兜 🐈 🪽

**用插画地图，陪国际旅客慢慢逛上海。**

AlaDouDou 是一个 English-first 的互动上海旅行指南，保留中文地名，让旅客既能探索景点，也方便向当地人问路。由三花猫 **DouDou** 和海鸥 **OuOu** 陪伴，以 **50% Watercolour + 50% Pixel Art** 为视觉目标，结合 **2.5D** 地标插画。

当前为 **V4 prototype / frontend-only**。重点是设计、地图体验和本地旅行计划；backend 仅做研究和规划，尚未接入。

## 目前可以做什么？

- 在 OpenStreetMap-based 地理图层上连续 zoom / pan，探索上海和市中心。
- 切换插画／街道视图，点击景点或 cluster 查看详情。
- 用英文或中文搜索 33 个示例景点，例如 `The Bund`、`外滩`。
- 收藏景点，把景点加入不同日期的行程，并调整顺序。
- 用 `localStorage` 在当前 browser origin 保存收藏和行程。
- 打开 Amap／Baidu Maps 的中文关键词搜索链接；目标和 app fallback 尚待实机验证。
- Desktop 使用侧边栏；Mobile 使用底部导航和可收起的 bottom sheet。

目前没有 login、云端同步、IndexedDB、Service Worker 或完整 offline support。地图和插画的视觉表现已存在，50/50 风格比例仍需要 art review。景点位置是示例坐标，不是已经核实的入口或 navigation route。

## Tech stack

| 层 | 当前实现 |
| --- | --- |
| UI | React + TypeScript |
| Local development / build | Vite |
| Map engine | 自定义 Canvas 2D + Web Mercator |
| Geography | 本地 OSM-derived JSON；另含 DataV 行政边界 |
| Illustration | PNG sprite sheets + Canvas pigment texture |
| Guest storage | localStorage |
| Future backend | Supabase Auth + PostgreSQL + RLS，暂缓实施 |
| Future hosting | Cloudflare Pages + custom domain，尚未部署 |

## Local 运行：一步一步

需要 Node.js **22.12+** 和 npm；本次验证环境为 Node **24.8.0**、npm **11.6.0**。使用已有 local 文件夹，不需要 clone repository。

**1. 打开 Terminal，进入项目：**

```sh
cd /Users/qiu/Desktop/MyWebsite/AlaDouDou
```

**2. 按 lockfile 安装 dependencies：**

```sh
npm ci
```

首次安装需要网络连接 npm registry。不要使用 `npm update` 代替，以免无意改变 baseline dependencies。

**3. 启动 local development server：**

```sh
npm run dev -- --host 127.0.0.1
```

打开 Terminal 显示的 URL，通常为 [http://127.0.0.1:5173](http://127.0.0.1:5173)。端口被占用时 Vite 可能选择另一个端口。按 `Ctrl+C` 停止。修改 source 后 Vite 会自动更新页面。

**4. 检查 TypeScript，再生成 production build：**

```sh
npm test
npm run build
```

**5. 在本地预览 build（不会 deploy）：**

```sh
npm exec vite preview -- --host 127.0.0.1
```

打开显示的 URL，通常为 [http://127.0.0.1:4173](http://127.0.0.1:4173)。不要直接双击 `dist/index.html` 代替 HTTP server。

| Command | 用途 |
| --- | --- |
| `npm ci` | 使用现有 package-lock.json 安装 dependencies |
| `npm run dev` | 开发预览，支持自动更新 |
| `npm test` | TypeScript typecheck；目前不是完整 unit test suite |
| `npm run build` | 生成 dist/；不会上传或发布 |
| `npm exec vite preview -- --host 127.0.0.1` | 用现有 Vite 预览 build |
| `python3 smoke.py http://127.0.0.1:5173` | 运行已有 browser smoke test；另需 Python Playwright + Chromium |

当前不需要 `.env`、Supabase account、API key 或 database。Dev 和 preview 是不同 origin，因此 localStorage 收藏不会自动共用；从 IP 改成 localhost、换 port 或 domain 也会影响数据可见性。清除 browser site data 会删除本地收藏和行程。

## 文件夹和文件导览

```text
AlaDouDou/
├── src/                         # 当前 frontend source
│   ├── main.tsx                 # React UI、搜索、收藏和行程、本地 storage
│   ├── engine.ts                # Canvas map、projection、camera、cluster、hit test
│   ├── style.css                # Palette、typography、desktop/mobile layouts
│   ├── places.json              # 33 个示例景点：英文／中文／坐标／tip／icon
│   └── map.txt                  # 实际为 JSON：地理图层与道路名称
├── public/                      # 原样复制到 build 的静态插画
│   ├── guides.png               # DouDou / OuOu character sprite sheet
│   ├── land.png                 # Landmark sprite sheet
│   └── town.png                 # Town / category sprite sheet
├── docs/
│   ├── README-V4-original.md    # 原始 V4 README，完整保留
│   ├── V4-baseline-sha256.json  # 原始文件 integrity manifest
│   ├── TECHNICAL_AUDIT.md       # Phase 1 audit 与 technical debt
│   ├── INFRASTRUCTURE_RESEARCH.md # 大陆／海外、免费方案、backend 研究
│   ├── PERFORMANCE_PLAN.md      # 地图／图片加载优化方案与实验说明
│   └── ASSET_MEASUREMENTS.json  # 本地图片压缩与图层大小实测
├── index.html                   # Browser entry / React mount point
├── package.json                 # Dependencies 和 npm commands
├── package-lock.json            # 固定 dependency resolution
├── tsconfig.json                # TypeScript 配置
├── smoke.py                     # 已有 Playwright browser test
├── .gitignore                   # 排除 dependencies、build、cache、secrets
├── AGENTS.md                    # 后续 coding agent 必须遵守的规则
├── PRD.md                       # Product requirements 与阶段范围
├── ARCHITECTURE.md              # 当前 engine 与未来技术分层
├── DESIGN_SYSTEM.md             # 视觉规则、responsive 布局与交互
├── DATABASE.md                  # localStorage 现状与未来 data/Auth/RLS
├── BACKLOG.md                   # 优先级、阶段任务、acceptance criteria
├── ROADMAP.md                   # 开发顺序与依赖
├── TESTING.md                   # 检查方法、实测结果与未完成测试
├── DEPLOYMENT.md                # 未来部署步骤；当前不部署
└── README.md                    # 项目入口文档
```

`node_modules/`、`dist/`、`.audit-npm-cache/` 和 `.audit-assets/` 是 local generated files，已被 `.gitignore` 排除，不上传 GitHub。目前没有 `backend/`、`supabase/` 或 `components/` 文件夹；以后按需要逐步提取，不假装已经实现。

## 当前 Architecture diagram

```mermaid
flowchart TD
    HTML[index.html] --> UI[React App · main.tsx]
    CSS[style.css · responsive layouts] --> UI
    PLACES[places.json · 33 places] --> UI
    PLACES --> ENGINE[engine.ts · Canvas 2D]
    GEO[map.txt · bundled geography] --> ENGINE
    ART[public PNG sprite sheets] --> ENGINE
    ART --> UI
    UI -->|filtered IDs / selected / saved / trip| ENGINE
    ENGINE -->|place selection / scale label| UI
    UI <-->|saved + days| LS[(localStorage)]
    UI -->|user opens external search| NAV[Amap / Baidu]
```

同一份 geographic projection 同时决定地图、插画底部位置和 tap targets；不是把一张整幅地图图片放大。详细说明见 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 未来分层 diagram（规划，未实现）

```mermaid
flowchart LR
    GH[GitHub · source and version history] -->|authorised build/deploy later| STATIC[Pages + custom domain · static assets]
    STATIC --> APP[Browser frontend]
    APP <-->|guest / offline data| IDB[(IndexedDB)]
    APP -->|optional sign-in and sync| API[Supabase Auth / Data API]
    API --> RLS[PostgreSQL grants + RLS]
    RLS --> DB[(Private favourites and trips)]
```

GitHub 用来保存 source，并不要求旅客从 GitHub 下载图片。未来 build 会把静态文件交给 hosting/CDN。公开地图和插画不需要绕过 Auth/database 才能打开；私人收藏、账号和云端同步留在 backend 的同一套权限边界内。

## 性能与跨地区访问

V4 的 production JavaScript 约 **5.51 MB raw / 1.39 MB gzip**，三张 PNG 合计约 **7.98 MB**；它们不是已测得的实际 load time。下一步建议：图片先比较 WebP，再把地图按初始视野、zoom level 和区域按需加载，最后增加版本化 cache。原始素材继续保留，不牺牲地图对应关系或视觉方向。

当前推荐先维持 frontend-only，后续以 **Pages Free + custom domain** 测试大陆和海外。`.cn` / `.hk` 是域名后缀，不等于 server 在该地区。你的 portfolio 已在上海无需 VPN 打开，是有用的实测案例；AlaDouDou 仍需要对自己的 domain 和 backend 逐项验证。研究、来源、备选方案见 [Infrastructure research](docs/INFRASTRUCTURE_RESEARCH.md)；优化步骤见 [Performance plan](docs/PERFORMANCE_PLAN.md)。

## Development phases

1. **Foundation：** 阅读 V4、保留 baseline、建立文档和 local 验证。
2. **Frontend design / hardening：** 优先设计、responsive、地图交互与本地数据可靠性。
3. **Performance / content：** 图片压缩、地图按需加载、数据与插画核实。
4. **Offline：** 再加入 IndexedDB 和明确的 offline download。
5. **Backend（暂缓）：** 验证大陆连通性后，再实现可选 Auth、PostgreSQL、RLS 和 sync。
6. **Release：** 收到独立部署授权后，才进行 hosting、domain 配置和上线。

详细任务和验收见 [BACKLOG.md](BACKLOG.md) / [ROADMAP.md](ROADMAP.md)。高级 animation、Xiaohongshu、WeChat、AI itinerary generation、实时 social extraction 均延后。

## Baseline、数据来源与协作规则

原始 source、package files、地图数据和插画保持原样；原始 README 保存在 [docs/README-V4-original.md](docs/README-V4-original.md)，可用 [checksum manifest](docs/V4-baseline-sha256.json) 检查。Initialization 将它们纳入第一个 Git commit；没有 clone 或另建 repository。

OSM-derived 图层／景点资料：© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，原 README 标明来自 [Geofabrik Shanghai](https://download.geofabrik.de/asia/china/shanghai.html)。行政边界另来自 [Alibaba DataV](https://geo.datav.aliyun.com/areas_v3/bound/310000_full.json)，原 README 称做过近似 WGS84 调整。数据日期、处理流程、边界和插画授权仍需核实。本 repository 不附带一份覆盖所有素材的通用 licence。

**仅本次 initialization 获准 commit 并 push 到 main。之后每次 commit/push 都需用户明确授权；不自动部署、购买服务或创建云端资源。** 应用内文案保持 English-first；面向项目拥有者的解释优先中文，technical terms 使用 English。
