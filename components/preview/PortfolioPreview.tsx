"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  CalendarDays,
  ChartColumn,
  LayoutDashboard,
  PieChart as PieIcon,
  RotateCcw,
  Search,
  Settings,
  TrendingUp,
  User,
  Wallet,
} from "lucide-react";
import {
  PORTFOLIO_ACCOUNTS,
  PORTFOLIO_TRANSACTIONS,
  formatInr,
} from "./dummy-data";
import { PreviewCanvas, SelectField } from "./preview-chrome";

const TABS = [
  { key: "Dashboard", icon: LayoutDashboard },
  { key: "Transactions", icon: ArrowLeftRight },
  { key: "Accounts", icon: Wallet },
  { key: "Reports", icon: ChartColumn },
  { key: "Analytics", icon: PieIcon },
  { key: "Settings", icon: Settings },
];

const RANGES = [
  "01-01-2026 → 26-11-2026",
  "Last 7 Days",
  "Last 30 Days",
] as const;

function toTime(d: string): number {
  const [dd, mm, yyyy] = d.split("-").map(Number);
  return new Date(yyyy, mm - 1, dd).getTime();
}

const LATEST = toTime("26-11-2026");
const DAY = 24 * 60 * 60 * 1000;

function Donut({
  slices,
}: {
  slices: { label: string; value: number; color: string }[];
}) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = 0;
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-36 w-36"
      role="img"
      aria-label="Investment distribution"
    >
      {slices.map((s) => {
        const a0 = angle;
        angle += (s.value / total) * 360;
        const a1 = angle >= 360 ? 359.99 : angle;
        const r = 54;
        const p = (a: number) =>
          `${60 + r * Math.cos(((a - 90) * Math.PI) / 180)} ${60 + r * Math.sin(((a - 90) * Math.PI) / 180)}`;
        return (
          <path
            key={s.label}
            d={`M 60 60 L ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)} Z`}
            fill={s.color}
            stroke="#fff"
            strokeWidth="1.5"
          />
        );
      })}
      <circle cx="60" cy="60" r="34" fill="#fff" />
    </svg>
  );
}

const TRENDS: Record<
  string,
  { labels: string[]; points: number[]; gain: string }
> = {
  "1 Month": {
    labels: ["01 Nov", "08 Nov", "15 Nov", "22 Nov", "26 Nov"],
    points: [98, 99.5, 101, 103.5, 106.03],
    gain: "+6.03%",
  },
  "3 Months": {
    labels: ["Sep", "Oct", "Nov"],
    points: [94, 99, 106.03],
    gain: "+12.8%",
  },
};

