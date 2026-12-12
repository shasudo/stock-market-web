"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Handshake,
  ChartColumn,
  ChartLine,
  Filter,
  ListOrdered,
  RotateCcw,
} from "lucide-react";
import { GROUP_COMPANIES, formatInrCr } from "./dummy-data";
import {
  FilterRail,
  MinMaxRow,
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

const ALL_SECTORS = ["IT", "Energy", "Banking", "Metals", "Auto", "Telecom", "FMCG", "Media", "Pharma", "Finance", "Steel", "Infra", "Cement", "Realty", "Retail"];

export default function GroupCompaniesPreview() {
  const [query, setQuery] = useState("");
  const [groupType, setGroupType] = useState("Listed & Unlisted");
  const [sector, setSector] = useState("All Sectors");
  const [listed, setListed] = useState(true);
  const [unlisted, setUnlisted] = useState(true);
  const [sectorChecks, setSectorChecks] = useState<Record<string, boolean>>({ IT: true });
  const [minCompanies, setMinCompanies] = useState("");
  const [maxCompanies, setMaxCompanies] = useState("");
  const [minMc, setMinMc] = useState("");
  const [maxMc, setMaxMc] = useState("");
  const [page, setPage] = useState(1);

  const reset = () => {
    setQuery("");
    setGroupType("Listed & Unlisted");
    setSector("All Sectors");
    setListed(true);
    setUnlisted(true);
    setSectorChecks({ IT: true });
    setMinCompanies("");
    setMaxCompanies("");
    setMinMc("");
    setMaxMc("");
    setPage(1);
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUP_COMPANIES.filter((g) => {
      if (q && !`${g.name} ${g.keyCompanies}`.toLowerCase().includes(q)) return false;
      if (groupType === "Listed" && g.type !== "Listed") return false;
      if (groupType === "Unlisted" && g.type !== "Unlisted") return false;
      if (!listed && g.type === "Listed") return false;
      if (!unlisted && g.type === "Unlisted") return false;
      if (sector !== "All Sectors" && !g.sectors.includes(sector)) return false;
      const picked = Object.entries(sectorChecks).filter(([, v]) => v).map(([k]) => k);
      if (picked.length > 0 && !picked.some((s) => g.sectors.includes(s))) return false;
      const minC = Number(minCompanies);
      const maxC = Number(maxCompanies);
      if (minCompanies !== "" && Number.isFinite(minC) && g.companies < minC) return false;
      if (maxCompanies !== "" && Number.isFinite(maxC) && g.companies > maxC) return false;
      const minM = Number(minMc);
      const maxM = Number(maxMc);
      if (minMc !== "" && Number.isFinite(minM) && g.mcapCr < minM) return false;
      if (maxMc !== "" && Number.isFinite(maxM) && g.mcapCr > maxM) return false;
      return true;
    });
  }, [query, groupType, listed, unlisted, sector, sectorChecks, minCompanies, maxCompanies, minMc, maxMc]);

  const stats = useMemo(() => {
    const listedCount = GROUP_COMPANIES.filter((g) => g.type === "Listed").length;
    const totalMc = GROUP_COMPANIES.reduce((s, g) => s + g.mcapCr, 0);
    const avgPe = GROUP_COMPANIES.reduce((s, g) => s + g.pe, 0) / GROUP_COMPANIES.length;
    return {
      total: GROUP_COMPANIES.length,
      listed: listedCount,
      unlisted: GROUP_COMPANIES.length - listedCount,
      mcap: formatInrCr(totalMc),
      avgPe: avgPe.toFixed(1),
    };
  }, []);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <PreviewCanvas>
      <div className="flex flex-col gap-3 lg:flex-row">
        <FilterRail onReset={reset}>
          <RailSection icon={<Building2 className="h-3.5 w-3.5" />} title="Group Companies">
            <RailCheck label="Listed Companies" checked={listed} onChange={(v) => { setListed(v); setPage(1); }} />
            <RailCheck label="Unlisted Companies" checked={unlisted} onChange={(v) => { setUnlisted(v); setPage(1); }} />
            <RailCheck label="Both (Listed & Unlisted)" checked={listed && unlisted} onChange={(v) => { setListed(v); setUnlisted(v); setPage(1); }} />
          </RailSection>
          <RailSection icon={<ChartColumn className="h-3.5 w-3.5" />} title="Sectors">
            <div className="grid grid-cols-2 gap-x-2">
              {ALL_SECTORS.slice(0, 10).map((s) => (
                <RailCheck
                  key={s}
                  label={s}
                  checked={!!sectorChecks[s]}
                  onChange={(v) => { setSectorChecks((p) => ({ ...p, [s]: v })); setPage(1); }}
                />
              ))}
            </div>
          </RailSection>
          <RailSection icon={<ListOrdered className="h-3.5 w-3.5" />} title="Market Capitalisation">
            <MinMaxRow label="Companies" min={minCompanies} max={maxCompanies} onMin={(v) => { setMinCompanies(v); setPage(1); }} onMax={(v) => { setMaxCompanies(v); setPage(1); }} />
            <MinMaxRow label="M Cap (₹ Cr)" min={minMc} max={maxMc} onMin={(v) => { setMinMc(v); setPage(1); }} onMax={(v) => { setMaxMc(v); setPage(1); }} />
          </RailSection>
        </FilterRail>

        <div className="min-w-0 flex-1 space-y-3">
          <PreviewHero
            title="Group Companies"
            accent="of India"
            subtitle="Explore, Compare & Analyze Group Companies"
            icon={<Building2 className="h-10 w-10" />}
            side={
              <div className="rounded-xl bg-white/70 p-3 text-xs shadow-sm lg:w-64">
                <p className="mb-1.5 font-extrabold text-[#0a2472]">Group Company Insights</p>
                <ul className="grid grid-cols-1 gap-1 font-medium text-slate-600">
                  {["Listed & Unlisted", "Financial Details", "By Sector / Industry", "P&L & Ratios", "By Market Cap", "More Filters…"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            }
          />

          <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#0a2472]">
              <Filter className="h-3.5 w-3.5" /> Filter Group Companies
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 basis-36">
                <span className="mb-1 block text-[11px] font-semibold text-slate-500">Group Name</span>
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="All Groups"
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                />
              </label>
              <SelectField label="Group Type" value={groupType} onChange={(v) => { setGroupType(v); setPage(1); }} options={["Listed & Unlisted", "Listed", "Unlisted"]} />
              <SelectField label="Sectors" value={sector} onChange={(v) => { setSector(v); setPage(1); }} options={["All Sectors", ...ALL_SECTORS]} />
              <SelectField label="Market Cap" value="All Caps" onChange={() => {}} options={["All Caps", "Large Cap", "Mid Cap", "Small Cap"]} />
              <SelectField label="Exchange" value="All Exchanges" onChange={() => {}} options={["All Exchanges", "NSE", "BSE"]} />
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
            <StatCard icon={<Building2 className="h-5 w-5 text-sky-600" />} label="Total Group Companies" value={String(stats.total)} tint="bg-sky-100" />
            <StatCard icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} label="Listed Groups" value={String(stats.listed)} tint="bg-emerald-100" />
            <StatCard icon={<Handshake className="h-5 w-5 text-violet-600" />} label="Unlisted Groups" value={String(stats.unlisted)} tint="bg-violet-100" />
            <StatCard icon={<ChartColumn className="h-5 w-5 text-amber-600" />} label="Total Market Cap" value={stats.mcap} tint="bg-amber-100" />
            <StatCard icon={<ChartLine className="h-5 w-5 text-teal-600" />} label="Avg P/E Ratio" value={stats.avgPe} tint="bg-teal-100" />
          </div>

          <div>
            <TableTitle
              icon={<ListOrdered className="h-4 w-4" />}
              title="Group Companies List"
              right={`Showing ${(safePage - 1) * PAGE_SIZE + 1} – ${Math.min(safePage * PAGE_SIZE, rows.length)} of ${rows.length}`}
            />
            <div className="overflow-x-auto border border-t-0 border-slate-200 bg-white">
              <table className="w-full min-w-[860px] text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] text-slate-500">
                    {["S No", "Group Name", "Group Type", "Companies", "Total MCap (₹ Cr)", "P/E Ratio", "Dividend Yield (%)", "Group Sectors", "Key Companies", "View"].map((h) => (
                      <th key={h} className="px-3 py-2 font-bold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((g, i) => (
                    <tr key={g.name} className="border-b border-slate-100 last:border-0 hover:bg-blue-50/50">
                      <td className="px-3 py-2 font-semibold text-slate-500">{(safePage - 1) * PAGE_SIZE + i + 1}</td>
                      <td className="px-3 py-2 font-bold whitespace-nowrap text-slate-800">{g.name}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${g.type === "Listed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                          {g.type}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-center font-semibold">{g.companies}</td>
                      <td className="px-3 py-2 font-semibold whitespace-nowrap">₹ {g.mcapCr.toLocaleString("en-IN")}</td>
                      <td className="px-3 py-2">{g.pe.toFixed(1)}</td>
                      <td className="px-3 py-2">{g.dividendYield.toFixed(1)}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{g.sectors}</td>
                      <td className="px-3 py-2 whitespace-nowrap text-slate-600">{g.keyCompanies}</td>
                      <td className="px-3 py-2"><ViewButton /></td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr><td colSpan={10} className="px-3 py-8 text-center text-slate-500">No groups match these filters.</td></tr>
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
