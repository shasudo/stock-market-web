/**
 * Pure helpers for the chart watchlist list-management menu
 * (create, copy, rename, import, export, clear). No dependencies so the
 * import parser stays unit-testable without touching the network.
 */

/** Split pasted text into new, valid symbols, skipping dupes and junk. */
export function parseImportSymbols(
  text: string,
  existing: readonly string[],
): string[] {
  const seen = new Set(existing.map((symbol) => symbol.toUpperCase()));
  const out: string[] = [];
  for (const part of text.toUpperCase().split(/[\s,;]+/)) {
    const symbol = part.trim().replace(/^\$/, "");
    if (!/^[A-Z0-9&.\-]{1,20}$/.test(symbol)) continue;
    if (seen.has(symbol)) continue;
    seen.add(symbol);
    out.push(symbol);
  }
  return out;
}

/** File-safe export name for a watchlist folder. */
export function watchlistExportFilename(name: string): string {
  const safe = name.trim().replace(/[^\w\-]+/g, "_").replace(/^_+|_+$/g, "");
  return `${safe || "watchlist"}.csv`;
}

/** Default name offered when copying a list. */
export function copyWatchlistName(name: string): string {
  return `${name} copy`;
}
