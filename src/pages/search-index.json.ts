import type { APIRoute } from "astro";
import { writeFile } from "node:fs/promises";
import { entries, entrySearchText, type DirectoryEntry } from "../lib/directory";

function searchItem(entry: DirectoryEntry) {
  const { key, lib, href, title, kind, line, thumb, cover, stars, sections, tasks, difficulty, featured, updatedAt } = entry;
  const host = new URL(entry.sourceUrl).hostname.replace(/^www\./, "");
  return { key, lib, href, host, title, kind, line, thumb, cover, stars, sections, tasks, difficulty, featured, updatedAt };
}

export type SearchItem = ReturnType<typeof searchItem>;
export const GET: APIRoute = async () => {
  // Hand off the existing bilingual fields to the post-build indexer outside dist.
  if (import.meta.env.PROD) {
    const records = entries.map(entry => ({ key: entry.key, text: entrySearchText(entry) }));
    await writeFile(".astro/pagefind-input.json", JSON.stringify(records));
  }
  return Response.json(entries.map(searchItem));
};
