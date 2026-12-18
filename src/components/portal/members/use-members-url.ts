"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseMemberSort, parseMembersView } from "./utils";
import type { MemberFilterKey, MemberSort, MemberStatusFilter } from "./types";

function cleanParam(value: string | null): string | undefined {
  const next = value?.trim();
  return next && next !== "all" ? next : undefined;
}

export type MembersUrlPatch = {
  page?: string;
  status?: string;
  plan?: string;
  activity?: string;
  dues?: string;
  expiring?: string;
  q?: string;
  sort?: string;
  view?: string;
};

export function useMembersUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawPage = Number(searchParams.get("page") ?? 1);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const rawStatus = searchParams.get("status");
  const status: MemberStatusFilter | undefined =
    rawStatus === "active" || rawStatus === "expired" ? rawStatus : undefined;

  const rawQ = searchParams.get("q") ?? "";
  const q = rawQ.trim().slice(0, 80);

  const rawPlan = cleanParam(searchParams.get("plan"));
  const planParam = rawPlan && /^\d+$/.test(rawPlan) ? rawPlan : undefined;
  const planId = planParam ? Number(planParam) : undefined;

  const activity = cleanParam(searchParams.get("activity"))?.toLowerCase();
  const dues = searchParams.get("dues") === "1" ? "1" : undefined;
  const expiring = searchParams.get("expiring") === "1" ? "1" : undefined;
  const sort = parseMemberSort(searchParams.get("sort"));
  const view = parseMembersView(searchParams.get("view"));

  const buildHref = useCallback(
    (patch: MembersUrlPatch = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      const keys = Object.keys(patch);

      Object.entries(patch).forEach(([key, raw]) => {
        const value = typeof raw === "string" ? raw.trim() : raw;
        if (!value || value === "all") params.delete(key);
        else params.set(key, value);
      });

      // Canonicalize defaults so shared URLs stay clean.
      if (params.get("page") === "1") params.delete("page");
      if (params.get("view") === "ledger") params.delete("view");
      if (params.get("sort") === "recent") params.delete("sort");
      if (params.get("status") === "all") params.delete("status");
      if (params.get("status") && !["active", "expired"].includes(params.get("status") ?? "")) {
        params.delete("status");
      }
      if (params.get("dues") && params.get("dues") !== "1") params.delete("dues");
      if (params.get("expiring") && params.get("expiring") !== "1") params.delete("expiring");
      if (params.get("plan") && !/^\d+$/.test(params.get("plan") ?? "")) params.delete("plan");

      // Any change to what or how the list is sliced returns to page 1. Switching
      // layouts keeps the reader on the same page.
      const resetsPage = keys.some((key) => key !== "page" && key !== "view");
      if (resetsPage && !keys.includes("page")) params.delete("page");

      const qs = params.toString();
      return `${pathname}${qs ? `?${qs}` : ""}`;
    },
    [pathname, searchParams],
  );

  const navigate = useCallback(
    (patch: MembersUrlPatch) => {
      router.replace(buildHref(patch), { scroll: false });
    },
    [buildHref, router],
  );

  const setStatus = useCallback(
    (next: MemberStatusFilter | undefined) => {
      navigate({ status: next });
    },
    [navigate],
  );

  const setFilter = useCallback(
    (key: MemberFilterKey, value: string) => {
      navigate({ [key]: value === "all" || value === "" ? undefined : value });
    },
    [navigate],
  );

  const setExpiring = useCallback(
    (next: boolean) => {
      navigate({ expiring: next ? "1" : undefined });
    },
    [navigate],
  );

  const setSort = useCallback(
    (next: MemberSort) => {
      navigate({ sort: next });
    },
    [navigate],
  );

  const setSearch = useCallback(
    (query: string) => {
      navigate({ q: query.trim() || undefined });
    },
    [navigate],
  );

  const clearFilters = useCallback(() => {
    navigate({
      status: undefined,
      plan: undefined,
      activity: undefined,
      dues: undefined,
      expiring: undefined,
    });
  }, [navigate]);

  const clearAll = useCallback(() => {
    navigate({
      status: undefined,
      plan: undefined,
      activity: undefined,
      dues: undefined,
      expiring: undefined,
      q: undefined,
    });
  }, [navigate]);

  const removeChip = useCallback(
    (key: "status" | MemberFilterKey | "q" | "expiring") => {
      navigate({ [key]: undefined });
    },
    [navigate],
  );

  return {
    page,
    status,
    q,
    planParam,
    planId,
    activity,
    dues,
    expiring,
    sort,
    view,
    buildHref,
    setStatus,
    setFilter,
    setExpiring,
    setSort,
    setSearch,
    clearFilters,
    clearAll,
    removeChip,
  };
}