function TrendChart({
  points,
  labels,
}: {
  points: number[];
  labels: string[];
}) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const x = (i: number) => 8 + (i * 284) / Math.max(1, points.length - 1);
  const y = (v: number) => 78 - ((v - min) / Math.max(1e-9, max - min)) * 60;
  const line = points
    .map((v, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(v)}`)
    .join(" ");
  return (
    <svg
      viewBox="0 0 300 92"
      className="h-24 w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label="Performance trend"
    >
      <defs>
        <linearGradient id="pv-portfolio-trend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#16a34a" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {[20, 45, 70].map((gy) => (
        <line
          key={gy}
          x1="0"
          y1={gy}
          x2="300"
          y2={gy}
          stroke="#e2e8f0"
          strokeWidth="1"
        />
      ))}
      <path
        d={`${line} L${x(points.length - 1)},90 L${x(0)},90 Z`}
        fill="url(#pv-portfolio-trend)"
      />
      <path d={line} fill="none" stroke="#16a34a" strokeWidth="2" />
      {points.map((v, i) => (
        <circle
          key={labels[i]}
          cx={x(i)}
          cy={y(v)}
          r="2.5"
          fill="#16a34a"
          stroke="#fff"
          strokeWidth="1"
        />
      ))}
      {labels.map((l, i) => (
        <text
          key={l}
          x={x(i)}
          y="90"
          fontSize="8"
          fill="#64748b"
          textAnchor="middle"
        >
          {l}
        </text>
      ))}
    </svg>
  );
}

export default function PortfolioPreview() {
  const [tab, setTab] = useState("Dashboard");
  const [range, setRange] = useState<(typeof RANGES)[number]>(RANGES[0]);
  const [company, setCompany] = useState("All Companies");
  const [broker, setBroker] = useState("All Brokers");
  const [segment, setSegment] = useState("All Segments");
  const [watchlist, setWatchlist] = useState("All Watchlists");
  const [trendRange, setTrendRange] = useState("1 Month");

  const reset = () => {
    setRange(RANGES[0]);
    setCompany("All Companies");
    setBroker("All Brokers");
    setSegment("All Segments");
    setWatchlist("All Watchlists");
  };

  const companies = useMemo(
    () => [
      "All Companies",
      ...Array.from(new Set(PORTFOLIO_TRANSACTIONS.map((t) => t.company))),
    ],
    [],
  );
  const brokers = useMemo(
    () => ["All Brokers", ...PORTFOLIO_ACCOUNTS.map((a) => a.broker)],
    [],
  );
  const watchlists = useMemo(
    () => [
      "All Watchlists",
      ...Array.from(new Set(PORTFOLIO_TRANSACTIONS.map((t) => t.watchlist))),
    ],
    [],
  );

  const rows = useMemo(() => {
    const cutoff =
      range === "Last 7 Days"
        ? LATEST - 7 * DAY
        : range === "Last 30 Days"
          ? LATEST - 30 * DAY
          : 0;
    return PORTFOLIO_TRANSACTIONS.filter((t) => {
      if (toTime(t.date) < cutoff) return false;
      if (company !== "All Companies" && t.company !== company) return false;
      if (broker !== "All Brokers" && t.broker !== broker) return false;
      if (segment !== "All Segments" && t.segment !== segment) return false;
      if (watchlist !== "All Watchlists" && t.watchlist !== watchlist)
        return false;
      return true;
    });
  }, [range, company, broker, segment, watchlist]);

  const summary = useMemo(() => {
    const invested = rows.reduce(
      (s, t) => s + t.qty * t.buyPrice + t.brokerage + t.taxes,
      0,
    );
    const pnl = rows.reduce((s, t) => s + t.pnl, 0);
    return {
      invested,
      pnl,
      value: invested + pnl,
      pct: invested === 0 ? 0 : (pnl / invested) * 100,
    };
  }, [rows]);

  const dist = useMemo(() => {
    const byBroker = new Map<string, number>();
    for (const t of rows)
      byBroker.set(
        t.broker,
        (byBroker.get(t.broker) ?? 0) + t.qty * t.buyPrice,
      );
    const total = [...byBroker.values()].reduce((s, v) => s + v, 0) || 1;
    return PORTFOLIO_ACCOUNTS.filter((a) => byBroker.has(a.broker)).map(
      (a) => ({
        label: a.broker,
        value: (byBroker.get(a.broker)! / total) * 100,
        color: a.color,
      }),
    );
  }, [rows]);

  const cashTotal = useMemo(
    () => PORTFOLIO_ACCOUNTS.reduce((s, a) => s + a.cash, 0),
    [],
  );
  const trend = TRENDS[trendRange];

  return (
    <PreviewCanvas>
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-col gap-2 bg-[#0b2a5b] p-4 text-white sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-500">
            <ChartColumn className="h-7 w-7 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-lg leading-tight font-extrabold sm:text-xl">
              Gunasekhar Vakati{" "}
              <span className="font-semibold">Portfolio Management</span>
            </p>
            <p className="text-xs font-semibold text-amber-300">
              Manage 10 Trading Accounts • One Dashboard
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <CalendarDays
              className="h-4 w-4 text-white/70"
              aria-hidden="true"
            />
            <span className="text-white/80">
              Last Updated:
              <br />
              <span className="font-bold text-white">26-Nov-2026 23:15</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <User className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3 pt-2">
          {TABS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              aria-current={tab === key ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1.5 rounded-t-md px-3 py-2 text-xs font-bold whitespace-nowrap ${
                tab === key
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {key}
            </button>
          ))}
        </div>

        {tab !== "Dashboard" ? (
          <p className="px-4 py-10 text-center text-sm text-slate-500">
            {tab} view is outside this dummy preview — switch back to Dashboard.
          </p>
        ) : (
          <div className="space-y-3 p-3 sm:p-4">
            <div className="grid gap-3 lg:grid-cols-[220px_1fr]">
              <div className="rounded-lg bg-[#0b2a5b] p-3 text-white">
                <p className="text-xs font-semibold text-white/80">
                  Total Available Cash (All Accounts)
                </p>
                <p className="mt-1 text-xl font-extrabold text-emerald-400">
                  {formatInr(cashTotal)}
                </p>
              </div>
              <div>
                <p className="mb-1.5 text-sm font-extrabold text-[#0a2472]">
                  Account Wise Cash Balance
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                  {PORTFOLIO_ACCOUNTS.map((a) => (
                    <div
                      key={a.broker}
                      className="rounded-lg p-2.5 text-white"
                      style={{ background: a.color }}
                    >
                      <p className="truncate text-xs font-semibold">
                        {a.broker}
                      </p>
                      <p className="text-sm font-extrabold">
                        {formatInr(a.cash)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex flex-wrap items-end gap-2">
                <p className="flex items-center gap-1 text-sm font-extrabold text-[#0a2472]">
                  <Search className="h-4 w-4" aria-hidden="true" /> Filters:
                </p>
                <SelectField
                  label="Date Range"
                  value={range}
                  onChange={(v) => setRange(v as typeof range)}
                  options={RANGES}
                />
                <SelectField
                  label="Company"
                  value={company}
                  onChange={setCompany}
                  options={companies}
                />
                <SelectField
                  label="Broker"
                  value={broker}
                  onChange={setBroker}
                  options={brokers}
                />
                <SelectField
                  label="Segment"
                  value={segment}
                  onChange={setSegment}
                  options={["All Segments", "Equity", "F&O"]}
                />
                <SelectField
                  label="Watchlist"
                  value={watchlist}
                  onChange={setWatchlist}
                  options={watchlists}
                />
                <div className="flex gap-2 pb-0.5">
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Search className="h-3.5 w-3.5" aria-hidden="true" /> Apply
                    Filters
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    className="flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                    Reset
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-xs">
                  <thead>
                    <tr className="bg-[#0b2a5b] text-left text-[11px] whitespace-nowrap text-white">
                      {[
                        "S No",
                        "Date",
                        "Company Name",
                        "Broker Name",
                        "Buy QTY",
                        "Buy Price (₹)",
                        "Brokerage (₹)",
                        "Taxes (₹)",
                        "Total Investment (₹)",
                        "Profit & Loss (₹)",
                        "P&L %",
                      ].map((h) => (
                        <th key={h} className="px-2.5 py-2 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((t, i) => {
                      const invested =
                        t.qty * t.buyPrice + t.brokerage + t.taxes;
                      const pct = (t.pnl / invested) * 100;
                      const up = t.pnl >= 0;
                      return (
                        <tr
                          key={`${t.date}-${t.company}-${t.broker}`}
                          className="border-b border-slate-100 last:border-0 hover:bg-blue-50/50"
                        >
                          <td className="px-2.5 py-2 font-semibold text-slate-500">
                            {i + 1}
                          </td>
                          <td className="px-2.5 py-2 whitespace-nowrap">
                            {t.date}
                          </td>
                          <td className="px-2.5 py-2 font-bold whitespace-nowrap">
                            {t.company}
                          </td>
                          <td className="px-2.5 py-2 whitespace-nowrap">
                            {t.broker}
                          </td>
                          <td className="px-2.5 py-2 text-right">{t.qty}</td>
                          <td className="px-2.5 py-2 text-right">
                            {t.buyPrice.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-2.5 py-2 text-right">
                            {t.brokerage.toFixed(2)}
                          </td>
                          <td className="px-2.5 py-2 text-right">
                            {t.taxes.toFixed(2)}
                          </td>
                          <td className="px-2.5 py-2 text-right font-semibold">
                            {invested.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                            })}
                          </td>
                          <td
                            className={`px-2.5 py-2 text-right font-bold whitespace-nowrap ${up ? "text-emerald-600" : "text-red-600"}`}
                          >
                            {formatInr(t.pnl)}
                          </td>
                          <td
                            className={`px-2.5 py-2 text-right font-bold whitespace-nowrap ${up ? "text-emerald-600" : "text-red-600"}`}
                          >
                            {up ? "+" : ""}
                            {pct.toFixed(2)}%
                          </td>
                        </tr>
                      );
                    })}
                    {rows.length === 0 && (
                      <tr>
                        <td
                          colSpan={11}
                          className="px-3 py-8 text-center text-slate-500"
                        >
                          No transactions match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#0a2472]">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />{" "}
                  Portfolio Summary
                </p>
                <dl className="divide-y divide-slate-100 text-xs">
                  {[
                    [
                      "Total Investment",
                      formatInr(summary.invested),
                      "text-slate-800",
                    ],
                    [
                      "Current Market Value",
                      formatInr(summary.value),
                      "text-slate-800",
                    ],
                    [
                      "Overall P&L",
                      formatInr(summary.pnl),
                      summary.pnl >= 0 ? "text-emerald-600" : "text-red-600",
                    ],
                    [
                      "Overall P&L %",
                      `${summary.pnl >= 0 ? "+" : ""}${summary.pct.toFixed(2)}%`,
                      summary.pnl >= 0 ? "text-emerald-600" : "text-red-600",
                    ],
                  ].map(([k, v, cls]) => (
                    <div
                      key={k}
                      className="flex items-center justify-between py-1.5"
                    >
                      <dt className="font-medium text-slate-600">{k}</dt>
                      <dd className={`font-extrabold ${cls}`}>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <p className="mb-1 text-sm font-extrabold text-[#0a2472]">
                  Investment Distribution
                </p>
                <div className="flex items-center justify-center">
                  <Donut slices={dist} />
                </div>
                <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] font-medium text-slate-600">
                  {dist.map((s) => (
                    <li key={s.label} className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ background: s.color }}
                      />
                      <span className="flex-1 truncate">{s.label}</span>
                      <span className="font-bold">{s.value.toFixed(1)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-sm font-extrabold text-[#0a2472]">
                    Performance Trend
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {trend.gain}
                    </span>
                    <select
                      value={trendRange}
                      onChange={(e) => setTrendRange(e.target.value)}
                      aria-label="Trend range"
                      className="rounded-md border border-slate-300 px-1.5 py-1 text-[11px] font-semibold text-slate-600 focus:border-blue-500 focus:outline-none"
                    >
                      {Object.keys(TRENDS).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <TrendChart points={trend.points} labels={trend.labels} />
              </div>
            </div>
          </div>
        )}
      </div>
    </PreviewCanvas>
  );
}
