"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Star, Users } from "lucide-react";
import { useInvestorFollowStore } from "@/store/useInvestorFollowStore";
import FollowButton from "@/components/super-investors/FollowButton";
import {
  avatarColor,
  formatDate,
  initials,
} from "@/components/super-investors/format";
import {
  SUPER_INVESTOR_CATEGORY_LABELS,
  investorSlug,
  type SuperInvestorCategory,
} from "@/lib/super-investors/classify";

/** Investors the user follows, with a jump straight into each portfolio. */
export default function SuperInvestorWatchlistPage() {
  const follows = useInvestorFollowStore((state) => state.follows);
  const loaded = useInvestorFollowStore((state) => state.loaded);
  const loading = useInvestorFollowStore((state) => state.loading);
  const ensureLoaded = useInvestorFollowStore((state) => state.ensureLoaded);

  useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  return (
    <div>
      <div className="mb-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/80 bg-card p-6 shadow-xs md:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground md:text-2xl">
              Superinvestor Watchlist
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground md:text-sm">
              {loaded
                ? follows.length === 0
                  ? "Star any investor to pin them here"
                  : `Following ${follows.length} ${
                      follows.length === 1 ? "investor" : "investors"
                    }`
                : "Loading your follows…"}
            </p>
          </div>
        </div>
        <Link
          href="/market-data/super-investors"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Browse investors
        </Link>
      </div>

      {loading && !loaded ? (
        <div className="rounded-2xl border border-border/90 bg-card p-16 text-center text-xs text-muted-foreground">
          Loading your watchlist…
        </div>
      ) : follows.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border/90 bg-card p-16 text-center">
          <Star className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-bold text-foreground">
            You are not following anyone yet
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Open any super-investor and hit the star to pin them here for
            quick access.
          </p>
          <Link
            href="/market-data/super-investors"
            className="mt-1 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90"
          >
            Find investors to follow
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/90 bg-card shadow-xs">
          <ul className="divide-y divide-border">
            {follows.map((follow, index) => {
              const slug = investorSlug(follow.investorKey);
              return (
                <li key={follow.id}>
                  <div className="flex items-center gap-3 px-4 py-2">
                    <span className="w-7 shrink-0 text-right font-mono text-xs text-muted-foreground num-font">
                      {index + 1}
                    </span>
                    <Link
                      href={`/market-data/super-investors?investor=${encodeURIComponent(slug)}`}
                      className="flex min-w-0 flex-1 items-center gap-3"
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-xs"
                        style={{
                          backgroundColor: avatarColor(slug),
                        }}
                        aria-hidden="true"
                      >
                        {initials(follow.investorName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-foreground hover:text-primary">
                          {follow.investorName}
                        </div>
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          {SUPER_INVESTOR_CATEGORY_LABELS[
                            follow.category as SuperInvestorCategory
                          ] ?? follow.category}{" "}
                          · since {formatDate(follow.followedAt)}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                    <FollowButton
                      investorKey={follow.investorKey}
                      investorName={follow.investorName}
                      category={
                        follow.category as SuperInvestorCategory
                      }
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
