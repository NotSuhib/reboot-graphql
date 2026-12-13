import { test } from "node:test";
import assert from "node:assert/strict";
import { scale } from "../js/charts.js";

test("scale maps endpoints and middle", () => {
  const x = scale([0, 100], [0, 500]);
  assert.equal(x(0), 0);
  assert.equal(x(50), 250);
  assert.equal(x(100), 500);
});

test("scale flips y when the range is reversed", () => {
  const y = scale([0, 100], [280, 20]);
  assert.equal(y(0), 280);
  assert.equal(y(100), 20);
});

test("scale works with dates", () => {
  const x = scale([new Date("2025-01-01"), new Date("2025-01-03")], [0, 100]);
  assert.equal(x(new Date("2025-01-02")), 50);
});

test("scale returns the middle when the domain has zero width", () => {
  const day = "2025-01-01";
  const x = scale([new Date(day), new Date(day)], [0, 100]);
  assert.equal(x(new Date(day)), 50);
});
