# Roadmap

当前交付为本地 frontend/PWA，尚未部署。以下按依赖排序，不是上线日期承诺。详细任务与 acceptance criteria 见 [BACKLOG](BACKLOG.md)。

| 阶段 | 状态 | 已完成 / 下一验收 |
| --- | --- | --- |
| 1 · Foundation | 本地完成 | V4 audit、原始素材校验、文档导航、模块化目录、可复现 commands |
| 2 · Web UI / guest planning | 已实现，实机验收待完成 | Desktop field guide、mobile map first、搜索/分类、稳定 ID、收藏/按天排行程、spacing/chevron 修复；真实触屏和辅助技术待验收 |
| 3 · Illustrated map / content | 已实现，内容与性能继续审核 | 61 个独立地点插画、City Walk/Shopping/滨江、全数据范围绘制规则、OSM supplement、按视野加载、16 区 POI 筛选、圆形 centre/zoom 控件；入口与版权、桥隧、逐栋 likeness、低端手机预算待验证 |
| 4 · PWA foundation | 本地完成，iPhone release gate 未通过 | Manifest/icons、Safari 安装说明、production-only Service Worker、有限 visited-resource cache、等待关闭再更新；已测本地缓存重开，尚未测实际 iPhone 安装/双版本更新 |
| 5 · Durable guest offline | 未开始 | IndexedDB 事务迁移、可选区域下载/容量/进度、缓存回收与恢复、导出/恢复 UX |
| 6 · Optional backend | 暂缓 | 在连通性和实施范围确认后加入 Supabase Auth/PostgreSQL/RLS、guest merge、idempotent outbox、冲突恢复 |
| 7 · Release | 未授权 | 实机导航、无 VPN 大陆/海外连通性、权利与地图发布审核、免费额度与回滚；明确授权后才部署 Cloudflare Pages |

## 下一步

1. 在用户明确授权的 HTTPS 预览条件下，验证真实 iPhone 的安装、standalone、安全区域、横竖屏、存储、离线和双版本更新。当前没有部署授权。
2. 测量真实手机 cold/warm load、gesture/frame time、内存和网络失败。基线地图仍需下载；继续评估 overview/road LOD，不能把缓存重开当作首次一秒加载。
3. 核实入口/营业状态、插画来源与 likeness、OSM 缺口及桥隧表现。保留用户认可的 Watercolour + Pixel Art 方向。
4. Core UX 稳定后，再安排 mascot blinking/waving/wing sprite frames 和 final art refinement；现有 CSS breathing/floating 已交付，高级动画尚未制作。

现有 JSON/public transport 为 backend 准备，不等于已连接数据库。IndexedDB 先于云端 sync；frontend-only 验收只覆盖启用的功能。Deferred: Xiaohongshu、WeChat、AI itinerary、real-time social extraction、App Store packaging。

初始化的一次 commit/push 授权已使用完毕。当前不得 stash、stage、commit、push、部署、创建服务或购买资源，除非用户另行明确授权。文档与本地代码修改不代表这些操作获准。
