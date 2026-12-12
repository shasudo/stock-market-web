"use client";

import { create } from "zustand";
import apiClient, {
  getApiResponseMessage,
  isRecord,
  isSuccessfulApiResponse,
} from "@/lib/api-client";
import type { SuperInvestorCategory } from "@/lib/super-investors/classify";

export interface FollowedInvestor {
  readonly id: string;
  readonly investorKey: string;
  readonly investorName: string;
  readonly category: string;
  readonly followedAt: string;
}

export interface FollowInvestorInput {
  readonly investorKey: string;
  readonly investorName: string;
  readonly category: SuperInvestorCategory;
}

function isFollowedInvestor(value: unknown): value is FollowedInvestor {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.investorKey === "string" &&
    typeof value.investorName === "string" &&
    typeof value.category === "string" &&
    typeof value.followedAt === "string"
  );
}

/** Pulls the follows array out of the shared envelope; unknown shapes read as empty. */
export function extractFollows(responseData: unknown): FollowedInvestor[] {
  if (!isSuccessfulApiResponse(responseData) || !isRecord(responseData.data)) {
    return [];
  }
  const follows = responseData.data.follows;
  return Array.isArray(follows) ? follows.filter(isFollowedInvestor) : [];
}

interface InvestorFollowState {
  follows: FollowedInvestor[];
  loaded: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  ensureLoaded: () => Promise<void>;
  isFollowing: (investorKey: string) => boolean;
  toggle: (input: FollowInvestorInput) => Promise<void>;
  unfollow: (investorKey: string) => Promise<void>;
}

export const useInvestorFollowStore = create<InvestorFollowState>((set, get) => ({
  follows: [],
  loaded: false,
  loading: false,

  refresh: async () => {
    set({ loading: true });
    try {
      const response = await apiClient.get<unknown>(
        "/api/market-data/super-investors/follows",
      );
      set({
        follows: extractFollows(response.data),
        loaded: true,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  ensureLoaded: async () => {
    if (get().loaded || get().loading) {
      return;
    }
    await get().refresh();
  },

  isFollowing: (investorKey) =>
    get().follows.some(
      (follow) =>
        follow.investorKey === investorKey.trim().toUpperCase(),
    ),

  toggle: async (input) => {
    if (get().isFollowing(input.investorKey)) {
      await get().unfollow(input.investorKey);
      return;
    }
    set({ loading: true });
    try {
      const response = await apiClient.post<unknown>(
        "/api/market-data/super-investors/follows",
        {
          investorKey: input.investorKey.trim().toUpperCase(),
          investorName: input.investorName.trim(),
          category: input.category,
        },
      );
      if (!isSuccessfulApiResponse(response.data)) {
        throw new Error(
          getApiResponseMessage(response.data, "Unable to follow investor"),
        );
      }
      set({
        follows: extractFollows(response.data),
        loaded: true,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  unfollow: async (investorKey) => {
    set({ loading: true });
    try {
      const response = await apiClient.delete<unknown>(
        "/api/market-data/super-investors/follows",
        { data: { investorKey: investorKey.trim().toUpperCase() } },
      );
      if (!isSuccessfulApiResponse(response.data)) {
        throw new Error(
          getApiResponseMessage(response.data, "Unable to unfollow investor"),
        );
      }
      set({
        follows: extractFollows(response.data),
        loaded: true,
        loading: false,
      });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },
}));
