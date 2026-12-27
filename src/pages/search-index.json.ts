import type { APIRoute } from "astro";
import { entries, type DirectoryEntry } from "../lib/directory";

function searchItem(entry: DirectoryEntry) {
  const { key, lib, href, title, kind, line, thumb, cover, stars, sections, tasks, difficulty, featured, updatedAt } = entry;
  const host = new URL(entry.sourceUrl).hostname.replace(/^www\./, "");
  return { key, lib, href, host, title, kind, line, thumb, cover, stars, sections, tasks, difficulty, featured, updatedAt };
}

export type SearchItem = ReturnType<typeof searchItem>;
export const GET: APIRoute = () => Response.json(entries.map(searchItem));
