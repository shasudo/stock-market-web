"use client";

import { Fragment, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChartLine,
  Download,
  Filter,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  FALL_RECOVERY_BANDS,
  FALL_RECOVERY_ROWS,
  type FallRecoveryBand,
  type FallRecoveryRow,
} from "./dummy-data";
import {
  Pagination,
  PreviewCanvas,
  SelectField,
  StatCard,
} from "./preview-chrome";

const PAGE_SIZE = 12;

type SortKey =
  | "peak"
  | "bottom"
  | "recovery"
  | "peakLevel"
  | "bottomLevel"
  | "recoveryLevel"
  | "fallPct"
  | "daysToFall"
  | "recoveryDays"
  | "totalDays"
  | "returnOnRecovery";

const SORT_LABELS: Record<SortKey, string> = {
  peak: "Peak",
  bottom: "Bottom",
  recovery: "Recovery",
  peakLevel: "Peak level",
  bottomLevel: "Bottom level",
  recoveryLevel: "Recovery level",
  fallPct: "Absolute fall",
  daysToFall: "Days to fall",
  recoveryDays: "Recovery days",
  totalDays: "Total days",
  returnOnRecovery: "Return on recovery",
};

function cellValue(row: FallRecoveryRow, key: SortKey): string | number | null {
  switch (key) {
    case "peak":
      return row.peak;
    case "bottom":
      return row.bottom;
    case "recovery":
      return row.recovery;
    case "peakLevel":
      return row.peakLevel;
    case "bottomLevel":
      return row.bottomLevel;
    case "recoveryLevel":
      return row.recoveryLevel;
    case "fallPct":
      return row.fallPct;
    case "daysToFall":
      return row.daysToFall;
    case "recoveryDays":
      return row.recoveryDays;
    case "totalDays":
      return row.totalDays;
    case "returnOnRecovery":
      return row.returnOnRecovery;
  }
}

function fallTint(fallPct: number): string {
  const deep = Math.abs(fallPct);
  if (deep < 10) return "bg-emerald-100 text-emerald-800";
  if (deep < 20) return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

/** "Aug-99" → comparable month number (2-digit years 91–99 map to 19xx, else 20xx). */
function rowMonthNumber(monYear: string): number | null {
  const match = /^([A-Za-z]{3})-(\d{2})$/.exec(monYear.trim());
  if (!match) return null;
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const month = months.indexOf(match[1].toLowerCase());
  if (month < 0) return null;
  const yy = Number(match[2]);
  const year = yy >= 91 ? 1900 + yy : 2000 + yy;
  return year * 12 + month;
}

/** "1991-01" (month input) → comparable month number. */
function inputMonthNumber(yyyyMm: string): number | null {
  const match = /^(\d{4})-(\d{2})$/.exec(yyyyMm);
  if (!match) return null;
  return Number(match[1]) * 12 + (Number(match[2]) - 1);
}

/** Performance bucket by fall depth: 0 = upto 5%, 1 = 5–10%, 2 = 10–20%, 3 = above 20%. */
function performanceBucket(fallPct: number): number {
  const deep = Math.abs(fallPct);
  if (deep <= 5) return 0;
  if (deep <= 10) return 1;
  if (deep <= 20) return 2;
  return 3;
}

const PERFORMANCE_OPTIONS = [
  { title: "Upto 5%", sub: "Gain or Loss", range: "(-5% to +5%)", tint: "bg-emerald-100 border-emerald-300" },
  { title: "5% to 10%", sub: "Gain or Loss", range: "(-10% to -5% & +5% to +10%)", tint: "bg-sky-100 border-sky-300" },
  { title: "10% to 20%", sub: "Gain or Loss", range: "(-20% to -10% & +10% to +20%)", tint: "bg-orange-100 border-orange-300" },
  { title: "More than 20%", sub: "Gain or Loss", range: "(< -20% & > +20%)", tint: "bg-violet-100 border-violet-300" },
];

const DEFAULT_PERIOD_FROM = "1991-01";
const DEFAULT_PERIOD_TO = "2025-01";

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  align = "left",
}: {
  label: string;
  sortKey: SortKey;
  sort: { key: SortKey; dir: "asc" | "desc" } | null;
  onSort: (key: SortKey) => void;
  align?: "left" | "right" | "center";
}) {
  const active = sort?.key === sortKey;
  return (
    <th
      onClick={() => onSort(sortKey)}
      title={`Sort by ${SORT_LABELS[sortKey]}`}
      className={`cursor-pointer px-2 py-1.5 font-bold whitespace-nowrap select-none hover:text-blue-700 ${
        align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"
      } ${active ? "text-blue-700" : ""}`}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active ? (
          sort.dir === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-30" />
        )}
      </span>
    </th>
  );
}

