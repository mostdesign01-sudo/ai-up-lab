import { test } from "node:test";
import assert from "node:assert/strict";
import { candidates, catalogOnly, policy } from "./catalog-policy.mjs";

const repository = "owner/catalog";
const repo = { full_name: repository };
const now = Date.parse("2026-12-28T00:00:00Z");
const date = days => new Date(now - days * 86_400_000).toISOString();
const ready = {
  number: 5, state: "open", draft: false, created_at: date(3), labels: [],
  user: { login: "owner" }, head: { repo, sha: "a".repeat(40) }, base: { repo, ref: "main" },
};
const held = { ...ready, number: 4, labels: [{ name: "catalog-hold" }] };
const backlog = [
  ready, held, { ...held, number: 3, created_at: date(30) },
  { ...ready, number: 2, created_at: date(4) }, { ...held, number: 1, draft: true },
];
const both = { include_held: "true", max_age_days: "30" };
const manual = inputs => policy("workflow_dispatch", inputs);
const ids = rules => candidates(backlog, repository, rules, now).map(pr => pr.number);

test("defaults and automatic triggers always skip drafts, hold and age > 3 days", () => {
  assert.deepEqual(ids(manual()), [5]);
  for (const event of ["schedule", "workflow_run"]) {
    assert.deepEqual(ids(policy(event, both)), [5]);
  }
});
test("manual gates are independent, inclusive and ordered by PR number", () => {
  assert.deepEqual(ids(manual({ include_held: "true" })), [4, 5]);
  assert.deepEqual(ids(manual({ max_age_days: "30" })), [2, 5]);
  assert.deepEqual(ids(manual(both)), [2, 3, 4, 5]);
  assert.equal(manual({ max_age_days: "365" }).maxAgeDays, 365);
  assert.deepEqual(ids(manual({ include_held: "false", max_age_days: "1" })), []);
});
test("manual overrides cannot admit a draft, foreign repository, wrong owner or wrong base", () => {
  for (const change of [
    { draft: true }, { draft: undefined }, { state: "closed" }, { created_at: date(31) },
    { user: { login: "other" } }, { head: { ...ready.head, repo: { full_name: "owner/fork" } } },
    { head: { repo: null } }, { base: { repo, ref: "topic" } }, { created_at: "invalid" },
  ]) assert.deepEqual(candidates([{ ...ready, ...change }], repository, manual(both), now), []);
});
test("no truthiness, partial parsing, coercion or out-of-range input", () => {
  for (const include_held of ["yes", "True", "0", " false", "", null, 1, true]) {
    assert.throws(() => manual({ include_held }), /include_held/);
  }
  for (const max_age_days of ["0", "-1", "366", "+3", "03", "3.0", "1e2", " 3", "3x", "", null, 3]) {
    assert.throws(() => manual({ max_age_days }), /max_age_days/);
  }
});
test("check the whole diff, including forbidden rename sources and non-regular files", () => {
  const diff = (path, mode = "100644") => ":100644 " + mode + " ab cd M\0" + path + "\0";
  const allowed = diff("data/cases.json") + diff("public/previews/card.webp");
  assert.equal(catalogOnly(allowed), true);
  assert.equal(catalogOnly(""), false);
  for (const extra of [diff("src/code.ts", "000000"), diff("data/changelog.json", "120000"),
    diff("public/previews/sub/a.jpg"), diff("public/previews/x\nb.png"), diff("data/other.json")]) {
    assert.equal(catalogOnly(allowed + extra), false);
  }
});
