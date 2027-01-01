import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  detectDivergences,
  EMPTY_DIVERGENCE_RESULT,
  findSwingHighs,
  findSwingLows,
  newestDirection,
  type RsiCandle,
} from "@/lib/market/rsi-divergence";

function candles(closes: number[]): RsiCandle[] {
  return closes.map((close, i) => ({
    date: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
    high: close + 0.4,
    low: close - 0.4,
    close,
  }));
}

/** One hidden bullish divergence: higher price low, lower RSI low. */
const SINGLE_HIDDEN_BULLISH = [
  100, 99.2, 100.4, 99.4, 100.4, 99.4, 100.2, 99.2, 100, 99, 99.8, 98.8,
  99.4, 98.4, 97.9, 98.5, 100, 101.5, 103, 104.5, 106, 107, 104.5, 102, 100,
  99, 98.2, 99.5, 100.5, 100, 101.5, 103, 102.5, 104, 105.5, 105, 106.5, 108,
  107.5, 109, 110,
];

/** Two hidden bullish divergences in a row (DHLH setup). */
const DOUBLE_HIDDEN_BULLISH = [
  ...SINGLE_HIDDEN_BULLISH.slice(0, 28),
  101, 103, 105, 107, 109, 111, 113, 115, 112, 109.5, 107, 104.5, 102, 100,
  101.5, 103, 102.5, 104, 105.5, 105, 106.5, 108, 109, 110,
];

/** One regular bullish divergence: lower price low, higher RSI low. */
const SINGLE_REGULAR_BULLISH = [
  100, 99, 98.5, 98, 97, 96.5, 96, 95, 94.5, 94, 93, 92.5, 92, 91, 90, 91.5,
  93, 94.5, 96, 97, 96.5, 96, 95.5, 95, 94.5, 94, 93.5, 93, 92.5, 92, 91.5,
  91, 90.5, 90, 89.5, 90.5, 91.5, 91, 92, 93,
];

describe("rsi-divergence swing detection", () => {
  it("finds strict local minima and maxima", () => {
    assert.deepEqual(findSwingLows([5, 4, 3, 2, 1, 2, 3, 4, 5], 2), [4]);
    assert.deepEqual(findSwingHighs([1, 2, 3, 4, 5, 4, 3, 2, 1], 2), [4]);
    assert.deepEqual(findSwingLows([1, 1, 1, 1, 1, 1, 1], 2), []);
  });

  it("needs enough history before deciding anything", () => {
    assert.deepEqual(
      detectDivergences(candles([100, 101, 102])),
      EMPTY_DIVERGENCE_RESULT,
    );
  });
});

describe("rsi-divergence hidden signals", () => {
  it("detects one hidden bullish divergence", () => {
    const result = detectDivergences(candles(SINGLE_HIDDEN_BULLISH));
    assert.equal(result.hidden.length, 1);
    assert.equal(result.hidden[0].direction, "bullish");
    assert.equal(result.hidden[0].kind, "hidden");
    assert.ok(result.hidden[0].second.price > result.hidden[0].first.price);
    assert.ok(result.hidden[0].second.rsi < result.hidden[0].first.rsi);
    assert.equal(result.regular.length, 0);
    assert.equal(result.hasDoubleHidden, false);
    assert.equal(newestDirection(result), "bullish");
  });

  it("detects a double hidden bullish run", () => {
    const result = detectDivergences(candles(DOUBLE_HIDDEN_BULLISH));
    assert.ok(result.hidden.length >= 2);
    assert.equal(result.hidden[0].direction, "bullish");
    assert.equal(result.hasDoubleHidden, true);
    assert.equal(newestDirection(result), "bullish");
  });

  it("detects a regular bullish divergence", () => {
    const result = detectDivergences(candles(SINGLE_REGULAR_BULLISH));
    assert.equal(result.hidden.length, 0);
    assert.equal(result.regular.length, 1);
    assert.equal(result.regular[0].direction, "bullish");
    assert.ok(result.regular[0].second.price < result.regular[0].first.price);
    assert.ok(result.regular[0].second.rsi > result.regular[0].first.rsi);
    assert.equal(result.hasDoubleHidden, false);
  });

  it("reports nothing on a clean trend with no divergence", () => {
    const trend = Array.from({ length: 45 }, (_, i) => 100 + i * 0.5);
    const result = detectDivergences(candles(trend));
    assert.equal(result.hidden.length, 0);
    assert.equal(result.regular.length, 0);
    assert.equal(result.hasDoubleHidden, false);
    assert.equal(newestDirection(result), null);
  });
});
