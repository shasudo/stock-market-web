/** Persisted placement of the floating favorites bar. Zero dependencies. */

export interface FavoritesBarPlacement {
  readonly x: number;
  readonly y: number;
  readonly collapsed: boolean;
}

export const DEFAULT_FAVORITES_BAR_PLACEMENT: FavoritesBarPlacement = {
  x: 0,
  y: 0,
  collapsed: false,
};

const BOUND = 4000;

/** Parse stored placement; anything malformed falls back to the default. */
export function parseFavoritesBarPlacement(
  value: unknown,
): FavoritesBarPlacement {
  if (typeof value !== "object" || value === null) {
    return DEFAULT_FAVORITES_BAR_PLACEMENT;
  }
  const record = value as Record<string, unknown>;
  const finite = (input: unknown): number | null =>
    typeof input === "number" &&
    Number.isFinite(input) &&
    Math.abs(input) <= BOUND
      ? input
      : null;
  return {
    x: finite(record.x) ?? 0,
    y: finite(record.y) ?? 0,
    collapsed: record.collapsed === true,
  };
}
