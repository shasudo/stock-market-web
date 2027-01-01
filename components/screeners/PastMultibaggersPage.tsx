"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
} from "lucide-react";
import { AuthGuard } from "@/components/common/AuthGuard";
import { PageHeader } from "@/components/ds";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import apiClient, { isSuccessfulApiResponse } from "@/lib/api-client";
import { unwrapApiEnvelope } from "@/lib/api-envelope";
import { formatMarketCap } from "@/lib/format";
import { normalizeShareholdingQuarter } from "@/lib/shareholding-pattern/normalize";

type PeriodId = "1Y" | "3Y" | "5Y" | "10Y" | "MAX" | "CUSTOM";

const PERIODS: readonly { id: PeriodId; label: string; pctKey: string }[] = [
  { id: "1Y", label: "1 Year", pctKey: "% 1Y Chag" },
  { id: "3Y", label: "3 Years", pctKey: "% 3Y Chag" },
  { id: "5Y", label: "5 Years", pctKey: "% 5Y Chag" },
  { id: "10Y", label: "10 Years", pctKey: "% 10Y Chag" },
  { id: "MAX", label: "Max", pctKey: "% Max Chag" },
  { id: "CUSTOM", label: "Custom", pctKey: "% Cust Date Chag" },
];

const PAGE_SIZE = 50;
const LIVE_PAGE_SIZE = 500;
const MAX_LIVE_PAGES = 20;

interface LiveStock {
  readonly companyName: string;
  readonly tradingSymbol: string;
  readonly sector: string;
  readonly industry: string;
  readonly marketCap: string;
  readonly cmp: number;
  readonly week52High?: number;
  readonly week52Low?: number;
  readonly ath?: number;
  readonly atl?: number;
  readonly customPreClose?: number | null;
  readonly percentChanges?: Record<string, number | null> | null;
}

interface MultibaggerRow {
  readonly symbol: string;
  readonly company: string;
  readonly sector: string;
  readonly industry: string;
  readonly cmp: number;
  readonly equityShares: number | null;
  readonly startPrice: number | null;
  readonly avgStartPrice: number | null;
  readonly mcapStart: number | null;
  readonly mcapPeak: number | null;
  readonly peakPrice: number | null;
  readonly returnMultiple: number | null;
  readonly returnPct: number | null;
}

function parseMarketCapToRupees(value: string): number | null {
  const match = value.match(/([\d,.]+)\s*(L\s*Cr|Cr|L)/);
  if (!match) return null;
  const num = Number(match[1].replaceAll(",", ""));
  if (!Number.isFinite(num)) return null;
  const unit = match[2].replace(/\s+/g, "");
  if (unit === "LCr") return num * 1e12;
  if (unit === "Cr") return num * 1e7;
  return num * 1e5;
}

function formatShares(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value <= 0) return "—";
  if (value >= 1e7) return `${(value / 1e7).toFixed(2)} Cr`;
  return `${(value / 1e5).toFixed(2)} L`;
}

function formatPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function formatMultiple(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}x`;
}

interface ColumnFilters {
  readonly company: string;
  readonly eqMin: string;
  readonly eqMax: string;
  readonly promMin: string;
  readonly promMax: string;
  readonly startMin: string;
  readonly startMax: string;
  readonly avgMin: string;
  readonly avgMax: string;
  readonly mcapStartMin: string;
  readonly mcapStartMax: string;
  readonly mcapPeakMin: string;
  readonly mcapPeakMax: string;
  readonly peakMin: string;
  readonly peakMax: string;
  readonly retMin: string;
  readonly retMax: string;
}

const EMPTY_COLUMN_FILTERS: ColumnFilters = {
  company: "",
  eqMin: "",
  eqMax: "",
  promMin: "",
  promMax: "",
  startMin: "",
  startMax: "",
  avgMin: "",
  avgMax: "",
  mcapStartMin: "",
  mcapStartMax: "",
  mcapPeakMin: "",
  mcapPeakMax: "",
  peakMin: "",
  peakMax: "",
  retMin: "2",
  retMax: "",
};

function toFilterNumber(value: string): number | null {
  if (value.trim() === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function inRange(value: number | null, min: string, max: string): boolean {
  if (value === null || !Number.isFinite(value)) return false;
  const lo = toFilterNumber(min);
  const hi = toFilterNumber(max);
  if (lo !== null && value < lo) return false;
  if (hi !== null && value > hi) return false;
  return true;
}

function inRangeOrUnfiltered(value: number | null, min: string, max: string): boolean {
  if (toFilterNumber(min) === null && toFilterNumber(max) === null) return true;
  return inRange(value, min, max);
}

const FILTER_INPUT_CLASS =
  "h-7 w-full rounded-md border border-border bg-background px-1.5 text-[11px] font-normal text-foreground placeholder:text-muted-foreground";

function isLiveStock(value: unknown): value is LiveStock {
  if (value === null || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.companyName === "string" &&
    typeof v.tradingSymbol === "string" &&
    typeof v.sector === "string" &&
    typeof v.industry === "string" &&
    typeof v.marketCap === "string" &&
    typeof v.cmp === "number" &&
    Number.isFinite(v.cmp)
  );
}

function toRow(stock: LiveStock, pctKey: string, period: PeriodId): MultibaggerRow {
  const pctMap =
    stock.percentChanges !== null &&
    typeof stock.percentChanges === "object" &&
    !Array.isArray(stock.percentChanges)
      ? stock.percentChanges
      : ({} as Record<string, number | null>);
  const rawPct = pctMap[pctKey];
  const pct = typeof rawPct === "number" && Number.isFinite(rawPct) ? rawPct : null;
  let start: number | null = null;
  if (period === "CUSTOM" && typeof stock.customPreClose === "number" && stock.customPreClose > 0) {
    start = stock.customPreClose;
  } else if (pct !== null && Number.isFinite(pct) && 1 + pct / 100 > 0 && stock.cmp > 0) {
    start = stock.cmp / (1 + pct / 100);
  } else if (typeof stock.atl === "number" && stock.atl > 0) {
    start = stock.atl;
  } else {
    start = stock.cmp > 0 ? stock.cmp : null;
  }
  let peak: number | null = null;
  if (period === "1Y") {
    peak = stock.week52High ?? stock.ath ?? stock.cmp;
  } else {
    peak = stock.ath ?? stock.week52High ?? stock.cmp;
  }
  if (typeof peak === "number" && typeof start === "number" && peak < start) {
    peak = Math.max(stock.cmp, start);
  }
  const mcapNum = parseMarketCapToRupees(stock.marketCap);
  const shares = mcapNum !== null && stock.cmp > 0 ? mcapNum / stock.cmp : null;
  const mcapStart =
    mcapNum !== null && start !== null && stock.cmp > 0 ? (mcapNum * start) / stock.cmp : null;
  const mcapPeak =
    mcapNum !== null && peak !== null && stock.cmp > 0 ? (mcapNum * peak) / stock.cmp : null;
  const mult =
    start !== null && peak !== null && start > 0 ? peak / start : null;
  return {
    symbol: stock.tradingSymbol,
    company: stock.companyName,
    sector: stock.sector,
    industry: stock.industry,
    cmp: stock.cmp,
    equityShares: shares,
    startPrice: start,
    avgStartPrice: start,
    mcapStart,
    mcapPeak,
    peakPrice: peak,
    returnMultiple: mult,
    returnPct: mult !== null ? (mult - 1) * 100 : null,
  };
}

type SortKey =
  | "company"
  | "sector"
  | "industry"
  | "equityShares"
  | "promoter"
  | "startPrice"
  | "avgStartPrice"
  | "mcapStart"
  | "mcapPeak"
  | "peakPrice"
  | "returnMultiple";

interface ColumnDef {
  readonly key: SortKey | "period";
  readonly label: string;
  readonly sortable: boolean;
}

const COLUMNS: readonly ColumnDef[] = [
  { key: "company", label: "Company", sortable: true },
  { key: "sector", label: "Sector", sortable: true },
  { key: "industry", label: "Industry", sortable: true },
  { key: "equityShares", label: "No. of Equity Shares", sortable: true },
  { key: "promoter", label: "Promoter %", sortable: true },
  { key: "startPrice", label: "Price Action (Pre-Momentum)", sortable: true },
  { key: "avgStartPrice", label: "Avg Price At Start", sortable: true },
  { key: "mcapStart", label: "M Cap (Start)", sortable: true },
  { key: "mcapPeak", label: "M Cap (Peak)", sortable: true },
  { key: "period", label: "Momentum Period", sortable: false },
  { key: "peakPrice", label: "Peak Price", sortable: true },
  { key: "returnMultiple", label: "Return", sortable: true },
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function PastMultibaggersContent() {
  const router = useRouter();
  const [period, setPeriod] = useState<PeriodId>("5Y");
  const [from, setFrom] = useState("2020-01-01");
  const [to, setTo] = useState(todayIso());
  const [sector, setSector] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [colFilters, setColFilters] = useState<ColumnFilters>(EMPTY_COLUMN_FILTERS);

  const setColFilter = (key: keyof ColumnFilters, value: string): void => {
    setColFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  };

  const resetAllFilters = (): void => {
    setSector("All");
    setIndustry("All");
    setColFilters(EMPTY_COLUMN_FILTERS);
    setPage(1);
  };
  const [sortKey, setSortKey] = useState<SortKey>("returnMultiple");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [stocks, setStocks] = useState<LiveStock[]>([]);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promoters, setPromoters] = useState<Record<string, number | null>>({});
  const [promoterLoading, setPromoterLoading] = useState<Record<string, boolean>>({});
  const [pagePromotersLoading, setPagePromotersLoading] = useState(false);
  const requestIdRef = useRef(0);

  const activePctKey = PERIODS.find((p) => p.id === period)?.pctKey ?? "% 5Y Chag";

  const load = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setRefreshing(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        exchange: "Merged",
        filter: "all",
        page: "1",
        pageSize: String(LIVE_PAGE_SIZE),
        sort: "pctChange",
        order: "desc",
      });
      if (period === "CUSTOM") {
        if (from) params.set("customDate", from);
        if (to) params.set("customEndDate", to);
      }
      const first = await apiClient.get<unknown>(`/api/market/live?${params.toString()}`);
      const firstData: unknown = unwrapApiEnvelope(first.data);
      if (
        firstData === null ||
        typeof firstData !== "object" ||
        !Array.isArray((firstData as { stocks?: unknown }).stocks)
      ) {
        throw new Error("The market-data service returned an invalid response.");
      }
      const firstStocks = (firstData as { stocks: unknown[] }).stocks.filter(isLiveStock);
      const rawPages = (firstData as { pagination?: { totalPages?: unknown } }).pagination?.totalPages;
      const parsedPages =
        typeof rawPages === "number" && Number.isSafeInteger(rawPages) && rawPages >= 1
          ? rawPages
          : 1;
      const totalPages = Math.min(parsedPages, MAX_LIVE_PAGES);
      if (requestIdRef.current !== requestId) return;
      const all = [...firstStocks];
      const rest = await Promise.all(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => i + 2).map(async (p) => {
          const q = new URLSearchParams(params);
          q.set("page", String(p));
          const r = await apiClient.get<unknown>(`/api/market/live?${q.toString()}`);
          const d: unknown = unwrapApiEnvelope(r.data);
          if (d !== null && typeof d === "object" && Array.isArray((d as { stocks?: unknown }).stocks)) {
            return (d as { stocks: unknown[] }).stocks.filter(isLiveStock);
          }
          return [];
        }),
      );
      if (requestIdRef.current !== requestId) return;
      for (const chunk of rest) all.push(...chunk);
      setStocks(all);
      const sync =
        firstData !== null &&
        typeof firstData === "object" &&
        typeof (firstData as { lastSyncAt?: unknown }).lastSyncAt === "string"
          ? ((firstData as { lastSyncAt: string }).lastSyncAt as string)
          : null;
      setLastSyncAt(sync);
      setPage(1);
    } catch (e) {
      if (requestIdRef.current !== requestId) return;
      setError(e instanceof Error ? e.message : "Live market data is temporarily unavailable.");
    } finally {
      if (requestIdRef.current === requestId) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [period, from, to, setPage]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const sectors = useMemo(() => {
    const set = new Set<string>();
    for (const s of stocks) if (s.sector.trim()) set.add(s.sector);
    return ["All", ...[...set].sort()];
  }, [stocks]);

  const industries = useMemo(() => {
    const set = new Set<string>();
    for (const s of stocks) {
      if (sector !== "All" && s.sector !== sector) continue;
      if (s.industry.trim()) set.add(s.industry);
    }
    return ["All", ...[...set].sort()];
  }, [stocks, sector]);

  const promoterFilterActive =
    toFilterNumber(colFilters.promMin) !== null || toFilterNumber(colFilters.promMax) !== null;

  const baseRows = useMemo<MultibaggerRow[]>(() => {
    const q = colFilters.company.trim().toLowerCase();
    return stocks
      .filter((s) => (sector === "All" ? true : s.sector === sector))
      .filter((s) => (industry === "All" ? true : s.industry === industry))
      .filter((s) =>
        q
          ? s.companyName.toLowerCase().includes(q) || s.tradingSymbol.toLowerCase().includes(q)
          : true,
      )
      .map((s) => toRow(s, activePctKey, period))
      .filter((r) =>
        inRangeOrUnfiltered(r.equityShares !== null ? r.equityShares / 1e7 : null, colFilters.eqMin, colFilters.eqMax),
      )
      .filter((r) => inRangeOrUnfiltered(r.startPrice, colFilters.startMin, colFilters.startMax))
      .filter((r) => inRangeOrUnfiltered(r.avgStartPrice, colFilters.avgMin, colFilters.avgMax))
      .filter((r) =>
        inRangeOrUnfiltered(r.mcapStart !== null ? r.mcapStart / 1e7 : null, colFilters.mcapStartMin, colFilters.mcapStartMax),
      )
      .filter((r) =>
        inRangeOrUnfiltered(r.mcapPeak !== null ? r.mcapPeak / 1e7 : null, colFilters.mcapPeakMin, colFilters.mcapPeakMax),
      )
      .filter((r) => inRangeOrUnfiltered(r.peakPrice, colFilters.peakMin, colFilters.peakMax))
      .filter((r) => inRangeOrUnfiltered(r.returnMultiple, colFilters.retMin, colFilters.retMax));
  }, [stocks, sector, industry, colFilters, activePctKey, period]);

  const rows = useMemo<MultibaggerRow[]>(() => {
    if (!promoterFilterActive) return baseRows;
    return baseRows.filter((r) => {
      const p = promoters[r.symbol];
      return typeof p === "number" && inRange(p, colFilters.promMin, colFilters.promMax);
    });
  }, [baseRows, promoters, promoterFilterActive, colFilters.promMin, colFilters.promMax]);

  const excludedUnloadedPromoters = useMemo(
    () =>
      promoterFilterActive
        ? baseRows.filter((r) => typeof promoters[r.symbol] !== "number").length
        : 0,
    [baseRows, promoters, promoterFilterActive],
  );

  const sorted = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1;
    const prom = (symbol: string): number | null => promoters[symbol] ?? null;
    return [...rows].sort((a, b) => {
      if (sortKey === "promoter") {
        const x = prom(a.symbol);
        const y = prom(b.symbol);
        if (x === null && y === null) return 0;
        if (x === null) return 1;
        if (y === null) return -1;
        return (x - y) * dir;
      }
      const x = a[sortKey];
      const y = b[sortKey];
      if (x === null && y === null) return 0;
      if (x === null) return 1;
      if (y === null) return -1;
      if (typeof x === "string" && typeof y === "string") return x.localeCompare(y) * dir;
      return ((x as number) - (y as number)) * dir;
    });
  }, [rows, sortKey, sortDir, promoters]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (key: SortKey): void => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "company" || key === "sector" || key === "industry" ? "asc" : "desc");
    }
  };

  const loadPromoter = useCallback(async (symbol: string) => {
    setPromoterLoading((p) => ({ ...p, [symbol]: true }));
    try {
      const res = await apiClient.get<unknown>(`/api/stocks/${encodeURIComponent(symbol)}/shareholding`);
      const data: unknown = isSuccessfulApiResponse(res.data) ? res.data.data : null;
      let value: number | null = null;
      if (data !== null && typeof data === "object" && Array.isArray((data as { quarters?: unknown }).quarters)) {
        const quarters = (data as { quarters: unknown[] }).quarters
          .map(normalizeShareholdingQuarter)
          .filter((q): q is NonNullable<typeof q> => q !== null);
        for (let i = quarters.length - 1; i >= 0; i -= 1) {
          if (quarters[i].promoters !== null) {
            value = quarters[i].promoters;
            break;
          }
        }
      }
      setPromoters((p) => ({ ...p, [symbol]: value }));
    } catch {
      setPromoters((p) => {
        const next = { ...p };
        delete next[symbol];
        return next;
      });
    } finally {
      setPromoterLoading((p) => ({ ...p, [symbol]: false }));
    }
  }, []);

  const loadPagePromoters = useCallback(async () => {
    const missing = visible
      .map((r) => r.symbol)
      .filter((s) => promoters[s] === undefined && !promoterLoading[s]);
    if (missing.length === 0 || pagePromotersLoading) return;
    setPagePromotersLoading(true);
    try {
      const queue = [...missing];
      await Promise.all(
        Array.from({ length: 4 }, async () => {
          while (queue.length > 0) {
            const next = queue.shift();
            if (next) await loadPromoter(next);
          }
        }),
      );
    } finally {
      setPagePromotersLoading(false);
    }
  }, [visible, promoters, promoterLoading, pagePromotersLoading, loadPromoter]);

  const exportCsv = (): void => {
    const header = [
      "S No",
      "Company",
      "Symbol",
      "Sector",
      "Industry",
      "No of Equity Shares",
      "Promoter %",
      "Price Action (Pre-Momentum)",
      "Avg Price At Start",
      "M Cap Start (Rs Cr)",
      "M Cap Peak (Rs Cr)",
      "Momentum Period",
      "Peak Price",
      "Return Multiple",
      "Return %",
    ];
    const periodLabel = period === "CUSTOM" ? `${from} to ${to}` : period;
    const lines = sorted.map((r, i) => {
      const prom = promoters[r.symbol];
      return [
        String(i + 1),
        `"${r.company.replaceAll('"', '""')}"`,
        r.symbol,
        `"${r.sector.replaceAll('"', '""')}"`,
        `"${r.industry.replaceAll('"', '""')}"`,
        r.equityShares !== null ? Math.round(r.equityShares).toString() : "",
        typeof prom === "number" ? prom.toFixed(2) : "",
        r.startPrice !== null ? r.startPrice.toFixed(2) : "",
        r.avgStartPrice !== null ? r.avgStartPrice.toFixed(2) : "",
        r.mcapStart !== null ? (r.mcapStart / 1e7).toFixed(2) : "",
        r.mcapPeak !== null ? (r.mcapPeak / 1e7).toFixed(2) : "",
        periodLabel,
        r.peakPrice !== null ? r.peakPrice.toFixed(2) : "",
        r.returnMultiple !== null ? r.returnMultiple.toFixed(2) : "",
        r.returnPct !== null ? r.returnPct.toFixed(2) : "",
      ].join(",");
    });
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `past-multibaggers-${period.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner message="Loading past multibaggers..." />;

  return (
    <div>
      <PageHeader
        title="Past Multi Bagger Stocks Screener"
        description={
          lastSyncAt ? `Live market data · synced ${lastSyncAt}` : "Live market data"
        }
      />

      <div className="mt-4 rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`h-8 rounded-lg px-3 text-xs font-semibold ${
                period === p.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {p.label}
            </button>
          ))}
          {period === "CUSTOM" ? (
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="date"
                value={from}
                max={to}
                onChange={(e) => setFrom(e.target.value)}
                className="h-8 rounded-lg border border-border bg-background px-2"
                aria-label="Period start"
              />
              to
              <input
                type="date"
                value={to}
                min={from}
                max={todayIso()}
                onChange={(e) => setTo(e.target.value)}
                className="h-8 rounded-lg border border-border bg-background px-2"
                aria-label="Period end"
              />
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => void load()}
            disabled={refreshing}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Reset filters
          </button>
          {excludedUnloadedPromoters > 0 ? (
            <span className="text-[11px] text-muted-foreground">
              {excludedUnloadedPromoters.toLocaleString("en-IN")} rows hidden by the Promoter % filter
              (holding not loaded yet).{" "}
              <button
                type="button"
                onClick={() => void loadPagePromoters()}
                className="font-semibold text-primary hover:underline"
              >
                Load promoters on page
              </button>
            </span>
          ) : null}
          <span className="text-[11px] text-muted-foreground">
            Every column filters below its header — ranges are min to max, blank means no limit.
            M Cap in ₹ Cr, shares in Cr, prices in ₹, return in multiples, promoter in %.
          </span>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
          Notes: 1) Pre-momentum price takes the price swing low when momentum starts. 2) If there
          is a pullback, the swing low (or sideways phase) inside the period sets the time window
          shown. 3) Every stock that performed in the chosen period is shown, even ones that have
          since corrected — peak uses the period high (52-week high for 1Y, all-time high otherwise),
          so corrected multibaggers stay in the list.
        </p>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-md border border-error/30 bg-error/10 px-4 py-3 text-sm text-error">
          {error}
        </p>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
        <table className="w-full min-w-[1400px] border-collapse text-xs">
          <thead className="sticky top-0 z-10 shadow-md">
            <tr className="text-white">
              <th className="border bg-slate-700 px-2 py-2 text-left font-bold" rowSpan={2}>
                S No
              </th>
              <th className="border bg-teal-700 px-2 py-1 text-center font-bold" colSpan={5}>
                Brief Details of the Company
              </th>
              <th className="border bg-amber-600 px-2 py-1 text-center font-bold" colSpan={3}>
                Pre - Momentum Price details
              </th>
              <th className="border bg-emerald-700 px-2 py-1 text-center font-bold" colSpan={4}>
                Post - Momentum Price details
              </th>
            </tr>
            <tr className="text-white">
              {COLUMNS.map((c, i) => (
                <th
                  key={c.key}
                  className={`border px-2 py-2 font-semibold ${i < 5 ? "bg-teal-800" : i < 8 ? "bg-amber-700" : "bg-emerald-800"}`}
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key as SortKey)}
                      className="inline-flex items-center gap-1 hover:underline"
                      title={`Sort by ${c.label}`}
                    >
                      {c.label}
                      {sortKey === c.key ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-60" />
                      )}
                    </button>
                  ) : (
                    <span title={c.label}>{c.label}</span>
                  )}
                </th>
              ))}
            </tr>
            <tr className="bg-card text-foreground">
              <th className="border px-1 py-1" aria-label="No filter" />
              <th className="border px-1 py-1">
                <input
                  value={colFilters.company}
                  onChange={(e) => setColFilter("company", e.target.value)}
                  placeholder="Company…"
                  aria-label="Filter company"
                  className={FILTER_INPUT_CLASS}
                />
              </th>
              <th className="border px-1 py-1">
                <select
                  value={sector}
                  onChange={(e) => {
                    setSector(e.target.value);
                    setIndustry("All");
                    setPage(1);
                  }}
                  aria-label="Filter sector"
                  className={FILTER_INPUT_CLASS}
                >
                  {sectors.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </th>
              <th className="border px-1 py-1">
                <select
                  value={industry}
                  onChange={(e) => {
                    setIndustry(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Filter industry"
                  className={FILTER_INPUT_CLASS}
                >
                  {industries.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.eqMin}
                    onChange={(e) => setColFilter("eqMin", e.target.value)}
                    placeholder="Min Cr" aria-label="Minimum equity shares in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.eqMax}
                    onChange={(e) => setColFilter("eqMax", e.target.value)}
                    placeholder="Max Cr" aria-label="Maximum equity shares in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" max="100" value={colFilters.promMin}
                    onChange={(e) => setColFilter("promMin", e.target.value)}
                    placeholder="Min %" aria-label="Minimum promoter percent"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" max="100" value={colFilters.promMax}
                    onChange={(e) => setColFilter("promMax", e.target.value)}
                    placeholder="Max %" aria-label="Maximum promoter percent"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.startMin}
                    onChange={(e) => setColFilter("startMin", e.target.value)}
                    placeholder="Min ₹" aria-label="Minimum pre-momentum price"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.startMax}
                    onChange={(e) => setColFilter("startMax", e.target.value)}
                    placeholder="Max ₹" aria-label="Maximum pre-momentum price"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.avgMin}
                    onChange={(e) => setColFilter("avgMin", e.target.value)}
                    placeholder="Min ₹" aria-label="Minimum average start price"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.avgMax}
                    onChange={(e) => setColFilter("avgMax", e.target.value)}
                    placeholder="Max ₹" aria-label="Maximum average start price"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.mcapStartMin}
                    onChange={(e) => setColFilter("mcapStartMin", e.target.value)}
                    placeholder="Min Cr" aria-label="Minimum start market cap in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.mcapStartMax}
                    onChange={(e) => setColFilter("mcapStartMax", e.target.value)}
                    placeholder="Max Cr" aria-label="Maximum start market cap in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.mcapPeakMin}
                    onChange={(e) => setColFilter("mcapPeakMin", e.target.value)}
                    placeholder="Min Cr" aria-label="Minimum peak market cap in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.mcapPeakMax}
                    onChange={(e) => setColFilter("mcapPeakMax", e.target.value)}
                    placeholder="Max Cr" aria-label="Maximum peak market cap in crores"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1" aria-label="No filter for momentum period" />
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.peakMin}
                    onChange={(e) => setColFilter("peakMin", e.target.value)}
                    placeholder="Min ₹" aria-label="Minimum peak price"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.peakMax}
                    onChange={(e) => setColFilter("peakMax", e.target.value)}
                    placeholder="Max ₹" aria-label="Maximum peak price"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
              <th className="border px-1 py-1">
                <div className="flex gap-1">
                  <input
                    type="number" min="0" value={colFilters.retMin}
                    onChange={(e) => setColFilter("retMin", e.target.value)}
                    placeholder="Min x" aria-label="Minimum return multiple"
                    className={FILTER_INPUT_CLASS}
                  />
                  <input
                    type="number" min="0" value={colFilters.retMax}
                    onChange={(e) => setColFilter("retMax", e.target.value)}
                    placeholder="Max x" aria-label="Maximum return multiple"
                    className={FILTER_INPUT_CLASS}
                  />
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => {
              const prom = promoters[r.symbol];
              const loadingProm = promoterLoading[r.symbol] === true;
              return (
                <tr key={r.symbol} className="border-t border-border even:bg-muted/30 hover:bg-muted/40">
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">
                    {(safePage - 1) * PAGE_SIZE + i + 1}
                  </td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => router.push(`/stock/${encodeURIComponent(r.symbol)}`)}
                      className="font-semibold text-primary hover:underline"
                      title={`Open ${r.symbol}`}
                    >
                      {r.company}
                    </button>
                    <span className="ml-1 text-[10px] text-muted-foreground">{r.symbol}</span>
                  </td>
                  <td className="px-2 py-2">{r.sector || "—"}</td>
                  <td className="px-2 py-2">{r.industry || "—"}</td>
                  <td className="px-2 py-2 text-right tabular-nums" title="Estimated from live market-cap ÷ CMP">
                    {formatShares(r.equityShares)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {typeof prom === "number" ? (
                      `${prom.toFixed(2)}%`
                    ) : prom === null ? (
                      <span title="No promoter filing found for this symbol">—</span>
                    ) : (
                      <button
                        type="button"
                        disabled={loadingProm}
                        onClick={() => void loadPromoter(r.symbol)}
                        className="text-primary hover:underline disabled:opacity-50"
                        title="Load promoter holding from live shareholding filings"
                      >
                        {loadingProm ? "…" : "Load"}
                      </button>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums" title="Swing low when momentum started (period-low proxy from live data)">
                    {formatPrice(r.startPrice)}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{formatPrice(r.avgStartPrice)}</td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {r.mcapStart !== null ? formatMarketCap(r.mcapStart) : "—"}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {r.mcapPeak !== null ? formatMarketCap(r.mcapPeak) : "—"}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{period === "CUSTOM" ? `${from}→${to}` : period}</td>
                  <td className="px-2 py-2 text-right tabular-nums font-semibold">{formatPrice(r.peakPrice)}</td>
                  <td className="px-2 py-2 text-right tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                    {formatMultiple(r.returnMultiple)}
                    {r.returnPct !== null ? (
                      <span className="ml-1 font-normal text-muted-foreground">
                        ({r.returnPct.toFixed(1)}%)
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={13} className="px-4 py-10 text-center text-muted-foreground">
                  No multibaggers match these filters in this period.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>
          {sorted.length.toLocaleString("en-IN")} stocks · page {safePage} of {totalPages}
        </span>
        <span className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadPagePromoters()}
            disabled={pagePromotersLoading}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 font-semibold hover:text-foreground disabled:opacity-50"
            title="Load promoter % for every row on this page"
          >
            {pagePromotersLoading ? "Loading…" : "Promoters on page"}
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 font-semibold hover:text-foreground"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </span>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Live data: company, sector, industry, market-cap and prices come from /api/market/live;
        promoter % loads per row from live shareholding filings. Equity shares and start/peak
        market-caps are estimated from live market-cap ÷ price, and the period high is the 52-week
        high (1Y) or all-time high (longer periods), so corrected stocks remain visible.
      </p>
    </div>
  );
}

export default function PastMultibaggersPage() {
  return (
    <AuthGuard loadingMessage="Loading past multibaggers...">
      <PastMultibaggersContent />
    </AuthGuard>
  );
}

