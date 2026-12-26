import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { shouldApplyPulledDrawings } from "../../components/chart/terminal/useDrawings";

describe("shouldApplyPulledDrawings", () => {
  it("applies the server copy when nothing changed meanwhile", () => {
    assert.equal(shouldApplyPulledDrawings(3, 3), true);
  });

  it("keeps local moves when a drag landed during the pull", () => {
    assert.equal(shouldApplyPulledDrawings(3, 4), false);
  });
});
