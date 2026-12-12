import assert from "node:assert/strict";
import test from "node:test";

import {
  buildAddedColumnDefinitions,
  candlestickTopPickColumnId,
} from "../../lib/screener-columns";
import {
  injectConsolidatedCandlestickValues,
  isTopPickPending,
  topSelectedCandlestickMatch,
} from "../../lib/market/candlestick-summary";
import type { MarketAddedColumnValue } from "../../lib/market/client-contract";
import {
  CANDLESTICK_SUMMARY_IDS,
  shouldShowPatternSummaryColumn,
} from "../../lib/market/pattern-summary";

const ALL_CANDLESTICKS = ["hammer", "morning-star", "shooting-star"];
const TF = "tf-1hour";

function valuesFor(
  detected: readonly string[],
): Record<string, MarketAddedColumnValue> {
  return Object.fromEntries(
    ALL_CANDLESTICKS.map((id) => [
      `${TF}:candlesticks:${id}`,
      detected.includes(id)
        ? { state: "ready", display: "Yes", numericValue: 1 }
        : { state: "ready", display: "No", numericValue: 0 },
    ]),
  );
}

test("picker keeps all 23 candlesticks selectable", () => {
  assert.equal(CANDLESTICK_SUMMARY_IDS.length, 23);
});

test("several picked candlesticks collapse into one column", () => {
  const defs = buildAddedColumnDefinitions({
    timeframes: [TF],
    groups: {
      candlesticks: ["hammer", "morning-star", "shooting-star"],
      indicators: ["sma-20"],
    },
  });
  const picks = defs.filter((def) => def.kind === "candlestick-top-pick");
  assert.equal(picks.length, 1);
  assert.equal(picks[0]?.id, candlestickTopPickColumnId(TF));
  assert.equal(picks[0]?.label, "Candlestick");
  assert.deepEqual(picks[0]?.selectedItemIds, [
    "hammer",
    "morning-star",
    "shooting-star",
  ]);
  assert.ok(
    defs.some(
      (def) => def.groupId === "indicators" && def.itemId === "sma-20",
    ),
    "other groups are untouched",
  );
  assert.ok(
    defs.every(
      (def) =>
        def.groupId !== "candlesticks" || def.kind === "candlestick-top-pick",
    ),
    "no per-pattern candlestick columns remain",
  );
});

test("daily picks add no column because the summary cell covers them", () => {
  const defs = buildAddedColumnDefinitions({
    timeframes: ["tf-1day"],
    groups: { candlesticks: ["hammer", "morning-star"] },
  });
  assert.ok(
    defs.every((def) => def.groupId !== "candlesticks"),
    "daily candlesticks stay in the summary cell only",
  );
});

test("the single column shows the highest-priority match", () => {
  // Morning Star outranks Hammer even though Hammer was picked first.
  const top = topSelectedCandlestickMatch(
    ["hammer", "morning-star"],
    valuesFor(["hammer", "morning-star"]),
    TF,
  );
  assert.deepEqual(top, {
    label: "Morning Star",
    timeframeLabel: "TF 1hour",
  });
  assert.equal(
    topSelectedCandlestickMatch(["hammer"], valuesFor([]), TF),
    undefined,
  );
});

test("injected values feed the consolidated cell like any other column", () => {
  const defs = buildAddedColumnDefinitions({
    timeframes: [TF],
    groups: { candlesticks: ["hammer", "morning-star"] },
  });
  const stock = "NSE_EQ:1";
  const merged = injectConsolidatedCandlestickValues(
    { [stock]: valuesFor(["hammer", "morning-star"]) },
    defs,
  );
  assert.equal(
    merged[stock]?.[candlestickTopPickColumnId(TF)]?.display,
    "Morning Star",
  );
  const quiet = injectConsolidatedCandlestickValues(
    { [stock]: valuesFor([]) },
    defs,
  );
  assert.equal(quiet[stock]?.[candlestickTopPickColumnId(TF)]?.display, "No");
});

test("a warming pick keeps the consolidated cell in loading state", () => {
  assert.equal(
    isTopPickPending(
      ["hammer"],
      { [`${TF}:candlesticks:hammer`]: { state: "warming-intraday", display: "…" } },
      TF,
    ),
    true,
  );
  assert.equal(isTopPickPending(["hammer"], valuesFor([]), TF), false);
});

test("total market gains one candlestick column once filters are picked", () => {
  // No filters: both summary columns stay off the table.
  assert.equal(shouldShowPatternSummaryColumn("Candlestick", true, 0), false);
  assert.equal(
    shouldShowPatternSummaryColumn("Chart Patterns", true, 0),
    false,
  );
  // Picking candlesticks adds only the single consolidated column.
  assert.equal(shouldShowPatternSummaryColumn("Candlestick", true, 2), true);
  assert.equal(
    shouldShowPatternSummaryColumn("Chart Patterns", true, 2),
    false,
  );
  // Other tables and ordinary columns are untouched.
  assert.equal(shouldShowPatternSummaryColumn("Candlestick", false, 0), true);
  assert.equal(shouldShowPatternSummaryColumn("Volume", true, 3), true);
});
