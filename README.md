# AlaDouDou · 阿拉兜兜

AlaDouDou 是面向国际旅客的互动上海旅行指南。三花猫 **DouDou** 和海鸥 **OuOu** 陪伴用户探索真实地理位置上的插画地图；界面 English-first，保留中文地名。视觉目标为 Watercolour + Pixel Art，以及 2.5D 地标。

当前是 React + TypeScript + Vite 的 **frontend-only web app**：支持连续 zoom/pan、地点详情、中英文搜索、分类、16 区 district dropdown、收藏、按天排行程及 Amap/Baidu 搜索链接。Desktop 使用旅行手册 sidebar，mobile 使用地图优先的 bottom sheet。轻量 mascot animation 已实现，并尊重 reduced motion。

已加入 PWA manifest、iPhone Home Screen 安装说明及 production-only Service Worker。尚未接入 backend、Auth 或 IndexedDB。数据完整性与入口坐标仍需逐项审核；插画建筑高度和装饰不代表测量结果。

## 本地运行

在原目录运行，不需要 clone。已验证 Node 24.8.0；已有 dependencies 时可以直接启动。

```sh
cd /Users/qiu/Desktop/MyWebsite/AlaDouDou
npm ci
npm run dev -- --host 127.0.0.1
```

打开 Terminal 输出的 URL。当前已有 dev server 使用 `http://127.0.0.1:5174`；默认端口被占用时 Vite 会选择其他端口。修改代码会自动更新；Ctrl+C 停止自己启动的 server。

| Command | 作用 |
| --- | --- |
| `npm run dev` | 先生成地图 runtime 数据，再启动 Vite |
| `npm test` | TypeScript + data-driven unit tests |
| `npm run build` | 生成地图数据、production `dist/` 和版本化 Service Worker，不部署 |
| `npm run icons:build` | 重建代码生成的 180/192/512px pixel A app icons |
| `npm run preview -- --host 127.0.0.1` | 本地预览已生成的 build |
| `npm run data:build` | 从统一地理源生成按区域加载的数据块；未修改时跳过 |
| `npm run data:check` | 完整检查源与生成数据一致，不写文件 |
| `npm run data:export` | 生成未来 backend 使用的公开 catalogue JSON |

当前无需 `.env`、API key 或云端账号。`localhost`、`127.0.0.1`、不同端口是不同 origin，收藏不会自动共用；清除 site data 会删除该 origin 的本地行程。

## 文件导览

```text
AlaDouDou/
├── src/
│   ├── main.tsx                 # React entry
│   ├── app/                     # App.tsx：交互；styles.css：布局与主题
│   ├── components/              # Glyph、PlaceIcon、DistrictSelector
│   ├── domain/catalogue.ts       # 数据类型、ID lookup、搜索及分类规则
│   ├── pwa/                     # usePwa：注册/状态；service-worker：缓存模板
│   ├── storage/guest.ts          # localStorage 校验、保存、未来导出
│   └── map/                     # engine、geometry、illustration
├── data/
│   ├── catalog/                 # places、categories、districts、artwork JSON
│   ├── geography/               # shanghai.json：统一可读源；schema.json：字段约束
│   ├── baseline/map-v4.json      # byte-identical 原始 V4 地图
│   ├── artwork/original/        # 原始 PNG，不进入网页 build
│   ├── exports/                 # 自动生成 backend 导出，Git 忽略
│   └── README.md                # 数据编辑指南
├── public/
│   ├── art/landmarks/           # 压缩 WebP 地标 atlases
│   ├── art/mascots/             # 透明 mascot atlas
│   ├── data/geography/          # 自动生成的分区数据，Git 忽略
│   ├── manifest.webmanifest     # Home Screen 名称、启动模式和 icons
│   └── icons/                  # 本地生成的安装图标
├── scripts/                    # 数据生成与导出；lib/ 共享转换逻辑
├── tests/
│   ├── unit/                    # catalogue、guest、geography tests
│   └── browser/smoke.py          # 既有 Python browser smoke（需独立工具环境）
├── docs/                        # 按 product/architecture/design 等主题分类
├── AGENTS.md                    # 协作规则
├── index.html                   # HTML entry
├── package.json / package-lock.json
└── tsconfig.json
```

`node_modules/`、`dist/`、生成数据和本地 audit caches 不属于手工维护的 source。完整文档入口见 [docs/README.md](docs/README.md)，本地改动汇总见 [CHANGELOG](docs/CHANGELOG.md)。

## 数据如何流动

```mermaid
flowchart LR
  Catalogue[data/catalog JSON] --> Domain[Typed catalogue + stable ID lookup]
  Domain --> UI[React UI]
  Domain --> Map[Async Canvas renderer]
  UI <-->|saved + days| Local[(localStorage)]
  UI <-->|camera / selection| Map
  Canonical[data/geography/shanghai.json] --> Build[data:build]
  Build --> Chunks[public/data/geography]
  Chunks -->|visible regions only| Map
  Baseline[hashed V4 baseline] --> Map
  Art[local WebP atlases] --> Map
```

