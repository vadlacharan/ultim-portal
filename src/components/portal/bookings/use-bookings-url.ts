"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseSlotList, parseSort, parseStatus, timeToMinutes } from "./utils";
import type { ActiveChipKey, FilterKey, SortKey } from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanParam(value: string | null): string | undefined {
  const next = value?.trim();
  return next && next !== "all" ? next : undefined;
}

export type BookingsUrlPatch = {
  date?: string;
  status?: string;
  activity?: string;
  court?: string;
  plan?: string;
  slot?: string;
  sort?: string;
  q?: string;
};

export function useBookingsUrl(today: string) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawDate = searchParams.get("date");
  const dateISO = rawDate && DATE_RE.test(rawDate) && rawDate <= today ? rawDate : today;
  const statusParam = parseStatus(searchParams.get("status"));
  const activityParam = cleanParam(searchParams.get("activity"))?.toLowerCase();
  const courtParam = cleanParam(searchParams.get("court"));
  const rawPlan = cleanParam(searchParams.get("plan"));
  const planParam = rawPlan && /^\d+$/.test(rawPlan) ? rawPlan : undefined;
  const planId = planParam ? Number(planParam) : undefined;
  const sortParam = parseSort(searchParams.get("sort"));
  const qParam = (searchParams.get("q") ?? "").trim().slice(0, 80);
  const rawSlot = searchParams.get("slot");
  const slotParams = useMemo(() => parseSlotList(rawSlot), [rawSlot]);

  const buildHref = useCallback(
    (patch: BookingsUrlPatch = {}) => {
      const params = new URLSearchParams(searchParams.toString());
      // The status board is the only bookings layout; drop legacy `view` params.
      params.delete("view");
      Object.entries(patch).forEach(([key, raw]) => {
        const value = typeof raw === "string" ? raw.trim() : raw;
        const isDefault =
          (key === "date" && value === today) || (key === "sort" && value === "time-asc");
        if (!value || value === "all" || isDefault) params.delete(key);
        else params.set(key, value);
      });
      const qs = params.toString();
      return `${pathname}${qs ? `?${qs}` : ""}`;
    },
    [pathname, searchParams, today],
  );

  const navigate = useCallback(
    (patch: BookingsUrlPatch) => {
      router.replace(buildHref(patch), { scroll: false });
    },
    [buildHref, router],
  );

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      navigate({ [key]: value === "all" ? undefined : value });
    },
    [navigate],
  );

  const toggleSlot = useCallback(
    (value: string) => {
      const next = slotParams.includes(value)
        ? slotParams.filter((item) => item !== value)
        : [...slotParams, value].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
      navigate({ slot: next.length > 0 ? next.join(",") : undefined });
    },
    [navigate, slotParams],
  );

  const clearSlots = useCallback(() => {
    navigate({ slot: undefined });
  }, [navigate]);

  const setSort = useCallback(
    (sort: SortKey) => {
      navigate({ sort });
    },
    [navigate],
  );

  const setSearch = useCallback(
    (query: string) => {
      navigate({ q: query || undefined });
    },
    [navigate],
  );

  const clearFilters = useCallback(() => {
    navigate({
      status: undefined,
      activity: undefined,
      court: undefined,
      plan: undefined,
      slot: undefined,
    });
  }, [navigate]);

  const clearAll = useCallback(() => {
    navigate({
      status: undefined,
      activity: undefined,
      court: undefined,
      plan: undefined,
      slot: undefined,
      q: undefined,
    });
  }, [navigate]);

  const removeChip = useCallback(
    (key: ActiveChipKey) => {
      navigate({ [key]: undefined });
    },
    [navigate],
  );

  return {
    dateISO,
    statusParam,
    activityParam,
    courtParam,
    planParam,
    planId,
    slotParams,
    sortParam,
    qParam,
    buildHref,
    setFilter,
    toggleSlot,
    clearSlots,
    setSort,
    setSearch,
    clearFilters,
    clearAll,
    removeChip,
  };
}
