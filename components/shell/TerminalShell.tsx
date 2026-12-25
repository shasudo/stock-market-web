"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from "lucide-react";
import { GainstoxMark } from "@/components/brand/GainstoxMark";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/useAuthStore";
import { useTheme } from "@/components/ThemeProvider";
import MarketTicker from "@/components/MarketTicker";
import { Sidebar } from "./Sidebar";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export default function TerminalShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => pathname.startsWith("/chart"));
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    // Charts need the room: contract the sidebar whenever a chart route opens.
    if (pathname.startsWith("/chart")) {
      setCollapsed(true);
    }
  }

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  const isChart = pathname.startsWith("/chart");

  return (
    <div
      className={
        isChart
          ? "flex h-dvh flex-col overflow-hidden bg-background text-foreground"
          : "flex min-h-screen flex-col bg-background text-foreground"
      }
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <MarketTicker />
      <header className="sticky top-0 z-40 w-full shrink-0 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex h-14 items-center gap-2 px-3 lg:px-4">
          {isAuthenticated && (
            <>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
              >
                {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
              </button>
            </>
          )}
          <Link
            href={isAuthenticated ? "/dashboard" : "/"}
            className="flex items-center gap-2.5"
          >
            <GainstoxMark className="h-8 w-8" />
            <div className="flex flex-col leading-none">
              <span className="font-display text-[17px] font-semibold tracking-tight">
                Gain<span className="text-primary">stox</span>
              </span>
              <span className="mt-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                Institutional Terminal
              </span>
            </div>
          </Link>

          <div className="ml-auto flex items-center gap-1">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="hidden text-right sm:block">
                  <p className="max-w-[160px] truncate text-[13px] font-medium">
                    {user?.firstName || user?.username}
                  </p>
                  <p className="max-w-[160px] truncate text-[11px] text-muted-foreground">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex min-h-[40px] items-center gap-2 rounded-md px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                {pathname !== "/" && (
                  <Link
                    href="/"
                    className="rounded-md px-3 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    Sign In
                  </Link>
                )}
                <Link
                  href="/register"
                  className="rounded-md bg-primary px-3.5 py-1.5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Get Started
                </Link>
              </div>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {isAuthenticated && (
          <aside
            className={
              isChart
                ? `hidden min-h-0 shrink-0 self-stretch border-r border-border bg-card lg:block ${
                    collapsed ? "w-14" : "w-60"
                  }`
                : `sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 border-r border-border bg-card lg:block ${
                    collapsed ? "w-14" : "w-60"
                  }`
            }
          >
            <Sidebar collapsed={collapsed} />
          </aside>
        )}
        <main id="main-content" className={isChart ? "flex min-h-0 min-w-0 flex-1" : "min-w-0 flex-1"}>
          <div className={isChart ? "flex min-h-0 min-w-0 flex-1" : "w-full px-4 py-5 lg:px-6"}>
            {children}
          </div>
        </main>
      </div>

      {drawerOpen && isAuthenticated && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-card shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-border px-3">
              <span className="text-sm font-semibold">Navigate</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Sidebar onNavigate={() => setDrawerOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