统一地理源约 83 MB，**不进入浏览器 bundle 或 dist**。Dev/build 自动生成约 34 MB 的全部分区资源；网页只按视野加载需要的区域，最多三个并发请求。保留小 runtime chunks 是为了加载速度，不需要逐个手动编辑。尚未证明公网或大陆手机能一秒加载。

## iPhone Home Screen / PWA

在 Safari 打开未来的 HTTPS 网站，点 Share → Add to Home Screen；如有 Open as Web App，保持开启，再点 Add。应用内 Explore 列表有可展开的安装说明。参考 [Apple 官方步骤](https://support.apple.com/guide/iphone/iphea86e5236/ios)。不会上传 App Store，也不需要购买 Apple Developer membership。

开发模式 `npm run dev` 不注册 Service Worker，避免热更新被旧缓存干扰。用 `npm run build` 后的 `npm run preview -- --host 127.0.0.1` 验证 production PWA。电脑 localhost 可测试 Service Worker；iPhone 不能访问电脑的 localhost，普通 LAN HTTP 也不是完整 PWA secure-context 验证。正式手机验证需要可访问的 HTTPS 地址，当前没有部署/购买服务。

Production 预缓存界面、JS/CSS、安装图标和 mascot；基线地图与地标图片按访问缓存，地理 chunks 最多保留 24 个资源条目。首次成功保存后重新在线打开、浏览需要的区域，再离线检查。未访问地区可能缺少细节，浏览器也可能回收缓存；这不是完整全上海 offline package。收藏/行程仍存 localStorage，不会进入公共资源 cache。Home Screen app 与浏览器可能拥有独立本地存储。

新版本等待旧 tabs/app 全部关闭才接管，不强制刷新用户正在编辑的行程。详见 [PWA 文档](docs/architecture/PWA.md)。

## 改地点、分类和地区

- 地点：编辑 [data/catalog/places.json](data/catalog/places.json)。每个地点保存 `id`、`name.en/zh`、`districtId`、`categoryId`、`description`、具名 `location.latitude/longitude`、`art` 和来源信息。
- 分类：编辑 `data/catalog/categories.json`，界面自动生成 filters；地点引用其 ID。
- 地区：编辑 `data/catalog/districts.json`；dropdown 和 camera bounds 使用同一配置。All Shanghai 显示全部，右下方圆形 Go to city centre 返回市中心；地区选择过滤地图上的所有 POI，Explore 列表同步筛选。Saved/My trip 列表仍保留跨区内容，不删除任何收藏/行程。
- 图标：编辑 `data/catalog/artwork.json` 的 atlas 配置及地点 `art.sheet/cell`。图标、地图点击位置和地点身份分开管理。
- 地理轮廓：只编辑统一源，运行 `npm run data:build`。坐标、holes、来源和字段说明见 [data/README.md](data/README.md)。

**ID 是稳定身份，不是 array index。** 调整数组顺序或添加新地点不会改变旧收藏。不要重用已发布 ID。移除地点会让旧本地引用在下次校验时被忽略；需要保留历史的下线功能仍待开发。

测试检查数据关系和行为，不锁死地点数量、顺序或分类数量。正常添加有效地点/分类无需重写测试；改变字段结构或交互契约时，应同步 adapter 和相关 tests。

## 以后迁移 backend

当前公开 catalogue 使用 JSON，私人收藏/行程使用 JSON 序列化的 localStorage，**没有云端数据库**。`data:export` 输出带字段名、稳定 `place-N` ID 和 `legacy_id` 的公开表数据，供未来 import。Guest transport adapter 保留收藏和 stop 顺序；尚无用户同步接口。

未来 PostgreSQL 将采用 `places/categories/districts`、`saved_places`、`trips/trip_days/trip_stops` 等关联表；JSON 是传输格式，不表示把所有账户数据塞进一个 JSON 文件。Supabase Auth + RLS、IndexedDB 和完整 offline sync 均属后续阶段。详见 [DATABASE.md](docs/architecture/DATABASE.md)。

## Baseline 与下一阶段

原始地图、PNG 和初始化历史保留在原 repository，文件只是按职责移动。校验记录：[baseline manifest](docs/audit/V4-baseline-sha256.json)；原始 [README](docs/audit/README-V4-original.md) 与 [technical audit](docs/audit/TECHNICAL_AUDIT.md) 保留历史路径。当前架构见 [ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)。

PWA shell / 安装入口和有上限的资源缓存已实现；下一阶段优先用真实 iPhone 的 HTTPS 地址验证安装、standalone、安全区域和更新，再实测 mobile load 和大陆连通性。高级 mascot sprite-frame animation、AI itinerary、WeChat、Xiaohongshu 等延期；已实现的轻量 animation 会保留。任务和验收见 [BACKLOG](docs/product/BACKLOG.md) 与 [ROADMAP](docs/product/ROADMAP.md)。

地图 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，derived geography 使用 [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)，行政轮廓沿用 V4/DataV 的近似 WGS84 数据。不是所有上海建筑都已被 OSM 收录；普通建筑为真实 footprint 上的程序化插画，不是逐栋照片复刻。

仅在本地原目录开发。**不 commit、push、deploy 或创建付费/云端服务，除非用户再次明确授权。**
