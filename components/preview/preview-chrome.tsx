"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { ChevronDown, Download, Eye, RotateCcw, Search } from "lucide-react";

/** Outer wrapper: fixed light canvas so the mock looks identical in both app themes. */
export function PreviewCanvas({ children }: { children: ReactNode }) {
  return (
    <div
      className="min-w-0 rounded-xl bg-[#e8eefb] p-3 text-slate-800 sm:p-4"
      style={{ colorScheme: "light" }}
    >
      {children}
    </div>
  );
}

/** Left navy "Filtering Options" rail shared by the three mock pages. */
export function FilterRail({
  children,
  onReset,
}: {
  children: ReactNode;
  onReset: () => void;
}) {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-[#0a2472] p-3 text-white lg:w-60">
      <p className="mb-2 flex items-center gap-1.5 px-1 text-sm font-bold">
        <Search className="h-4 w-4" aria-hidden="true" /> Filtering Options
      </p>
      <div className="space-y-2">{children}</div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onReset}
          className="flex flex-1 items-center justify-center gap-1 rounded-md border border-white/40 px-2 py-1.5 text-xs font-semibold hover:bg-white/10"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset Filters
        </button>
        <button
          type="button"
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-emerald-500 px-2 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download CSV
        </button>
      </div>
    </aside>
  );
}

export function RailSection({
  icon,
  title,
  children,
  defaultOpen = true,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="overflow-hidden rounded-lg bg-white/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-2.5 py-2 text-xs font-bold"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded bg-white/20">
          {icon}
        </span>
        <span className="flex-1 text-left">{title}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "" : "-rotate-90"}`}
          aria-hidden="true"
        />
      </button>
      {open && <div className="space-y-1.5 px-2.5 pt-2 pb-2.5">{children}</div>}
    </section>
  );
}

export function RailCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 rounded accent-sky-400"
      />
      <span className="truncate">{label}</span>
    </label>
  );
}

export function MinMaxRow({
  label,
  min,
  max,
  onMin,
  onMax,
}: {
  label: string;
  min: string;
  max: string;
  onMin: (v: string) => void;
  onMax: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-1 text-xs">{label}</p>
      <div className="flex items-center gap-1.5">
        <input
          value={min}
          onChange={(e) => onMin(e.target.value)}
          placeholder="Min"
          inputMode="decimal"
          className="w-full min-w-0 rounded border border-white/30 bg-white/10 px-1.5 py-1 text-[11px] placeholder:text-white/50 focus:outline-none"
        />
        <span className="text-white/60">–</span>
        <input
          value={max}
          onChange={(e) => onMax(e.target.value)}
          placeholder="Max"
          inputMode="decimal"
          className="w-full min-w-0 rounded border border-white/30 bg-white/10 px-1.5 py-1 text-[11px] placeholder:text-white/50 focus:outline-none"
        />
      </div>
    </div>
  );
}

/** Gradient hero banner with title, subtitle and an optional side card. */
export function PreviewHero({
  title,
  accent,
  subtitle,
  side,
  icon,
}: {
  title: string;
  accent: string;
  subtitle: string;
  side?: ReactNode;
  icon: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-gradient-to-r from-sky-200 via-blue-100 to-indigo-100 p-4 sm:p-5 lg:flex-row lg:items-center">
      <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-white/70 text-blue-700 shadow-sm sm:flex">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-extrabold text-[#0a2472] sm:text-2xl">
          {title} <span className="text-blue-600">{accent}</span>
        </h1>
        <p className="mt-0.5 text-sm font-medium text-blue-900/70 italic">{subtitle}</p>
      </div>
      {side}
    </div>
  );
}

/** Small white KPI card. */
export function StatCard({
  icon,
  label,
  value,
  tint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${tint}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium text-slate-500">{label}</p>
        <p className="truncate text-lg leading-tight font-extrabold text-[#0a2472]">{value}</p>
      </div>
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <label className="min-w-0 flex-1 basis-36">
      <span className="mb-1 block text-[11px] font-semibold text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Navy section header above each table. */
export function TableTitle({ icon, title, right }: { icon: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-t-xl bg-[#0a2472] px-3 py-2 text-white">
      <p className="flex items-center gap-2 text-sm font-bold">
        {icon} {title}
      </p>
      {right && <p className="text-[11px] text-white/80">{right}</p>}
    </div>
  );
}

export function ViewButton() {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
    >
      <Eye className="h-3 w-3" aria-hidden="true" /> View
    </button>
  );
}

export function Pagination({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (p: number) => void;
}) {
  if (pageCount <= 1) return null;
  const numbers = Array.from({ length: pageCount }, (_, i) => i + 1).slice(0, 5);
  return (
    <div className="flex items-center gap-1.5 rounded-b-xl border border-t-0 border-slate-200 bg-white px-3 py-2">
      <button
        type="button"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
        className="rounded-md border border-slate-300 px-2 py-1 text-xs font-bold text-slate-600 disabled:opacity-40"
        aria-label="Previous page"
      >
        «
      </button>
      {numbers.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPage(n)}
          aria-current={n === page ? "page" : undefined}
          className={`rounded-md px-2.5 py-1 text-xs font-bold ${
            n === page ? "bg-blue-600 text-white" : "border border-slate-300 text-slate-600"
          }`}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        disabled={page === pageCount}
        onClick={() => onPage(page + 1)}
        className="rounded-md border border-slate-300 px-2 py-1 text-xs font-bold text-slate-600 disabled:opacity-40"
        aria-label="Next page"
      >
        »
      </button>
    </div>
  );
}
