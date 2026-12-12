import assert from "node:assert/strict";
import test from "node:test";

import { buildSymbolSearchRequest } from "../../components/chart/terminal/SymbolSearchDialog";

test("symbol search covers both exchanges so NSE, BSE, and index rows match", () => {
  const request = buildSymbolSearchRequest("CC");

  assert.equal(request.exchange, "Both");
  assert.equal(request.search, "CC");
  assert.equal(request.filter, "all");
  assert.equal(request.sort, "marketCap");
  assert.equal(request.order, "desc");
});
