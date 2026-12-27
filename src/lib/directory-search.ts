import type { SearchItem } from "../pages/search-index.json";
import { withBase } from "./paths";

type Indexed = SearchItem & { pf: string; heading: string };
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
  const items = await loadJson<(SearchItem & { pf: string })[]>(path);
  return items.map(item => {
    const heading = `${item.title.zh} ${item.title.en}`.toLowerCase();
    return { ...item, heading, href: localPath(item.href), thumb: item.thumb && localPath(item.thumb) };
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
  let worker: Worker | undefined;
  const pending = new Map<number, { resolve(groups: Set<string>[]): void; reject(): void }>();
  let revision = 0;

  function findIds(id: number, tokens: string[]) {
    if (!worker) {
      const search = new Worker(localPath(root.dataset.worker!), { type: "module" });
      const failed = () => {
        if (worker !== search) return;
        search.terminate();
        worker = undefined;
        for (const job of pending.values()) job.reject();
        pending.clear();
      };
      search.onerror = failed;
      search.onmessageerror = failed;
      search.onmessage = ({ data }) => {
        if (data.failed) return failed();
        pending.get(data.id)?.resolve(data.groups);
        pending.delete(data.id);
      };
      worker = search;
    }
    return new Promise<Set<string>[]>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker!.postMessage({ id, tokens });
    });
  }

  function announce() {
    const shown = grid.childElementCount;
    count.textContent = english() ? `${shown} shown · ${total} ${total === 1 ? "match" : "matches"}` : `已显示 ${shown} 条 · 共 ${total} 条匹配`;
    empty.hidden = total > 0;
    more.hidden = !error.hidden || shown >= total;
  }

  async function apply(sync = true, append = false, typing = false) {
    const current = ++revision;
    const data = new FormData(form);
    const params = new URLSearchParams(location.search);
    for (const [key, value] of data) {
      if (value && !(key === "sort" && value === "relevance")) params.set(key, String(value));
      else params.delete(key);
    }
    if (sync) history.replaceState(null, "", location.pathname + (params.size ? `?${params}` : "") + location.hash);
    const query = (params.get("q") ?? "").trim().toLowerCase();
    const tokens = [...new Set(query.match(/\p{Script=Han}+|[^\s\p{Script=Han}]+/gu))];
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
      if (tokens.length && typing) {
        await new Promise(resolve => setTimeout(resolve, 160));
        if (current !== revision) return;
      }
      request ??= loadIndex(root.dataset.index!).catch(error => { request = undefined; throw error; });
      const hits = tokens.length ? findIds(current, tokens) : [];
      const [items, groups] = await Promise.all([request, hits]);
      if (current !== revision) return;
      const matches = items.filter(item =>
        (!section || item.sections.some(id => id === section)) &&
        (!task || item.tasks.includes(task)) &&
        (!difficulty || item.difficulty === difficulty) &&
        (!lib || item.lib === lib) &&
        groups.every(group => group.has(item.pf))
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
      error.hidden = false;
      announce();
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
    if (params.size || request || revision) void apply(false);
    else announce();
  }

  form.addEventListener("input", event => void apply(true, false, event.target instanceof HTMLInputElement));
  form.addEventListener("submit", event => { event.preventDefault(); void apply(); });
  form.addEventListener("reset", () => {
    revision++;
    requestAnimationFrame(() => void apply());
  });
  more.addEventListener("click", () => void apply(false, true));
  root.querySelector("[data-directory-retry]")!.addEventListener("click", () => void apply(false));
  document.addEventListener("localechange", announce);
  window.addEventListener("popstate", restore);
  restore();
}
