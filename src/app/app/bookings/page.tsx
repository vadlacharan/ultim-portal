"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  BadgePercent,
  Dumbbell,
  ListFilter,
  MapPin,
} from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { BookingsBoardVariant } from "@/components/portal/bookings/board-variant";
import { BookingsConsoleVariant } from "@/components/portal/bookings/console-variant";
import { BookingsSwitcher } from "@/components/portal/bookings/controls";
import { BookingsSheetVariant } from "@/components/portal/bookings/sheet-variant";
import { BookingsSkeleton } from "@/components/portal/bookings/bookings-skeleton";
import { useBookingsUrl } from "@/components/portal/bookings/use-bookings-url";
import {
  STATUS_META,
  STATUS_ORDER,
  buildRow,
  countByStatus,
  matchesSearch,
  sortRows,
} from "@/components/portal/bookings/utils";
import type {
  ActiveChip,
  BookingRow,
  BookingsActions,
  BookingsModel,
  BookingSummary,
  FilterSectionDef,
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
    sortParam,
    qParam,
    viewParam,
    buildHref,
    setFilter,
    setSort,
    setSearch,
    clearFilters,
    clearAll,
    removeChip,
  } = useBookingsUrl(today);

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

  const summary = useMemo<BookingSummary>(() => {
    const counts = countByStatus(enriched);
    return {
      total: enriched.length,
      upcoming: counts.upcoming,
      inFacility: counts["in-gym"],
      completed: counts.completed,
      cancelled: counts.cancelled,
    };
  }, [enriched]);

  const searchFiltered = useMemo(
    () => (qParam ? enriched.filter((row) => matchesSearch(row, qParam)) : enriched),
    [enriched, qParam],
  );

  const statusCounts = useMemo(() => countByStatus(searchFiltered), [searchFiltered]);

  const filtered = useMemo(
    () => (statusParam ? searchFiltered.filter((row) => row.status === statusParam) : searchFiltered),
    [searchFiltered, statusParam],
  );

  const rows = useMemo(() => sortRows(filtered, sortParam), [filtered, sortParam]);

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
  }, [activityOptions, activityParam, courtParam, planOptions, planParam, qParam, statusParam]);

  const actions = useMemo<BookingsActions>(
    () => ({
      setFilter,
      setSort,
      setSearch,
      removeChip,
      clearFilters,
      clearAll,
      buildHref,
    }),
    [buildHref, clearAll, clearFilters, removeChip, setFilter, setSearch, setSort],
  );

  const isPartner = user?.role === "partner";
  const canCancel = user?.role === "partner" || user?.role === "consultant";

  const model: BookingsModel = {
    rows,
    totalCount: enriched.length,
    summary,
    statusCounts,
    loading,
    dateISO,
    today,
    view: viewParam,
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
        actions={<BookingsSwitcher view={viewParam} buildHref={buildHref} />}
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

      {viewParam === "desk" ? (
        <BookingsConsoleVariant model={model} />
      ) : viewParam === "board" ? (
        <BookingsBoardVariant model={model} />
      ) : (
        <BookingsSheetVariant model={model} />
      )}
    </>
  );
}
