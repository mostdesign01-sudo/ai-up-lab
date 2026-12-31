# AI UP LAB

把 AI 用到你的下一件事里。按任务探索教程、工具、界面范例、模型能力和提示词；每条资源附原文链接。

公开站点：https://mostdesign01-sudo.github.io/ai-up-lab/

## 目录方向

本站从 Grok Bot 用法起步，逐步扩展为跨产品、跨模型的 AI 实践库。目录围绕稳定需求组织；Grok Bot、Cursor、Claude、具体模型版本留在条目的产品名与标签中，不作为一级目录。

| 一级目录 | 路径 | 收录范围 |
| --- | --- | --- |
| 学习与工作流 | `/learn/` | 入门教程、研究方法、创作流程、Agent 协作与自动化实践 |
| 工具与应用 | `/tools/` | 可直接使用的应用、Skill、插件、开源 Agent 与网页工具 |
| 界面与范例 | `/design/` | 网页与交互参考、组件、模板、可给 Agent 使用的界面范例 |
| 模型与能力 | `/models/` | 模型公告、获取方式、能力变化、评测来源与社区展示 |
| 提示词与素材 | `/prompts/` | 任务配方、图像提示词、设计参考与可复用素材 |

任务是全站搜索中的第二层筛选：研究与学习、内容与创作、编程与开发、自动化与协作、业务与运营。HTML、Agent UI、Models 与 Image Prompts 可用 `tasks` 数组明确指定任务（`research`、`create`、`code`、`automate`、`business`），未指定时按类型、标签或模型能力归类。Cases 按分类归入任务。难度仅使用原始标注，同一资源可以进入多个目录。

未来的视觉、语音、视频、实时交互和自主 Agent 内容仍按“读者想完成什么”归档。出现足够多的独立资源后，再增加能力标签或子类，不为单个新品开一个一级栏目。

## 现有内容如何迁移

底层五套数据继续独立保存，现有 id、slug、原文链接和收藏键不变。新的展示层在 `src/lib/directory.ts` 汇总它们，`data/directory.json` 保存人工挑出的跨库归属：

- Cases 按 `kind` 归档：`tool` 与 `news` 进“工具与应用”（被模型页 `relatedCaseIds` 引用的资讯同时进“模型与能力”），`guide`、`playbook`、`showcase` 进“学习与工作流”。`casePrompts` 或分类含 `prompts` / `templates` 的条目同时进“提示词与素材”。新增条目只需填对 `kind`，不再维护工具映射表。
- HTML 中 `tool` 类型进“工具与应用”；演示、交互、组件等进“界面与范例”；`htmlLearning`、`htmlPrompts` 及 `prompt*` 标签补充学习和素材归属。
- Agent UI 进入“界面与范例”。目前条目来自 ThreeUI Community，后续可按来源许可扩展；不要把免费、免登录等当前来源条件推定到未来所有来源。
- Models 进入“模型与能力”；Image Prompts 进入“提示词与素材”。当前图像条目仍明确标注适用模型，目录名称不绑定版本。

`/cases/`、`/html/`、`/agent-ui/`、`/image-prompts/`、`/types/`、`/featured/`、`/latest/` 及所有详情链接继续可用；旧列表页标 `noindex, follow` 并移出 sitemap，公开入口只保留五个目录。详情页面包屑统一为“首页 / 所属目录 / 标题”。“品牌收集”入口在“更多”菜单与页脚。历史收藏仍用 `grok:id` 等键，新目录收藏与旧详情页互通。内部 `paths/`、`combos/` 暂不在公开导航展示，并保留 noindex。

## 本地运行与发布

建议使用 Node.js 22.19+，与工作流的 Node 22 和锁文件中 undici 的最低版本保持一致。

```bash
npm ci
npm run dev
npm run build
npm run preview
```

本地入口为 `http://localhost:4321/ai-up-lab/`。GitHub Pages 的项目路径由 `astro.config.mjs` 的 `base` 决定；改仓库名时同步调整它和 `src/lib/site.ts` 的仓库链接。

`.github/workflows/deploy.yml` 在 PR 上构建检查，在 main 推送后部署。新目录通过静态 HTML 发布，不需要服务器、数据库或访问时调用模型。

### 收录 PR 与链接巡检

