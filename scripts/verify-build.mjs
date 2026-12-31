import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { LOG_PATTERN, SUMMARY_LOG_PATTERN } from "./quality-note-rules.mjs";

const dataset = JSON.parse(await readFile(new URL("../data/cases.json", import.meta.url), "utf8"));
const htmlDataset = JSON.parse(await readFile(new URL("../data/html-items.json", import.meta.url), "utf8"));
const agentUiDataset = JSON.parse(await readFile(new URL("../data/agent-ui.json", import.meta.url), "utf8"));
const changelog = JSON.parse(await readFile(new URL("../data/changelog.json", import.meta.url), "utf8"));
const pathsDataset = JSON.parse(await readFile(new URL("../data/paths.json", import.meta.url), "utf8"));
const combosDataset = JSON.parse(await readFile(new URL("../data/combos.json", import.meta.url), "utf8"));
const modelsDataset = JSON.parse(await readFile(new URL("../data/models.json", import.meta.url), "utf8"));
const imagePromptsDataset = JSON.parse(await readFile(new URL("../data/image-prompts.json", import.meta.url), "utf8"));

const requiredPages = [
  "index.html",
  "learn/index.html",
  "tools/index.html",
  "design/index.html",
  "prompts/index.html",
  "about/index.html",
  "catalog.json",
  "llms.txt",
  "sitemap.xml",
  "rss.xml",
  "cases/index.html",
  "featured/index.html",
  "latest/index.html",
  "types/index.html",
  "docs/index.html",
  "changelog/index.html",
  "search/index.html",
  "search-index.json",
  "search-worker.js",
  "pagefind/pagefind.js",
  "pagefind/pagefind-worker.js",
  "pagefind/pagefind-entry.json",
  "favorites/index.html",
  "data.json",
  "html-items.json",
  "agent-ui.json",
  "html/index.html",
  "html/featured/index.html",
  "html/latest/index.html",
  "html/types/index.html",
  "agent-ui/index.html",
  "agent-ui/featured/index.html",
  "agent-ui/latest/index.html",
  "agent-ui/types/index.html",
  "404.html",
  "paths/index.html",
  "combos/index.html",
  "models/index.html",
  "models.json",
  "image-prompts/index.html",
  "image-prompts.json",
  "brand-collection/index.html",
  "brand-collection/references/index.html",
  "brand-collection/dewu/index.html",
  "brand-collection/ai-up-lab/index.html",
  "brand-collection/joma/index.html",
  "brand-collection/joma/visual-audit/index.html",
  "brand-collection/joma/china-ecommerce/index.html",
];

const missing = [];

for (const page of requiredPages) {
  if (!existsSync(new URL(`../dist/${page}`, import.meta.url))) {
    missing.push(page);
  }
}

const categories = [...new Set(dataset.cases.flatMap((item) => item.categories))];

for (const item of dataset.cases) {
  const path = `cases/${item.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

for (const category of categories) {
  const path = `types/${category}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

const htmlTypes = [...new Set(htmlDataset.items.flatMap((item) => item.types))];

for (const item of htmlDataset.items) {
  const path = `html/${item.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

for (const type of htmlTypes) {
  const path = `html/types/${type}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

if (dataset.cases.length !== dataset.meta.count) {
  console.error(`cases.json meta.count ${dataset.meta.count} does not match items ${dataset.cases.length}`);
  process.exit(1);
}

if (dataset.cases.length < 20) {
  console.error(`Expected at least 20 cases, found ${dataset.cases.length}`);
  process.exit(1);
}

if (htmlDataset.items.length !== htmlDataset.meta.count) {
  console.error(`html-items.json meta.count ${htmlDataset.meta.count} does not match items ${htmlDataset.items.length}`);
  process.exit(1);
}

if (htmlDataset.items.length < 8) {
  console.error(`Expected at least 8 HTML items, found ${htmlDataset.items.length}`);
  process.exit(1);
}

const agentUiTypes = [...new Set(agentUiDataset.items.flatMap((item) => item.types))];

for (const item of agentUiDataset.items) {
  const path = `agent-ui/${item.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

for (const type of agentUiTypes) {
  const path = `agent-ui/types/${type}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

if (agentUiDataset.items.length !== agentUiDataset.meta.count) {
  console.error(`agent-ui.json meta.count ${agentUiDataset.meta.count} does not match items ${agentUiDataset.items.length}`);
  process.exit(1);
}

if (agentUiDataset.items.length < 10) {
  console.error(`Expected at least 10 Agent UI items, found ${agentUiDataset.items.length}`);
  process.exit(1);
}

if (pathsDataset.paths.length !== pathsDataset.meta.count) {
  console.error(`paths.json meta.count ${pathsDataset.meta.count} does not match items ${pathsDataset.paths.length}`);
  process.exit(1);
}

if (pathsDataset.paths.length !== 5) {
  console.error(`Expected exactly 5 playbooks, found ${pathsDataset.paths.length}`);
  process.exit(1);
}

if (combosDataset.combos.length !== combosDataset.meta.count) {
  console.error(`combos.json meta.count ${combosDataset.meta.count} does not match items ${combosDataset.combos.length}`);
  process.exit(1);
}

if (combosDataset.combos.length < 3 || combosDataset.combos.length > 5) {
  console.error(`Expected 3–5 combos, found ${combosDataset.combos.length}`);
  process.exit(1);
}

if (modelsDataset.models.length !== modelsDataset.meta.count) {
  console.error(`models.json meta.count ${modelsDataset.meta.count} does not match items ${modelsDataset.models.length}`);
  process.exit(1);
}

if (modelsDataset.models.length < 1) {
  console.error("Expected at least 1 model in models.json.");
  process.exit(1);
}

if (imagePromptsDataset.items.length !== imagePromptsDataset.meta.count) {
  console.error(
    `image-prompts.json meta.count ${imagePromptsDataset.meta.count} does not match items ${imagePromptsDataset.items.length}`,
  );
  process.exit(1);
}

if (imagePromptsDataset.items.length < 1) {
  console.error("Expected at least 1 item in image-prompts.json.");
  process.exit(1);
}

const caseIds = new Set(dataset.cases.map((item) => item.id));
const htmlIds = new Set(htmlDataset.items.map((item) => item.id));
const agentUiIds = new Set(agentUiDataset.items.map((item) => item.id));

for (const path of pathsDataset.paths) {
  const page = `paths/${path.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${page}`, import.meta.url))) {
    missing.push(page);
  }
  for (const id of path.relatedCaseIds ?? []) {
    if (!caseIds.has(id)) missing.push(`paths.json relatedCaseId not found: ${path.id} → ${id}`);
  }
  for (const id of path.relatedHtmlIds ?? []) {
    if (!htmlIds.has(id)) missing.push(`paths.json relatedHtmlId not found: ${path.id} → ${id}`);
  }
  for (const id of path.relatedAgentUiIds ?? []) {
    if (!agentUiIds.has(id)) missing.push(`paths.json relatedAgentUiId not found: ${path.id} → ${id}`);
  }
}

