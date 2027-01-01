"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowLeftRight,
  ArrowUpRight,
  ArrowDownRight,
  Award,
  BarChart2,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CandlestickChart,
  ChevronDown,
  ChevronsDown,
  ChevronsUp,
  ClipboardCopy,
  ClipboardList,
  Clock,
  Crosshair,
  Database,
  Eye,
  Factory,
  FileBarChart2,
  FileCheck,
  FileText,
  Flame,
  FlaskConical,
  Folder,
  FunctionSquare,
  Gauge,
  Globe,
  History,
  IndianRupee,
  Landmark,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LayoutTemplate,
  LineChart,
  List,
  ListTree,
  Newspaper,
  Package,
  Pencil,
  Percent,
  PieChart,
  Power,
  Repeat,
  Rocket,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  StickyNote,
  Table,
  TestTube,
  Timer,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Item {
  href: string;
  label: string;
  icon?: LucideIcon;
}

interface Section {
  title: string;
  items: Item[];
}

const SECTIONS: Section[] = [
  {
    title: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/chart/NIFTY", label: "Charts", icon: CandlestickChart },
      { href: "/charting", label: "Charting", icon: Crosshair },
      { href: "/screens", label: "FA Screener", icon: LayoutGrid },
      { href: "/market", label: "Total Market", icon: LineChart },
      { href: "/market-mood", label: "Market Mood", icon: Gauge },
      { href: "/news", label: "News", icon: Newspaper },
    ],
  },
  {
    title: "Movers",
    items: [
      { href: "/gainers", label: "Top Gainers", icon: TrendingUp },
      { href: "/losers", label: "Top Losers", icon: TrendingDown },
      { href: "/only-buyers", label: "Only Buyers", icon: ArrowUpRight },
      { href: "/only-sellers", label: "Only Sellers", icon: ArrowDownRight },
      { href: "/price-shockers", label: "Price Shockers", icon: Zap },
      { href: "/volume-shockers", label: "Volume Shockers", icon: Flame },
      {
        href: "/most-active-by-value",
        label: "Most Active by Value",
        icon: IndianRupee,
      },
      { href: "/52-week-high", label: "52W High", icon: ChevronsUp },
      { href: "/52-week-low", label: "52W Low", icon: ChevronsDown },
      { href: "/all-time-high", label: "All-Time High", icon: Trophy },
      { href: "/all-time-low", label: "All-Time Low", icon: ArrowDown },
    ],
  },
  {
    title: "Market Data",
    items: [
      {
        href: "/market-data/indices/nse",
        label: "NSE Indices",
        icon: BarChart2,
      },
      {
        href: "/market-data/indices/bse",
        label: "BSE Indices",
        icon: FileBarChart2,
      },
      {
        href: "/market-data/sectors/nse",
        label: "NSE Sectors",
        icon: PieChart,
      },
      {
        href: "/market-data/sectors/bse",
        label: "BSE Sectors",
        icon: ListTree,
      },
      {
        href: "/market-data/sectors-data",
        label: "Sectors Data",
        icon: LayoutTemplate,
      },
      { href: "/market-data/industry", label: "Industry", icon: Factory },
      { href: "/market-data/stocks", label: "Stocks", icon: List },
      { href: "/market-data/pre-open", label: "Pre-Open", icon: Clock },
      {
        href: "/market-data/broad-market-indices",
        label: "Broad Market",
        icon: Layers,
      },
      {
        href: "/market-data/sectoral-indices",
        label: "Sectoral Indices",
        icon: BarChart3,
      },
      {
        href: "/market-data/indices-fno",
        label: "Indices in F&O",
        icon: FunctionSquare,
      },
      { href: "/market-data/fno", label: "F&O Data", icon: Repeat },
      {
        href: "/market-data/fno-stocks",
        label: "F&O Stocks",
        icon: ClipboardList,
      },
      {
        href: "/market-data/price-band-hitters",
        label: "Price Band Hitters",
        icon: TriangleAlert,
      },
      {
        href: "/market-data/global-markets",
        label: "Global Markets",
        icon: Globe,
      },
      {
        href: "/market-data/historical-data",
        label: "Historical Data",
        icon: History,
      },
      { href: "/market-data/nifty", label: "Nifty", icon: Award },
      { href: "/market-data/pe", label: "PE", icon: Percent },
      { href: "/market-data/etfs", label: "ETFs", icon: ShoppingBag },
      {
        href: "/market-data/unlisted-shares",
        label: "Unlisted Shares",
        icon: Building2,
      },
      { href: "/market-data", label: "All Statistics", icon: Database },
    ],
  },
  {
    title: "Deals & Flows",
    items: [
      { href: "/market-data/bulk-deals", label: "Bulk Deals", icon: Package },
      {
        href: "/market-data/block-deals",
        label: "Block Deals",
        icon: ClipboardCopy,
      },
      {
        href: "/market-data/intraday-deals",
        label: "Intraday Deals",
        icon: Timer,
      },
      {
        href: "/market-data/circuit-changes",
        label: "Circuit Changes",
        icon: Power,
      },
      { href: "/market-data/fii-dii", label: "FII & DII", icon: Landmark },
      {
        href: "/market-data/super-investors",
        label: "Super Investors",
        icon: Users,
      },
      {
        href: "/market-data/corporate-action",
        label: "Corporate Action",
        icon: FileCheck,
      },
      {
        href: "/market-data/results-calendar",
        label: "Results Calendar",
        icon: CalendarCheck,
      },
      {
        href: "/market-data/advances-decline-unchanged",
        label: "Adv / Dec / Unch",
        icon: ArrowLeftRight,
      },
    ],
  },
  {
    title: "Calendars",
    items: [
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
      { href: "/events", label: "Event Manager", icon: CalendarClock },
      { href: "/market-data/ipo", label: "IPO", icon: Rocket },
    ],
  },
  {
    title: "Trading",
    items: [
      { href: "/portfolio/holdings", label: "Holdings", icon: Briefcase },
      {
        href: "/portfolio/live-trading",
        label: "Live Trading",
        icon: Activity,
      },
      {
        href: "/portfolio/paper-trading",
        label: "Paper Trading",
        icon: Pencil,
      },
      { href: "/portfolio/management", label: "Management", icon: Wallet },
      { href: "/watchlist", label: "Watchlist", icon: Eye },
      {
        href: "/watchlist/preposition",
        label: "Preposition WL",
        icon: Bookmark,
      },
      {
        href: "/watchlist/super-investors",
        label: "Superinvestor Watchlist",
        icon: Star,
      },
      { href: "/alerts", label: "Alerts", icon: Bell },
      {
        href: "/chart-indicators",
        label: "Indicators",
        icon: SlidersHorizontal,
      },
    ],
  },
  {
    title: "Analysis",
    items: [
      {
        href: "/analysis/strategy-builder",
        label: "Strategy Builder",
        icon: FlaskConical,
      },
      {
        href: "/analysis/strategy-back-test",
        label: "Back Test",
        icon: TestTube,
      },
      {
        href: "/analysis/strategy-back-test-group",
        label: "Back Test Group",
        icon: Folder,
      },
      { href: "/analysis/reports", label: "Reports", icon: FileText },
      {
        href: "/screeners/screening-table",
        label: "Screening Table",
        icon: Table,
      },
    ],
  },
  {
    title: "VGS Reddy",
    items: [
      {
        href: "/screeners/vgsreddy-strategies",
        label: "Guna",
        icon: Star,
      },
    ],
  },
  {
    title: "Journal",
    items: [
      { href: "/notes", label: "Notes", icon: StickyNote },
      { href: "/diary", label: "Diary", icon: BookOpen },
    ],
  },
  {
    title: "Preview",
    items: [
      {
        href: "/preview/group-companies",
        label: "Group Companies",
        icon: Building2,
      },
      {
        href: "/preview/super-investors",
        label: "Super Investors",
        icon: Users,
      },
      {
        href: "/preview/corporate-actions",
        label: "Corporate Actions",
        icon: FileCheck,
      },
      {
        href: "/preview/fall-recovery",
        label: "Fall & Recovery",
        icon: TrendingDown,
      },
      { href: "/preview/portfolio", label: "Portfolio", icon: Briefcase },
      {
        href: "/preview/streaks",
        label: "Streaks Analysis",
        icon: Activity,
      },
      {
        href: "/preview/sector-rotation",
        label: "Sector Rotation",
        icon: Repeat,
      },
      {
        href: "/screeners/past-multibaggers",
        label: "Past Multibaggers",
        icon: Star,
      },
      {
        href: "/preview/rsi",
        label: "RSI",
        icon: Gauge,
      },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href.includes("?")) href = href.split("?")[0];
  if (href === "/chart/NIFTY") return pathname.startsWith("/chart");
  return pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
}

