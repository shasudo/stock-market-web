import assert from "node:assert/strict";
import test from "node:test";

import { sanitizeDisplaySettings } from "../../lib/chart/display-settings";

test("favorite timeframes keep valid entries in order", () => {
  const sanitized = sanitizeDisplaySettings({
    favoriteTimeframes: ["D", "1", "D", "60"],
  });

  assert.deepEqual([...sanitized.favoriteTimeframes], ["D", "1", "60"]);
});

test("favorite timeframes drop unknown entries and fall back cleanly", () => {
  assert.deepEqual(
    [...sanitizeDisplaySettings({ favoriteTimeframes: ["2m", 5, null] }).favoriteTimeframes],
    [],
  );
  assert.deepEqual(
    [...sanitizeDisplaySettings({}).favoriteTimeframes],
    [],
  );
});
