import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  copyWatchlistName,
  parseImportSymbols,
  watchlistExportFilename,
} from "../../components/chart/terminal/watchlist-lists";

describe("parseImportSymbols", () => {
  it("splits on commas, spaces and newlines", () => {
    assert.deepEqual(parseImportSymbols("RELIANCE, TCS\nINFY HDFCBANK", []), [
      "RELIANCE",
      "TCS",
      "INFY",
      "HDFCBANK",
    ]);
  });

  it("skips existing symbols and junk, dedupes repeats", () => {
    assert.deepEqual(
      parseImportSymbols("RELIANCE, reliance, N/A, $, TCS, \$INFY", [
        "TCS",
      ]),
      ["RELIANCE", "INFY"],
    );
  });

  it("returns an empty list for blank input", () => {
    assert.deepEqual(parseImportSymbols("  \n, ", []), []);
  });
});

describe("watchlistExportFilename", () => {
  it("sanitizes the folder name", () => {
    assert.equal(watchlistExportFilename("My List!"), "My_List.csv");
    assert.equal(watchlistExportFilename("  "), "watchlist.csv");
  });
});

describe("copyWatchlistName", () => {
  it("suffixes copy", () => {
    assert.equal(copyWatchlistName("Swing"), "Swing copy");
  });
});
