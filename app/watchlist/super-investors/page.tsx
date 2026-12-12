import { Suspense } from "react";
import SuperInvestorWatchlistPage from "@/components/SuperInvestorWatchlistPage";

export default function SuperInvestorWatchlistRoute() {
  return (
    <Suspense fallback={null}>
      <SuperInvestorWatchlistPage />
    </Suspense>
  );
}
