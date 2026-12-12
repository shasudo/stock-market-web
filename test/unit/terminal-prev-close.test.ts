import assert from "node:assert/strict";
import test from "node:test";

import { sanitizeSettings } from "../../components/chart/terminal/terminal-settings";

test("legacy previous-close line preference is dropped from saved settings", () => {
  const sanitized = sanitizeSettings({ showPrevClose: true });

  assert.ok(!("showPrevClose" in sanitized));
});

test("settings still sanitize to defaults without the removed preference", () => {
  const sanitized = sanitizeSettings({});

  assert.equal(sanitized.showGrid, true);
  assert.equal(sanitized.showVolume, true);
});
