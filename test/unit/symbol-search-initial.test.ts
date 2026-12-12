import assert from "node:assert/strict";
import test from "node:test";

import {
  resolveSymbolSearchInitial,
  resolveTypeaheadSearch,
} from "../../components/chart/terminal/SymbolSearchDialog";

test("clicking the current symbol prefills search with that symbol", () => {
  assert.equal(resolveSymbolSearchInitial("NIFTY"), "NIFTY");
  assert.equal(resolveSymbolSearchInitial("  nifty  "), "NIFTY");
  assert.equal(resolveSymbolSearchInitial("reliance"), "RELIANCE");
});

test("typing a letter or digit opens search with that character", () => {
  assert.equal(resolveTypeaheadSearch("r"), "r");
  assert.equal(resolveTypeaheadSearch("R"), "R");
  assert.equal(resolveTypeaheadSearch("5"), "5");
});

test("typing a non-symbol key does not trigger typeahead search", () => {
  assert.equal(resolveTypeaheadSearch("/"), null);
  assert.equal(resolveTypeaheadSearch("Enter"), null);
  assert.equal(resolveTypeaheadSearch(" "), null);
  assert.equal(resolveTypeaheadSearch("F1"), null);
  assert.equal(resolveTypeaheadSearch(""), null);
});
