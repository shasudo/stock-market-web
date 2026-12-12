import type { AddedColumnDefinition } from "@/lib/screener-columns";
import type { MarketAddedColumnValue } from "./client-contract";
import { BASIC_CANDLESTICK_PATTERN_IDS } from "@/lib/technical/patterns";
import {
  patternSummaryLabel,
  patternTimeframeLabel,
  type PatternHit,
} from "./pattern-summary";

export interface CandlestickMatch {
  readonly label: string;
  readonly timeframeLabel: string;
}

/**
 * Display rule for the candlestick summary cells: only the highest-priority
 * match (first in screener order) is shown. Filtering and the filter menus
 * still see every match.
 */
export function topCandlestickMatch(
  matches: readonly CandlestickMatch[],
): CandlestickMatch[] {
  return matches.slice(0, 1);
}

interface MatchableValue {
  readonly state: string;
  readonly display: string;
  readonly numericValue?: number;
}

function isDetected(value: MatchableValue): boolean {
  if (value.state !== "ready") return false;
  if (value.numericValue === 1) return true;
  return value.display.trim().toLowerCase() === "yes";
}

function isWarming(value: MatchableValue): boolean {
  return (
    value.state === "warming-live-feed" || value.state === "warming-intraday"
  );
}

/**
 * The highest-priority detected pattern among a consolidated column's picks:
 * first in BASIC_CANDLESTICK_PATTERN_IDS order ("strongest formation first"),
 * regardless of picker order. Used by the single per-timeframe candlestick
 * column and by the summary cell's intraday top-up.
 */
