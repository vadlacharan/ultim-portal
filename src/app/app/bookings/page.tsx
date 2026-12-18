"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgePercent,
  Dumbbell,
  ListFilter,
  MapPin,
} from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { BookingsBoardVariant } from "@/components/portal/bookings/board-variant";
import { BookingsSkeleton } from "@/components/portal/bookings/bookings-skeleton";
import { useBookingsUrl } from "@/components/portal/bookings/use-bookings-url";
import {
  STATUS_META,
  STATUS_ORDER,
  buildRow,
  buildSlotOptions,
  configuredSlotValues,
  countByStatus,
  filterRowsBySlots,
  istMinutesNow,
  matchesSearch,
  slotLabel,
  sortRows,
} from "@/components/portal/bookings/utils";
import type {
  ActiveChip,
  BookingRow,
  BookingsActions,
  BookingsModel,
  FilterSectionDef,
  SlotOption,
} from "@/components/portal/bookings/types";
import {
  payload,
  type BookingDoc,
  type MembershipDoc,
  type MembershipPlan,
  type PayloadUser,
  type Tenant,
} from "@/lib/api";
import { fetchAll } from "@/lib/dashboard";
import { istDateString } from "@/lib/dates";
import { titleCase } from "@/lib/format";
import { usePortalQuery } from "@/hooks/use-portal-query";
import { tenantScope } from "@/lib/scope";
import { combineWhere } from "@/lib/where-utils";

type FilterChoice = { value: string; label: string };

const EMPTY_BOOKINGS: BookingDoc[] = [];
const EMPTY_PLANS: MembershipPlan[] = [];

const memberOf = (value: BookingDoc["member"]): PayloadUser | null =>
  value && typeof value !== "number" ? (value as PayloadUser) : null;

