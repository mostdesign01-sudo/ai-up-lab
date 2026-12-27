import { createInstance } from "./pagefind/pagefind.js";

// Pagefind 1.6 can turn a failed shard fetch into a partial (or empty)
// result. Report transport failures before it does so. This fetch wrapper
// is confined to this dedicated worker and never affects the page.
const request = self.fetch.bind(self);
self.fetch = async (...args) => {
  try {
    const response = await request(...args);
    if (!response.ok) throw new Error("Search file HTTP " + response.status);
    return response;
  } catch (error) {
    self.postMessage({ failed: true });
    throw error;
  }
};

const engine = createInstance({ basePath: new URL("./pagefind/", self.location.href).href });
self.onmessage = async ({ data: { id, tokens } }) => {
  try {
    // Each Han phrase must be contiguous. Separate terms can occur in any order.
    // No result.data() calls: result IDs join directly to the card index.
    const groups = await Promise.all(tokens.map(async token => {
      const term = /\p{Script=Han}/u.test(token) ? '"' + [...token].join(" ") + '"' : token;
      const { results } = await engine.search(term);
      return new Set(results.map(result => result.id));
    }));
    self.postMessage({ id, groups });
  } catch {
    self.postMessage({ failed: true });
  }
};
