"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Crown,
  Info,
  RefreshCw,
  Repeat,
  RotateCcw,
  Trophy,
} from "lucide-react";

interface RotationRow {
  readonly year: string;
  readonly sector: string;
  readonly start: string;
  readonly end: string;
  readonly ret: number | null;
}

const ROTATION: readonly RotationRow[] = [
  { year: "2010", sector: "Auto", start: "Jan 2010", end: "Dec 2010", ret: 37.5 },
  { year: "2011", sector: "FMCG", start: "Jan 2011", end: "Dec 2011", ret: 10.2 },
  { year: "2012", sector: "Private Banks", start: "Jan 2012", end: "Dec 2012", ret: 69.0 },
  { year: "2013", sector: "IT", start: "Jan 2013", end: "Dec 2013", ret: 60.2 },
  { year: "2014", sector: "PSU Banks", start: "Jan 2014", end: "Dec 2014", ret: 69.9 },
  { year: "2015", sector: "Pharma", start: "Jan 2015", end: "Dec 2015", ret: 9.7 },
  { year: "2016", sector: "Metals", start: "Jan 2016", end: "Dec 2016", ret: 48.4 },
  { year: "2017", sector: "Realty", start: "Jan 2017", end: "Dec 2017", ret: 110.7 },
  { year: "2018", sector: "IT", start: "Jan 2018", end: "Dec 2018", ret: 26.1 },
  { year: "2019", sector: "Realty", start: "Jan 2019", end: "Dec 2019", ret: 29.3 },
  { year: "2020", sector: "Pharma", start: "Jan 2020", end: "Dec 2020", ret: 61.8 },
  { year: "2021", sector: "Metals", start: "Jan 2021", end: "Dec 2021", ret: 73.4 },
  { year: "2022", sector: "PSU Banks", start: "Jan 2022", end: "Dec 2022", ret: 74.7 },
  { year: "2023", sector: "Realty", start: "Jan 2023", end: "Dec 2023", ret: 82.0 },
  { year: "2024", sector: "Pharma", start: "Jan 2024", end: "Dec 2024", ret: 40.0 },
  { year: "2025", sector: "PSU Banks", start: "Jan 2025", end: "Dec 2025", ret: 31.3 },
  { year: "2026 YTD", sector: "Not stated", start: "Jan 2026", end: "Data cut-off: Mar 2026", ret: null },
];

const YEARS = ROTATION.map((r) => r.year);
const SECTORS = ["All Sectors", ...Array.from(new Set(ROTATION.map((r) => r.sector))).sort()];

const darkSelect =
  "w-full appearance-none rounded-lg border border-slate-600 bg-slate-900 py-2 pl-3 pr-8 text-sm font-semibold text-slate-100 shadow-sm outline-none transition-colors focus:border-yellow-400";

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3 text-center shadow-sm">
      <p className="text-[11px] font-bold tracking-wide text-slate-400 uppercase">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold text-yellow-300">{value}</p>
      <p className="text-xs font-semibold text-slate-300">{sub}</p>
    </div>
  );
}

