import { createHash } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { gunzipSync } from "node:zlib";
import * as pagefind from "pagefind";

const cardsPath = "dist/search-index.json";
const inputPath = ".astro/pagefind-input.json";
const cards = JSON.parse(await readFile(cardsPath, "utf8"));
const records = JSON.parse(await readFile(inputPath, "utf8"));
await unlink(inputPath);
const byKey = new Map(cards.map(card => [card.key, card]));

function checked(response) {
  if (response.errors.length) throw new Error(response.errors.join("\n"));
  return response;
}

// Keep one fragment per record so we can join result.id to the existing cards
// at build time. Pagefind 1.6 prefixes gzip payloads with this format signature.
function attachId(path, content) {
  const text = gunzipSync(content).toString();
  const signature = "pagefind_dcd";
  if (!text.startsWith(signature)) throw new Error("Unexpected Pagefind fragment format");
  const { meta, url } = JSON.parse(text.slice(signature.length));
  const card = byKey.get(meta.key);
  if (!card || card.href !== url || card.pf) throw new Error("Invalid Pagefind result: " + url);
  card.pf = path.slice("fragment/".length, -".pf_fragment".length);
}

try {
  const { index } = checked(await pagefind.createIndex({ maxFragments: cards.length }));
  for (const { key, text } of records) {
    // The client searches Han characters as a contiguous phrase. Explicit
    // boundaries avoid differences between build and browser dictionaries.
    checked(await index.addCustomRecord({
      language: "zh", url: byKey.get(key).href, meta: { key },
      content: text.replace(/\p{Script=Han}/gu, " $& ").replace(/\s+/g, " "),
    }));
  }

  const { files } = checked(await index.getFiles());
  const checksums = {};
  for (const { path, content } of files) {
    if (path.startsWith("fragment/")) attachId(path, content);
    checksums[path] = createHash("sha256").update(content).digest("hex");
    const target = "dist/pagefind/" + path;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  if (cards.some(card => !card.pf)) throw new Error("Missing Pagefind result ID");
  const json = JSON.stringify(cards);
  const cardHash = createHash("sha256").update(json).digest("hex");
  await writeFile(cardsPath, json);
  await writeFile(".astro/pagefind-checksums.json", JSON.stringify({ cardHash, checksums }));
  console.log("Pagefind indexed %d unique resources in %d files.", byKey.size, files.length);
} finally {
  await pagefind.close();
}