- `.github/workflows/auto-merge-catalog.yml` 在 PR 的 Pages 构建成功后及每 6 小时运行。只处理仓库所有者在同仓库发起、目标为 main、创建不超过 3 天、无 `catalog-hold` 的 ready PR。只允许六个 `data/{cases,html-items,agent-ui,models,image-prompts,changelog}.json` 文件和 `public/previews/` 直属的 WebP、PNG、JPEG 普通图片文件。按 PR 编号从小到大，固定提交并逐个合并构建。冲突或构建失败会回退该项、标记 hold 并留言。推送前复查资格，已合并批次有变则中止。
- 清理积压时，先人工核对内容并把需要放行的草稿转为 ready。手动运行 **Auto-merge catalog PRs**，按需勾选 `include_held`（默认关闭），或调整 `max_age_days`（默认 3，按创建时间算 1–365 整天的时长）。二者独立，永远跳过草稿。运行会将符合条件的整批改动推送至 main 并启动 Pages 部署。离线验证用 `node --test scripts/catalog-policy.test.mjs`。
- **Weekly link check** 每周日 UTC 03:17 或手动独立构建并扫描 `dist/`，在本地站点根下挂载 `/ai-up-lab/`。查看 Actions 摘要或下载 `link-report`。重试、缓存和防爬域名豁免见 `.lychee.toml`。该工作流只读仓库，不触发部署。

分享与订阅：
- 构建后 `scripts/build-og.mjs` 为每个有本地截图的详情页生成 1200×630 分享卡（`dist/og/<目录>/<slug>.jpg`），`og:image` 指向它；没有截图的页面沿用 `public/og.png`。
- `/rss.xml` 列出全站最新 60 条。
- 访问统计默认关闭。在仓库 Settings → Secrets and variables → Actions → Variables 新建 `CF_BEACON_TOKEN`（Cloudflare Web Analytics 的站点 token）后，下次部署会自动接入。

## 日常编辑

数据与页面分离。每次新增或修订：

1. 选择数据文件：`data/cases.json`、`data/html-items.json`、`data/agent-ui.json`、`data/models.json` 或 `data/image-prompts.json`。
2. 核对原文、获取方式和重要边界。新增的是工具、教程、模型、组件还是提示词？不要把一般资讯塞进教程库。
3. Cases 填 `kind`（tool / guide / playbook / news / showcase），标题不写类型前缀。`qualityNote` 只写读者需要的收录理由与边界；HTTP 状态、star、item 编号、截图方式写进 `verifyLog`。两者都有构建检查。
4. 维护 `meta.updatedAt`、`meta.version`、`meta.count` 和条目日期。日期表示整理时间，不是实测证明。
5. Cases / HTML / Agent UI 要写成对的 `hook` / `hookEn`：一句话说读者能做什么。中文最多 36 字、英文最多 90 字，不放抓取日志、HTTP 状态、互动数字或日期；缺失或格式错误会阻断构建。
6. 必要时更新 `data/directory.json` 的跨库归属。不同来源讲同一个资源时，优先补充已有条目的来源与步骤，避免重复收录。
7. 有界面的条目用真实截图：`public/previews/{id}.webp`；分类插画仅作缺图回退，不能当产品实拍。缺图时可用：
   - `node scripts/capture-case-previews.mjs --write`（或 `--unique` / `--only=id1,id2` / `--force`）抓来源页实拍；
   - `node scripts/generate-case-covers.mjs --write` 为仍缺图的 Case 生成互不重复的条目封面，并刷新 `public/covers/case-*.webp` 回退图。不要再共用粘土风分类插画充数。
8. 更新 `data/changelog.json` 的中英说明，运行 `npm run build` 并检查受影响的页面。

字段说明见 `data/schema.md`、`data/html-schema.md`、`data/agent-ui-schema.md`、`data/models-schema.md`、`data/image-prompts-schema.md`。

### 精选教程的最低内容

优先加厚精选条目，不要求每个薄目录卡都写成教程。向外分享的落地页应说明：是什么、适合谁、准备条件、操作步骤、预期结果、限制和真实来源。Cases 使用可选 `landing` 字段。没有实际运行过，不能写“实测通过”；作者声称与官方声称必须清楚归因。

## AIHOT 借用方向与推进顺序

