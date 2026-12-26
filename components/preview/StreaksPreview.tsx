"use client";

import { useMemo, useState } from "react";
import {
  Award,
  BarChart3,
  CalendarDays,
  FlaskConical,
  Info,
  Layers,
  RefreshCw,
  Sun,
  TriangleAlert,
  Trophy,
} from "lucide-react";

type TimeFrame = "Daily" | "Weekly" | "Monthly" | "Yearly";
type TimeFrameFilter = "All" | TimeFrame;

interface StreakRow {
  readonly tf: TimeFrame;
  readonly start: string;
  readonly end: string;
  readonly count: string;
}

interface TimeFrameStats {
  readonly pos: number;
  readonly posPct: string;
  readonly neg: number;
  readonly negPct: string;
  readonly longPos: string;
  readonly longNeg: string;
  readonly topPos: readonly StreakRow[];
  readonly topNeg: readonly StreakRow[];
}

const UNIT: Record<TimeFrame, string> = {
  Daily: "Days",
  Weekly: "Weeks",
  Monthly: "Months",
  Yearly: "Years",
};

const STREAKS: Record<TimeFrame, TimeFrameStats> = {
  Daily: {
    pos: 3727,
    posPct: "52.8%",
    neg: 3320,
    negPct: "47.2%",
    longPos: "14 Days",
    longNeg: "12 Days",
    topPos: [
      { tf: "Daily", start: "24-11-2026", end: "07-12-2026", count: "14 Days" },
      { tf: "Daily", start: "18-10-2021", end: "29-10-2021", count: "10 Days" },
      { tf: "Daily", start: "05-01-2022", end: "18-01-2022", count: "9 Days" },
      { tf: "Daily", start: "12-03-2019", end: "22-03-2019", count: "8 Days" },
    ],
    topNeg: [
      { tf: "Daily", start: "29-09-2025", end: "10-10-2025", count: "12 Days" },
      { tf: "Daily", start: "03-03-2020", end: "14-03-2020", count: "12 Days" },
      { tf: "Daily", start: "21-01-2008", end: "30-01-2008", count: "8 Days" },
      { tf: "Daily", start: "09-08-2011", end: "18-08-2011", count: "8 Days" },
    ],
  },
  Weekly: {
    pos: 520,
    posPct: "56.1%",
    neg: 407,
    negPct: "43.9%",
    longPos: "13 Weeks",
    longNeg: "10 Weeks",
    topPos: [
      { tf: "Weekly", start: "28-12-2024", end: "15-02-2025", count: "13 Weeks" },
      { tf: "Weekly", start: "10-10-2020", end: "12-12-2020", count: "9 Weeks" },
      { tf: "Weekly", start: "02-04-2022", end: "28-05-2022", count: "8 Weeks" },
      { tf: "Weekly", start: "15-06-2019", end: "03-08-2019", count: "7 Weeks" },
    ],
    topNeg: [
      { tf: "Weekly", start: "03-03-2025", end: "26-04-2025", count: "10 Weeks" },
      { tf: "Weekly", start: "24-02-2020", end: "18-04-2020", count: "8 Weeks" },
      { tf: "Weekly", start: "14-01-2008", end: "08-03-2008", count: "8 Weeks" },
      { tf: "Weekly", start: "06-08-2011", end: "17-09-2011", count: "7 Weeks" },
    ],
  },
  Monthly: {
    pos: 98,
    posPct: "56.3%",
    neg: 76,
    negPct: "43.7%",
    longPos: "11 Months",
    longNeg: "8 Months",
    topPos: [
      { tf: "Monthly", start: "01-08-2013", end: "01-06-2014", count: "11 Months" },
      { tf: "Monthly", start: "01-03-2020", end: "01-11-2020", count: "9 Months" },
      { tf: "Monthly", start: "01-01-2017", end: "01-08-2017", count: "8 Months" },
      { tf: "Monthly", start: "01-05-2021", end: "01-11-2021", count: "7 Months" },
    ],
    topNeg: [
      { tf: "Monthly", start: "01-02-2008", end: "01-09-2008", count: "8 Months" },
      { tf: "Monthly", start: "01-01-2020", end: "01-05-2020", count: "5 Months" },
      { tf: "Monthly", start: "01-08-2011", end: "01-12-2011", count: "5 Months" },
      { tf: "Monthly", start: "01-09-2000", end: "01-12-2000", count: "4 Months" },
    ],
  },
  Yearly: {
    pos: 18,
    posPct: "62.1%",
    neg: 11,
    negPct: "37.9%",
    longPos: "6 Years",
    longNeg: "4 Years",
    topPos: [
      { tf: "Yearly", start: "2003", end: "2008", count: "6 Years" },
      { tf: "Yearly", start: "2012", end: "2017", count: "6 Years" },
      { tf: "Yearly", start: "2020", end: "2024", count: "5 Years" },
      { tf: "Yearly", start: "1998", end: "2001", count: "4 Years" },
    ],
    topNeg: [
      { tf: "Yearly", start: "2008", end: "2011", count: "4 Years" },
      { tf: "Yearly", start: "2000", end: "2002", count: "3 Years" },
      { tf: "Yearly", start: "2018", end: "2019", count: "2 Years" },
      { tf: "Yearly", start: "1996", end: "1997", count: "2 Years" },
    ],
  },
};

