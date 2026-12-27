import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isChartAlert } from "../../components/chart/terminal/alerts";

const base = {
  id: "a1",
  tradingSymbol: "RELIANCE",
  targetPrice: 3000,
  direction: "above",
} as const;

describe("isChartAlert", () => {
  it("accepts active, paused and triggered alerts", () => {
    for (const status of ["active", "paused", "triggered"] as const) {
      assert.equal(isChartAlert({ ...base, status }), true);
    }
  });

  it("rejects unknown statuses and malformed rows", () => {
    assert.equal(isChartAlert({ ...base, status: "muted" }), false);
    assert.equal(isChartAlert({ ...base, status: "active", id: 1 }), false);
    assert.equal(isChartAlert(null), false);
  });
});