已对照 [KKKKhazix/AIHOT](https://github.com/KKKKhazix/AIHOT) 的公开架构、提示词、精选评测和接口。当前改版没有引入其代码依赖，也没有同步其线上内容。

1. **本轮已实现：** 读者向目录、五库全站搜索、任务和难度筛选、每页渐进展示、短简介与分类封面、现有内容与收藏兼容、Agent 可读目录和 sitemap。
2. **下一轮：** 人工选 10–20 条精选补齐步骤与边界；补充实际产品标签、任务标签和核验记录。先明确“来源已核对”和“操作实测”的独立字段，不能用模型评分代替。
3. **候选池试点：** 借鉴 AIHOT 的采集 → 去重 → 摘要草稿 → 编辑核验流程，从自行选定的官方 RSS、GitHub Releases 和公开文档开始；候选不直接进入公开目录。暂不需要整个 PostgreSQL / worker 架构。
4. **校准：** 用人工标注的该收／不该收样本比较漏收和误收，再决定评分提示词与门槛。AIHOT 的注意力评分不等于本站的实用性与核验结果。
5. **规模增长后：** 再评估后台、事件归组、预算熔断与完整 AIHOT 自托管；不要先为几百条静态资源迁移整个服务栈。

AIHOT 的代码是 MIT；复制代码或实质部分时保留对应版权和许可，不能沿用它的名称与 Logo。线上服务另受 [使用规则](https://aihot.news/terms) 约束，公开镜像、批量公开再分发、对外商业产品等需书面授权；匿名免 Key 不等于允许公开转载。自己的采集也应遵循各原始来源的许可。

## 读取与检索

首页采用每周精选：一条主推（每周一更换），右侧为提示词 / AIGC 创意轨，再接两条最新更新、五个目录和入门教程。搜索收在“更多”菜单中，支持键盘、Esc 关闭和点击外部关闭，禁用 JavaScript 时仍可展开。

`data/home-picks.json` 的 `issues` 是按周排列的主推排期，每期写 `week`（ISO 周，按北京时间，如 `2026-W43`）、原始收藏键、展示目录、短标题、推荐理由，可选 `art`（专属插画的路径与尺寸）。每次构建取“周次不晚于本周”的最新一期；周一凌晨（北京时间 00:05）有一次定时构建兜底换期。排期用完时首页继续显示上一期，构建日志会提醒补排期，但不阻断构建。未到期的排期不会出现在页面上；往期在 `/picks/` 归档。

排期规则：按学习、工具、界面、模型、提示词轮换目录，提前排 3–4 周；只选内容完整、来源已核对的条目。条目必须已收录，展示目录须属于条目实际归属，标题和理由必须中英成对，周次升序不重复，`art` 指向的文件必须存在；错误配置会阻断构建。收录时间和热度不能代替内容质量。用 `HOME_WEEK=2026-W44 npm run build` 可以预览某一周的首页。

`titles` 只缩短首页标题，详情原文保留。

`data/topics.json` 管理热门专题，每个专题生成 `/topics/<id>/` 页面和一张 2×2 拼图分享卡。标了 `hot` 的专题还会在首页精选下方显示横幅、在顶部导航加一个带圆点的入口。专题成员由数据自动推导：Cases 的标题或摘要命中 `match.pattern`；或者是 `match.kinds` 里的类型（目前是 playbook），并且带例行、多 Bot 或审批之一。`match.exclude` 用来剔除误中的条目。`start` 是手选的 4 篇入门（必须属于专题，且都有截图），`also` 是手选的同类助手。新收录的条目命中规则就会自动进专题，不用改页面。换热门时，把 `hot` 移到新专题上即可。

`data/home-creative.json` 管理右侧创意轨：提示词画廊、动效演示与 AIGC 创作素材。每条需已收录、带预览图，并标注 `gallery` / `motion` / `video` / `prompt` 之一；标题与理由中英成对。不写点赞、浏览等互动数字，预览用站内 WebP（可加轻微动效），不假装成站外热门排行。

有 `art` 的一期显示专属概念插画，统一沿用现有紫色、等距 3D、浅底的画风，不表示产品实拍或操作实测；没有 `art` 时显示该条目的真实预览截图，放在统一的编辑框里。创意轨和最新条目使用原有真实预览，缺图时不可进入创意轨。最新更新按数据时间排序并排除当期主推与创意轨条目，具体条目可以与设计稿示例不同。Phosphor 标准图标的许可随站点放在 `public/licenses/phosphor-icons.txt`。

默认采用浅色编辑视觉，保留用户已选择的深浅主题。桌面端单行导航，手机端两行导航，收藏入口移入“更多”，GitHub Star 入口保留在页面底部。内容与任务分类更完整后，再评估侧栏工作台；当前不新增空栏目。选定设计与实现的对照记录见 `design-qa.md`。

学习、工具、界面目录按最近更新时间排序，先展示 24 条，点击后继续展开。禁用 JavaScript 时可阅读这些目录的全部静态条目。模型页继续保留模型专用卡片。

`/prompts/` 用图像瀑布流展示提示词与素材，支持按模型和标签筛选，在精选和最新排序之间切换。点击卡片打开页内灯箱，复制当前带 `?item=` 的地址可分享所选资源，按 Esc 关闭。禁用 JavaScript 时卡片直接链接到详情页。

`/search/` 同时搜索五套内容，支持多关键词、目录、任务、难度、内容形式和排序，标题匹配优先，入口位于“更多”菜单。URL 中保留筛选，兼容已有 `?lib=grok`、`?lib=html` 等入口；旧分类页的筛选链接转到全站搜索并保留目录范围。首屏包含最新 24 条静态卡片。翻页或筛选时按需读取 `/search-index.json`。输入关键词后才启动 `search-worker.js`，由 Pagefind 分片查询五库中英文字段，按结果 ID 关联已有卡片。中文按连续字匹配，多个词取交集。禁用 JavaScript 时可阅读前 24 条或进入各分类页浏览。

全文检索验收请用 `npm run build` 与 `npm run preview`。构建时 Astro 将结构化源暂存于 `.astro/`，`scripts/build-pagefind.mjs` 消费后移除，只为公开详情生成索引。升级 Pagefind 时需复查分片签名与 ID 映射。构建验证同时检查分片完整性、资源总数和首屏卡片。

`/catalog.json` 提供统一目录摘要、原文链接和归属，`/llms.txt` 说明 Agent 入口；原有五套 JSON 下载路径继续保留。`/sitemap.xml` 只列公开目录与详情，不包含内部运营路径、搜索或收藏。

## 品牌与界面规范

`/brand/` 是 AI UP LAB 的站内规范页，入口位于“更多”与页脚。包含品牌原则、Logo、安全留白、深浅主题、字体与间距、真实组件示例、页面结构、AI 工作说明与可下载素材。

- `src/lib/design-system.ts` 管理共用色彩与基础参数。`BaseLayout.astro` 注入同源设计变量，`editorial.css` 将它们映射到现有界面；更新色板不应仅修改说明页。
- `src/lib/brand.ts` 管理 Logo 的轮廓和 45% 中心三角形，供网页组件与下载的深浅 SVG 共用。静态 favicon 应保持相同形状。
- `/brand/tokens.json` 和 `/brand/tokens.css` 提供可供 AI 与开发者读取的参数，`/brand/ai-guide.md` 提供中英工作说明；JSON 使用本站语义参数格式，不声称是 DTCG 标准文件。
- 指南中的对比度、触控尺寸与状态覆盖是实施目标，不代表整站已通过完整无障碍认证。新页面需检查双语、深浅主题、键盘、移动布局与保存状态。

原版参考：[Tmall Design](https://tmall-design.com/) 及其 [Design Wiki 方法文章](https://tmall-design.com/#blog/building-design-wiki-for-aigui)。借鉴规则、结构化映射与代码关联的方法，不复制天猫品牌或电商参数。

`src/lib/design-knowledge.ts` 维护 10 项双语规范，生成 `/brand/guides/<id>/`、`/brand/rules/<id>.md` 与 `/brand/knowledge.json`。覆盖基础、布局、素材动效、按钮、卡片、导航、反馈、页面模式、AI 协作和验收。示例复用真实资源和组件；AI 工作说明工具按任务整理规则，在本地运行，不调用 AI 或提交输入。本站提供静态上下文文件，不提供 MCP 服务。

规范页视觉参考 Tmall Design 的侧边目录、留白与开放组件展示。`BrandDesignShowcase.astro` 展示真实字体、语义色板与按钮；首页玻璃雕塑是原创概念主视觉，不替代标准 Logo。`public/brand/design-sculpture.webp` 由生成素材压缩为约 69 KB 的静态图片，不引入视频下载或新增运行依赖。
