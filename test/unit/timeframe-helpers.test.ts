import assert from "node:assert/strict";
import test from "node:test";

import {
  isChartTimeframe,
  isIntradayTimeframe,
  timeframeLabel,
  timeframeMinutes,
  timeframeShort,
} from "../../lib/market/chart-candles";

test("minute multiples validate like the backend", () => {
  assert.equal(timeframeMinutes("1"), 1);
  assert.equal(timeframeMinutes("240"), 240);
  assert.equal(timeframeMinutes("480"), 480);
  assert.equal(timeframeMinutes("D"), null);
  assert.equal(timeframeMinutes("3M"), null);
  assert.equal(timeframeMinutes("0"), null);
  assert.equal(timeframeMinutes("481"), null);
  assert.ok(isChartTimeframe("7"));
  assert.ok(!isChartTimeframe("0"));
  assert.ok(!isChartTimeframe("1x"));
  assert.ok(isChartTimeframe("12M"));
  assert.ok(isIntradayTimeframe("45"));
  assert.ok(!isIntradayTimeframe("W"));
});

test("labels and shorts cover presets and custom minutes", () => {
  assert.equal(timeframeLabel("1"), "1 minute");
  assert.equal(timeframeLabel("60"), "1 hour");
  assert.equal(timeframeLabel("12M"), "12 months");
  assert.equal(timeframeLabel("7"), "7 minutes");
  assert.equal(timeframeLabel("90"), "90 minutes");
  assert.equal(timeframeShort("1"), "1m");
  assert.equal(timeframeShort("240"), "4h");
  assert.equal(timeframeShort("W"), "W");
  assert.equal(timeframeShort("90"), "90m");
});