const TIME_FRAMES: readonly TimeFrame[] = ["Daily", "Weekly", "Monthly", "Yearly"];

const CARD_STYLE: Record<TimeFrame, { bar: string; icon: string }> = {
  Daily: { bar: "bg-blue-700", icon: "bg-blue-700" },
  Weekly: { bar: "bg-green-700", icon: "bg-green-700" },
  Monthly: { bar: "bg-purple-800", icon: "bg-purple-800" },
  Yearly: { bar: "bg-orange-500", icon: "bg-orange-500" },
};

const SECTORS = [
  "All Sectors",
  "Banking",
  "IT",
  "Pharma",
  "Auto",
  "Energy",
  "FMCG",
  "Metals",
];

const QUICK_RANGES = [
  { label: "Last 1 Year", from: "26-12-2025" },
  { label: "Last 3 Years", from: "26-12-2023" },
  { label: "Last 5 Years", from: "26-12-2021" },
  { label: "Last 10 Years", from: "26-12-2016" },
  { label: "Last 20 Years", from: "26-12-2006" },
] as const;

const DEFAULT_FROM = "01-01-2000";
const DEFAULT_TO = "26-12-2026";

function formatUpdated(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day} ${monthName(date.getMonth())} ${year}, ${hours}:${minutes} ${suffix}`;
}

function monthName(month: number): string {
  return [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ][month];
}

/** Deterministic wavy dummy series for the trend chart. */
function trendPoints(seed: number, base: number, amp: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 52; i++) {
    const x = 30 + (i / 52) * 640;
    const wave =
      Math.sin(i / 3.1 + seed) * amp +
      Math.sin(i / 7.7 + seed * 2) * (amp / 2);
    const y = 200 - (base + wave) * 1.7;
    pts.push(`${x.toFixed(1)},${Math.max(12, Math.min(200, y)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const selectClass =
  "w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 text-sm font-medium text-slate-800 shadow-sm outline-none transition-colors focus:border-blue-600";

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-1 block text-[13px] font-bold text-slate-800">
      {children}
    </span>
  );
}

