"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CreditCard,
  Dumbbell,
  RotateCw,
  UserPlus,
  Wallet,
} from "lucide-react";
import { MembersSwitcher } from "@/components/portal/members/controls";
import { MembersDeskVariant } from "@/components/portal/members/desk-variant";
import { MembersLedgerVariant } from "@/components/portal/members/ledger-variant";
import { MembersSkeleton } from "@/components/portal/members/members-skeleton";
import { useMembersUrl } from "@/components/portal/members/use-members-url";
import { STATE_META, apiSortFor, isExpiringSoon } from "@/components/portal/members/utils";
import type {
  MemberActiveChip,
  MemberFilterSectionDef,
  MemberLastPayment,
  MemberPassSummary,
  MemberRow,
  MemberState,
  MembersActions,
  MembersModel,
  MembersOverview,
} from "@/components/portal/members/types";
import { PageHeader } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { usePortalQuery } from "@/hooks/use-portal-query";
import {
  payload,
  type MembershipDoc,
  type MembershipPlan,
  type PayloadUser,
  type TransactionDoc,
} from "@/lib/api";
import { countDocs, fetchAll } from "@/lib/dashboard";
import { computePassDue, paymentsTotalForPass } from "@/lib/dues";
import { titleCase } from "@/lib/format";
import { tenantScope } from "@/lib/scope";
import { combineWhere } from "@/lib/where-utils";

const PAGE_SIZE = 12;

const EMPTY_PLANS: MembershipPlan[] = [];
const EMPTY_ROWS: MemberRow[] = [];
const EMPTY_OVERVIEW: MembersOverview = {
  totalMembers: 0,
  activeMembers: 0,
  noActiveMembers: 0,
  membersWithDues: 0,
  creditsLeft: 0,
  outstandingDues: 0,
};

const idOf = (value: number | { id: number } | null | undefined): number | null => {
  if (value == null) return null;
  const id = typeof value === "object" ? Number(value.id) : Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
};

function addToSetMap<K>(map: Map<K, Set<number>>, key: K, id: number) {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key)!.add(id);
}

function planForMembership(
  pass: MembershipDoc,
  plansById: Map<number, MembershipPlan>,
): MembershipPlan | null {
  const raw = pass.membershipPlan;
  if (raw && typeof raw === "object") {
    return plansById.get(Number(raw.id)) ?? (raw as MembershipPlan);
  }
  const planId = raw != null ? Number(raw) : NaN;
  return Number.isFinite(planId) ? plansById.get(planId) ?? null : null;
}

