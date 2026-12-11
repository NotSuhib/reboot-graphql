import { test } from "node:test";
import assert from "node:assert/strict";
import {
  totalXP,
  cumulativeXP,
  xpByProject,
  recentProjects,
} from "../js/transform.js";

// fake rows shaped like XP_QUERY's result
const rows = [
  { amount: 100, createdAt: "2025-01-01T00:00:00Z", object: { name: "a" } },
  { amount: 50, createdAt: "2025-02-01T00:00:00Z", object: { name: "b" } },
  { amount: 25, createdAt: "2025-03-01T00:00:00Z", object: { name: "a" } },
];

test("totalXP sums amounts", () => {
  assert.equal(totalXP(rows), 175);
  assert.equal(totalXP([]), 0);
});

test("cumulativeXP is a running total", () => {
  assert.deepEqual(
    cumulativeXP(rows).map((p) => p.total),
    [100, 150, 175],
  );
});

test("xpByProject groups and sorts biggest first", () => {
  assert.deepEqual(xpByProject(rows), [
    { name: "a", xp: 125 },
    { name: "b", xp: 50 },
  ]);
});

test("recentProjects is newest first with no duplicates", () => {
  assert.deepEqual(recentProjects(rows), ["a", "b"]);
  assert.deepEqual(recentProjects(rows, 1), ["a"]);
});