export default function StreaksPreview() {
  const [timeFrame, setTimeFrame] = useState<TimeFrameFilter>("All");
  const [fromDate, setFromDate] = useState(DEFAULT_FROM);
  const [toDate, setToDate] = useState(DEFAULT_TO);
  const [sector, setSector] = useState("All Sectors");
  const [updatedAt, setUpdatedAt] = useState("26 Dec 2026, 04:00 PM");

  const visibleFrames: readonly TimeFrame[] = useMemo(
    () => (timeFrame === "All" ? TIME_FRAMES : [timeFrame]),
    [timeFrame],
  );

  const insights = useMemo(() => {
    if (timeFrame === "All" || timeFrame === "Daily") {
      const d = STREAKS.Daily;
      return [
        `Nifty has ended in Green on ${d.posPct} of trading days and Red on ${d.negPct}.`,
        `Longest Positive Streak is ${d.longPos} (Daily).`,
        `Longest Negative Streak is ${d.longNeg} (Daily).`,
        "Overall, Positive performance is slightly higher across all timeframes.",
      ];
    }
    const s = STREAKS[timeFrame];
    const unit = UNIT[timeFrame].toLowerCase();
    return [
      `Nifty has ended in Green on ${s.posPct} of ${unit} and Red on ${s.negPct}.`,
      `Longest Positive Streak is ${s.longPos} (${timeFrame}).`,
      `Longest Negative Streak is ${s.longNeg} (${timeFrame}).`,
      `Overall, Positive performance is slightly higher on the ${timeFrame.toLowerCase()} timeframe.`,
    ];
  }, [timeFrame]);

  const applyQuickRange = (from: string) => setFromDate(from);

  const resetAll = () => {
    setTimeFrame("All");
    setFromDate(DEFAULT_FROM);
    setToDate(DEFAULT_TO);
    setSector("All Sectors");
  };

  return (
    <div className="min-h-full rounded-xl bg-slate-100 p-3 sm:p-4">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white shadow-sm">
            <BarChart3 className="h-6 w-6 text-blue-700" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              <span className="text-blue-900">Nifty </span>
              <span className="text-green-600">Positive </span>
              <span className="text-slate-700">vs </span>
              <span className="text-red-600">Negative </span>
              <span className="text-blue-900">Streaks</span>
            </h1>
            <p className="mt-0.5 text-[13px] font-medium text-slate-600 italic">
              Track how often Nifty ends in the Green or Red, and the longest
              streaks in different timeframes
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
            <CalendarDays className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <div className="text-[11px] leading-tight">
              <p className="font-bold text-slate-700">Last Updated:</p>
              <p className="font-semibold text-green-700">{updatedAt}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUpdatedAt(formatUpdated(new Date()))}
            aria-label="Refresh streak data"
            title="Refresh streak data"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm transition-colors hover:bg-blue-800"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mb-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm lg:grid-cols-[1fr_1fr_1fr_1fr_auto_auto] lg:items-end">
        <div>
          <FieldLabel>Time Frame</FieldLabel>
          <select
            value={timeFrame}
            onChange={(e) => setTimeFrame(e.target.value as TimeFrameFilter)}
            aria-label="Time frame"
            className={selectClass}
          >
            <option value="All">All (Daily + Weekly + Monthly + Yearly)</option>
            {TIME_FRAMES.map((tf) => (
              <option key={tf} value={tf}>
                {tf} Only
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel>From Date</FieldLabel>
          <input
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            placeholder="DD-MM-YYYY"
            className={selectClass}
          />
        </div>
        <div>
          <FieldLabel>To Date</FieldLabel>
          <input
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            placeholder="DD-MM-YYYY"
            className={selectClass}
          />
        </div>
        <div>
          <FieldLabel>Sector</FieldLabel>
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Sector"
            className={selectClass}
          >
            {SECTORS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-5 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800"
        >
          <FlaskConical className="h-4 w-4" aria-hidden="true" />
          Apply Filter
        </button>
        <button
          type="button"
          onClick={resetAll}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-blue-700 bg-white px-5 py-2 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-50"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Stat cards — only the selected timeframe shows */}
      <div
        className={`mb-3 grid gap-3 ${
          visibleFrames.length === 1
            ? "grid-cols-1"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
        }`}
      >
        {visibleFrames.map((tf) => {
          const s = STREAKS[tf];
          return (
            <section
              key={tf}
              aria-label={`${tf} streak summary`}
              className="overflow-hidden rounded-xl bg-white shadow-sm"
            >
              <header
                className={`flex items-center justify-center gap-2 py-2 text-lg font-extrabold text-white ${CARD_STYLE[tf].bar}`}
              >
                {tf === "Daily" ? (
                  <Sun className="h-5 w-5" aria-hidden="true" />
                ) : tf === "Weekly" ? (
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                ) : tf === "Monthly" ? (
                  <CalendarDays className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                )}
                {tf}
              </header>
              <div className="grid grid-cols-2 divide-x divide-slate-200 p-3 text-center">
                <div>
                  <p className="text-[13px] font-bold text-slate-800">
                    Positive {UNIT[tf]}
                  </p>
                  <p className="text-2xl font-extrabold text-green-600">
                    {s.pos.toLocaleString("en-IN")}
                  </p>
                  <p className="text-sm font-bold text-green-700">({s.posPct})</p>
                </div>
                <div>
                  <p className="text-[13px] font-bold text-red-600">
                    Negative {UNIT[tf]}
                  </p>
                  <p className="text-2xl font-extrabold text-red-600">
                    {s.neg.toLocaleString("en-IN")}
                  </p>
                  <p className="text-sm font-bold text-red-600">({s.negPct})</p>
                </div>
              </div>
              <div className="space-y-1 border-t border-slate-100 px-4 py-2.5 text-[13px] font-semibold">
                <p className="flex items-center gap-1.5 text-slate-800">
                  <Trophy className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                  Longest Positive Streak:{" "}
                  <span className="text-green-700">{s.longPos}</span>
                </p>
                <p className="flex items-center gap-1.5 text-red-600">
                  <TriangleAlert className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                  Longest Negative Streak:{" "}
                  <span className="text-red-600">{s.longNeg}</span>
                </p>
              </div>
            </section>
          );
        })}
      </div>

      {/* Top streak tables */}
      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <section
          aria-label="Top positive streaks"
          className="overflow-hidden rounded-xl bg-white shadow-sm"
        >
          <header className="flex items-center gap-2 bg-green-700 px-4 py-2 text-base font-extrabold text-white">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm text-green-700">
              ✓
            </span>
            Top Positive Streaks
          </header>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-green-50 text-slate-700">
                {["S No", "Time Frame", "Start Date", "End Date", "Consecutive Count"].map(
                  (h) => (
                    <th key={h} className="border border-slate-200 px-2 py-1.5 font-bold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {visibleFrames.flatMap((tf) =>
                STREAKS[tf].topPos.map((row, i) => (
                  <tr key={`${tf}-pos-${i}`} className="border-t border-slate-100">
                    <td className="border border-slate-200 px-2 py-1.5 text-center">
                      {i + 1}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.tf}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.start}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.end}</td>
                    <td className="border border-slate-200 px-2 py-1.5 text-center">
                      <span className="inline-block rounded-full bg-green-100 px-3 py-0.5 text-xs font-bold text-green-800">
                        {row.count}
                      </span>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
          <footer className="flex items-center justify-center gap-1.5 bg-green-50 px-3 py-2 text-[13px] font-bold text-slate-800">
            <Info className="h-4 w-4 text-green-700" aria-hidden="true" />
            Total Positive Streaks ({visibleFrames.length === 1 ? visibleFrames[0] : "Daily"}):{" "}
            {visibleFrames
              .reduce((sum, tf) => sum + STREAKS[tf].pos, 0)
              .toLocaleString("en-IN")}{" "}
            | (
            {visibleFrames.length === 1
              ? STREAKS[visibleFrames[0]].posPct
              : STREAKS.Daily.posPct}
            )
          </footer>
        </section>

        <section
          aria-label="Top negative streaks"
          className="overflow-hidden rounded-xl bg-white shadow-sm"
        >
          <header className="flex items-center gap-2 bg-red-600 px-4 py-2 text-base font-extrabold text-white">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm text-red-600">
              ✕
            </span>
            Top Negative Streaks
          </header>
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-red-50 text-slate-700">
                {["S No", "Time Frame", "Start Date", "End Date", "Consecutive Count"].map(
                  (h) => (
                    <th key={h} className="border border-slate-200 px-2 py-1.5 font-bold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {visibleFrames.flatMap((tf) =>
                STREAKS[tf].topNeg.map((row, i) => (
                  <tr key={`${tf}-neg-${i}`} className="border-t border-slate-100">
                    <td className="border border-slate-200 px-2 py-1.5 text-center">
                      {i + 1}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.tf}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.start}</td>
                    <td className="border border-slate-200 px-2 py-1.5">{row.end}</td>
                    <td className="border border-slate-200 px-2 py-1.5 text-center">
                      <span className="inline-block rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-800">
                        {row.count}
                      </span>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
          <footer className="flex items-center justify-center gap-1.5 bg-red-50 px-3 py-2 text-[13px] font-bold text-slate-800">
            <Info className="h-4 w-4 text-red-600" aria-hidden="true" />
            Total Negative Streaks ({visibleFrames.length === 1 ? visibleFrames[0] : "Daily"}):{" "}
            {visibleFrames
              .reduce((sum, tf) => sum + STREAKS[tf].neg, 0)
              .toLocaleString("en-IN")}{" "}
            | (
            {visibleFrames.length === 1
              ? STREAKS[visibleFrames[0]].negPct
              : STREAKS.Daily.negPct}
            )
          </footer>
        </section>
      </div>

      {/* Bottom row */}
      <div className="grid gap-3 lg:grid-cols-3">
        <section
          aria-label="Streak trend over time"
          className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
        >
          <header className="mb-1 flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-base font-extrabold text-blue-900">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
              Streak Trend Over Time
            </h2>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1 text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Positive
              </span>
              <span className="flex items-center gap-1 text-slate-700">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Negative
              </span>
            </div>
          </header>
          <svg
            viewBox="0 0 700 215"
            role="img"
            aria-label="Dummy positive and negative streak trend lines, 2000 to 2026"
            className="h-auto w-full"
          >
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1="30" x2="670" y1={200 - v * 1.7} y2={200 - v * 1.7} stroke="#e2e8f0" strokeWidth="1" />
                <text x="4" y={203 - v * 1.7} fontSize="11" fill="#64748b" fontWeight="600">
                  {v}
                </text>
              </g>
            ))}
            {[2000, 2005, 2010, 2015, 2020, 2026].map((y, i) => (
              <text
                key={y}
                x={30 + (i / 5) * 640 - 10}
                y="212"
                fontSize="11"
                fill="#64748b"
                fontWeight="600"
              >
                {y}
              </text>
            ))}
            <polyline
              points={trendPoints(1.3, 62, 14)}
              fill="none"
              stroke="#16a34a"
              strokeWidth="2"
            />
            <polyline
              points={trendPoints(4.1, 40, 12)}
              fill="none"
              stroke="#dc2626"
              strokeWidth="2"
            />
          </svg>
        </section>

        <section
          aria-label="Key insights"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h2 className="mb-2 flex items-center gap-1.5 text-base font-extrabold text-blue-900">
            <span aria-hidden="true">💡</span> Key Insights
          </h2>
          <ul className="space-y-2 text-[13px] font-medium leading-snug text-slate-800">
            {insights.map((line) => (
              <li key={line} className="flex items-start gap-1.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-green-600 text-[10px] font-bold text-white">
                  ✓
                </span>
                {line}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-label="Quick filters"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h2 className="mb-2 flex items-center gap-1.5 text-base font-extrabold text-blue-900">
            <Layers className="h-5 w-5" aria-hidden="true" /> Quick Filters
          </h2>
          <div className="mb-2 grid grid-cols-3 gap-2">
            {QUICK_RANGES.map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => applyQuickRange(r.from)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-bold transition-colors ${
                  fromDate === r.from
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-blue-700 hover:text-blue-700"
                }`}
              >
                {r.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFromDate(DEFAULT_FROM)}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-blue-700 hover:text-blue-700"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Custom Range
            </button>
          </div>
          <div className="mb-3 flex items-center gap-2">
            <span className="text-[13px] font-bold text-slate-800">By Sector</span>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              aria-label="Quick filter sector"
              className={`${selectClass} text-[13px]`}
            >
              {SECTORS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-800"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            View Detailed Report
          </button>
        </section>
      </div>

      <p className="mt-3 text-center text-[11px] font-medium text-slate-400">
        Preview dummy — illustrative numbers only, not live market data.
      </p>
    </div>
  );
}