export default function MembersPage() {
  const {
    page,
    status: statusParam,
    q: qParam,
    planParam,
    planId,
    activity,
    dues,
    expiring,
    sort: sortParam,
    view: viewParam,
    buildHref,
    setStatus,
    setFilter,
    setExpiring,
    setSort,
    setSearch,
    clearFilters,
    clearAll,
    removeChip,
  } = useMembersUrl();

  const { data, loading, error, user, reload } = usePortalQuery(
    async ({ user, token }) => {
      const scope = tenantScope(user);
      const isAdmin = user.role === "admin";
      const nowMs = Date.now();
      const now = new Date(nowMs).toISOString();

      const [memberships, plansRes, allPayments, adminMemberTotal] = await Promise.all([
        fetchAll<MembershipDoc>(
          "memberships",
          { where: scope, depth: 1, sort: "-createdAt" },
          token,
          20,
        ),
        payload.list<MembershipPlan>(
          "membership-plans",
          { where: scope ?? undefined, limit: 100, depth: 0, sort: "planName" },
          token,
        ),
        fetchAll<TransactionDoc>("transactions", { where: scope, depth: 0 }, token, 20),
        isAdmin
          ? countDocs(
              "users",
              { where: { field: "role", op: "equals", value: "member" } },
              token,
            )
          : Promise.resolve(0),
      ]);

      const plans = plansRes.docs ?? [];
      const plansById = new Map<number, MembershipPlan>();
      const plansByActivity = new Map<string, Set<number>>();
      const planActivities = new Map<number, string[]>();

      for (const plan of plans) {
        plansById.set(plan.id, plan);
        const activities = Array.from(
          new Set(
            (plan.supportedActivities ?? [])
              .map((activity) => String(activity).trim().toLowerCase())
              .filter(Boolean),
          ),
        );
        planActivities.set(plan.id, activities);
        for (const activityKey of activities) {
          addToSetMap(plansByActivity, activityKey, plan.id);
        }
      }

      const memberPayments = new Map<number, TransactionDoc[]>();
      for (const payment of allPayments) {
        const memberId = idOf(payment.member);
        if (!memberId) continue;
        if (!memberPayments.has(memberId)) memberPayments.set(memberId, []);
        memberPayments.get(memberId)!.push(payment);
      }

      const allIds = new Set<number>();
      const activeIds = new Set<number>();
      const expiringIds = new Set<number>();
      const duesIds = new Set<number>();
      const planMemberSets = new Map<number, Set<number>>();
      const activityMemberSets = new Map<string, Set<number>>();
      let activeCredits = 0;
      let outstandingDues = 0;

      for (const rawPass of memberships) {
        const memberId = idOf(rawPass.member);
        if (!memberId) continue;

        const plan = planForMembership(rawPass, plansById);
        const planIdForPass = plan?.id ?? idOf(rawPass.membershipPlan);
        const passPayments = memberPayments.get(memberId) ?? [];
        const due = computePassDue(
          plan ? { ...rawPass, membershipPlan: plan } : rawPass,
          passPayments,
        );

        allIds.add(memberId);
        if (isActivePass(rawPass, now)) {
          activeIds.add(memberId);
          activeCredits += Number(rawPass.availableCredits ?? 0);
          if (isExpiringSoon(rawPass.endDate, nowMs)) expiringIds.add(memberId);
        }
        if (due > 0) {
          duesIds.add(memberId);
          outstandingDues += due;
        }
        if (planIdForPass) {
          addToSetMap(planMemberSets, planIdForPass, memberId);
          for (const activityKey of planActivities.get(planIdForPass) ?? []) {
            addToSetMap(activityMemberSets, activityKey, memberId);
          }
        }
      }

      const planFilterId = planParam ? Number(planParam) : null;
      const activityFilter = activity ? activity.toLowerCase() : null;
      const positiveFilterSets: Set<number>[] = [];
      if (planFilterId) {
        positiveFilterSets.push(planMemberSets.get(planFilterId) ?? new Set<number>());
      }
      if (activityFilter) {
        positiveFilterSets.push(activityMemberSets.get(activityFilter) ?? new Set<number>());
      }
      if (dues === "1") positiveFilterSets.push(duesIds);
      if (expiring === "1") positiveFilterSets.push(expiringIds);

      const totalMembers = isAdmin ? adminMemberTotal : allIds.size;
      const noActiveMembers = Math.max(0, totalMembers - activeIds.size);

      let effectiveIds: number[] | undefined;
      let excludedIds: number[] | undefined;

      if (positiveFilterSets.length > 0) {
        const intersection = new Set<number>(positiveFilterSets[0]);
        for (let index = 1; index < positiveFilterSets.length; index += 1) {
          const nextSet = positiveFilterSets[index];
          for (const id of Array.from(intersection)) {
            if (!nextSet.has(id)) intersection.delete(id);
          }
        }
        effectiveIds = Array.from(intersection).filter((id) =>
          statusParam === "active"
            ? activeIds.has(id)
            : statusParam === "expired"
              ? !activeIds.has(id)
              : true,
        );
      } else if (statusParam === "active") {
        effectiveIds = Array.from(activeIds);
      } else if (statusParam === "expired") {
        if (isAdmin) {
          // Admins also see member accounts with no pass at all, so exclude
          // only the active ones instead of intersecting with membership ids.
          excludedIds = Array.from(activeIds);
        } else {
          effectiveIds = Array.from(allIds).filter((id) => !activeIds.has(id));
        }
      } else {
        effectiveIds = isAdmin ? undefined : Array.from(allIds);
      }

      const query = qParam.trim();
      const where = combineWhere(
        { field: "role", op: "equals", value: "member" },
        effectiveIds
          ? { field: "id", op: "in", value: effectiveIds }
          : excludedIds && excludedIds.length > 0
            ? { field: "id", op: "not_in", value: excludedIds }
            : undefined,
        query
          ? {
              or: [
                { field: "fullName", op: "like", value: query },
                { field: "phone", op: "like", value: query },
                { field: "email", op: "like", value: query },
              ],
            }
          : undefined,
      );

      const canQuery = !effectiveIds || effectiveIds.length > 0;
      const members = canQuery
        ? await payload.list<PayloadUser>(
            "users",
            {
              where,
              page,
              limit: PAGE_SIZE,
              depth: 0,
              sort: apiSortFor(sortParam),
            },
            token,
          )
        : { docs: [] as PayloadUser[], totalDocs: 0, totalPages: 1, page };

      const pageIds = members.docs.map((member) => member.id);
      const pageScope = combineWhere({ field: "member", op: "in", value: pageIds }, scope);

      const [pageMemberships, pageTransactions] = await Promise.all([
        pageIds.length
          ? fetchAll<MembershipDoc>(
              "memberships",
              { where: pageScope, depth: 2, sort: "-createdAt" },
              token,
              5,
            )
          : Promise.resolve([] as MembershipDoc[]),
        pageIds.length
          ? fetchAll<TransactionDoc>(
              "transactions",
              { where: pageScope, depth: 0 },
              token,
              5,
            )
          : Promise.resolve([] as TransactionDoc[]),
      ]);

      const pagePassesByMember = new Map<number, MembershipDoc[]>();
      for (const pass of pageMemberships) {
        const memberId = idOf(pass.member);
        if (!memberId) continue;
        if (!pagePassesByMember.has(memberId)) pagePassesByMember.set(memberId, []);
        pagePassesByMember.get(memberId)!.push(pass);
      }
      const pagePaymentsByMember = new Map<number, TransactionDoc[]>();
      for (const payment of pageTransactions) {
        const memberId = idOf(payment.member);
        if (!memberId) continue;
        if (!pagePaymentsByMember.has(memberId)) pagePaymentsByMember.set(memberId, []);
        pagePaymentsByMember.get(memberId)!.push(payment);
      }

      const rows: MemberRow[] = members.docs.map((member) => {
        const rawPasses = [...(pagePassesByMember.get(member.id) ?? [])].sort((a, b) => {
          const at = new Date(a.createdAt ?? 0).getTime();
          const bt = new Date(b.createdAt ?? 0).getTime();
          return bt - at || b.id - a.id;
        });
        const memberTxs = pagePaymentsByMember.get(member.id) ?? [];

        const passes: MemberPassSummary[] = rawPasses.map((rawPass) => {
          const plan = planForMembership(rawPass, plansById);
          const resolvedPlanId = plan?.id ?? idOf(rawPass.membershipPlan);
          const planName =
            rawPass.membershipPlanName?.trim() ||
            plan?.planName ||
            (resolvedPlanId ? `Pass #${resolvedPlanId}` : `Pass #${rawPass.id}`);
          const endDate = rawPass.endDate ?? null;
          const due = computePassDue(
            plan ? { ...rawPass, membershipPlan: plan } : rawPass,
            memberTxs,
          );
          const paid = Math.max(
            paymentsTotalForPass(rawPass, memberTxs),
            Number(rawPass.amountPaid ?? 0),
          );
          const creditsGranted =
            plan?.creditsOffered != null && Number.isFinite(Number(plan.creditsOffered))
              ? Number(plan.creditsOffered)
              : null;
          const activities = Array.from(
            new Set(
              (plan?.supportedActivities ?? [])
                .map((activity) => String(activity).trim())
                .filter(Boolean)
                .map((activity) => titleCase(activity)),
            ),
          );

          return {
            id: rawPass.id,
            planName,
            planId: resolvedPlanId,
            startDate: rawPass.startDate ?? null,
            endDate,
            isActive: isActivePass(rawPass, now),
            creditsLeft: Number(rawPass.availableCredits ?? 0),
            creditsGranted,
            paid,
            due,
            activities,
          };
        });

        const activePassList = passes.filter((pass) => pass.isActive);
        const primaryPass = activePassList[0] ?? passes[0] ?? null;
        const state: MemberState =
          activePassList.length > 0 ? "active" : passes.length > 0 ? "lapsed" : "none";
        const credits = activePassList.reduce((sum, pass) => sum + pass.creditsLeft, 0);
        const paid = memberTxs.reduce((sum, tx) => sum + Number(tx.transactionAmount ?? 0), 0);
        const dues = passes.reduce((sum, pass) => sum + pass.due, 0);

        let lastPayment: MemberLastPayment | null = null;
        let lastPaymentAt = -1;
        for (const tx of memberTxs) {
          const stamp = tx.transactionDate ?? tx.createdAt ?? null;
          const at = stamp ? new Date(stamp).getTime() : 0;
          if (at > lastPaymentAt) {
            lastPaymentAt = at;
            lastPayment = {
              amount: Number(tx.transactionAmount ?? 0),
              date: stamp,
              method: tx.paymentMethod ?? null,
            };
          }
        }

        const phone = member.phone?.trim() || null;
        const email = member.email?.trim() || null;
        const memberName = member.fullName?.trim() || email || "Unnamed member";

        return {
          member,
          memberId: member.id,
          memberName,
          phone,
          email,
          joinedAt: member.createdAt ?? null,
          state,
          activePasses: activePassList.length,
          passesCount: passes.length,
          credits,
          paid,
          dues,
          passes,
          primaryPass,
          lastPayment,
        };
      });

      const planCounts: Record<number, number> = {};
      for (const [id, ids] of planMemberSets) planCounts[id] = ids.size;
      const activityCounts: Record<string, number> = {};
      for (const [activityKey, ids] of activityMemberSets) {
        activityCounts[activityKey] = ids.size;
      }

      return {
        rows,
        currentPage: members.page ?? page,
        membersTotalDocs: members.totalDocs ?? 0,
        membersTotalPages: members.totalPages ?? 1,
        overview: {
          totalMembers,
          activeMembers: activeIds.size,
          noActiveMembers,
          membersWithDues: duesIds.size,
          creditsLeft: activeCredits,
          outstandingDues,
        } satisfies MembersOverview,
        statusCounts: {
          all: totalMembers,
          active: activeIds.size,
          noActive: noActiveMembers,
        },
        plans,
        activityOptions: Array.from(plansByActivity.keys()).sort((a, b) => a.localeCompare(b)),
        planCounts,
        activityCounts,
        duesCount: duesIds.size,
        expiringCount: expiringIds.size,
        isAdmin,
        nowMs,
      };
    },
    [page, statusParam, qParam, planId, activity, dues, expiring, sortParam],
  );

  if (loading && !data) return <MembersSkeleton view={viewParam} />;

  const actions: MembersActions = {
    setStatus,
    setFilter,
    setExpiring,
    setSort,
    setSearch,
    removeChip,
    clearFilters,
    clearAll,
    buildHref,
  };

  const plans = data?.plans ?? EMPTY_PLANS;
  const activityOptions = data?.activityOptions ?? [];
  const rows = data?.rows ?? EMPTY_ROWS;
  const overview = data?.overview ?? EMPTY_OVERVIEW;
  const statusCounts = data?.statusCounts ?? { all: 0, active: 0, noActive: 0 };

  const filters: MemberFilterSectionDef[] = [
    {
      key: "plan",
      label: "Plan",
      icon: CreditCard,
      value: planParam ?? "all",
      options: [
        { value: "all", label: "All plans" },
        ...plans.map((plan) => ({
          value: String(plan.id),
          label: plan.planName || `Plan #${plan.id}`,
          count: data?.planCounts[plan.id] ?? 0,
        })),
      ],
    },
    {
      key: "activity",
      label: "Activity",
      icon: Dumbbell,
      value: activity ?? "all",
      options: [
        { value: "all", label: "All activities" },
        ...activityOptions.map((activityKey) => ({
          value: activityKey,
          label: titleCase(activityKey),
          count: data?.activityCounts[activityKey] ?? 0,
        })),
      ],
    },
    {
      key: "dues",
      label: "Dues",
      icon: Wallet,
      value: dues === "1" ? "1" : "all",
      options: [
        { value: "all", label: "Any balance" },
        { value: "1", label: "Has dues only", count: data?.duesCount ?? 0 },
      ],
    },
  ];

  const activeChips: MemberActiveChip[] = [];
  if (statusParam) {
    activeChips.push({
      key: "status",
      label: "Status",
      value: STATE_META[statusParam === "expired" ? "lapsed" : "active"].label,
    });
  }
  if (planParam) {
    activeChips.push({
      key: "plan",
      label: "Plan",
      value:
        plans.find((plan) => String(plan.id) === planParam)?.planName || `Plan #${planParam}`,
    });
  }
  if (activity) {
    activeChips.push({ key: "activity", label: "Activity", value: titleCase(activity) });
  }
  if (dues === "1") {
    activeChips.push({ key: "dues", label: "Dues", value: "Has dues" });
  }
  if (expiring === "1") {
    activeChips.push({ key: "expiring", label: "Expiring", value: "This week" });
  }
  if (qParam) {
    activeChips.push({ key: "q", label: "Search", value: `“${qParam}”` });
  }

  const model: MembersModel = {
    rows,
    overview,
    statusCounts,
    filters,
    activeChips,
    hasActiveFilters: activeChips.length > 0,
    loading,
    page: data?.currentPage ?? page,
    totalPages: Math.max(1, data?.membersTotalPages ?? 1),
    totalDocs: data?.membersTotalDocs ?? 0,
    pageSize: PAGE_SIZE,
    q: qParam,
    sort: sortParam,
    view: viewParam,
    status: statusParam,
    expiring: expiring === "1",
    expiringCount: data?.expiringCount ?? 0,
    isAdmin: data?.isAdmin ?? user?.role === "admin",
    plans,
    actions,
    nowMs: data?.nowMs ?? 0,
  };

  return (
    <>
      <PageHeader
        title="Members"
        description="Everyone on the roster — check pass status, credits and dues, then open a member profile."
        actions={
          <>
            <MembersSwitcher view={viewParam} buildHref={buildHref} />
            <Button asChild size="sm" className="h-10 px-4">
              <Link href="/app/activate" aria-label="Activate member">
                <UserPlus aria-hidden className="size-4" />
                <span className="sm:hidden">Activate</span>
                <span className="hidden sm:inline">Activate member</span>
              </Link>
            </Button>
          </>
        }
      />

      {error && data && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 flex-1">{error}</span>
          <button
            type="button"
            onClick={() => void reload()}
            className="shrink-0 font-bold underline decoration-destructive/40 underline-offset-4 transition-colors hover:decoration-destructive"
          >
            Try again
          </button>
        </div>
      )}

      {data ? (
        viewParam === "desk" ? (
          <MembersDeskVariant model={model} />
        ) : (
          <MembersLedgerVariant model={model} />
        )
      ) : error ? (
        <div className="flex flex-col items-center rounded-[22px] border border-border bg-card px-6 py-16 text-center shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)]">
          <AlertTriangle className="size-7 text-destructive" strokeWidth={1.75} />
          <h2 className="arena-display mt-3 text-[26px] font-semibold text-foreground">
            Could not load members
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => void reload()}
          >
            <RotateCw aria-hidden className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : (
        <MembersSkeleton view={viewParam} />
      )}
    </>
  );
}

function isActivePass(pass: MembershipDoc, now: string): boolean {
  return !!pass.endDate && pass.endDate >= now;
}