export function Sidebar({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    // Follow the active route after navigation so a stale manual toggle never
    // pins the wrong section open.
    setLastPath(pathname);
    setOpen({});
  }

  return (
    <nav
      aria-label="Primary"
      className="flex h-full flex-col gap-4 overflow-y-auto px-3 py-4"
    >
      {SECTIONS.map((section) => {
        const sectionActive = section.items.some((i) =>
          isActive(pathname, i.href),
        );
        const expanded = open[section.title] ?? sectionActive;
        // Accordion: opening one section contracts every other section.
        const toggleSection = () => {
          const next: Record<string, boolean> = {};
          for (const s of SECTIONS) next[s.title] = false;
          next[section.title] = !expanded;
          setOpen(next);
        };
        return (
          <div key={section.title}>
            <button
              type="button"
              onClick={toggleSection}
              aria-expanded={expanded}
              className={cn(
                "flex w-full items-center justify-between px-2 py-1 text-[11px] font-semibold tracking-wider uppercase",
                sectionActive ? "text-foreground" : "text-muted-foreground",
                collapsed && "hidden",
              )}
            >
              <span>{section.title}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  !expanded && "-rotate-90",
                )}
                aria-hidden="true"
              />
            </button>
            {(expanded || collapsed) && (
              <ul className="mt-1 space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href + item.label}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                          active
                            ? "bg-primary/[0.08] text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          collapsed && "justify-center px-1.5",
                        )}
                      >
                        {Icon ? (
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-primary" : "text-muted-foreground",
                            )}
                            aria-hidden="true"
                          />
                        ) : (
                          !collapsed && (
                            <span className="w-4 shrink-0" aria-hidden="true" />
                          )
                        )}
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                        {!collapsed && active && (
                          <span
                            className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
