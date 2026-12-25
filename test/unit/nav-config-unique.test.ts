import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { marketDataLinks } from "../../lib/nav-config";

describe("nav-config has no duplicate destinations", () => {
  it("lists each total-market href only once", () => {
    const totalMarket = marketDataLinks.marketOverview.totalMarket.map(
      (link) => link.href,
    );
    assert.deepEqual(new Set(totalMarket).size, totalMarket.length);
  });
});
