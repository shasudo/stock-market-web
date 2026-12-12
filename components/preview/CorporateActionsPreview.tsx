"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowLeftRight,
  BadgeDollarSign,
  Building2,
  CalendarDays,
  FileCheck,
  Filter,
  Gift,
  HandCoins,
  ListOrdered,
  RotateCcw,
  Scale,
  Scissors,
  TriangleAlert,
} from "lucide-react";
import { CORPORATE_ACTIONS, type CorporateAction } from "./dummy-data";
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

const PAGE_SIZE = 8;

const ACTION_META: Record<CorporateAction["action"], { pill: string; icon: ReactNode }> = {
  Dividend: { pill: "bg-emerald-100 text-emerald-700", icon: <HandCoins className="h-5 w-5 text-emerald-600" /> },
  Bonus: { pill: "bg-amber-100 text-amber-700", icon: <Gift className="h-5 w-5 text-amber-600" /> },
  Buyback: { pill: "bg-violet-100 text-violet-700", icon: <BadgeDollarSign className="h-5 w-5 text-violet-600" /> },
  "Stock Split": { pill: "bg-sky-100 text-sky-700", icon: <Scissors className="h-5 w-5 text-sky-600" /> },
  "Rights Issue": { pill: "bg-orange-100 text-orange-700", icon: <FileCheck className="h-5 w-5 text-orange-600" /> },
  Merger: { pill: "bg-teal-100 text-teal-700", icon: <ArrowLeftRight className="h-5 w-5 text-teal-600" /> },
};

const STATUS_PILL: Record<CorporateAction["status"], string> = {
  Upcoming: "bg-blue-100 text-blue-700",
  Announced: "bg-violet-100 text-violet-700",
  Ongoing: "bg-amber-100 text-amber-700",
  Completed: "bg-emerald-100 text-emerald-700",
};

function toISO(ddmmyyyy: string): string {
  const [d, m, y] = ddmmyyyy.split("-");
  return `${y}-${m}-${d}`;
}