export default function FallRecoveryPreview() {
  const [band, setBand] = useState<"All" | FallRecoveryBand>("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  // Period + performance selections apply only when "Show Performance" is pressed.
  const [periodFrom, setPeriodFrom] = useState(DEFAULT_PERIOD_FROM);
  const [periodTo, setPeriodTo] = useState(DEFAULT_PERIOD_TO);
  const [perfPending, setPerfPending] = useState<boolean[]>([true, true, true, true]);
  const [appliedFrom, setAppliedFrom] = useState(DEFAULT_PERIOD_FROM);
  const [appliedTo, setAppliedTo] = useState(DEFAULT_PERIOD_TO);
  const [perfApplied, setPerfApplied] = useState<boolean[]>([true, true, true, true]);
  const tableRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    setBand("All");
    setQuery("");
    setSort(null);
    setPage(1);
    setPeriodFrom(DEFAULT_PERIOD_FROM);
    setPeriodTo(DEFAULT_PERIOD_TO);
    setPerfPending([true, true, true, true]);
    setAppliedFrom(DEFAULT_PERIOD_FROM);
    setAppliedTo(DEFAULT_PERIOD_TO);
    setPerfApplied([true, true, true, true]);
  };

  const showPerformance = () => {
    setAppliedFrom(periodFrom);
    setAppliedTo(periodTo);
    setPerfApplied([...perfPending]);
    setPage(1);
    tableRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onSort = (key: SortKey) =>
    setSort((current) =>
      current?.key !== key
        ? { key, dir: "asc" }
        : current.dir === "asc"
          ? { key, dir: "desc" }
          : null,
    );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const fromMonth = inputMonthNumber(appliedFrom);
    const toMonth = inputMonthNumber(appliedTo);
    const lo = fromMonth != null && toMonth != null ? Math.min(fromMonth, toMonth) : null;
    const hi = fromMonth != null && toMonth != null ? Math.max(fromMonth, toMonth) : null;
    const filtered = FALL_RECOVERY_ROWS.filter((row) => {
      if (band !== "All" && row.band !== band) return false;
      if (
        q &&
        !`${row.peak} ${row.bottom} ${row.recovery ?? ""} ${row.band}`.toLowerCase().includes(q)
      )
        return false;
      if (lo != null && hi != null) {
        const peakMonth = rowMonthNumber(row.peak);
        if (peakMonth == null || peakMonth < lo || peakMonth > hi) return false;
      }
      if (!perfApplied[performanceBucket(row.fallPct)]) return false;
      return true;
    });
    if (!sort) return filtered;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = cellValue(a, sort.key);
      const vb = cellValue(b, sort.key);
      if (va == null || vb == null) return va == null && vb == null ? 0 : va == null ? 1 : -1;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * factor;
      return String(va).localeCompare(String(vb), "en", { numeric: true }) * factor;
    });
  }, [band, query, sort, appliedFrom, appliedTo, perfApplied]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pageRowsWithBand = useMemo(
    () =>
      pageRows.map((row, index) => ({
        row,
        showBandRow:
          band === "All" && (index === 0 || pageRows[index - 1].band !== row.band),
      })),
    [pageRows, band],
  );

  const downloadCsv = () => {
    const header = [
      "Correction",
      "Peak",
      "Bottom",
      "Recovery",
      "Peak Level",
      "Bottom Level",
      "Recovery Level",
      "Absolute Fall %",
      "Days to Fall",
      "Recovery Days",
      "Total Days",
      "Return on Recovery %",
      "Occurrence",
      "Occurrence / Year",
    ];
    const bandInfo = (b: FallRecoveryBand) => FALL_RECOVERY_BANDS.find((x) => x.band === b)!;
    const lines = rows.map((row) =>
      [
        row.band,
        row.peak,
        row.bottom,
        row.recovery ?? "",
        row.peakLevel,
        row.bottomLevel,
        row.recoveryLevel ?? "",
        row.fallPct.toFixed(2),
        row.daysToFall,
        row.recoveryDays ?? "",
        row.totalDays ?? "",
        row.returnOnRecovery?.toFixed(2) ?? "",
        bandInfo(row.band).occurrences,
        bandInfo(row.band).perYear,
      ]
        .map((v) => `"${v}"`)
        .join(","),
    );
    const blob = new Blob([[header.map((h) => `"${h}"`).join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `nifty-fall-recovery-${band === "All" ? "all" : band.replace(">", "gt")}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
  };

  return (
    <PreviewCanvas>
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 bg-[#1e2a78] px-4 py-3">
          <h1 className="text-lg font-extrabold text-white sm:text-xl">
            Nifty50 Fall and Recovery Analysis
          </h1>
          <div className="flex items-center gap-2 rounded-md bg-white px-3 py-1.5">
            <ChartLine className="h-6 w-6 text-[#1e2a78]" />
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-[#1e2a78]">ValueMetrics</p>
              <p className="text-[10px] font-medium text-emerald-600">
                Actionable. Insightful. Scientific
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <SelectField
              label="Correction"
              value={band}
              onChange={(v) => {
                setBand(v as "All" | FallRecoveryBand);
                setPage(1);
              }}
              options={["All", "5-10%", "10-20%", ">20%"]}
            />
            <label className="min-w-0 flex-1 basis-48">
              <span className="mb-1 block text-[11px] font-semibold text-slate-500">
                Search month / year
              </span>
              <span className="relative block">
                <Search className="pointer-events-none absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="e.g. Mar-20 or 2008"
                  className="w-full rounded-md border border-slate-300 bg-white py-1.5 pr-2 pl-7 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={reset}
                className="flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="button"
                onClick={downloadCsv}
                className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
            </div>
            <p className="flex w-full items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              Showing {rows.length} of {FALL_RECOVERY_ROWS.length} corrections · click any column
              header to sort
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50/60 p-2 sm:p-3 lg:flex-row lg:items-stretch">
            <div className="rounded-md bg-blue-100/60 px-3 py-2 lg:w-52 lg:shrink-0">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#1e2a78]">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-[#1e2a78] text-[11px] text-white">
                  🗓
                </span>
                Period Range
              </p>
              <label className="mb-2 flex items-center gap-2">
                <span className="w-9 text-xs font-bold text-slate-700">From</span>
                <input
                  type="month"
                  value={periodFrom}
                  min="1991-01"
                  max="2025-01"
                  onChange={(e) => setPeriodFrom(e.target.value || DEFAULT_PERIOD_FROM)}
                  className="w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-9 text-xs font-bold text-slate-700">To</span>
                <input
                  type="month"
                  value={periodTo}
                  min="1991-01"
                  max="2025-01"
                  onChange={(e) => setPeriodTo(e.target.value || DEFAULT_PERIOD_TO)}
                  className="w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>

            <div className="min-w-0 flex-1 rounded-md px-1 py-2 lg:py-0">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#1e2a78]">
                <span className="text-base">📊</span> Performance Range (Filter)
              </p>
              <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
                {PERFORMANCE_OPTIONS.map((option, index) => (
                  <label
                    key={option.title}
                    className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 ${option.tint}`}
                  >
                    <input
                      type="checkbox"
                      checked={perfPending[index]}
                      onChange={(e) =>
                        setPerfPending((current) =>
                          current.map((checked, i) => (i === index ? e.target.checked : checked)),
                        )
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded accent-blue-600"
                    />
                    <span>
                      <span className="block text-[13px] leading-tight font-extrabold text-slate-800">
                        {option.title}
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-600">
                        {option.sub}
                      </span>
                      <span className="block text-[11px] text-slate-500">{option.range}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-center lg:w-32">
              <button
                type="button"
                onClick={showPerformance}
                className="flex h-full min-h-20 w-full flex-col items-center justify-center gap-1 rounded-lg bg-[#1e2a78] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#16215f] lg:w-32"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
                  <path d="M3 5h18l-7 8v5l-4 2v-7L3 5z" />
                </svg>
                Show Performance
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {FALL_RECOVERY_BANDS.map((info) => (
              <StatCard
                key={info.band}
                icon={<ChartLine className="h-5 w-5 text-indigo-600" />}
                label={`${info.band} fall · ${info.perYear} / year`}
                value={`${info.occurrences} times`}
                tint="bg-indigo-100"
              />
            ))}
            <StatCard
              icon={<ChartLine className="h-5 w-5 text-slate-600" />}
              label="Total corrections · ~34+ years"
              value={`${FALL_RECOVERY_ROWS.length} times`}
              tint="bg-slate-200"
            />
          </div>

          <div ref={tableRef} className="scroll-mt-4">
            <div className="rounded-t-xl bg-[#1e2a78] px-3 py-2 text-center text-xs font-bold text-white sm:text-sm">
              Fall and Recovery Analysis of Nifty 50 : From Jan 1991 to Jan 2025 · Total ~ 34+
              Years
            </div>
            <div className="overflow-x-auto border border-t-0 border-slate-300 bg-white">
              <table className="w-full min-w-[1100px] border-collapse text-xs">
                <thead>
                  <tr className="bg-sky-100 text-[11px] text-slate-700">
                    <th rowSpan={2} className="border border-slate-300 px-2 py-1.5">
                      Correction
                    </th>
                    <th colSpan={3} className="border border-slate-300 px-2 py-1.5">
                      Month - Year
                    </th>
                    <th colSpan={3} className="border border-slate-300 px-2 py-1.5">
                      Nifty 50 Level
                    </th>
                    <th
                      rowSpan={2}
                      onClick={() => onSort("fallPct")}
                      title="Sort by Absolute fall"
                      className="cursor-pointer border border-slate-300 px-2 py-1.5 select-none hover:text-blue-700"
                    >
                      <span className="inline-flex items-center gap-1">
                        Absolute Fall
                        {sort?.key === "fallPct" ? (
                          sort.dir === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-30" />
                        )}
                      </span>
                    </th>
                    <th colSpan={3} className="border border-slate-300 px-2 py-1.5">
                      Peak to Recovery Period
                    </th>
                    <th
                      rowSpan={2}
                      onClick={() => onSort("returnOnRecovery")}
                      title="Sort by Return on recovery"
                      className="cursor-pointer border border-slate-300 px-2 py-1.5 select-none hover:text-blue-700"
                    >
                      <span className="inline-flex items-center gap-1">
                        Absolute Return On Recovery
                        {sort?.key === "returnOnRecovery" ? (
                          sort.dir === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-30" />
                        )}
                      </span>
                    </th>
                    <th rowSpan={2} className="border border-slate-300 px-2 py-1.5">
                      Occurrence
                    </th>
                    <th rowSpan={2} className="border border-slate-300 px-2 py-1.5">
                      Occurrence / Year
                    </th>
                  </tr>
                  <tr className="bg-sky-50 text-[11px] text-slate-600">
                    <SortHeader label="Peak" sortKey="peak" sort={sort} onSort={onSort} />
                    <SortHeader label="Bottom" sortKey="bottom" sort={sort} onSort={onSort} />
                    <SortHeader label="Recovery" sortKey="recovery" sort={sort} onSort={onSort} />
                    <SortHeader label="Peak" sortKey="peakLevel" sort={sort} onSort={onSort} align="right" />
                    <SortHeader label="Bottom" sortKey="bottomLevel" sort={sort} onSort={onSort} align="right" />
                    <SortHeader label="Recovery" sortKey="recoveryLevel" sort={sort} onSort={onSort} align="right" />
                    <SortHeader label="Days to Fall" sortKey="daysToFall" sort={sort} onSort={onSort} align="right" />
                    <SortHeader label="Recovery Days" sortKey="recoveryDays" sort={sort} onSort={onSort} align="right" />
                    <SortHeader label="Total Days" sortKey="totalDays" sort={sort} onSort={onSort} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {pageRowsWithBand.map(({ row, showBandRow }) => {
                    const info = FALL_RECOVERY_BANDS.find((x) => x.band === row.band)!;
                    return (
                      <Fragment key={`${row.band}-${row.peak}-${row.bottom}`}>
                        {showBandRow && (
                          <tr className="bg-indigo-50">
                            <td
                              colSpan={13}
                              className="border border-slate-300 px-2 py-1 text-[11px] font-extrabold text-[#1e2a78]"
                            >
                              {row.band} fall — {info.occurrences} times · {info.perYear} per year
                            </td>
                          </tr>
                        )}
                        <tr className="hover:bg-blue-50/60">
                          <td className="border border-slate-300 px-2 py-1.5 font-bold whitespace-nowrap">
                            {row.band}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 whitespace-nowrap">{row.peak}</td>
                          <td className="border border-slate-300 px-2 py-1.5 whitespace-nowrap">{row.bottom}</td>
                          <td className="border border-slate-300 px-2 py-1.5 whitespace-nowrap">
                            {row.recovery ?? "?"}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right font-semibold tabular-nums">
                            {row.peakLevel.toLocaleString("en-IN")}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right font-semibold tabular-nums">
                            {row.bottomLevel.toLocaleString("en-IN")}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right font-semibold tabular-nums">
                            {row.recoveryLevel?.toLocaleString("en-IN") ?? "?"}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-center">
                            <span className={`rounded px-1.5 py-0.5 font-bold whitespace-nowrap tabular-nums ${fallTint(row.fallPct)}`}>
                              {row.fallPct.toFixed(2)}%
                            </span>
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                            {row.daysToFall}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                            {row.recoveryDays ?? "?"}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right tabular-nums">
                            {row.totalDays ?? "?"}
                          </td>
                          <td className="border border-slate-300 bg-lime-50 px-2 py-1.5 text-right font-bold tabular-nums">
                            {row.returnOnRecovery != null ? `${row.returnOnRecovery.toFixed(2)}%` : "?"}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-center">
                            {band === "All" ? "" : `${info.occurrences} times`}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-center">
                            {band === "All" ? "" : info.perYear}
                          </td>
                        </tr>
                      </Fragment>
                    );
                  })}
                  {pageRowsWithBand.length === 0 && (
                    <tr>
                      <td colSpan={13} className="px-3 py-8 text-center text-slate-500">
                        No corrections match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
            <p className="mt-1 text-[11px] text-slate-500">
              Source : Ace MF , Past performance may or may not be sustained in future and is not a
              guarantee of any future
            </p>
          </div>
        </div>
      </div>
    </PreviewCanvas>
  );
}