export default function SectorRotationPreview() {
  const [sector, setSector] = useState("All Sectors");
  const [fromYear, setFromYear] = useState(YEARS[0]);
  const [toYear, setToYear] = useState(YEARS[YEARS.length - 1]);
  const [sortByReturn, setSortByReturn] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("26 Dec 2026, 04:00 PM");

  const rows = useMemo(() => {
    const fromIdx = YEARS.indexOf(fromYear);
    const toIdx = YEARS.indexOf(toYear);
    const [lo, hi] = fromIdx <= toIdx ? [fromIdx, toIdx] : [toIdx, fromIdx];
    const filtered = ROTATION.filter(
      (_, i) => i >= lo && i <= hi && (sector === "All Sectors" || ROTATION[i].sector === sector),
    );
    if (!sortByReturn) return filtered;
    return [...filtered].sort((a, b) => (b.ret ?? -Infinity) - (a.ret ?? -Infinity));
  }, [sector, fromYear, toYear, sortByReturn]);

  const stats = useMemo(() => {
    const withRet = ROTATION.filter((r) => r.ret !== null);
    const best = withRet.reduce((a, b) => ((b.ret ?? 0) > (a.ret ?? 0) ? b : a));
    const counts = new Map<string, number>();
    for (const r of withRet) counts.set(r.sector, (counts.get(r.sector) ?? 0) + 1);
    const [topSector, topCount] = [...counts.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
    const avg = withRet.reduce((s, r) => s + (r.ret ?? 0), 0) / withRet.length;
    return { best, topSector, topCount, avg, years: withRet.length };
  }, []);

  const resetAll = () => {
    setSector("All Sectors");
    setFromYear(YEARS[0]);
    setToYear(YEARS[YEARS.length - 1]);
    setSortByReturn(false);
  };

  return (
    <div className="min-h-full rounded-xl bg-[#050b1d] bg-[radial-gradient(ellipse_at_top,#0b1e42_0%,#050b1d_60%)] p-3 sm:p-5">
      {/* Title */}
      <div className="mx-auto max-w-5xl rounded-2xl border-2 border-cyan-200/70 px-4 py-2 text-center">
        <h1 className="text-xl font-extrabold tracking-tight text-slate-100 sm:text-3xl">
          INDIA STOCK MARKET –{" "}
          <span className="text-yellow-300">SECTOR ROTATION LEADERS | 2010–2026</span>
        </h1>
      </div>
      <p className="mx-auto mt-2 max-w-5xl rounded-full bg-yellow-400 px-4 py-1.5 text-center text-xs font-extrabold text-slate-900 sm:text-sm">
        Calendar-year leading sector and its annual price return (proxy, not exact monthly momentum-cycle dates)
      </p>

      {/* Filter + refresh row */}
      <div className="mx-auto mt-3 flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto_auto]">
          <select value={sector} onChange={(e) => setSector(e.target.value)} aria-label="Sector" className={darkSelect}>
            {SECTORS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select value={fromYear} onChange={(e) => setFromYear(e.target.value)} aria-label="From year" className={darkSelect}>
            {YEARS.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select value={toYear} onChange={(e) => setToYear(e.target.value)} aria-label="To year" className={darkSelect}>
            {YEARS.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setSortByReturn((v) => !v)}
            aria-pressed={sortByReturn}
            title="Sort by sector return"
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
              sortByReturn
                ? "border-yellow-400 bg-yellow-400 text-slate-900"
                : "border-slate-600 bg-slate-900 text-slate-200 hover:border-yellow-400"
            }`}
          >
            <Repeat className="h-4 w-4" aria-hidden="true" />
            {sortByReturn ? "Sorted: Return" : "Sort: Return"}
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-sm font-bold text-slate-200 transition-colors hover:border-yellow-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5">
            <CalendarDays className="h-4 w-4 text-yellow-300" aria-hidden="true" />
            <div className="text-[11px] leading-tight">
              <p className="font-bold text-slate-300">Last Updated:</p>
              <p className="font-semibold text-green-400">{updatedAt}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setUpdatedAt(
                new Date().toLocaleString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              )
            }
            aria-label="Refresh sector rotation data"
            title="Refresh sector rotation data"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400 text-slate-900 shadow-sm transition-colors hover:bg-yellow-300"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mx-auto mt-3 grid max-w-5xl grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label="Best Annual Return" value={`+${stats.best.ret?.toFixed(1)}%`} sub={`${stats.best.sector} · ${stats.best.year}`} />
        <StatCard label="Most Repeated Leader" value={stats.topSector} sub={`${stats.topCount} years on top`} />
        <StatCard label="Average Top Return" value={`+${stats.avg.toFixed(1)}%`} sub={`across ${stats.years} years`} />
        <StatCard label="Years Covered" value="2010–2026" sub="17 calendar years" />
      </div>

      {/* Table */}
      <div className="mx-auto mt-3 max-w-5xl overflow-x-auto rounded-xl border border-slate-500/60">
        <table className="w-full border-collapse text-center text-sm sm:text-base">
          <thead>
            <tr className="bg-[#0d5b70] text-white">
              {["S No", "Year", "Leading Sector", "Momentum Start", "Momentum End", "Sector Return"].map((h) => (
                <th key={h} className="border border-slate-300/80 px-2 py-2 font-extrabold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.year} className="bg-[#0a1230] text-slate-100 transition-colors hover:bg-[#14204d]">
                <td className="border border-slate-300/80 px-2 py-1.5 font-bold">{i + 1}</td>
                <td className="border border-slate-300/80 px-2 py-1.5 font-extrabold whitespace-nowrap">{row.year}</td>
                <td className="border border-slate-300/80 px-2 py-1.5 font-semibold">{row.sector}</td>
                <td className="border border-slate-300/80 px-2 py-1.5 whitespace-nowrap">{row.start}</td>
                <td className="border border-slate-300/80 px-2 py-1.5 whitespace-nowrap">{row.end}</td>
                <td className="border border-slate-300/80 px-2 py-1.5 font-extrabold">
                  {row.ret === null ? (
                    <span className="text-yellow-300">YTD; full-year not available</span>
                  ) : (
                    <span className="text-green-400">+{row.ret.toFixed(1)}%</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="bg-[#0a1230]">
                <td colSpan={6} className="border border-slate-300/80 px-2 py-6 font-semibold text-slate-300">
                  No years match this filter — press Reset to see all 17 years.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mx-auto mt-1.5 max-w-5xl text-center text-xs font-semibold text-slate-400">
        Showing {rows.length} of {ROTATION.length} years
        {sector !== "All Sectors" ? ` · sector: ${sector}` : ""}
        {sortByReturn ? " · sorted by return (high to low)" : ""}
      </p>

      {/* Key takeaways */}
      <div className="mx-auto mt-3 grid max-w-5xl gap-2 sm:grid-cols-3">
        <div className="flex items-start gap-2 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
          <Trophy className="mt-0.5 h-5 w-5 shrink-0 text-yellow-300" aria-hidden="true" />
          <p className="text-[13px] font-medium text-slate-200">
            <span className="font-bold text-slate-100">2017 Realty (+110.7%)</span> is the single
            strongest leadership year in the 2010–2026 window.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
          <Crown className="mt-0.5 h-5 w-5 shrink-0 text-yellow-300" aria-hidden="true" />
          <p className="text-[13px] font-medium text-slate-200">
            <span className="font-bold text-slate-100">Realty, PSU Banks and Pharma</span> rotate the
            crown most often — leadership rarely stays with one sector.
          </p>
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-yellow-300" aria-hidden="true" />
          <p className="text-[13px] font-medium text-slate-200">
            <span className="font-bold text-slate-100">2026 is YTD only</span> (cut-off Mar 2026) —
            its full-year leader is not decided yet.
          </p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mx-auto mt-3 flex max-w-5xl items-start gap-2 rounded-xl border-2 border-yellow-400/90 bg-[#0a1230] p-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-sm font-extrabold text-slate-900">
          i
        </span>
        <p className="text-xs leading-snug font-medium text-slate-200 sm:text-[13px]">
          Calendar-year window is used as a proxy because exact monthly momentum start/end dates are
          not established by this annual leadership dataset. Returns are reported annual
          sector-index returns; index series/methodology may differ.{" "}
          <span className="font-bold text-yellow-300">Historical performance is not a forecast.</span>{" "}
          <span className="text-slate-400">Preview dummy — illustrative numbers only, not live market data.</span>
        </p>
      </div>
    </div>
  );
}
