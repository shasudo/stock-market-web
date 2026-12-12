"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Building2,
  ChartLine,
  CircleDollarSign,
  Filter,
  ListOrdered,
  Minus,
  PieChart as PieIcon,
  RotateCcw,
  TrendingUp,
  Users,
} from "lucide-react";
import { SUPER_HOLDINGS, formatInrCr } from "./dummy-data";
import {
  FilterRail,
  Pagination,
  PreviewCanvas,
  PreviewHero,
  RailCheck,
  RailSection,
  SelectField,
  StatCard,
  TableTitle,
  ViewButton,
} from "./preview-chrome";

const PAGE_SIZE = 10;

function Donut({ slices }: { slices: { label: string; value: number; color: string }[] }) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const segs = slices.map((s, i) => {
    const prev = slices.slice(0, i).reduce((sum, x) => sum + x.value, 0);
    return { ...s, from: (prev / total) * 360, to: ((prev + s.value) / total) * 360 };
  });
  const arc = (a0: number, a1: number) => {
    const r = 54;
    const p = (a: number) => `${60 + r * Math.cos(((a - 90) * Math.PI) / 180)} ${60 + r * Math.sin(((a - 90) * Math.PI) / 180)}`;
    return `M 60 60 L ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)} Z`;
  };
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36">
      {segs.map((s) => (
        <path key={s.label} d={arc(s.from, s.to === 360 ? 359.99 : s.to)} fill={s.color} stroke="#fff" strokeWidth="1.5" />
      ))}
      <circle cx="60" cy="60" r="34" fill="#fff" />
      <text x="60" y="56" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0a2472">
        {total.toFixed(1)}%
      </text>
      <text x="60" y="70" textAnchor="middle" fontSize="8" fill="#64748b">Top 10</text>
      <text x="60" y="80" textAnchor="middle" fontSize="8" fill="#64748b">Holdings</text>
    </svg>
  );
}

