/**
 * View model for the 52-week and all-time pair tabs.
 *
 * The High/Low buttons rank the whole universe by the period change column,
 * while the Hit buttons list only stocks that touched a fresh extreme during
 * the session (52-week band on the 52-weeks tab, stored all-time extremes on
 * the all-time tab). Both map onto query params the backend already screens
 * (`filter`, `hit`, `ath`) — no day-mover filter is involved, which the old
 * day-mover buttons mislabelled.
 */

export type PairTabId = "52weeks" | "all_time";

export type PairViewId = "gainers" | "losers" | "hitHigh" | "hitLow";

export type AnyView = "all" | "gainers" | "losers" | "unchanged" | "hitHigh" | "hitLow";

/**
 * Hit views only exist on the pair tabs. Anywhere else they fall back to the
 * full list — sending them to the server as a day-mover filter would fail
 * backend validation ("Invalid market query parameters").
 */
export function resolveCurrentView(isPairTab: boolean, rawView: AnyView): AnyView {
  if (isPairTab) {
    return rawView === "all" || rawView === "unchanged" ? "gainers" : rawView;
  }
  if (rawView === "hitHigh" || rawView === "hitLow") return "all";
  return rawView;
}

export interface PairViewQuery {
  /** Button label in the segmented control. */
  readonly label: string;
  /** Table title and CSV name for the view. */
  readonly title: string;
  /** Day-mover filter sent to the server; pair views never day-filter. */
  readonly filter: "all";
  /** Fresh-extreme screen (`ath` on the all-time tab, `hit` otherwise). */
  readonly screen: "none" | "high" | "low";
  readonly sort: string;
  readonly order: "asc" | "desc";
  /** Tooltip explaining exactly what the view lists. */
  readonly hint: string;
}

const PERIOD_SORT: Record<PairTabId, string> = {
  "52weeks": "% 52W Chag",
  all_time: "% ATH&L Chag",
};

export function resolvePairView(tab: PairTabId, view: PairViewId): PairViewQuery {
  const periodSort = PERIOD_SORT[tab];
  const isAth = tab === "all_time";
  switch (view) {
    case "hitHigh":
      return {
        label: isAth ? "ATH Hit" : "52 Hit",
        title: isAth ? "Fresh All-Time Highs" : "Fresh 52-Week Highs",
        filter: "all",
        screen: "high",
        sort: "pctChange",
        order: "desc",
        hint: isAth
          ? "Stocks that touched a fresh all-time high today"
          : "Stocks that touched a fresh 52-week high today",
      };
    case "hitLow":
      return {
        label: isAth ? "ATL Hit" : "52 Low",
        title: isAth ? "Fresh All-Time Lows" : "Fresh 52-Week Lows",
        filter: "all",
        screen: "low",
        sort: "pctChange",
        order: "asc",
        hint: isAth
          ? "Stocks that touched a fresh all-time low today"
          : "Stocks that touched a fresh 52-week low today",
      };
    case "losers":
      return {
        label: isAth ? "All Time Low" : "52W Low",
        title: isAth ? "All-Time Lows" : "52-Week Lows",
        filter: "all",
        screen: "none",
        sort: periodSort,
        order: "asc",
        hint: isAth
          ? "Universe ranked by all-time change, worst first"
          : "Universe ranked by 52-week change, worst first",
      };
    case "gainers":
    default:
      return {
        label: isAth ? "All Time High" : "52W High",
        title: isAth ? "All-Time Highs" : "52-Week Highs",
        filter: "all",
        screen: "none",
        sort: periodSort,
        order: "desc",
        hint: isAth
          ? "Universe ranked by all-time change, best first"
          : "Universe ranked by 52-week change, best first",
      };
  }
}
