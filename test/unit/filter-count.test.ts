import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  countActiveFilters,
  emptyFilters,
  hasActiveFilters,
} from "../../components/FilterPanel";

describe("countActiveFilters", () => {
  it("is zero for empty filters", () => {
    assert.equal(countActiveFilters(emptyFilters), 0);
    assert.equal(hasActiveFilters(emptyFilters), false);
  });

  it("counts list selections and range inputs", () => {
    const count = countActiveFilters({
      ...emptyFilters,
      sectors: ["Banking", "IT"],
      priceBands: ["20%"],
      priceMin: "100",
      volumeMin: "",
    });
    assert.equal(count, 4);
  });
});
