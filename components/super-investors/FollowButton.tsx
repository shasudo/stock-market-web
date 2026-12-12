"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { useInvestorFollowStore } from "@/store/useInvestorFollowStore";
import type { SuperInvestorCategory } from "@/lib/super-investors/classify";

/** Star toggle to follow or unfollow a super-investor from any row or page. */
export default function FollowButton({
  investorKey,
  investorName,
  category,
}: {
  readonly investorKey: string;
  readonly investorName: string;
  readonly category: SuperInvestorCategory;
}) {
  const ensureLoaded = useInvestorFollowStore((state) => state.ensureLoaded);
  const isFollowing = useInvestorFollowStore((state) => state.isFollowing);
  const toggle = useInvestorFollowStore((state) => state.toggle);
  const [busy, setBusy] = useState(false);
  const following = isFollowing(investorKey);

  useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  return (
    <button
      type="button"
      disabled={busy}
      title={following ? `Unfollow ${investorName}` : `Follow ${investorName}`}
      aria-label={following ? `Unfollow ${investorName}` : `Follow ${investorName}`}
      aria-pressed={following}
      onClick={(event) => {
        event.stopPropagation();
        setBusy(true);
        void toggle({ investorKey, investorName, category }).finally(() =>
          setBusy(false),
        );
      }}
      className={`rounded-lg p-1.5 transition-colors disabled:opacity-40 ${
        following
          ? "text-warning hover:bg-muted"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Star
        className="h-4 w-4"
        fill={following ? "currentColor" : "none"}
        aria-hidden="true"
      />
    </button>
  );
}
