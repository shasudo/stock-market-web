import assert from "node:assert/strict";
import test from "node:test";

import { describeSyncFreshness } from "../../lib/utils";

// Monday 7 Dec 2026, in IST (UTC+5:30).
const monday1000IST = Date.UTC(2026, 11, 7, 4, 30, 0);
const monday0900IST = Date.UTC(2026, 11, 7, 3, 30, 0);
const monday095930IST = Date.UTC(2026, 11, 7, 4, 29, 30);
const monday2351IST = Date.UTC(2026, 11, 7, 18, 21, 0);
const monday2247IST = Date.UTC(2026, 11, 7, 17, 17, 0);
// Saturday 5 Dec 2026 midday IST, data from Friday's close.
const saturday1200IST = Date.UTC(2026, 11, 5, 6, 30, 0);
const friday1530IST = Date.UTC(2026, 11, 4, 10, 0, 0);

test("an hour-old sync warns while the market is open", () => {
  const freshness = describeSyncFreshness(
    new Date(monday0900IST).toISOString(),
    monday1000IST,
  );
  assert.equal(freshness.isStale, true);
});

test("the same delay stays quiet after the close", () => {
  const freshness = describeSyncFreshness(
    new Date(monday2247IST).toISOString(),
    monday2351IST,
  );
  assert.equal(freshness.isStale, false);
  assert.ok(freshness.label?.includes("2026"));
});

test("a fresh sync never warns during hours", () => {
  const freshness = describeSyncFreshness(
    new Date(monday095930IST).toISOString(),
    monday1000IST,
  );
  assert.equal(freshness.isStale, false);
});

test("weekend quotes never warn", () => {
  const freshness = describeSyncFreshness(
    new Date(friday1530IST).toISOString(),
    saturday1200IST,
  );
  assert.equal(freshness.isStale, false);
});

test("a missing sync reports no label", () => {
  const freshness = describeSyncFreshness(null, monday1000IST);
  assert.equal(freshness.label, null);
  assert.equal(freshness.isStale, true);
});