function Spark({ up }: { up: boolean }) {
  const pts = up ? "0,16 8,14 16,15 24,10 32,11 40,5 48,6" : "0,6 8,7 16,6 24,11 32,10 40,15 48,16";
  return (
    <svg viewBox="0 0 48 22" className="h-5 w-14">
      <polyline points={pts} fill="none" stroke={up ? "#16a34a" : "#dc2626"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrendArea() {
  return (
    <svg viewBox="0 0 300 90" className="h-24 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="pv-trend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      {[15, 40, 65].map((y) => (
        <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      <path d="M0,70 L50,62 L100,58 L150,50 L200,44 L250,38 L300,30 L300,90 L0,90 Z" fill="url(#pv-trend)" />
      <path d="M0,70 L50,62 L100,58 L150,50 L200,44 L250,38 L300,30" fill="none" stroke="#2563eb" strokeWidth="2" />
      <path d="M0,76 L50,70 L100,66 L150,60 L200,55 L250,50 L300,44" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
      {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m, i) => (
        <text key={m} x={10 + i * 56} y="88" fontSize="9" fill="#64748b">{m}</text>
      ))}
    </svg>
  );
}

export default function SuperInvestorsPreview() {
  const [investorType, setInvestorType] = useState("All Types");
  const [query, setQuery] = useState("");
  const [typeChecks, setTypeChecks] = useState<Record<string, boolean>>({ Equity: true });
  const [page, setPage] = useState(1);

  const reset = () => {
    setInvestorType("All Types");
    setQuery("");
    setTypeChecks({ Equity: true });
    setPage(1);
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SUPER_HOLDINGS.filter((h) => {
      if (investorType !== "All Types" && h.investorType !== investorType) return false;
      if (q && !h.company.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [investorType, query]);

  const stats = useMemo(() => {
    const totalValue = SUPER_HOLDINGS.reduce((s, h) => s + h.currentValueCr, 0);
    const totalShares = SUPER_HOLDINGS.reduce((s, h) => s + h.sharesCr, 0);
    const top10 = [...SUPER_HOLDINGS].sort((a, b) => b.currentValueCr - a.currentValueCr).slice(0, 10);
    const top10Share = (top10.reduce((s, h) => s + h.currentValueCr, 0) / totalValue) * 100;
    const up = SUPER_HOLDINGS.filter((h) => h.currentValueCr >= h.prevValueCr).length;
    return {
      count: SUPER_HOLDINGS.length.toLocaleString("en-IN"),
      totalValue: formatInrCr(totalValue),
      totalShares: `${totalShares.toFixed(2)} Cr`,
      avg: formatInrCr(totalValue / SUPER_HOLDINGS.length),
      top10Share: `${top10Share.toFixed(1)}% of Portfolio`,
      up,
      down: SUPER_HOLDINGS.length - up,
      top10,
    };
  }, []);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const donutColors = ["#2563eb", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4"];

  return (
    <PreviewCanvas>
      <div className="flex flex-col gap-3 lg:flex-row">
        <FilterRail onReset={reset}>
          <RailSection icon={<Users className="h-3.5 w-3.5" />} title="Investor Profiles">
            {["Top Investors", "Mutual Funds", "DIIs", "FIIs", "Promoters", "Retail Investors"].map((t) => (
              <RailCheck
                key={t}
                label={t}
                checked={investorType === "All Types" ? t === "Top Investors" : investorType === t}
                onChange={(v) => { setInvestorType(v ? t : "All Types"); setPage(1); }}
              />
            ))}
          </RailSection>
          <RailSection icon={<ChartLine className="h-3.5 w-3.5" />} title="Holding Type">
            {["Equity", "Derivatives", "MF Holdings", "Others"].map((t) => (
              <RailCheck key={t} label={t} checked={!!typeChecks[t]} onChange={(v) => setTypeChecks((p) => ({ ...p, [t]: v }))} />
            ))}
          </RailSection>
          <RailSection icon={<Building2 className="h-3.5 w-3.5" />} title="Quick Filters" defaultOpen={false}>
            {["Top 10 Holdings", "Top 5 Sectors", "High Growth", "High Value", "Increased Holdings", "Decreased Holdings"].map((t) => (
              <RailCheck key={t} label={t} checked={false} onChange={() => {}} />
            ))}
          </RailSection>
        </FilterRail>

        <div className="min-w-0 flex-1 space-y-3">
          <PreviewHero
            title="Super Investors"
            accent="Holdings"
            subtitle="Track Top Investors, Mutual Funds & Big Holdings"
            icon={<Users className="h-10 w-10" />}
            side={
              <div className="rounded-xl bg-white/70 p-3 text-xs shadow-sm lg:w-60">
                <p className="mb-1.5 font-extrabold text-[#0a2472]">Quick Insights</p>
                <ul className="space-y-1 font-medium text-slate-600">
                  {["Top 10 Holdings by Value", "Top Sectors Exposure", "Increase / Decrease Trend", "Holding-wise Tracking"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">✓</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
            }
          />

          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#0a2472]">
              <Filter className="h-3.5 w-3.5" /> Filter Super Investors Holdings
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <SelectField label="Investor Type" value={investorType} onChange={(v) => { setInvestorType(v); setPage(1); }} options={["All Types", "DIIs", "FIIs", "Retail"]} />
              <label className="min-w-0 flex-1 basis-36">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">Company / Holder</span>
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="All Holders"
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </label>
              <SelectField label="Sector" value="All Sectors" onChange={() => {}} options={["All Sectors", "Banking & Finance", "IT", "Automobile", "Pharma"]} />
              <SelectField label="Market Cap" value="All Caps" onChange={() => {}} options={["All Caps", "Large Cap", "Mid Cap", "Small Cap"]} />
              <SelectField label="Holding Trend" value="All" onChange={() => {}} options={["All", "Increased", "Decreased", "No Change"]} />
              <div className="flex gap-2">
                <button type="button" onClick={reset} className="flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
                <button type="button" onClick={() => setPage(1)} className="rounded-md bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700">
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
            <StatCard icon={<Users className="h-5 w-5 text-sky-600" />} label="Total Super Investors Holdings" value={stats.count} tint="bg-sky-100" />
            <StatCard icon={<TrendingUp className="h-5 w-5 text-emerald-600" />} label="Total Value" value={stats.totalValue} tint="bg-emerald-100" />
            <StatCard icon={<ChartLine className="h-5 w-5 text-violet-600" />} label="Total Shares" value={stats.totalShares} tint="bg-violet-100" />
            <StatCard icon={<CircleDollarSign className="h-5 w-5 text-amber-600" />} label="Avg Holding Value" value={stats.avg} tint="bg-amber-100" />
            <StatCard icon={<PieIcon className="h-5 w-5 text-teal-600" />} label="Top 10 Holdings" value={stats.top10Share} tint="bg-teal-100" />
          </div>

          <div className="grid gap-3 xl:grid-cols-[240px_1fr]">
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="mb-2 text-xs font-extrabold text-[#0a2472]">Top Holdings by Value</p>
              <div className="flex justify-center">
                <Donut slices={stats.top10.slice(0, 6).map((h, i) => ({ label: h.company, value: h.holdingPct, color: donutColors[i % donutColors.length] }))} />
              </div>
              <ul className="mt-2 space-y-1 text-[11px] font-medium text-slate-600">
                {stats.top10.slice(0, 5).map((h, i) => (
                  <li key={h.company} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: donutColors[i % donutColors.length] }} />
                    <span className="flex-1 truncate">{h.company}</span>
                    <span className="font-bold">{h.holdingPct.toFixed(1)}%</span>
                  </li>
                ))}
                <li className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
                  <span className="flex-1">Others</span>
                </li>
              </ul>
            </div>

            <div>
              <TableTitle
                icon={<ListOrdered className="h-4 w-4" />}
                title="Super Investors Holdings Tracking"
                right={`Showing ${(safePage - 1) * PAGE_SIZE + 1} – ${Math.min(safePage * PAGE_SIZE, rows.length)} of ${rows.length.toLocaleString("en-IN")}`}
              />
              <div className="overflow-x-auto border border-t-0 border-slate-200 bg-white">
                <table className="w-full min-w-[880px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] text-slate-500">
                      {["#", "Company Name", "Investor Type", "Total Shares (Cr)", "Holding %", "Current Value (₹ Cr)", "Prev Value (₹ Cr)", "Change (₹ Cr)", "Change %", "Trend", "Actions"].map((h) => (
                        <th key={h} className="px-2.5 py-2 font-bold whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((h, i) => {
                      const chg = h.currentValueCr - h.prevValueCr;
                      const pct = (chg / h.prevValueCr) * 100;
                      const up = chg >= 0;
                      return (
                        <tr key={h.company} className="border-b border-slate-100 last:border-0 hover:bg-blue-50/50">
                          <td className="px-2.5 py-2 font-semibold text-slate-500">{(safePage - 1) * PAGE_SIZE + i + 1}</td>
                          <td className="px-2.5 py-2 font-bold whitespace-nowrap">{h.company}</td>
                          <td className="px-2.5 py-2 text-slate-600">{h.investorType}</td>
                          <td className="px-2.5 py-2">{h.sharesCr.toFixed(2)}</td>
                          <td className="px-2.5 py-2">{h.holdingPct.toFixed(2)}%</td>
                          <td className="px-2.5 py-2 font-semibold">{h.currentValueCr.toLocaleString("en-IN")}</td>
                          <td className="px-2.5 py-2 text-slate-600">{h.prevValueCr.toLocaleString("en-IN")}</td>
                          <td className={`px-2.5 py-2 font-bold whitespace-nowrap ${up ? "text-emerald-600" : "text-red-600"}`}>
                            {up ? "+" : ""}{chg.toLocaleString("en-IN")}
                          </td>
                          <td className={`px-2.5 py-2 font-bold whitespace-nowrap ${up ? "text-emerald-600" : "text-red-600"}`}>
                            {up ? "+" : ""}{pct.toFixed(2)}%
                          </td>
                          <td className="px-2.5 py-2"><Spark up={up} /></td>
                          <td className="px-2.5 py-2"><ViewButton /></td>
                        </tr>
                      );
                    })}
                    {pageRows.length === 0 && (
                      <tr><td colSpan={11} className="px-3 py-8 text-center text-slate-500">No holdings match these filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="mb-2 text-xs font-extrabold text-[#0a2472]">Holding Movement Summary</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <ArrowUp className="mx-auto h-5 w-5 text-emerald-500" />
                  <p className="text-[11px] text-slate-500">Increased</p>
                  <p className="text-lg font-extrabold">{stats.up}</p>
                </div>
                <div>
                  <ArrowDown className="mx-auto h-5 w-5 text-red-500" />
                  <p className="text-[11px] text-slate-500">Decreased</p>
                  <p className="text-lg font-extrabold">{stats.down}</p>
                </div>
                <div>
                  <Minus className="mx-auto h-5 w-5 text-slate-400" />
                  <p className="text-[11px] text-slate-500">No Change</p>
                  <p className="text-lg font-extrabold">0</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="mb-2 text-xs font-extrabold text-[#0a2472]">Top Sectors by Super Investors</p>
              <div className="space-y-1.5">
                {[["Banking & Finance", 28.4, "#2563eb"], ["IT", 18.7, "#f59e0b"], ["Automobile", 12.9, "#10b981"], ["Pharma", 10.8, "#8b5cf6"], ["Others", 28.2, "#94a3b8"]].map(([label, pct, color]) => (
                  <div key={label as string} className="flex items-center gap-2 text-[11px]">
                    <span className="w-28 shrink-0 truncate font-medium text-slate-600">{label}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color as string }} />
                    </div>
                    <span className="w-10 shrink-0 text-right font-bold">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <p className="mb-1 text-xs font-extrabold text-[#0a2472]">
                Holding Trend <span className="font-medium text-slate-500">(Value in ₹ Cr)</span>
              </p>
              <TrendArea />
            </div>
          </div>
        </div>
      </div>
    </PreviewCanvas>
  );
}
