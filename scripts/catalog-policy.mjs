import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function policy(event, inputs = {}) {
  const defaults = { includeHeld: false, maxAgeDays: 3 };
  if (event !== "workflow_dispatch") return defaults;
  const { include_held = "false", max_age_days = "3" } = inputs;
  if (include_held !== "true" && include_held !== "false") {
    throw new Error("include_held must be true or false");
  }
  if (typeof max_age_days !== "string" || !/^[1-9][0-9]{0,2}$/.test(max_age_days) || Number(max_age_days) > 365) {
    throw new Error("max_age_days must be a decimal integer from 1 to 365");
  }
  return { includeHeld: include_held === "true", maxAgeDays: Number(max_age_days) };
}

export function candidates(pulls, repository, rules, now = Date.now()) {
  const owner = repository.split("/")[0];
  const since = now - rules.maxAgeDays * 86_400_000;
  return pulls.filter(pr => {
    const created = Date.parse(pr.created_at);
    return Number.isSafeInteger(pr.number) && pr.number > 0 &&
      pr.state === "open" && pr.draft === false && pr.user?.login === owner &&
      pr.base?.ref === "main" && pr.base.repo?.full_name === repository &&
      pr.head?.repo?.full_name === repository && /^[0-9a-f]{40}$/.test(pr.head.sha) &&
      created >= since && created <= now &&
      Array.isArray(pr.labels) && (rules.includeHeld || !pr.labels.some(label => label.name === "catalog-hold"));
  }).sort((a, b) => a.number - b.number);
}

// git diff --raw -z --no-renames: NUL-separated mode header and path pairs.
// Check deletions too, and reject symlinks, submodules and executable files.
export function catalogOnly(raw) {
  const fields = raw.split("\0");
  if (fields.pop() !== "" || !fields.length || fields.length % 2) return false;
  for (let i = 0; i < fields.length; i += 2) {
    if (!/^:(000000|100644) (000000|100644) /.test(fields[i]) ||
        !/^(data\/(cases|html-items|agent-ui|models|image-prompts|changelog)\.json|public\/previews\/[^/\r\n]+\.(webp|png|jpe?g))$/.test(fields[i + 1])) return false;
  }
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, GITHUB_REPOSITORY } = process.env;
  // Read the raw event. The typed inputs context would coerce invalid values.
  const rules = policy(GITHUB_EVENT_NAME, JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8")).inputs);
  const mode = process.argv[2];
  if (mode === "validate") {
    console.log(rules);
  } else if (mode === "files") {
    console.log(catalogOnly(readFileSync(0, "utf8")) ? "allowed" : "review");
  } else if (mode === "list" || mode === "check") {
    const data = JSON.parse(readFileSync(0, "utf8"));
    const selected = candidates(mode === "list" ? data.flat() : [data], GITHUB_REPOSITORY, rules);
    for (const pr of selected) console.log(pr.number, pr.head.sha);
  } else {
    throw new Error("Expected validate, files, list or check");
  }
}
