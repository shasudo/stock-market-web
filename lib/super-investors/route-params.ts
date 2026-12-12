import {
  SUPER_INVESTOR_CATEGORIES,
  type SuperInvestorCategory,
} from "./classify";

const LEGACY_RETAIL_VALUES = new Set(["public", "corporate", "angel"]);

export function readCategory(url: URL): SuperInvestorCategory {
  const raw = url.searchParams.get("category")?.toLowerCase() ?? "";
  const value = LEGACY_RETAIL_VALUES.has(raw) ? "retail" : raw;
  return (SUPER_INVESTOR_CATEGORIES as readonly string[]).includes(value)
    ? (value as SuperInvestorCategory)
    : "retail";
}

export function readLimit(url: URL, fallback: number, max: number): number {
  const parsed = Number.parseInt(url.searchParams.get("limit") ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, max);
}

export function readSearch(url: URL): string | undefined {
  const value = url.searchParams.get("search")?.trim() ?? "";
  return value ? value.slice(0, 80) : undefined;
}

/** Live prices move every minute; never let a proxy or the browser hold one. */
export const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;
