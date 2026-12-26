import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FAVORITES_BAR_PLACEMENT,
  parseFavoritesBarPlacement,
} from "../../components/chart/terminal/favorites-bar-state";

describe("parseFavoritesBarPlacement", () => {
  it("restores a saved position exactly", () => {
    assert.deepEqual(parseFavoritesBarPlacement({ x: 120, y: -40, collapsed: true }), {
      x: 120,
      y: -40,
      collapsed: true,
    });
  });

  it("falls back to the default for anything malformed", () => {
    assert.deepEqual(parseFavoritesBarPlacement(null), DEFAULT_FAVORITES_BAR_PLACEMENT);
    assert.deepEqual(parseFavoritesBarPlacement("nope"), DEFAULT_FAVORITES_BAR_PLACEMENT);
    assert.deepEqual(
      parseFavoritesBarPlacement({ x: Number.NaN, y: 1e9, collapsed: "yes" }),
      DEFAULT_FAVORITES_BAR_PLACEMENT,
    );
  });
});
