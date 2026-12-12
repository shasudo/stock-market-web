import assert from "node:assert/strict";
import test from "node:test";

import { extractFollows } from "../../store/useInvestorFollowStore";

const ROW = {
  id: "follow-1",
  investorKey: "ASHISH KACHOLIA",
  investorName: "Ashish Kacholia",
  category: "retail",
  followedAt: "2026-12-12T00:00:00Z",
};

function envelope(follows: unknown) {
  return { success: true, message: null, data: { follows } };
}

test("extractFollows keeps well-formed rows", () => {
  assert.deepEqual(extractFollows(envelope([ROW])), [ROW]);
});

test("extractFollows drops malformed rows and shapes", () => {
  assert.deepEqual(
    extractFollows(envelope([ROW, { investorKey: "X" }, null, "nope"])),
    [ROW],
  );
  assert.deepEqual(extractFollows(envelope(null)), []);
  assert.deepEqual(extractFollows({ success: false }), []);
  assert.deepEqual(extractFollows(null), []);
});