for (const combo of combosDataset.combos) {
  const page = `combos/${combo.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${page}`, import.meta.url))) {
    missing.push(page);
  }
  if (!htmlIds.has(combo.htmlId)) missing.push(`combos.json htmlId not found: ${combo.id} → ${combo.htmlId}`);
  if (!agentUiIds.has(combo.agentUiId)) missing.push(`combos.json agentUiId not found: ${combo.id} → ${combo.agentUiId}`);
  if (!caseIds.has(combo.caseId)) missing.push(`combos.json caseId not found: ${combo.id} → ${combo.caseId}`);
}

for (const model of modelsDataset.models) {
  const page = `models/${model.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${page}`, import.meta.url))) {
    missing.push(page);
  }
  if (!(model.sources ?? []).some((source) => source.kind === "official")) {
    missing.push(`models.json ${model.id} needs at least one official source`);
  }
  for (const id of model.relatedCaseIds ?? []) {
    if (!caseIds.has(id)) missing.push(`models.json relatedCaseId not found: ${model.id} → ${id}`);
  }
  for (const id of model.relatedModelIds ?? []) {
    if (id === model.id || !modelsDataset.models.some((other) => other.id === id)) {
      missing.push(`models.json relatedModelId not found: ${model.id} → ${id}`);
    }
  }
}

const modelIds = new Set(modelsDataset.models.map((item) => item.id));
for (const item of imagePromptsDataset.items) {
  const page = `image-prompts/${item.slug}/index.html`;
  if (!existsSync(new URL(`../dist/${page}`, import.meta.url))) {
    missing.push(page);
  }
  if (!/^https?:\/\//.test(item.sourceUrl ?? "")) {
    missing.push(`image-prompts.json ${item.id} sourceUrl must be an absolute public URL`);
  }
  for (const id of item.relatedModelIds ?? []) {
    if (!modelIds.has(id)) missing.push(`image-prompts.json relatedModelId not found: ${item.id} → ${id}`);
  }
}

const previewItems = [
  ...dataset.cases.map((item) => ({ lib: "grok", ...item })),
  ...htmlDataset.items.map((item) => ({ lib: "html", ...item })),
  ...agentUiDataset.items.map((item) => ({ lib: "agent-ui", ...item })),
  ...modelsDataset.models.map((item) => ({ lib: "models", ...item })),
  ...imagePromptsDataset.items.map((item) => ({ lib: "image-prompts", ...item })),
];

// Curator `stars` is optional; when present it must be an integer 1–5.
for (const item of previewItems) {
  if (item.stars === undefined) continue;
  if (!Number.isInteger(item.stars) || item.stars < 1 || item.stars > 5) {
    missing.push(`stars for ${item.lib}:${item.id} must be an integer 1–5, got ${JSON.stringify(item.stars)}`);
  }
}

const starred = previewItems.filter((item) => Number.isInteger(item.stars));
if (starred.length === 0) {
  console.error("Expected at least one item with curator stars.");
  process.exit(1);
}

