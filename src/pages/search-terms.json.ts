import type { APIRoute } from "astro";
import { entries, entrySearchText, type DirectoryEntry } from "../lib/directory";

// Search matches independent whitespace-delimited substrings. Store a term once,
// omitting words already available in the card or inside a longer term.
function additionalTerms(entry: DirectoryEntry) {
  const { title, line } = entry;
  const display = [title.zh, title.en, line.zh, line.en].join(" ").toLowerCase();
  const words = new Set(entrySearchText(entry).toLowerCase().split(/\s+/));
  let text = "";
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    if (!display.includes(word) && !text.includes(word)) text += word + " ";
  }
  return text.trimEnd();
}

export const GET: APIRoute = () =>
  Response.json(Object.fromEntries(entries.map(entry => [entry.key, additionalTerms(entry)])));
