# 大陆／海外访问与低预算 Infrastructure research

研究日期：2026-12-22（local）。以官方 documentation 和 pricing 为主；以下是方案判断，不是已经完成的中国大陆 network benchmark。价格和 limits 可能变化，真正创建服务前再次核对。

## 建议先采用什么？

**现在继续 frontend-only：localStorage + 本地地图／插画；未来先测 Cloudflare Pages Free + custom domain；backend 暂缓。** 这符合兴趣项目、初期低访问量和尽可能免费的预算。账号未来再加，公开旅行指南不依赖 login 才能打开。

未来 backend 的第一候选仍为 **managed Supabase Free 的 Singapore region**，保留 Auth + PostgreSQL + RLS 的原定方向。这个选择是维护成本较低的候选，不是大陆访问保证。必须先通过真实 endpoint、Auth email 和 data API 测试才决定。官方列有 Singapore/Tokyo 等 region，目前列表没有 mainland China 或 Hong Kong；region 选定后迁移需要新项目，不能原地切换。[Supabase regions](https://supabase.com/docs/guides/platform/regions)

你的 portfolio 已由上海朋友验证无需 VPN 可打开，这是有效的用户提供证据，但还不是 AlaDouDou 的 domain／assets／backend 测试结果。不应因此否定 custom domain 路线，也不能把这个单点结果推广成所有 carrier、时段都稳定。

## Domain、hosting、CDN 是不同层

- **Domain**：网站地址；`.cn` / `.hk` 不决定 server 所在地。
- **Registrar**：卖 domain 的商家；不要求和 hosting 是同一家。
- **DNS**：把地址指向服务；改 DNS 本身不等于购买香港 server。
- **Hosting / CDN**：实际提供 HTML、JS、图片的服务；影响传输路径和速度。
- **Backend**：另外的 Auth/API endpoint；frontend 能开不代表 login/API 一定能用。

Cloudflare Pages 支持 custom domain。Apex domain 通常需要接入 Cloudflare nameservers；subdomain 可使用外部 DNS 的 CNAME，并先在 Pages 添加绑定。不必先把 domain 从现有 registrar 转走。[Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

不要为了“大陆可用”单独购买某个后缀；先比较 renewal 费用、品牌、registrar 支持和实测。Cloudflare Registrar 的 TLD 支持需查实时列表，不能假设能直接买到 `.cn` / `.hk`。[Registrar TLD support](https://developers.cloudflare.com/registrar/top-level-domains/)

Cloudflare China Network 是单独的 Enterprise 产品。官方 FAQ 关于 Pages 在 mainland 的限制，不能直接等同于“全球 Pages 绑定 custom domain 后，中国访客一定打不开”。免费全球边缘节点仍需实际验证。[China Network](https://developers.cloudflare.com/china-network/) / [FAQ](https://developers.cloudflare.com/china-network/faq/)

## 方案比较

| 方案 | 费用／维护 | 大陆与海外判断 | 本项目选择 |
| --- | --- | --- | --- |
| Frontend + localStorage | 无 backend 月费；domain 另计 | 只需先验证静态站点 | 当前阶段采用 |
| Pages + Supabase Free | 可在 free quotas 内启动；有 pause/SMTP 限制 | 两条链路分别实测 | 未来第一候选，暂不创建 |
| Supabase paid custom API domain | 官方列 custom domain 为付费项目 | 可改善地址管理，不能保证跨境 network | 预算不合适，不先购买 |
| 香港 VPS 自建 Supabase | server、backup、运维持续成本 | 更能控制 server 地点；路径仍需实测 | 仅在 managed 失败后评估 |
| 腾讯 CloudBase for Supabase 版 | 官方有 6 个月新用户体验，不能当永久免费 | 国内候选；region、海外访问及兼容性需验证 | 备选，不擅自替换 Supabase |
| 中国大陆／海外双 backend | 两套 Auth、同步、备份、隐私边界 | 可做区域优化，但复杂度最高 | 目前不建议 |

腾讯官方产品页介绍 PostgreSQL、RLS、Auth 和部分 API/SDK 兼容，并列出体验期限。这不是已经证明和 Supabase 完全互换；以后要实际跑 migration、Auth/RLS、export 和海外访问测试。[CloudBase for Supabase](https://cloud.tencent.com/product/tcbs)

自建 Supabase 并非“免费 backend”：官方 full-stack Docker 最低要求为 4 GB RAM、2 cores、40 GB SSD，还需要自己负责升级、backup、TLS 和安全维护。对不熟 backend、预算有限的个人项目，不建议作为第一步。[Docker requirements](https://supabase.com/docs/guides/self-hosting/docker) / [Self-host responsibilities](https://supabase.com/docs/guides/self-hosting)

若日后评估香港 hosting，阿里云官方对其 ICP 流程说明区分 mainland server 与香港／海外 server；香港 hosting 一般不要求走该 mainland ICP filing 流程。这不代表免除所有内容、地图或个人资料责任，也不是 `.hk` 后缀带来的豁免。[Alibaba ICP process](https://help.aliyun.com/en/icp-filing/basic-icp-service/user-guide/icp-filing-application-overview)

## Free-first 的真实限制

| 服务 | 本次核对的免费额度／限制 | 本项目影响 |
| --- | --- | --- |
| Pages 静态站 | 纯静态 requests 免费；Free 每月 500 builds，20,000 files，单文件 25 MiB | 目前 assets 足够放，不需要 R2 |
| Supabase Free | 2 active projects；500 MB DB；1 GB storage；5 GB egress + 5 GB cached egress；50,000 MAU；1 周 inactive 会 pause | 小量私人行程通常较轻；pause 需接受人工恢复，不刷假流量保活 |
| Supabase Auth 默认 SMTP | 非 production 用途，仅发给 team 预授权地址 | 正式 signup/reset password 不能依赖默认 email |
| Resend Free（未来 SMTP 候选） | 3,000 emails/month，100/day | 可小规模测试；不保证到 QQ/163/Gmail 等邮箱的送达率 |
| R2 Standard（暂不需要） | 10 GB-month、1M Class A、10M Class B 免费；egress 免费，超出操作／storage 可收费 | 是 free allowance，不是无条件永远零费用 |

来源：[Pages requests](https://developers.cloudflare.com/pages/functions/routing/)、[Pages limits](https://developers.cloudflare.com/pages/platform/limits/)、[Supabase pricing](https://supabase.com/pricing)、[Supabase SMTP](https://supabase.com/docs/guides/auth/auth-smtp)、[Resend pricing](https://resend.com/pricing)、[R2 pricing](https://developers.cloudflare.com/r2/pricing/)。

原始 8 MB 插画若反复通过 database/storage 服务发送，容易消耗 egress；因此公开图像不放进每次 Auth/API 路径。Domain 的注册／续费仍独立计费，free hosting 不等于 free domain。不启用付费升级、SMS、Enterprise CDN 或新账户。将来需要时先核对 quota、超额行为、是否要求 billing method，并征得具体授权。

## Data、Authentication、Authorization 怎么放？

未来同一 Supabase project 提供三个相关但不同的能力：

1. **Authentication**：Auth 确定“你是谁”；密码交给 Auth 管理，不自行存明文密码。
2. **Data**：PostgreSQL 存账号对应的收藏、trips、days、stops。
3. **Authorization**：grants + RLS 确保用户 A 无法读写用户 B 的行程，不能只在 React 隐藏按钮。

保留 IndexedDB/guest storage 作为离线副本和待同步队列；这不和 backend 冲突。地图／插画／公开景点内容可静态分发；私人资料不进入公开 repository 或 public CDN cache。详细模型见 DATABASE.md。Backend 失联时，guest 浏览和本地编辑仍要可用；不要缓存私人 API 为公共资产。

Login 候选优先 email/password 或 email OTP，具体由送达测试和 UX 决定；不把 Google OAuth 当大陆唯一入口，不在当前阶段引入 SMS 费用或 deferred 的 WeChat integration。supabase.co、SMTP 送达、邮件里的确认 URL 和 password-reset URL 必须分别验证。若 managed endpoint 失败，不能把 custom domain 或 Cloudflare proxy 当未经验证的万能修复。

## 发布前怎样验证？

这是以后获准创建／部署服务时的执行清单，目前没有执行云端测试。

1. 同一实际 build、相同图片／地图版本，在上海至少两家 carrier 测试，覆盖 mobile data 和家庭 Wi-Fi；VPN 关闭。海外选择实际目标地区作 control。
2. 至少三个不同时段、跨数日重复；每项至少 10 次，记录成功率、p50/p95 时间、device/browser/carrier/time，区分 cold cache / warm cache。
3. 分别记录 DNS、TLS、HTML/JS/images、初始地图可操作、API read/write；不要只看 homepage screenshot。
4. Backend 阶段增加 signup、email verification、login、token refresh、save/sync、logout、password reset。测真实 Gmail/Outlook/QQ/163 等邮箱；不收集测试者密码。
5. 模拟 API 超时、offline、Supabase pause 和 email failure，确认有明确反馈，guest 数据不丢、地图不被卡住。
6. 建议准入门槛：测试矩阵无持续 carrier block；核心请求成功率 >=99%（小样本只能筛查，不能作为 SLA）；Auth journey 实际完成；初始地图 p75 <=5 s 为待确认目标。量不够就保留“初步验证”标签。

若失败：先定位 DNS/TLS/asset/API/SMTP 哪一层，再比较区域或 provider；没有实测前不购买所谓加速服务。跨域公开图片未来若放 R2，需要 CORS 保证 Canvas 不被 taint；不要把 private data 和公开插画混成一个 bucket。

## 研究边界

没有任何官方免费方案能保证所有大陆／海外网络永远畅通。当前最稳妥的工程策略是：**公开核心可独立运行、静态资源尽量小、可选账号不阻断浏览、数据可导出／迁移，然后用真实网络选择 backend。** 这次只研究与记录，没有实施 backend 或部署。
