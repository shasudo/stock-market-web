import assert from "node:assert/strict";
import test from "node:test";

import {
  shiftLogicalRange,
  zoomLogicalRange,
} from "../../lib/chart/nav-range";

test("zoom in shrinks toward the right edge with an 8-bar floor", () => {
  assert.deepEqual(zoomLogicalRange({ from: 0, to: 100 }, "in"), {
    from: 30,
    to: 100,
  });
  assert.deepEqual(zoomLogicalRange({ from: 95, to: 100 }, "in"), {
    from: 92,
    to: 100,
  });
});

test("zoom out expands from the right edge", () => {
  assert.deepEqual(zoomLogicalRange({ from: 0, to: 100 }, "out"), {
    from: -40,
    to: 100,
  });
});

test("pan shifts the window by a quarter of its span", () => {
  assert.deepEqual(shiftLogicalRange({ from: 0, to: 100 }, "left"), {
    from: -25,
    to: 75,
  });
  assert.deepEqual(shiftLogicalRange({ from: 0, to: 100 }, "right"), {
    from: 25,
    to: 125,
  });
});