for (const item of previewItems) {
  if (!item.previewImage) continue;
  if (!item.previewImage.startsWith("/previews/")) {
    missing.push(`previewImage for ${item.lib}:${item.id} should be /previews/…, got ${item.previewImage}`);
    continue;
  }
  const file = item.previewImage.replace(/^\//, "");
  if (!existsSync(new URL(`../dist/${file}`, import.meta.url))) {
    missing.push(`dist/${file}`);
  }
}

const noteDates = [...new Set(changelog.notes.map((note) => note.date))];
for (const date of noteDates) {
  const path = `d/${date}/index.html`;
  if (!existsSync(new URL(`../dist/${path}`, import.meta.url))) {
    missing.push(path);
  }
}

for (const path of pathsDataset.paths) {
  if (!path.run?.desk || !path.run?.targetHint || !path.run?.briefTemplate) {
    console.error(`paths.json ${path.id} is missing run.desk / run.targetHint / run.briefTemplate.`);
    process.exit(1);
  }
}

const runSampleSlugs = ["daily-to-draft", "marketing-desk-draft-only"];
for (const slug of runSampleSlugs) {
  const page = await readFile(new URL(`../dist/paths/${slug}/index.html`, import.meta.url), "utf8");
  if (!page.includes("开跑") || !page.includes("data-path-brief") || !page.includes("data-path-copy")) {
    console.error(`paths/${slug}/ is missing the 开跑 control (开跑 / data-path-brief / data-path-copy).`);
    process.exit(1);
  }
  if (!page.includes("【开跑 brief") || !page.includes("丢给 AIUP营销Lead")) {
    console.error(`paths/${slug}/ is missing a filled marketing-desk brief.`);
    process.exit(1);
  }
}

{
  const sample = starred[0];
  const dir = sample.lib === "grok" ? "cases" : sample.lib;
  const page = await readFile(new URL(`../dist/${dir}/${sample.slug}/index.html`, import.meta.url), "utf8");
  if (!page.includes(`data-stars="${sample.stars}"`) || !page.includes(`data-fav-key="${sample.lib}:${sample.id}"`)) {
    console.error(`${dir}/${sample.slug}/ is missing the curator stars badge or the ☆ favorite toggle.`);
    process.exit(1);
  }
}

const favorites = await readFile(new URL("../dist/favorites/index.html", import.meta.url), "utf8");
if (!favorites.includes("我的收藏") || !favorites.includes("data-fav-item=") || !favorites.includes("data-fav-clear")) {
  console.error("favorites/ is missing the 我的收藏 shell (data-fav-item / data-fav-clear).");
  process.exit(1);
}

const home = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
if (!home.includes("最近更新") || !home.includes("directory-home")) {
  console.error("Homepage is missing the plaza digest shell (今日看点 / home-plaza / home-pill).");
  process.exit(1);
}

if (/paths\/|combos\//.test(home) || home.includes("本周可抄") || home.includes("plaza-paths-strip")) {
  console.error("Homepage still exposes internal paths/ or combos/ (playbooks strip or links).");
  process.exit(1);
}

async function assertNoindex(rel) {
  const page = await readFile(new URL(`../dist/${rel}`, import.meta.url), "utf8");
  if (!page.includes('name="robots" content="noindex, nofollow"')) {
    console.error(`${rel} is missing <meta name="robots" content="noindex, nofollow">.`);
    process.exit(1);
  }
}

await assertNoindex("paths/index.html");
for (const path of pathsDataset.paths) {
  await assertNoindex(`paths/${path.slug}/index.html`);
}
await assertNoindex("combos/index.html");
for (const combo of combosDataset.combos) {
  await assertNoindex(`combos/${combo.slug}/index.html`);
}

if (!home.includes("models/") || !home.includes("模型与能力")) {
  console.error("Homepage is missing the Models rail link (models/ / 最新模型).");
  process.exit(1);
}

const modelsIndex = await readFile(new URL("../dist/models/index.html", import.meta.url), "utf8");
if (!modelsIndex.includes("models/gpt-6-astra/") || !modelsIndex.includes("GPT-6 Astra")) {
  console.error("models/ is missing the GPT-6 Astra card.");
  process.exit(1);
}

if (!home.includes("prompts/") || !home.includes("提示词与素材")) {
  console.error("Homepage is missing the Image 2.5 prompts rail link (image-prompts/ / Image 2.5 提示词).");
  process.exit(1);
}

const imagePromptsIndex = await readFile(new URL("../dist/image-prompts/index.html", import.meta.url), "utf8");
if (
  !imagePromptsIndex.includes("image-prompts/dsxzai-image-25-gallery/") ||
  !imagePromptsIndex.includes("img.dsxzai.com")
) {
  console.error("image-prompts/ is missing the dsxzai gallery card.");
  process.exit(1);
}
if (
  !imagePromptsIndex.includes("prompt-board-masonry") ||
  !imagePromptsIndex.includes("GPT Image 2.5") ||
  !imagePromptsIndex.includes("精选") ||
  !imagePromptsIndex.includes("最新") ||
  !imagePromptsIndex.includes("画廊") ||
  imagePromptsIndex.includes("最热")
) {
  console.error("image-prompts/ gallery is missing model tabs, featured/newest sort, or a real tag, or it shows 最热.");
  process.exit(1);
}
if (
  !imagePromptsIndex.includes("prompt-sheet") ||
  !imagePromptsIndex.includes("提示词待补充") ||
  !imagePromptsIndex.includes("相似作品") ||
  !imagePromptsIndex.includes("做同款") ||
  !imagePromptsIndex.includes("/tools/")
) {
  console.error("image-prompts/ lightbox is missing the sheet, the missing-prompt note, related works, or the 做同款 hook.");
  process.exit(1);
}

const promptsIndex = await readFile(new URL("../dist/prompts/index.html", import.meta.url), "utf8");
if (
  !promptsIndex.includes("prompt-board-masonry") ||
  !promptsIndex.includes("html/meigen/") ||
  !promptsIndex.includes("image-prompts/dsxzai-image-25-gallery/") ||
  !promptsIndex.includes("loading=\"lazy\"") ||
  promptsIndex.includes("最热")
) {
  console.error("prompts/ gallery is missing prompt-library cards or shows a popularity sort.");
  process.exit(1);
}
if (
  !promptsIndex.includes("prompt-sheet") ||
  !promptsIndex.includes("提示词待补充") ||
  !promptsIndex.includes("相似作品") ||
  !promptsIndex.includes("做同款") ||
  !promptsIndex.includes("/tools/")
) {
  console.error("prompts/ lightbox is missing the sheet, the missing-prompt note, related works, or the 做同款 hook.");
  process.exit(1);
}

{
  const page = await readFile(new URL("../dist/image-prompts/dsxzai-image-25-gallery/index.html", import.meta.url), "utf8");
  if (
    !page.includes("https://img.dsxzai.com/") ||
    !page.includes("https://x.com/dashiAIxz/status/2099390242197565492") ||
    !page.includes('data-fav-key="image-prompts:dsxzai-image-25-gallery"')
  ) {
    console.error("image-prompts/dsxzai-image-25-gallery/ is missing the gallery link, the X source post, or the ☆ toggle.");
    process.exit(1);
  }
}

{
  const linked = modelsDataset.models.find((model) => (model.relatedModelIds ?? []).length > 0);
  if (linked) {
    const page = await readFile(new URL(`../dist/models/${linked.slug}/index.html`, import.meta.url), "utf8");
    const target = modelsDataset.models.find((model) => model.id === linked.relatedModelIds[0]);
    if (!page.includes("同板相关") || !page.includes(`models/${target.slug}/`)) {
      console.error(`models/${linked.slug}/ is missing the 同板相关 section linking to models/${target.slug}/.`);
      process.exit(1);
    }
  }
}

if (!home.includes("本周精选") || !home.includes("editorial-feature")) {
  console.error("Homepage is missing the editorial feature.");
  process.exit(1);
}

if (!home.includes("新手从这里开始") || !home.replaceAll("&#38;", "&").replaceAll("&amp;", "&").includes("search/?section=learn&difficulty=starter")) {
  console.error("Homepage is missing the starter row link to search/?section=learn&difficulty=starter.");
  process.exit(1);
}

if (!home.includes("按任务探索")) {
  console.error("Homepage meta/OG is missing task-based positioning.");
  process.exit(1);
}

// GitHub star CTA for this repo: home rail card + header pill / footer line on a regular page.
const repoUrl = `https://github.com/${process.env.GITHUB_REPOSITORY || "mostdesign01-sudo/ai-up-lab"}`;
if (!home.includes("给本项目点个 Star") || !home.includes("gh-star-rail") || !home.includes(repoUrl)) {
  console.error("Homepage is missing the GitHub star CTA (给本项目点个 Star / gh-star-rail → repo URL).");
  process.exit(1);
}
if (!favorites.includes("gh-star-pill") || !favorites.includes("gh-star-line") || !favorites.includes(repoUrl)) {
  console.error("Site chrome is missing the GitHub star pill (header) or line (footer).");
  process.exit(1);
}

const errandPage = await readFile(new URL("../dist/cases/errand-opensource/index.html", import.meta.url), "utf8");
const errandChecks = [
  "它是什么",
  "怎么试",
  "对照",
  "边界",
  "https://runerrand.dev/",
  "https://github.com/runta-dev/errand",
  "https://news.ycombinator.com/item?id=49803044",
  "https://runta.com/blog/building-errand-in-one-week/",
  "/previews/errand-opensource.webp",
];
for (const needle of errandChecks) {
  if (!errandPage.includes(needle)) {
    console.error(`cases/errand-opensource/ is missing landing content: ${needle}`);
    process.exit(1);
  }
}
if (errandPage.includes("把跑通的步骤存成 Skill") || errandPage.includes("再上 Routine")) {
  console.error("cases/errand-opensource/ still renders the generic Skill / Routine start path.");
  process.exit(1);
}

if (missing.length) {
  console.error("Missing build outputs:\n" + missing.join("\n"));
  process.exit(1);
}

{
  const hookNoise = /HTTP|gh api|Algolia|\d\s*pts\b|\bpts\b|★|撰写时|item \d|\d{4}-\d\d-\d\d/;
  const hookBad = [];
  const lintHooks = (label, items) => {
    const absent = [];
    const bad = [];
    for (const item of items) {
      const hasHook = item.hook !== undefined || item.hookEn !== undefined;
      if (!hasHook) {
        absent.push(item.id);
        continue;
      }
      const zh = typeof item.hook === "string" ? item.hook : "";
      const en = typeof item.hookEn === "string" ? item.hookEn : "";
      const reasons = [];
      if (!zh || !en) reasons.push("pair");
      if ([...zh].length > 36) reasons.push(`zh ${[...zh].length}`);
      if (en.length > 90) reasons.push(`en ${en.length}`);
      if (!/[。！]$/.test(zh)) reasons.push("zh ending");
      if (!/[.!]$/.test(en)) reasons.push("en ending");
      if (hookNoise.test(zh + en)) reasons.push("banned token");
      if (reasons.length) bad.push(`${item.id} (${reasons.join(", ")})`);
    }
    if (absent.length) {
      hookBad.push(...absent.map(id => `${label}/${id} (missing hook pair)`));
      console.error(`hook lint: ${label} ${absent.length} without a hook: ${absent.join(", ")}`);
    }
    if (bad.length) {
      hookBad.push(...bad.map((line) => `${label}/${line}`));
      console.error(`hook lint: ${label} ${bad.length} format violation(s): ${bad.join("; ")}`);
    } else {
      console.log(`hook lint: ${label} ${items.length} items, ${absent.length} missing, 0 format violations.`);
    }
  };
  lintHooks("cases", dataset.cases);
  lintHooks("html", htmlDataset.items);
  lintHooks("agent-ui", agentUiDataset.items);
  if (hookBad.length) process.exit(1);
}

{
  // Weekly editor's pick: art files exist, and the archive never shows a queued future issue.
  const picks = JSON.parse(await readFile(new URL("../data/home-picks.json", import.meta.url), "utf8"));
  const shanghai = new Date(Date.now() + 8 * 3600e3);
  const day = new Date(Date.UTC(shanghai.getUTCFullYear(), shanghai.getUTCMonth(), shanghai.getUTCDate()));
  day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
  const isoWeek = `${day.getUTCFullYear()}-W${String(Math.ceil(((day - Date.UTC(day.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, "0")}`;
  const thisWeek = process.env.HOME_WEEK ?? isoWeek;
  const archive = await readFile(new URL("../dist/picks/index.html", import.meta.url), "utf8");
  for (const issue of picks.issues) {
    if (issue.art && !existsSync(new URL(`../public${issue.art.src}`, import.meta.url))) throw new Error(`Weekly pick art is missing: ${issue.week} ${issue.art.src}`);
    const shownTitle = issue.title.en.replaceAll("&", "&amp;");
    if (issue.week > thisWeek && archive.includes(shownTitle)) throw new Error(`Weekly picks archive shows a queued issue early: ${issue.week}`);
  }
  const queued = picks.issues.filter(issue => issue.week > thisWeek).length;
  console.log(`Weekly picks verified: ${picks.issues.length} issues, ${queued} queued after ${thisWeek}, art present, no early reveals.`);
}

{
  // Each detail page shares its own card; every og:image must exist, and the feed must list real pages.
  const sectionsWithCards = [["cases", dataset.cases], ["html", htmlDataset.items], ["agent-ui", agentUiDataset.items], ["models", modelsDataset.models], ["image-prompts", imagePromptsDataset.items]];
  let cards = 0;
  for (const [section, items] of sectionsWithCards) {
    for (const item of items) {
      const html = await readFile(new URL(`../dist/${section}/${item.slug}/index.html`, import.meta.url), "utf8");
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      if (!image) throw new Error(`Detail page has no og:image: ${section}/${item.slug}`);
      const local = new URL(image).pathname.replace(/^\/ai-up-lab\//, "");
      if (!existsSync(new URL(`../dist/${local}`, import.meta.url))) throw new Error(`Share card is missing: ${section}/${item.slug} -> ${local}`);
      if (local.startsWith("og/")) cards++;
    }
  }
  const rss = await readFile(new URL("../dist/rss.xml", import.meta.url), "utf8");
  const links = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].slice(1).map(m => new URL(m[1]).pathname.replace(/^\/ai-up-lab\//, ""));
  if (links.length < 20) throw new Error(`RSS feed lists only ${links.length} items`);
  for (const link of links) if (!existsSync(new URL(`../dist/${link}index.html`, import.meta.url))) throw new Error(`RSS item points to a missing page: ${link}`);
  console.log(`Share cards verified: ${cards} detail pages use their own card; RSS lists ${links.length} live pages.`);
}

{
  // Hot topics: each has a page and a share card; the hot one is linked from the homepage band.
  const { topics } = JSON.parse(await readFile(new URL("../data/topics.json", import.meta.url), "utf8"));
  const home = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  for (const topic of topics) {
    if (!existsSync(new URL(`../dist/topics/${topic.id}/index.html`, import.meta.url))) throw new Error(`Topic page is missing: ${topic.id}`);
    if (!existsSync(new URL(`../dist/og/topics/${topic.id}.jpg`, import.meta.url))) throw new Error(`Topic share card is missing: ${topic.id} (needs four start entries with screenshots)`);
    if (topic.hot && !home.includes(`topics/${topic.id}/`)) throw new Error(`Homepage does not link the hot topic: ${topic.id}`);
  }
  console.log(`Topics verified: ${topics.length} topic page(s) with share cards; hot topic linked from the homepage.`);
}

{
  // A case's kind decides its directory; titles no longer carry the type prefix.
  const kinds = new Set(["tool", "guide", "playbook", "news", "showcase"]);
  const kindBad = dataset.cases.filter(item => !kinds.has(item.kind)).map(item => `${item.id} (${item.kind ?? "missing"})`);
  const prefixBad = dataset.cases.filter(item => /^(工具|资讯|官方更新|官方发布|官方指南)[：:]/.test(item.title)).map(item => item.id);
  if (kindBad.length || prefixBad.length) {
    if (kindBad.length) console.error(`case kind lint: set kind to tool / guide / playbook / news / showcase: ${kindBad.join(", ")}`);
    if (prefixBad.length) console.error(`case kind lint: drop the type prefix from the title, the card shows the kind: ${prefixBad.join(", ")}`);
    process.exit(1);
  }
  console.log(`case kind lint: ${dataset.cases.length} cases carry a valid kind.`);
}

{
  // Reader-facing notes explain why an entry is listed and what was not tested.
  // Crawl status, star counts, item ids and capture notes belong in verifyLog.
  const noteBad = [];
  const lintNotes = (label, items) => {
    for (const item of items) {
      for (const [field, text] of [["qualityNote", item.qualityNote], ["qualityNoteEn", item.qualityNoteEn]]) {
        if (typeof text === "string" && LOG_PATTERN.test(text)) noteBad.push(`${label}/${item.id} ${field}: ${text.match(LOG_PATTERN)[0]}`);
      }
      for (const [field, text] of [["summary", item.summary], ["summaryEn", item.summaryEn]]) {
        if (typeof text === "string" && SUMMARY_LOG_PATTERN.test(text)) noteBad.push(`${label}/${item.id} ${field}: ${text.match(SUMMARY_LOG_PATTERN)[0]}`);
      }
    }
  };
  lintNotes("cases", dataset.cases);
  lintNotes("html", htmlDataset.items);
  lintNotes("agent-ui", agentUiDataset.items);
  lintNotes("models", modelsDataset.models);
  lintNotes("image-prompts", imagePromptsDataset.items);
  if (noteBad.length) {
    console.error(`quality note lint: ${noteBad.length} note(s) contain verification-log wording; move it to verifyLog (node scripts/split-quality-notes.mjs --write; node scripts/split-summaries.mjs --write):\n${noteBad.join("\n")}`);
    process.exit(1);
  }
  console.log("quality note lint: reader-facing notes and summaries contain no crawl or capture logs.");
}

console.log(
  `Build verified: ${dataset.cases.length} case pages, ${htmlDataset.items.length} HTML item pages, ${agentUiDataset.items.length} Agent UI pages, ${pathsDataset.paths.length} playbook pages, ${combosDataset.combos.length} combo pages, ${modelsDataset.models.length} model pages, ${imagePromptsDataset.items.length} image prompt pages, and core routes present.`,
);

// A purpose-based directory must preserve each legacy entry, URL, and favorite key.
const directory = JSON.parse(await readFile(new URL("../dist/catalog.json", import.meta.url), "utf8"));
const membership = JSON.parse(await readFile(new URL("../data/directory.json", import.meta.url), "utf8"));
const sources = [
  ["grok", "cases", dataset.cases], ["html", "html", htmlDataset.items],
  ["agent-ui", "agent-ui", agentUiDataset.items], ["models", "models", modelsDataset.models],
  ["image-prompts", "image-prompts", imagePromptsDataset.items],
];
const expectedKeys = sources.flatMap(([lib, , list]) => list.map(item => `${lib}:${item.id}`));
const actualKeys = directory.entries.map(entry => entry.key);
if (new Set(actualKeys).size !== actualKeys.length || actualKeys.length !== expectedKeys.length || expectedKeys.some(key => !actualKeys.includes(key))) {
  throw new Error("Unified directory duplicates or loses an existing entry.");
}
const sectionIds = ["learn", "tools", "design", "models", "prompts"];
const searchPage = await readFile(new URL("../dist/search/index.html", import.meta.url), "utf8");
const cardJson = await readFile(new URL("../dist/search-index.json", import.meta.url), "utf8");
const searchIndex = JSON.parse(cardJson);
if (existsSync(new URL("../dist/search-terms.json", import.meta.url)) || searchPage.includes("search-terms.json")) {
  throw new Error("Legacy full-text download is still present.");
}
const bundle = new URL("../dist/pagefind/", import.meta.url);
const { cardHash, checksums } = JSON.parse(await readFile(new URL("../.astro/pagefind-checksums.json", import.meta.url), "utf8"));
const { languages } = JSON.parse(await readFile(new URL("pagefind-entry.json", bundle), "utf8"));
const files = (await readdir(bundle, { recursive: true, withFileTypes: true })).filter(file => file.isFile());
const fragments = Object.keys(checksums).filter(path => path.startsWith("fragment/"));
const chunks = Object.keys(checksums).filter(path => path.endsWith(".pf_index"));
if (createHash("sha256").update(cardJson).digest("hex") !== cardHash ||
    Object.keys(languages).length !== 1 || languages.zh?.page_count !== expectedKeys.length ||
    !checksums[`pagefind.${languages.zh.hash}.pf_meta`] || !checksums[`wasm.${languages.zh.wasm ?? "unknown"}.pagefind`] ||
    !chunks.length || fragments.length !== expectedKeys.length || Object.keys(checksums).length !== files.length ||
    new Set(searchIndex.map(row => row.pf)).size !== expectedKeys.length ||
    searchIndex.some(row => !checksums[`fragment/${row.pf}.pf_fragment`])) {
  throw new Error("Pagefind bundle does not match the public directory.");
}
for (const [name, checksum] of Object.entries(checksums)) {
  const bytes = await readFile(new URL(name, bundle));
  if (!bytes.length || createHash("sha256").update(bytes).digest("hex") !== checksum) {
    throw new Error("Damaged Pagefind file: " + name);
  }
}
console.log("Pagefind verified: %d chunks, %d fragments, %d files.", chunks.length, fragments.length, files.length);
const indexed = new Map(searchIndex.map(entry => [entry.key, entry]));
if (searchIndex.length !== expectedKeys.length || indexed.size !== expectedKeys.length ||
    searchIndex.some((row, i) => row.key !== actualKeys[i])) {
  throw new Error("Search index duplicates or loses an entry.");
}
const firstPage = actualKeys.slice(0, 24);
const searchKeys = [...searchPage.matchAll(/ data-key="([^"]+)"/g)].map(match => match[1]);
const favoriteKeys = [...searchPage.matchAll(/ data-fav-key="([^"]+)"/g)].map(match => match[1]);
const bytes = Buffer.byteLength(searchPage);
if (bytes >= 200_000 || searchPage.includes(" data-text=") || !searchPage.includes('data-index="/ai-up-lab/search-index.json"') ||
    !searchPage.includes('data-worker="/ai-up-lab/search-worker.js"') ||
    JSON.stringify(searchKeys) !== JSON.stringify(firstPage) || JSON.stringify(favoriteKeys) !== JSON.stringify(firstPage)) {
  throw new Error(`Search HTML needs exactly the first 24 cards and favorite buttons, a separate index and less than 200 KB (got ${bytes} bytes).`);
}
const taskIds = directory.tasks.map(task => task.id);
for (const [lib, , list] of sources) {
  const rows = searchIndex.filter(row => row.lib === lib);
  const coverage = taskIds.map(task => [task, rows.filter(row => row.tasks.includes(task)).length]);
  if (!rows.some(row => row.tasks.length)) throw new Error(`Search cannot filter ${lib} by task.`);
  console.log(`Search tasks: ${lib} ${rows.filter(row => row.tasks.length).length}/${list.length} with tasks`, Object.fromEntries(coverage));
}
console.log(`Search verified: ${bytes} bytes, ${firstPage.length} static cards and ${indexed.size} indexed keys.`);
const sitemap = await readFile(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
for (const section of sectionIds) {
  if (!directory.entries.some(entry => entry.sections.includes(section))) throw new Error(`Empty section: ${section}`);
  const page = await readFile(new URL(`../dist/${section}/index.html`, import.meta.url), "utf8");
  if (!page.includes(`/${section}/`)) throw new Error(`Missing section navigation: ${section}`);
}
for (const [lib, path, list] of sources) {
  for (const item of list) {
    const entry = directory.entries.find(entry => entry.key === `${lib}:${item.id}`);
    if (!entry.href.endsWith(`/${path}/${item.slug}/`)) throw new Error(`Legacy URL changed: ${entry.key}`);
    if (!entry.sections.length || entry.sections.some(id => !sectionIds.includes(id))) throw new Error(`Invalid section membership: ${entry.key}`);
    const row = indexed.get(entry.key);
    if (!row || row.lib !== lib || row.href !== entry.href || row.updatedAt !== entry.updatedAt ||
        row.difficulty !== item.difficulty || row.stars !== item.stars || !!row.featured !== !!item.featured ||
        JSON.stringify(row.title) !== JSON.stringify(entry.title) || JSON.stringify(row.line) !== JSON.stringify(entry.summary) ||
        JSON.stringify(row.sections) !== JSON.stringify(entry.sections) || JSON.stringify(row.tasks) !== JSON.stringify(entry.tasks) ||
        !row.kind.zh || !row.kind.en || !row.host ||
        row.tasks.some(id => !taskIds.includes(id)) || new Set(row.tasks).size !== row.tasks.length ||
        (item.tasks?.length && (item.tasks.length !== row.tasks.length || item.tasks.some(id => !row.tasks.includes(id)))) ||
        (item.previewImage && !row.thumb?.endsWith(item.previewImage)) ||
        (row.thumb && !existsSync(new URL(`../dist/${row.thumb.replace(/^\/ai-up-lab\//, "")}`, import.meta.url)))) {
      throw new Error(`Incomplete or inconsistent search result: ${entry.key}`);
    }
    const detail = await readFile(new URL(`../dist/${path}/${item.slug}/index.html`, import.meta.url), "utf8");
    if (!detail.includes(`data-fav-key="${entry.key}"`)) throw new Error(`Missing detail favorite key: ${entry.key}`);
    if (!sitemap.includes(entry.href)) throw new Error(`Missing detail URL in sitemap: ${entry.key}`);
  }
}
for (const [key, ids] of Object.entries(membership)) {
  const pool = key.startsWith("case") ? dataset.cases : htmlDataset.items;
  if (new Set(ids).size !== ids.length || ids.some(id => !pool.some(item => item.id === id))) throw new Error(`Stale directory mapping: ${key}`);
}
if (/paths\/|combos\/|favorites\/|search\//.test(sitemap)) throw new Error("Sitemap exposes internal or user-specific pages.");
console.log(`Directory verified: ${actualKeys.length} unique entries across five source libraries; legacy links and favorite keys preserved.`);

// Public design assets must agree with the live brand and stay usable by assistants.
const brandPage = await readFile(new URL("../dist/brand/index.html", import.meta.url), "utf8");
const brandTokens = JSON.parse(await readFile(new URL("../dist/brand/tokens.json", import.meta.url), "utf8"));
const brandCSS = await readFile(new URL("../dist/brand/tokens.css", import.meta.url), "utf8");
const brandBrief = await readFile(new URL("../dist/brand/ai-guide.md", import.meta.url), "utf8");
const brandSVG = await readFile(new URL("../dist/brand/logo.svg", import.meta.url), "utf8");
const inverseSVG = await readFile(new URL("../dist/brand/logo-inverse.svg", import.meta.url), "utf8");
const faviconSVG = await readFile(new URL("../dist/favicon.svg", import.meta.url), "utf8");
const pathsOf = svg => [...svg.matchAll(/\sd="([^"]+)"/g)].map(match => match[1]);
if (JSON.stringify(pathsOf(brandSVG)) !== JSON.stringify(pathsOf(faviconSVG)) || JSON.stringify(pathsOf(brandSVG)) !== JSON.stringify(pathsOf(inverseSVG))) throw new Error("Logo downloads and favicon have different shapes.");
if (!sitemap.includes("/brand/") || !brandPage.includes("品牌与界面规范") || !brandBrief.includes("## Implementation contract") || !brandBrief.includes("## 中文工作说明")) throw new Error("Brand guidelines, sitemap, or bilingual brief are missing.");
if (brandTokens.brand !== "AI UP LAB" || brandTokens.defaultTheme !== "light") throw new Error("Invalid brand token export.");
const luminance = hex => {
  const channels = hex.slice(1).match(/.{2}/g).map(value => parseInt(value, 16) / 255);
  const linear = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
};
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
for (const theme of ["light", "dark"]) {
  const colors = brandTokens.themes[theme];
  for (const [role, value] of Object.entries(colors)) {
    if (!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value) || !brandCSS.includes(`--lab-color-${role}:${value};`)) throw new Error(`Invalid or inconsistent exported color: ${theme}/${role}`);
  }
  for (const role of ["text", "muted", "subtle", "brand", "success", "warning", "error"]) {
    if (contrast(colors[role], colors.background) < 4.5 || contrast(colors[role], colors.surface) < 4.5) throw new Error(`Brand text contrast below target: ${theme}/${role}`);
  }
  if (contrast(colors.onBrand, colors.brand) < 4.5) throw new Error(`Brand button contrast below target: ${theme}`);
}
console.log("Brand system verified: public downloads, consistent logo shapes and tokens, bilingual AI brief, and text contrast targets in both themes.");

// Public rules must resolve to real pages, dependencies, source files, and tokens.
const knowledge = JSON.parse(await readFile(new URL("../dist/brand/knowledge.json", import.meta.url), "utf8"));
const ruleIds = new Set(knowledge.specs.map(spec => spec.id));
if (ruleIds.size !== knowledge.specs.length || knowledge.version !== brandTokens.version) throw new Error("Invalid design knowledge IDs or version.");
const visitRule = (id, trail = []) => {
  if (trail.includes(id)) throw new Error(`Design rule dependency cycle: ${[...trail, id].join(" -> ")}`);
  const spec = knowledge.specs.find(item => item.id === id);
  if (!spec) throw new Error(`Missing design rule: ${id}`);
  for (const dep of spec.dependencies) visitRule(dep, [...trail, id]);
};
for (const spec of knowledge.specs) {
  visitRule(spec.id);
  const page = await readFile(new URL(`../dist/brand/guides/${spec.id}/index.html`, import.meta.url), "utf8");
  const rule = await readFile(new URL(`../dist/brand/rules/${spec.id}.md`, import.meta.url), "utf8");
  if (!page.includes(spec.title.zh) || !page.includes(spec.title.en.replaceAll("&", "&amp;")) || !rule.includes(`ID: ${spec.id}`) || !sitemap.includes(`/brand/guides/${spec.id}/`)) throw new Error(`Missing handbook content: ${spec.id}`);
  for (const ref of spec.code) await readFile(new URL(`../${ref.path}`, import.meta.url), "utf8");
  for (const token of spec.tokens) if (!brandCSS.includes(`${token}:`)) throw new Error(`Unknown design token: ${spec.id}/${token}`);
}
console.log(`Design handbook verified: ${ruleIds.size} bilingual guides, Markdown rules, acyclic dependencies, source mappings, and shared tokens.`);

const brandCollectionPages = [
  "brand-collection/index.html",
  "brand-collection/references/index.html",
  "brand-collection/dewu/index.html",
  "brand-collection/ai-up-lab/index.html",
  "brand-collection/joma/index.html",
  "brand-collection/joma/visual-audit/index.html",
  "brand-collection/joma/china-ecommerce/index.html",
];
const brandCollectionForbidden = ["品牌书", "brand-book", "design-spec", "内部", "evidence", "brand-rules"];
for (const page of brandCollectionPages) {
  const html = await readFile(new URL(`../dist/${page}`, import.meta.url), "utf8");
  if (!html.includes("品牌收集") || !sitemap.includes(`/${page.replace(/index\.html$/, "")}`)) {
    throw new Error(`Brand collection page missing from the nav or sitemap: ${page}`);
  }
  for (const term of brandCollectionForbidden) {
    if (html.includes(term)) throw new Error(`Brand collection page includes “${term}”: ${page}`);
  }
}
const brandCollectionIndex = await readFile(new URL("../dist/brand-collection/index.html", import.meta.url), "utf8");
if (!brandCollectionIndex.includes("https://openai.com/brand/") || !brandCollectionIndex.includes("对标研究")) {
  throw new Error("Brand collection index is missing the reference grid or benchmark block.");
}
if (!brandCollectionIndex.includes("下载 PDF") || !brandCollectionIndex.includes("brand-collection/pdfs/openai.pdf")) {
  throw new Error("Brand collection index is missing PDF download links.");
}
const brandPdfManifest = JSON.parse(await readFile(new URL("../public/brand-collection/pdfs/manifest.json", import.meta.url), "utf8"));
for (const item of brandPdfManifest.items) {
  if (!existsSync(new URL(`../public/${item.path}`, import.meta.url))) {
    throw new Error(`Brand collection PDF missing: ${item.path}`);
  }
  if (!existsSync(new URL(`../dist/${item.path}`, import.meta.url))) {
    throw new Error(`Brand collection PDF not copied to dist: ${item.path}`);
  }
}
console.log(`Brand collection verified: public pages, navigation, sitemap, ${brandPdfManifest.items.length} note PDFs, and no internal-source wording.`);

const galleryKeys = [...promptsIndex.matchAll(/ data-prompt-open="([^"]+)"/g)].map(match => match[1]);
const promptEntries = directory.entries.filter(entry => entry.sections.includes("prompts"));
if (galleryKeys.length !== promptEntries.length || promptEntries.some(entry => !galleryKeys.includes(entry.key))) {
  throw new Error("The prompt board must expose every Prompts directory entry exactly once.");
}
for (const item of imagePromptsDataset.items) {
  const required = ["id", "slug", "title", "titleEn", "summary", "summaryEn", "qualityNote", "qualityNoteEn"];
  if (required.some(field => !item[field]?.trim()) || !item.tags?.length || typeof item.featured !== "boolean" ||
      !Number.isFinite(Date.parse(item.publishedAt)) || !Number.isFinite(Date.parse(item.updatedAt)) ||
      item.highlights?.some(point => !point.text?.trim() || !point.textEn?.trim()) ||
      (item.previewImage && !promptsIndex.includes(item.previewImage)) ||
      !imagePromptsIndex.includes(`data-prompt-open="image-prompts:${item.id}"`)) {
    throw new Error(`Incomplete image prompt or gallery card: ${item.id}`);
  }
}
console.log(`Prompt gallery verified: ${galleryKeys.length} directory resources, including ${imagePromptsDataset.items.length} image prompts.`);

const previewCount = (brandCollectionIndex.match(/class="bc-preview\b/g) ?? []).length;
if (!previewCount || previewCount !== (brandCollectionIndex.match(/class="bc-card"/g) ?? []).length) {
  throw new Error("Every brand collection card needs a preview.");
}
for (const page of brandCollectionPages) {
  const html = await readFile(new URL(`../dist/${page}`, import.meta.url), "utf8");
  for (const [, src] of html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)) {
    if (!src.includes("/brand-collection/assets/")) continue;
    if (!src.startsWith("/ai-up-lab/") || !existsSync(new URL(`../dist/${src.slice("/ai-up-lab/".length)}`, import.meta.url))) {
      throw new Error(`Missing or incorrectly prefixed brand asset on ${page}: ${src}`);
    }
  }
}
console.log(`Brand previews verified: ${previewCount} cards and local note images.`);
