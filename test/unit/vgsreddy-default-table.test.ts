import assert from "node:assert/strict";
import test from "node:test";

import {
  buildWatchlistCsv,
  sortRowsByColumn,
  WATCHLIST_DEFAULT_COLUMN_ORDER,
  WATCHLIST_HEADER_GROUPS,
  type CuratedEntry,
  type JoinedRow,
} from "../../components/screeners/VgsReddyStrategiesPage";

function curatedRow(overrides: Partial<CuratedEntry> = {}): JoinedRow {
  return {
    id: "entry-1",
    exchange: "NSE",
    tradingSymbol: "RELIANCE",
    companyName: "Reliance Industries",
    segments: "Equity",
    sector: "Energy",
    industry: "Oil & Gas",
    group: "A",
    priceBand: "20%",
    marketCap: "Large Cap",
    cmp: 1500,
    netChange: 10,
    changePercent: 0.67,
    volume: 100000,
    category: "watchlist",
    liveMissing: false,
    curated: {
      id: "entry-1",
      exchange: "NSE",
      tradingSymbol: "RELIANCE",
      category: "watchlist",
      addedAt: "2026-12-01T10:15:00.000Z",
      timeframe: { unit: "min", value: 5 },
      entrySignal: true,
      entry: 100,
      stopLoss: 90,
      target: 120,
      trend: "Bullish",
      candlestickPattern: "JC Type 2",
      strategyName: "JC Type 2 Breakout",
      starRating: 4,
      ...overrides,
    } as CuratedEntry,
  };
}

function headerCells(csv: string): string[] {
  return csv.split("\n")[0].split(",").map((cell) => cell.replace(/^"|"$/g, ""));
}

function dataCells(csv: string): string[] {
  return csv.split("\n")[1].split(",").map((cell) => cell.replace(/^"|"$/g, ""));
}

test("default table follows the strategies spec order", () => {
  assert.deepEqual(WATCHLIST_DEFAULT_COLUMN_ORDER, [
    "sNo",
    "date",
    "time",
    "days",
    "exchange",
    "companyName",
    "cmp",
    "strategyName",
    "trend",
    "upside",
    "downside",
    "buy",
    "sell",
    "entryToTargetPct",
    "starRating",
    "actions",
  ]);
});

test("header groups pair Upside/Down Side and Buy/Sell", () => {
  const labels = WATCHLIST_HEADER_GROUPS.map((group) => group.label);
  assert.deepEqual(labels, ["Target", "Entry Type"]);
  for (const group of WATCHLIST_HEADER_GROUPS) {
    const start = WATCHLIST_DEFAULT_COLUMN_ORDER.indexOf(group.keys[0]);
    assert.ok(start >= 0, `${group.label} columns are on the table`);
    assert.deepEqual(
      WATCHLIST_DEFAULT_COLUMN_ORDER.slice(start, start + group.keys.length),
      group.keys,
    );
  }
});

test("csv shows the spec headers and values", () => {
  const csv = buildWatchlistCsv([curatedRow()], WATCHLIST_DEFAULT_COLUMN_ORDER, 0);
  assert.deepEqual(headerCells(csv), [
    "S No",
    "Date",
    "Time",
    "Days",
    "Exchange",
    "Name of the Company",
    "CMP",
    "Name of the Strategy",
    "Trend",
    "Upside",
    "Down Side",
    "Buy",
    "Sell",
    "Entry to Target Rs. (in %)",
    "Star Rating",
  ]);
  const cells = dataCells(csv);
  const at = (key: string) =>
    cells[WATCHLIST_DEFAULT_COLUMN_ORDER.indexOf(key)];
  assert.equal(at("strategyName"), "JC Type 2 Breakout");
  assert.equal(at("upside"), "120");
  assert.equal(at("downside"), "90");
  assert.equal(at("buy"), "100");
  assert.equal(at("sell"), "120");
  assert.equal(at("entryToTargetPct"), "20");
  assert.equal(at("starRating"), "4");
});

test("csv blanks missing strategy data instead of guessing", () => {
  const csv = buildWatchlistCsv(
    [
      curatedRow({
        strategyName: undefined,
        starRating: undefined,
        target: undefined,
        entry: 0,
      }),
    ],
    WATCHLIST_DEFAULT_COLUMN_ORDER,
    0,
  );
  const cells = dataCells(csv);
  const at = (key: string) =>
    cells[WATCHLIST_DEFAULT_COLUMN_ORDER.indexOf(key)];
  assert.equal(at("strategyName"), "");
  assert.equal(at("upside"), "");
  assert.equal(at("sell"), "");
  assert.equal(at("entryToTargetPct"), "");
  assert.equal(at("starRating"), "");
});

test("entry-to-target sorts numerically with blanks last", () => {
  const rows = [
    curatedRow({ entry: 100, target: 110 }),
    curatedRow({ entry: 100, target: undefined }),
    curatedRow({ entry: 100, target: 130 }),
  ];
  const asc = sortRowsByColumn(rows, "entryToTargetPct", "asc").map(
    (row) => row.curated?.target ?? null,
  );
  assert.deepEqual(asc, [110, 130, null]);
  const desc = sortRowsByColumn(rows, "entryToTargetPct", "desc").map(
    (row) => row.curated?.target ?? null,
  );
  assert.deepEqual(desc, [130, 110, null]);
});
