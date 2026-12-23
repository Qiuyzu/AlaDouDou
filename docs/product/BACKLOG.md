# Prioritised backlog

P0 是下一验收/发布的阻塞项；P1 是阶段内必要工作；P2 是后续 polish。Completed 表示已有本地实现与记录，不代表 real-device/production 验收已完成。范围与顺序见 [ROADMAP](ROADMAP.md)。

## 已完成的本地交付

| ID | 交付 | Acceptance evidence |
| --- | --- | --- |
| F1–F5 | Audit、baseline、中文 README/commands/diagram、文档分层、免费优先基础设施研究与图片压缩实验 | 原始 README、hashes、research/measurements 保留；没有创建服务 |
| H1/H2/H6 | Guest 校验、稳定 ID、模块化目录和数据注册表 | 旧 key/schema 兼容，数组重排/稀疏 ID/新增分类测试通过；generated output 忽略，不依赖 ID=array index |
| D1/H5 | Desktop field-guide / mobile map-first、横向 filters、统一 SVG/chevron/spacing、收起详情、reduced motion | 本地 desktop/mobile 浏览器检查；正式 accessibility/device 审核仍开放 |
| M2 | 压缩独立地点图集、动态 renderer、独立 hashed baseline、复用 prepared paths、视野加载 chunks | Build 与旧素材校验通过；主 JS 不再嵌入完整 baseline；不是一秒加载证明 |
| M3-source | 统一可读 geography + schema + deterministic generator | 坐标、377 个建筑 holes、556 个水面 holes 和来源保留；data:check 通过 |
| C1 | 61 地点、City Walk/Shopping/滨江、英文优先/中文名、独立图标与参考来源 | Catalogue/art references 校验通过，入口和逐项 likeness 待审核 |
| C2 | All Shanghai + 16 区 dropdown、地区/分类/搜索过滤、圆形 centre/+/- | Canvas 仅含所选区 POIs；Saved/My trip 列表保留跨区内容；点击跨区收藏更新 scope 后定位 |
| P1-local | PWA manifest、180/192/512 icons、Safari 安装指南、版本 shell、有限资源缓存及 waiting update | 20 tests、build、本地缓存状态、390px UI 和关闭 preview server 后的缓存重开通过 |
| B1-export | 公开 catalogue backend transport 和 guest transport adapter | 稳定 place-N + legacy_id、具名表字段及顺序；没有云端连接或上传用户数据 |

## 下一阶段：实机与发布准备

| ID | 优先级 | 任务 | Acceptance criteria |
| --- | --- | --- | --- |
| P2-device | P0 | 真实 iPhone PWA | 在获授权 HTTPS 地址上验证 Safari Add to Home Screen、名称/icon、standalone、安全区域、横竖屏、关闭重开、存储隔离；记录 iOS/device/version |
| P3-update | P0 | 更新与离线边界 | 两版本、多 tab、安装失败/中断、airplane mode、缺失 region、quota/eviction；旧行程不被强制刷新或丢失 |
| H3/H4 | P1 | 触控与生命周期 | 真实 wheel/pan/pinch/cluster、pointercancel/lost capture、多指松开、unmount/重试/图片回调无误触或资源遗留 |
| H5-device | P1 | Accessibility/keyboard | VoiceOver/keyboard 搜索、列表和行程操作可达；focus、对比度、状态播报和键盘遮挡通过审核 |
| M1 | P0 | 性能预算 | 命名手机与网络下记录 cold/warm payload、可用时间、frame p50/p95、heap/Canvas/GPU memory；记录限制，不虚报一秒目标 |
| M2-LOD | P1 | First-view 数据量 | 对比 overview/road LOD，证明实际首次 transfer/preparation 降低，anchors/hit tests/holes 保持一致 |
| M3-review | P0 | 内容/坐标/rights | 核实 representative venue 入口、来源、授权和适用地图发布要求；不能把近似 street anchor 写成入口 |
| M4 | P1 | Final art refinement | 用户审核代表性视角的 watercolor/pixel balance、独立 landmark likeness 与背景层级；不重复真实地标当装饰 |
| R1 | P0 | Native navigation | iPhone/Android 实测 Amap/Baidu 目的地、无 app fallback、中文编码和 provider 坐标边界 |
| R2 | P0 | 大陆/海外连通性 | 启用的静态/导航依赖在至少两大陆 carrier 与海外 control、无 VPN 下实测；Auth/API/email 仅在启用后加入验收 |

## 后续阶段

| ID | 优先级 / 阶段 | 任务 | Acceptance criteria |
| --- | --- | --- | --- |
| O1 | P0 / durable offline | IndexedDB migration | 事务性导入旧 guest 数据，保留原值直到验证成功；重试、quota、unknown IDs 不丢有效行程 |
| O2/O3 | P1 / durable offline | 可控下载与恢复 | 用户可选区域，显示容量/进度；离线编辑、eviction、更新中断与导出/恢复有明确 UX；不默认缓存全上海 |
| A1 | P0 / optional backend | PostgreSQL + RLS | 可复现 migrations；anon/user A/user B 的 CRUD/parent reassignment isolation tests；browser 不含 privileged key |
| A2/A3 | P1 / optional backend | Auth / sync | Guest 可独立使用；merge/outbox/tombstone/reorder conflict/sign-out isolation 与失败网络测试通过 |
| R4/R5 | P0 / release | 授权部署与免费运维 | 单独部署授权、当前额度核对、headers/cache/version coherence、回滚和恢复；无自动付费升级 |
| ART-motion | P2 / polish | Rich mascot frames | Blinking/waving/wing poses 经用户审核；保留 reduced-motion，记录 asset/CPU budget；现有 idle loops 不等于该任务已完成 |

普通建筑来自真实 OSM footprint 上的程序化插画；不是逐栋照片重建，OSM 也不是所有实体建筑的完整清单。桥隧分类和缺失水系仍需审核。高级动画以外的 Xiaohongshu、WeChat、AI itinerary、实时社交提取与 App Store distribution 继续 deferred。

本地修改不授权 Git 写操作或部署。一次 initialization push 已结束；当前 commit message 仅供用户复制使用，不创建 commit。
