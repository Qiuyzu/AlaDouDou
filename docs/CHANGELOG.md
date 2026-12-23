# Local changes since initialization

本文件汇总初始化 baseline 后的当前工作树改动，供 review 与后续用户自行提交。不是 release 记录；没有创建 commit、tag 或 deployment。当前历史 baseline 是 `0bf42a4d3208a909f1966b7c96085632260395e5`。

## Product and artwork

- 保留真实地理位置与 Canvas zoom/pan，扩展为 61 个地点，加入 City Walk、Shopping、滨江和独立 source-informed landmark artwork。
- 全部已有地理图层共享 watercolor/pixel 绘制规则；补充真实 OSM 建筑与水系。普通建筑仍为 footprint-based illustration。
- Desktop 采用 field-guide sidebar，mobile 采用 map-first sheet；修复 panel collapse、横向 filter、dropdown/chevron spacing、search clear/list toggle、short-map zoom。
- DouDou/OuOu 使用透明角色图集与 reduced-motion-aware idle loops；高级 sprite-frame animation 尚未实现。
- 新增 16 区 dropdown，Canvas 按 district/category/query 隐藏其他 POIs；跨区收藏/行程不删除。圆形 centre/+/- 同组，centre 不请求 GPS。

## Architecture and data

- 按 app/components/domain/storage/map/pwa 分层，文档、catalogue、baseline、原始素材、生成脚本和 tests 各归其位。
- 稳定 ID lookup 替代 array-index identity；categories/districts/artwork 使用 editable registries，旧 guest key 和有效顺序保留。
- 地理 supplement 集中至具名 latitude/longitude、exterior/interior rings 的 readable JSON；运行时由脚本生成 content-hashed view chunks，保留 provenance/checksums/holes。
- React shell 与异步 renderer、hashed baseline 分离，保留 loading/retry/abort、latest-state handoff、prepared-path reuse 和视野缓存。
- 原始地图/PNG bytes 保留并移至 data/，不再把原 PNG 复制到 dist。Generated geography/backend exports 不纳入 source。
- 提供公开 catalogue JSON export 和 guest transport adapter；没有 Supabase/Auth/数据库或 cloud sync。

## PWA

- 本地 manifest、pixel A monogram icons、Apple touch metadata 和 Safari 安装说明。
- Production-only Service Worker：版本化 shell、按访问缓存 baseline/art、最多 24 个 region entries、network-first geography manifest；不拦截 private/external/non-GET 请求。
- 更新等待旧 clients 关闭，不强制刷新行程。开发模式不注册 worker；quota/registration 失败仍允许在线浏览。
- 属于 partial visited-resource offline；不是 IndexedDB、完整 guide download 或 App Store app。

## Documentation and verification

- README、AGENTS、PRD、architecture/database/PWA、design、backlog/roadmap、testing、deployment 与 docs index 统一当前状态，保留历史 audit/measurements。
- 最新代码验证：TypeScript、20 unit tests、production build、whitespace checks 通过。前一数据 refactor 验证 data:check 与全量 coordinates/holes 保留；baseline map/PNG hashes 一致。
- Browser 验证 desktop/390px 布局、marker/list subsets、跨区收藏定位及 preview server 停止后的缓存重开；真实 iPhone HTTPS install/update、airplane mode、性能/大陆网络与权利审核仍未完成。

具体边界见 [TESTING](quality/TESTING.md)、[PWA](architecture/PWA.md) 和 [BACKLOG](product/BACKLOG.md)。
