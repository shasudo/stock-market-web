import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolvePairView } from "../../lib/market/pair-views";

describe("resolvePairView", () => {
  it("ranks the universe for High/Low without day filtering", () => {
    const high = resolvePairView("52weeks", "gainers");
    assert.equal(high.filter, "all");
    assert.equal(high.screen, "none");
    assert.equal(high.sort, "% 52W Chag");
    assert.equal(high.order, "desc");

    const low = resolvePairView("52weeks", "losers");
    assert.equal(low.filter, "all");
    assert.equal(low.order, "asc");
  });

  it("screens fresh session hits for the Hit views", () => {
    const hit = resolvePairView("52weeks", "hitHigh");
    assert.equal(hit.filter, "all");
    assert.equal(hit.screen, "high");

    const lowHit = resolvePairView("52weeks", "hitLow");
    assert.equal(lowHit.screen, "low");
  });

  it("uses the all-time column and labels on the all-time tab", () => {
    const high = resolvePairView("all_time", "gainers");
    assert.equal(high.sort, "% ATH&L Chag");
    assert.equal(high.label, "All Time High");

    const hit = resolvePairView("all_time", "hitHigh");
    assert.equal(hit.label, "ATH Hit");
  });
});