export default function BookingsPage() {
  const today = istDateString();
  const {
    dateISO,
    activityParam,
    courtParam,
    planParam,
    planId,
    statusParam,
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
  } = useBookingsUrl(today);

  // Live IST clock so today's finished slots grey out without a reload.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const nowMinutes = useMemo(() => istMinutesNow(now), [now]);

  const { data, loading, error, user } = usePortalQuery(
    async ({ user, token }) => {
      const scope = tenantScope(user);
      const [tenantDoc, planRows, planPassRows] = await Promise.all([
        user.tenantId
          ? payload
              .get<Tenant>("tenants", user.tenantId, { depth: 0 }, token)
              .catch(() => null)
          : Promise.resolve(null),
        payload.list<MembershipPlan>(
          "membership-plans",
          { where: scope ?? undefined, limit: 100, depth: 0, sort: "planName" },
          token,
        ),
        planId && Number.isFinite(planId)
          ? fetchAll<MembershipDoc>(
              "memberships",
              {
                where: combineWhere(scope, {
                  field: "membershipPlan",
                  op: "equals",
                  value: planId,
                }),
                depth: 0,
              },
              token,
              10,
            )
          : Promise.resolve([] as MembershipDoc[]),
      ]);

      const planMembershipIds =
        planId && Number.isFinite(planId) ? planPassRows.map((pass) => pass.id) : undefined;
      const canQueryBookings = !planMembershipIds || planMembershipIds.length > 0;

      const bookingRows = canQueryBookings
        ? await fetchAll<BookingDoc>(
            "bookings",
            {
              where: combineWhere(
                scope,
                {
                  field: "sessionDate",
                  op: "greater_than_equal",
                  value: `${dateISO}T00:00:00.000+05:30`,
                },
                {
                  field: "sessionDate",
                  op: "less_than_equal",
                  value: `${dateISO}T23:59:59.999+05:30`,
                },
                activityParam
                  ? { field: "activity", op: "equals", value: activityParam }
                  : undefined,
                courtParam ? { field: "court", op: "equals", value: courtParam } : undefined,
                planMembershipIds
                  ? { field: "membership", op: "in", value: planMembershipIds }
                  : undefined,
              ),
              depth: 1,
              select: {
                member: true,
                activity: true,
                court: true,
                sessionDate: true,
                sessionTime: true,
                duration: true,
                status: true,
                qrCode: true,
                successfulCheckedInTime: true,
                successfulCheckedOutTime: true,
              },
              sort: "sessionTime",
            },
            token,
            5,
          )
        : [];

      return {
        bookings: bookingRows,
        tenant: tenantDoc,
        plans: planRows.docs ?? [],
      };
    },
    [dateISO, activityParam, courtParam, planId],
  );

  const bookings = data?.bookings ?? EMPTY_BOOKINGS;
  const tenant = data?.tenant ?? null;
  const plans = data?.plans ?? EMPTY_PLANS;

  const rates = useMemo(() => {
    const map = new Map<string, number>();
    (tenant?.activities ?? []).forEach((activity) => {
      map.set(
        String(activity.activity).toLowerCase(),
        Number(activity.creditsPer60Minutes ?? 1),
      );
    });
    return map;
  }, [tenant]);

  const activityOptions = useMemo<FilterChoice[]>(
    () =>
      Array.from(
        new Set(
          (tenant?.activities ?? [])
            .map((activity) => String(activity.activity).toLowerCase())
            .filter(Boolean),
        ),
      )
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: titleCase(value) })),
    [tenant],
  );

  const courtOptions = useMemo<FilterChoice[]>(
    () =>
      Array.from(
        new Set(
          (tenant?.activities ?? []).flatMap((activity) =>
            (activity.courts ?? []).map((court) => court.name).filter(Boolean),
          ),
        ),
      )
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: value })),
    [tenant],
  );

  const planOptions = useMemo<FilterChoice[]>(
    () =>
      plans
        .map((plan) => ({
          value: String(plan.id),
          label: plan.planName || `Plan #${plan.id}`,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [plans],
  );

  const enriched = useMemo<BookingRow[]>(
    () => bookings.map((booking) => buildRow(booking, rates, memberOf(booking.member))),
    [bookings, rates],
  );

  const searchFiltered = useMemo(
    () => (qParam ? enriched.filter((row) => matchesSearch(row, qParam)) : enriched),
    [enriched, qParam],
  );

  const slotValues = useMemo(() => configuredSlotValues(plans, bookings), [plans, bookings]);

  // Status counts respect the selected slots, so the Filters popover agrees
  // with the lanes on screen.
  const slotScoped = useMemo(
    () => filterRowsBySlots(searchFiltered, slotParams),
    [searchFiltered, slotParams],
  );
  const statusCounts = useMemo(() => countByStatus(slotScoped), [slotScoped]);

  // Slot chips count under the other active filters but ignore the slot
  // selection itself, so adding a second slot shows what it will bring.
  const statusScoped = useMemo(
    () => (statusParam ? searchFiltered.filter((row) => row.status === statusParam) : searchFiltered),
    [searchFiltered, statusParam],
  );

  const slotOptions = useMemo<SlotOption[]>(
    () => buildSlotOptions(slotValues, statusScoped, slotParams, { dateISO, today, nowMinutes }),
    [slotValues, statusScoped, slotParams, dateISO, today, nowMinutes],
  );

  const rows = useMemo(
    () => sortRows(filterRowsBySlots(statusScoped, slotParams), sortParam),
    [statusScoped, slotParams, sortParam],
  );

  const filters = useMemo<FilterSectionDef[]>(() => {
    const allStatuses = STATUS_ORDER.reduce((sum, status) => sum + statusCounts[status], 0);
    const sections: FilterSectionDef[] = [
      {
        key: "status",
        label: "Status",
        icon: ListFilter,
        value: statusParam ?? "all",
        options: [
          { value: "all", label: "All statuses", count: allStatuses },
          ...STATUS_ORDER.map((status) => ({
            value: status,
            label: STATUS_META[status].optionLabel,
            count: statusCounts[status],
          })),
        ],
      },
    ];

    if (activityOptions.length > 0) {
      sections.push({
        key: "activity",
        label: "Activity",
        icon: Dumbbell,
        value: activityParam ?? "all",
        options: [{ value: "all", label: "All activities" }, ...activityOptions],
      });
    }

    if (courtOptions.length > 0) {
      sections.push({
        key: "court",
        label: "Court",
        icon: MapPin,
        value: courtParam ?? "all",
        options: [{ value: "all", label: "All courts" }, ...courtOptions],
      });
    }

    if (planOptions.length > 0) {
      sections.push({
        key: "plan",
        label: "Plan",
        icon: BadgePercent,
        value: planParam ?? "all",
        options: [{ value: "all", label: "All plans" }, ...planOptions],
      });
    }

    return sections;
  }, [
    activityOptions,
    activityParam,
    courtOptions,
    courtParam,
    planOptions,
    planParam,
    statusCounts,
    statusParam,
  ]);

  const activeChips = useMemo<ActiveChip[]>(() => {
    const chips: ActiveChip[] = [];
    if (statusParam) {
      chips.push({ key: "status", label: "Status", value: STATUS_META[statusParam].label });
    }
    if (slotParams.length > 0) {
      const labels = slotParams.map(slotLabel);
      const value =
        labels.length > 2
          ? `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`
          : labels.join(", ");
      chips.push({ key: "slot", label: "Slots", value });
    }
    if (activityParam) {
      chips.push({
        key: "activity",
        label: "Activity",
        value:
          activityOptions.find((option) => option.value === activityParam)?.label ??
          titleCase(activityParam),
      });
    }
    if (courtParam) {
      chips.push({ key: "court", label: "Court", value: courtParam });
    }
    if (planParam) {
      chips.push({
        key: "plan",
        label: "Plan",
        value: planOptions.find((option) => option.value === planParam)?.label ?? `Plan #${planParam}`,
      });
    }
    if (qParam) {
      chips.push({ key: "q", label: "Search", value: `“${qParam}”` });
    }
    return chips;
  }, [activityOptions, activityParam, courtParam, planOptions, planParam, qParam, slotParams, statusParam]);

  const actions = useMemo<BookingsActions>(
    () => ({
      setFilter,
      toggleSlot,
      clearSlots,
      setSort,
      setSearch,
      removeChip,
      clearFilters,
      clearAll,
      buildHref,
    }),
    [
      buildHref,
      clearAll,
      clearFilters,
      clearSlots,
      removeChip,
      setFilter,
      setSearch,
      setSort,
      toggleSlot,
    ],
  );

  const isPartner = user?.role === "partner";
  const canCancel = user?.role === "partner" || user?.role === "consultant";

  const model: BookingsModel = {
    rows,
    slotOptions,
    loading,
    dateISO,
    today,
    sort: sortParam,
    q: qParam,
    isPartner,
    canCancel,
    filters,
    activeChips,
    hasActiveFilters: activeChips.length > 0,
    actions,
  };

  if (loading && !data) {
    return <BookingsSkeleton />;
  }

  return (
    <>
      <PageHeader
        title="Bookings"
        description="The day's schedule across your courts and floors — check members in or out from here."
      />

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <BookingsBoardVariant model={model} />
    </>
  );
}
