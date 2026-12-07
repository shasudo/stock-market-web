import assert from "node:assert/strict";
import test from "node:test";

import {
  topCandlestickMatch,
  type CandlestickMatch,
} from "../../lib/market/candlestick-summary";
import { BASIC_CANDLESTICK_PATTERN_IDS } from "../../lib/technical/patterns";

test("screener serves only the 23 screened candlesticks in priority order", () => {
  assert.deepEqual([...BASIC_CANDLESTICK_PATTERN_IDS], [
    "morning-star",
    "abandoned-baby-bullish",
    "three-white-soldiers",
    "bullish-engulfing",
    "bullish-kicking",
    "piercing-line",
    "upside-tasuki-gap",
    "bullish-harami-cross",
    "bullish-harami",
    "bullish-marubozu",
    "inverted-hammer",
    "hammer",
    "dragonfly-doji",
    "abandoned-baby-bearish",
    "bearish-engulfing",
    "identical-three-crows",
    "dark-cloud-cover",
    "downside-tasuki-gap",
    "bearish-harami-cross",
    "bearish-harami",
    "shooting-star",
    "hanging-man",
    "bearish-marubozu",
  ]);
});

test("cells keep only the top candlestick match", () => {
  const matches: CandlestickMatch[] = [
    { label: "Hammer", timeframeLabel: "Daily" },
    { label: "Morning Star", timeframeLabel: "Daily" },
    { label: "White Marubozu", timeframeLabel: "Weekly" },
  ];
  assert.deepEqual(topCandlestickMatch(matches), [
    { label: "Hammer", timeframeLabel: "Daily" },
  ]);
  assert.deepEqual(topCandlestickMatch([]), []);
});