export default function CorporateActionsPreview() {
  const [actionType, setActionType] = useState("All Types");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All Status");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [typeChecks, setTypeChecks] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(1);

  const reset = () => {
    setActionType("All Types");
    setQuery("");
    setStatus("All Status");
    setFrom("");
    setTo("");
    setTypeChecks({});
    setPage(1);
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CORPORATE_ACTIONS.filter((a) => {
      if (actionType !== "All Types" && a.action !== actionType) return false;
      if (status !== "All Status" && a.status !== status) return false;
      if (q && !`${a.company} ${a.purpose}`.toLowerCase().includes(q)) return false;
      const picked = Object.entries(typeChecks).filter(([, v]) => v).map(([k]) => k);
      if (picked.length > 0 && !picked.includes(a.action)) return false;
      if (from && toISO(a.date) < from) return false;
      if (to && toISO(a.date) > to) return false;
      return true;
    });
  }, [actionType, query, status, from, to, typeChecks]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of CORPORATE_ACTIONS) c[a.action] = (c[a.action] ?? 0) + 1;
    return c;
  }, []);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <PreviewCanvas>
      <div className="flex flex-col gap-3 lg:flex-row">
        <FilterRail onReset={reset}>
          <RailSection icon={<BadgeDollarSign className="h-3.5 w-3.5" />} title="Fundraising">
            {["IPO", "Preferential Issue", "QIP", "FCCB / Bonds"].map((t) => (
              <RailCheck key={t} label={t} checked={false} onChange={() => {}} />
            ))}
          </RailSection>
          <RailSection icon={<Building2 className="h-3.5 w-3.5" />} title="Corporate Actions" defaultOpen>
            {(Object.keys(ACTION_META) as CorporateAction["action"][]).map((t) => (
              <RailCheck
                key={t}
                label={t}
                checked={!!typeChecks[t]}
                onChange={(v) => { setTypeChecks((p) => ({ ...p, [t]: v })); setPage(1); }}
              />
            ))}
          </RailSection>
          <RailSection icon={<Scale className="h-3.5 w-3.5" />} title="Management / Governance" defaultOpen={false}>
            {["Board Meeting / AGM", "Financial Results", "Investor Meet", "Change in Management"].map((t) => (
              <RailCheck key={t} label={t} checked={false} onChange={() => {}} />
            ))}
          </RailSection>
          <RailSection icon={<TriangleAlert className="h-3.5 w-3.5" />} title="Risk Events" defaultOpen={false}>
            {["Default / Fraud", "Insolvency", "Delisting", "Others"].map((t) => (
              <RailCheck key={t} label={t} checked={false} onChange={() => {}} />
            ))}
          </RailSection>
        </FilterRail>

        <div className="min-w-0 flex-1 space-y-3">
          <PreviewHero
            title="All Corporate Actions"
            accent="In 1 Place"
            subtitle="Track dividends, bonuses, splits, rights & more with powerful filters"
            icon={<Scale className="h-10 w-10" />}
            side={
              <div className="rounded-xl bg-white/70 p-3 text-xs shadow-sm lg:w-64">
                <p className="mb-1.5 font-extrabold text-[#0a2472]">Corporate Actions Include:</p>
                <ul className="grid grid-cols-2 gap-1 font-medium text-slate-600">
                  {["Dividends", "Buybacks", "Bonuses", "Merger / Demerger", "Stock Splits", "AGM / EGM", "Rights Issues", "Others"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">✓</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
            }
          />

          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-blue-600">
              <Filter className="h-3.5 w-3.5" /> Filter Options (Applied)
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <SelectField label="Corporate Action Type" value={actionType} onChange={(v) => { setActionType(v); setPage(1); }} options={["All Types", ...Object.keys(ACTION_META)]} />
              <label className="min-w-0 flex-1 basis-36">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">Company Name</span>
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search Company…"
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="min-w-0 flex-1 basis-36">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">From Date</span>
                <input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none" />
              </label>
              <label className="min-w-0 flex-1 basis-36">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">To Date</span>
                <input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none" />
              </label>
              <SelectField label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={["All Status", "Upcoming", "Announced", "Ongoing", "Completed"]} />
              <div className="flex gap-2">
                <button type="button" onClick={reset} className="flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
                </button>
                <button type="button" onClick={() => setPage(1)} className="rounded-md bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700">
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
            <StatCard icon={<CalendarDays className="h-5 w-5 text-sky-600" />} label="Total Corporate Actions" value={String(CORPORATE_ACTIONS.length)} tint="bg-sky-100" />
            <StatCard icon={<HandCoins className="h-5 w-5 text-emerald-600" />} label="Dividends" value={String(counts["Dividend"] ?? 0)} tint="bg-emerald-100" />
            <StatCard icon={<Gift className="h-5 w-5 text-amber-600" />} label="Bonuses" value={String(counts["Bonus"] ?? 0)} tint="bg-amber-100" />
            <StatCard icon={<Scissors className="h-5 w-5 text-violet-600" />} label="Stock Splits" value={String(counts["Stock Split"] ?? 0)} tint="bg-violet-100" />
            <StatCard icon={<FileCheck className="h-5 w-5 text-sky-600" />} label="Rights Issues" value={String(counts["Rights Issue"] ?? 0)} tint="bg-sky-100" />
            <StatCard icon={<BadgeDollarSign className="h-5 w-5 text-rose-600" />} label="Buybacks" value={String(counts["Buyback"] ?? 0)} tint="bg-rose-100" />
          </div>

          <div>
            <TableTitle
              icon={<ListOrdered className="h-4 w-4" />}
              title="Corporate Actions List"
              right={`Showing ${(safePage - 1) * PAGE_SIZE + 1} – ${Math.min(safePage * PAGE_SIZE, rows.length)} of ${rows.length}`}
            />
            <div className="overflow-x-auto border border-t-0 border-slate-200 bg-white">
              <table className="w-full min-w-[900px] text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] text-slate-500">
                    {["Date", "Company Name", "Action Type", "Details", "Record Date", "Ex-Date", "Purpose", "Exchange", "Status", "View"].map((h) => (
                      <th key={h} className="px-3 py-2 font-bold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((a) => (
                    <tr key={`${a.date}-${a.company}-${a.action}`} className="border-b border-slate-100 last:border-0 hover:bg-blue-50/50">
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{a.date}</td>
                      <td className="px-3 py-2 font-bold whitespace-nowrap">{a.company}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${ACTION_META[a.action].pill}`}>
                          {a.action}
                        </span>
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{a.details}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{a.recordDate}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{a.exDate}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{a.purpose}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">NSE / BSE</td>
                      <td className="px-3 py-2">
                        <span className={`rounded px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${STATUS_PILL[a.status]}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-3 py-2"><ViewButton /></td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr><td colSpan={10} className="px-3 py-8 text-center text-slate-500">No actions match these filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={safePage} pageCount={pageCount} onPage={setPage} />
          </div>
        </div>
      </div>
    </PreviewCanvas>
  );
}