export function topSelectedCandlestickMatch(
  itemIds: readonly string[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
  timeframeId: string,
): CandlestickMatch | undefined {
  if (!values) return undefined;
  const wanted = new Set(itemIds);
  for (const id of BASIC_CANDLESTICK_PATTERN_IDS) {
    if (!wanted.has(id)) continue;
    const value = values[`${timeframeId}:candlesticks:${id}`];
    if (value && isDetected(value)) {
      return {
        label: patternSummaryLabel(id),
        timeframeLabel: patternTimeframeLabel(timeframeId),
      };
    }
  }
  return undefined;
}

/**
 * Whether a consolidated column is still waiting on values: any picked
 * pattern without a settled value keeps the cell in its loading state.
 */
export function isTopPickPending(
  itemIds: readonly string[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
  timeframeId: string,
): boolean {
  if (!values) return true;
  return itemIds.some((id) => {
    const value = values[`${timeframeId}:candlesticks:${id}`];
    return !value || isWarming(value);
  });
}

/**
 * Derives the single per-timeframe candlestick values from the already-fetched
 * per-pattern values, so the consolidated column renders like any other cell.
 * Rows with no values yet are left absent; rows still loading get the warming
 * state the generic cell renders as "Syncing…".
 */
export function injectConsolidatedCandlestickValues(
  allValues: Readonly<
    Record<string, Readonly<Record<string, MarketAddedColumnValue>> | undefined>
  >,
  columns: readonly AddedColumnDefinition[],
): Record<string, Record<string, MarketAddedColumnValue>> {
  const picks = columns.filter(
    (column): column is AddedColumnDefinition & {
      readonly selectedItemIds: readonly string[];
    } =>
      column.kind === "candlestick-top-pick" &&
      (column.selectedItemIds?.length ?? 0) > 0,
  );
  if (picks.length === 0) {
    return allValues as Record<string, Record<string, MarketAddedColumnValue>>;
  }
  const merged: Record<string, Record<string, MarketAddedColumnValue>> = {};
  for (const [instrumentKey, values] of Object.entries(allValues)) {
    const row: Record<string, MarketAddedColumnValue> = { ...(values ?? {}) };
    for (const column of picks) {
      const itemIds = column.selectedItemIds ?? [];
      if (!values) continue;
      const top = topSelectedCandlestickMatch(
        itemIds,
        values,
        column.timeframeId,
      );
      if (top) {
        row[column.id] = {
          state: "ready",
          display: top.label,
          numericValue: 1,
        };
      } else if (isTopPickPending(itemIds, values, column.timeframeId)) {
        row[column.id] = { state: "warming-intraday", display: "…" };
      } else {
        row[column.id] = { state: "ready", display: "No" };
      }
    }
    merged[instrumentKey] = row;
  }
  return merged;
}

/**
 * Detected patterns for one table row in the given group, derived from the
 * already-evaluated option columns (the same values the Yes/No cells
 * render). Other groups, change columns, and non-ready values never
 * contribute.
 */
export function patternMatchesForRow(
  addedColumns: readonly AddedColumnDefinition[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
  groupId: string,
): CandlestickMatch[] {
  if (!values) return [];
  const matches: CandlestickMatch[] = [];
  for (const column of addedColumns) {
    if (column.groupId !== groupId) {
      continue;
    }
    if (column.kind === "candlestick-top-pick") {
      const top = topSelectedCandlestickMatch(
        column.selectedItemIds ?? [],
        values,
        column.timeframeId,
      );
      if (top) matches.push(top);
      continue;
    }
    if (column.kind !== "option" || !column.itemId) {
      continue;
    }
    const value = values[column.id];
    if (!value || !isDetected(value)) continue;
    matches.push({
      label: column.label,
      timeframeLabel: column.timeframeLabel,
    });
  }
  return matches;
}

/**
 * Detected candlestick patterns for one table row, derived from the
 * already-evaluated candlestick option columns (the same values the Yes/No
 * cells render). Other groups, change columns, and non-ready values never
 * contribute.
 */
export function candlestickMatchesForRow(
  addedColumns: readonly AddedColumnDefinition[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
): CandlestickMatch[] {
  return patternMatchesForRow(addedColumns, values, "candlesticks");
}

/** Whether any selected option column in the given group exists. */
export function hasPatternSelection(
  addedColumns: readonly AddedColumnDefinition[],
  groupId: string,
): boolean {
  return addedColumns.some(
    (column) =>
      column.groupId === groupId &&
      ((column.kind === "option" && Boolean(column.itemId)) ||
        (column.kind === "candlestick-top-pick" &&
          (column.selectedItemIds?.length ?? 0) > 0)),
  );
}

/** Whether any selected candlestick option column still lacks a value. */
export function hasCandlestickSelection(
  addedColumns: readonly AddedColumnDefinition[],
): boolean {
  return hasPatternSelection(addedColumns, "candlesticks");
}

/** Whether a selected column in the given group is still loading for this row. */
export function isPatternPendingForRow(
  addedColumns: readonly AddedColumnDefinition[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
  groupId: string,
): boolean {
  if (!hasPatternSelection(addedColumns, groupId)) return false;
  if (!values) return true;
  return addedColumns.some((column) => {
    if (column.groupId !== groupId) {
      return false;
    }
    if (column.kind === "candlestick-top-pick") {
      return isTopPickPending(
        column.selectedItemIds ?? [],
        values,
        column.timeframeId,
      );
    }
    if (column.kind !== "option" || !column.itemId) {
      return false;
    }
    const value = values[column.id];
    return (
      !value ||
      value.state === "warming-live-feed" ||
      value.state === "warming-intraday"
    );
  });
}

/** Whether a selected candlestick column is still loading for this row. */
export function isCandlestickPendingForRow(
  addedColumns: readonly AddedColumnDefinition[],
  values: Readonly<Record<string, MatchableValue>> | undefined,
): boolean {
  return isPatternPendingForRow(addedColumns, values, "candlesticks");
}

/**
 * What a summary cell shows: the server-detected patterns (one entry per
 * pattern and timeframe), followed by any detection from a pattern column
 * the user added on a timeframe the server summary does not scan (intraday,
 * live feed). Duplicates of the same pattern on the same timeframe collapse.
 */
export function combinePatternMatches(
  hits: readonly PatternHit[] | undefined,
  addedMatches: readonly CandlestickMatch[],
): CandlestickMatch[] {
  const seen = new Set<string>();
  const combined: CandlestickMatch[] = [];
  const push = (match: CandlestickMatch) => {
    const key = `${match.label}\u0000${match.timeframeLabel}`;
    if (seen.has(key)) return;
    seen.add(key);
    combined.push(match);
  };
  for (const hit of hits ?? []) {
    for (const timeframeId of hit.timeframeIds) {
      push({
        label: patternSummaryLabel(hit.id),
        timeframeLabel: patternTimeframeLabel(timeframeId),
      });
    }
  }
  for (const match of addedMatches) push(match);
  return combined;
}
