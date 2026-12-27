import type { SearchItem } from "../pages/search-index.json";
import { withBase } from "./paths";

type Indexed = SearchItem & { heading: string; keywords: string };
type Favorites = { __favorites?: { list(): string[] } };
const english = () => document.documentElement.dataset.locale === "en";

// Search only links to local detail pages and images, including on project subpaths.
function localPath(value: string): string {
  const url = new URL(value, location.origin);
  if (url.origin !== location.origin || !url.pathname.startsWith(withBase("/"))) {
    throw new Error("Unexpected search index path");
  }
  return url.pathname;
}

async function loadJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Search index HTTP ${response.status}`);
  return response.json();
}

async function loadIndex(path: string): Promise<Indexed[]> {
  const items = await loadJson<SearchItem[]>(path);
  return items.map(item => {
    const heading = `${item.title.zh} ${item.title.en}`.toLowerCase();
    const keywords = [heading, item.line.zh, item.line.en].join(" ").toLowerCase();
    return { ...item, heading, keywords, href: localPath(item.href), thumb: item.thumb && localPath(item.thumb) };
  });
}

// Reuse the server-rendered card and icon structure. Index strings never become HTML.
function renderCard(template: HTMLElement, ratings: DocumentFragment, saved: Set<string>, item: SearchItem) {
  const node = template.cloneNode(true) as HTMLElement;
  node.dataset.key = item.key;
  node.dataset.lib = item.lib;
  const link = node.querySelector<HTMLAnchorElement>(".directory-card-link")!;
  link.href = item.href;
  const thumbnail = link.querySelector("img");
  if (item.thumb) {
    const image = thumbnail ?? document.createElement("img");
    image.className = item.cover ? "directory-thumb is-cover" : "directory-thumb";
    image.alt = "";
    image.width = 600;
    image.height = 400;
    image.loading = "lazy";
    image.decoding = "async";
    image.src = item.thumb;
    if (!thumbnail) link.prepend(image);
  } else thumbnail?.remove();

  const kind = node.querySelector(".directory-card-kind")!;
  kind.querySelector(".stars")?.remove();
  const setCopy = (element: Element, copy: SearchItem["title"]) => {
    element.querySelector(".loc-zh")!.textContent = copy.zh;
    element.querySelector(".loc-en")!.textContent = copy.en;
  };
  setCopy(kind, item.kind);
  setCopy(node.querySelector("h3")!, item.title);
  setCopy(node.querySelector(".directory-card-line")!, item.line);
  node.querySelector(".directory-card-source")!.textContent = item.host;
  if (item.stars && Number.isInteger(item.stars)) {
    const badge = ratings.querySelector(`[data-stars="${item.stars}"]`);
    if (badge) kind.append(badge.cloneNode(true));
  }
  const button = node.querySelector<HTMLButtonElement>("[data-fav]")!;
  button.dataset.favKey = item.key;
  button.setAttribute("aria-pressed", String(saved.has(item.key)));
  node.querySelectorAll<HTMLElement>("[data-aria-zh]").forEach(el => {
    el.setAttribute("aria-label", english() ? el.dataset.ariaEn! : el.dataset.ariaZh!);
  });
  return node;
}

export function initSearch(root: HTMLElement) {
  const form = root.querySelector<HTMLFormElement>("[data-directory-form]")!;
  const grid = root.querySelector<HTMLElement>("[data-directory-grid]")!;
  const template = grid.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  if (!template) return;
  const ratings = root.querySelector<HTMLTemplateElement>("[data-directory-stars]")!.content;
  const count = root.querySelector<HTMLElement>("[data-directory-count]")!;
  const empty = root.querySelector<HTMLElement>("[data-directory-empty]")!;
  const error = root.querySelector<HTMLElement>("[data-directory-error]")!;
  const more = root.querySelector<HTMLButtonElement>("[data-directory-more]")!;
  const pageSize = Number(root.dataset.limit);
  let total = Number(root.dataset.total);
  let request: Promise<Indexed[]> | undefined;
  let terms: Promise<Record<string, string>> | undefined;
  let revision = 0;

  function announce() {
    const shown = grid.childElementCount;
    count.textContent = english() ? `${shown} shown · ${total} ${total === 1 ? "match" : "matches"}` : `已显示 ${shown} 条 · 共 ${total} 条匹配`;
    empty.hidden = total > 0;
    more.hidden = !error.hidden || shown >= total;
  }

  async function apply(sync = true, append = false) {
    const current = ++revision;
    const data = new FormData(form);
    const params = new URLSearchParams();
    for (const [key, value] of data) {
      if (value && !(key === "sort" && value === "relevance")) params.set(key, String(value));
    }
    if (sync) history.replaceState(null, "", location.pathname + (params.size ? `?${params}` : "") + location.hash);
    const tokens = (params.get("q") ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const section = root.dataset.section || params.get("section");
    const task = params.get("task");
    const difficulty = params.get("difficulty");
    const lib = params.get("lib");
    const sort = params.get("sort");
    grid.setAttribute("aria-busy", "true");
    count.textContent = english() ? "Loading results…" : "正在加载结果…";
    more.disabled = true;
    error.hidden = true;
    try {
      request ??= loadIndex(root.dataset.index!);
      if (tokens.length) terms ??= loadJson<Record<string, string>>(root.dataset.terms!);
      const [items, extra] = await Promise.all([request, tokens.length ? terms : undefined]);
      if (current !== revision) return;
      const matches = items.filter(item =>
        (!section || item.sections.some(id => id === section)) &&
        (!task || item.tasks.includes(task)) &&
        (!difficulty || item.difficulty === difficulty) &&
        (!lib || item.lib === lib) &&
        tokens.every(token => item.keywords.includes(token) || extra?.[item.key].includes(token))
      );
      // Stable sort preserves the index's latest-first order (then key) on ties.
      if (sort === "featured") {
        matches.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
      } else if (!sort && tokens.length) {
        const rank = (item: Indexed) => tokens.filter(token => item.heading.includes(token)).length;
        matches.sort((a, b) => rank(b) - rank(a));
      }
      const start = append ? grid.childElementCount : 0;
      const saved = new Set((window as Window & Favorites).__favorites?.list() ?? []);
      const cards = matches.slice(start, start + pageSize).map(item => renderCard(template!, ratings, saved, item));
      if (append) grid.append(...cards);
      else grid.replaceChildren(...cards);
      total = matches.length;
      announce();
      if (append) cards[0]?.querySelector("a")?.focus();
    } catch {
      if (current !== revision) return;
      request = undefined;
      terms = undefined;
      error.hidden = false;
      more.hidden = true;
    } finally {
      if (current === revision) {
        more.disabled = false;
        grid.removeAttribute("aria-busy");
      }
    }
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const key of ["q", "section", "task", "difficulty", "sort", "lib"]) {
      const field = form.elements.namedItem(key);
      const value = params.get(key) ?? "";
      if (field instanceof HTMLInputElement) field.value = value;
      if (field instanceof HTMLSelectElement) {
        field.selectedIndex = 0;
        if ([...field.options].some(option => option.value === value)) field.value = value;
      }
    }
    if (params.size || request) void apply(false);
    else announce();
  }

  form.addEventListener("input", () => void apply());
  form.addEventListener("submit", event => { event.preventDefault(); void apply(); });
  form.addEventListener("reset", () => requestAnimationFrame(() => void apply()));
  more.addEventListener("click", () => void apply(false, true));
  root.querySelector("[data-directory-retry]")!.addEventListener("click", () => void apply(false));
  document.addEventListener("localechange", announce);
  window.addEventListener("popstate", restore);
  restore();
}
