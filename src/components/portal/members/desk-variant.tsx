"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CircleAlert,
  Plus,
  Receipt,
  RefreshCw,
  UserSearch,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatINR, formatNumber, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  MemberFilterMenu,
  MemberInlineFilterMenu,
  MemberSortMenu,
  MemberStatusMark,
  MembersActiveFilters,
  MembersEmpty,
  MembersExpiringToggle,
  MembersInitials,
  MembersLoadingBar,
  MembersPagination,
  MembersSearch,
  MembersStatusSegment,
  PassStateMark,
} from "./controls";
import { activeExpiryCopy, passPeriodLabel } from "./utils";
import type { MembersModel, MemberRow } from "./types";

function MemberFile({ row, nowMs }: { row: MemberRow; nowMs: number }) {
  const { primaryPass } = row;
  const profileHref = `/app/members/view?id=${row.memberId}`;
  const hasContact = Boolean(row.phone || row.email);
  const initials = row.memberName
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const secondary = (() => {
    if (row.dues > 0) {
      return {
        href: `/app/activate?member=${row.memberId}&payment=1`,
        label: "Record payment",
        icon: Wallet,
      };
    }
    if (primaryPass?.planId) {
      return {
        href: `/app/activate?member=${row.memberId}&plan=${primaryPass.planId}`,
        label: "Renew plan",
        icon: RefreshCw,
      };
    }
    return {
      href: `/app/activate?member=${row.memberId}`,
      label: "Activate plan",
      icon: Plus,
    };
  })();
  const SecondaryIcon = secondary.icon;

  const metrics = [
    {
      key: "active-passes",
      label: "Active passes",
      value: formatNumber(row.activePasses),
      tone: row.activePasses > 0 ? "text-foreground" : "text-muted-foreground/70",
    },
    {
      key: "credits",
      label: "Credits left",
      value: formatNumber(row.credits),
      tone: row.credits > 0 ? "text-foreground" : "text-muted-foreground/70",
    },
    {
      key: "paid",
      label: "Paid to date",
      value: formatINR(row.paid),
      tone: "text-foreground",
    },
    {
      key: "dues",
      label: "Outstanding",
      value: formatINR(row.dues),
      tone: row.dues > 0 ? "text-gold" : "text-foreground",
    },
  ];
  const duesPasses = row.passes.filter((pass) => pass.due > 0).length;

  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-[27px] font-semibold uppercase leading-none tracking-[0.03em] text-primary-foreground"
        >
          {initials || "?"}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <h2 className="arena-display min-w-0 break-words text-[32px] font-semibold text-foreground sm:text-[38px]">
              {row.memberName}
            </h2>
            <MemberStatusMark state={row.state} className="shrink-0 pt-1.5" />
          </div>
          <p className="mt-2 break-words text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
            {hasContact ? (
              <>
                {row.phone && <span className="block sm:inline">{row.phone}</span>}
                {row.phone && row.email && (
                  <>
                    <span aria-hidden className="hidden sm:inline">
                      {" · "}
                    </span>{" "}
                  </>
                )}
                {row.email && <span className="block sm:inline">{row.email}</span>}
              </>
            ) : (
              "No contact on file"
            )}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Member #{row.memberId}
            {row.joinedAt ? ` · Joined ${formatDate(row.joinedAt)}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button asChild size="sm" className="h-9 px-4">
          <Link href={profileHref}>
            Open profile
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="h-9 px-3.5">
          <Link href={secondary.href}>
            <SecondaryIcon aria-hidden className="size-3.5" />
            {secondary.label}
          </Link>
        </Button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.key} className="min-w-0 bg-card px-3.5 py-3.5 sm:px-4">
            <dt className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-muted-foreground">
              {metric.label}
            </dt>
            <dd
              className={cn(
                "arena-numeral mt-1.5 whitespace-nowrap text-[24px] font-semibold leading-none tabular-nums sm:text-[26px] 2xl:text-[28px]",
                metric.tone,
              )}
            >
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      {row.dues > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-gold/35 bg-gold/15 px-3.5 py-2.5 text-xs text-foreground">
          <CircleAlert aria-hidden className="size-3.5 shrink-0 text-foreground" />
          <span className="font-extrabold tabular-nums">{formatINR(row.dues)} outstanding</span>
          <span className="text-foreground/70">
            across {duesPasses} {duesPasses === 1 ? "pass" : "passes"}
          </span>
        </div>
      )}

      <div className="mt-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[22px] font-semibold uppercase leading-none tracking-[0.03em] text-foreground">
            Passes
          </h3>
          <span className="text-xs text-muted-foreground">
            {row.passesCount} {row.passesCount === 1 ? "pass" : "passes"} on file
          </span>
        </div>

        {row.passes.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-border px-4 py-5 text-sm leading-relaxed text-muted-foreground">
            No passes on file yet. Activate a plan to start this membership.
          </div>
        ) : (
          <ul className="mt-2.5 divide-y divide-border/70 border-y border-border/70">
            {row.passes.map((pass) => {
              const expiry = pass.isActive ? activeExpiryCopy(pass, nowMs) : null;
              return (
                <li key={pass.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold leading-tight text-foreground">
                        {pass.planName}
                      </p>
                      {pass.activities.length > 0 && (
                        <p className="mt-1 truncate text-[11px] text-muted-foreground">
                          {pass.activities.join(" · ")}
                        </p>
                      )}
                    </div>
                    <PassStateMark active={pass.isActive} className="shrink-0 pt-0.5" />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock aria-hidden className="size-3.5 shrink-0" />
                      {passPeriodLabel(pass)}
                    </span>
                    {expiry?.urgent && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                        {expiry.text}
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-foreground/80">
                      <Wallet aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                      {pass.creditsGranted != null ? (
                        <>
                          {formatNumber(pass.creditsLeft)} of{" "}
                          {formatNumber(pass.creditsGranted)} credits left
                        </>
                      ) : (
                        <>
                          {formatNumber(pass.creditsLeft)}{" "}
                          {pass.creditsLeft === 1 ? "credit" : "credits"} left
                        </>
                      )}
                    </span>
                    <span className="text-muted-foreground">
                      Paid{" "}
                      <span className="font-bold tabular-nums text-foreground">
                        {formatINR(pass.paid)}
                      </span>
                    </span>
                    {pass.due > 0 && (
                      <span className="inline-flex items-center gap-1.5 font-bold tabular-nums text-foreground">
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                        {formatINR(pass.due)} due
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {row.lastPayment && (
        <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
          <Receipt aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Last payment{" "}
            <span className="font-bold tabular-nums text-foreground">
              {formatINR(row.lastPayment.amount)}
            </span>
            {row.lastPayment.method ? ` · ${titleCase(row.lastPayment.method)}` : ""}
            {row.lastPayment.date ? ` · ${formatDate(row.lastPayment.date)}` : ""}
          </span>
        </p>
      )}
    </div>
  );
}

export function MembersDeskVariant({ model }: { model: MembersModel }) {
  const {
    rows,
    statusCounts,
    loading,
    page,
    totalPages,
    totalDocs,
    pageSize,
    q,
    sort,
    status,
    expiring,
    expiringCount,
    filters,
    activeChips,
    hasActiveFilters,
    actions,
    nowMs,
  } = model;

  const [selectedId, setSelectedId] = useState<number | null>(null);
  // A selection from an earlier page or filter falls back to the first visible
  // member without needing to mirror server rows into state.
  const selectedRow = rows.find((row) => row.memberId === selectedId) ?? rows[0] ?? null;

  const activeFilterCount = filters.filter((section) => section.value !== "all").length;
  const outOfRange = rows.length === 0 && totalDocs > 0 && page > 1;
  const lastPage = Math.max(1, totalPages);
  const lastPageHref = actions.buildHref({
    page: lastPage <= 1 ? undefined : String(lastPage),
  });

  const emptyState = outOfRange ? (
    <MembersEmpty
      icon={UserSearch}
      title="This page is out of range"
      description={`This roster view has ${totalPages} ${totalPages === 1 ? "page" : "pages"}. Jump to the last page to keep browsing.`}
      action={
        <Button asChild variant="outline" size="sm">
          <Link href={lastPageHref}>Go to page {lastPage}</Link>
        </Button>
      }
    />
  ) : (
    <MembersEmpty
      icon={hasActiveFilters ? UserSearch : Users}
      title={hasActiveFilters ? "No members match these filters" : "No members yet"}
      description={
        hasActiveFilters
          ? "No one on the roster fits this search and filter combination. Widen it to bring the directory back."
          : "Activate a membership for a new member and their file will open here."
      }
      action={
        hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={actions.clearAll}>
            Clear filters &amp; search
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link href="/app/activate">Activate member</Link>
          </Button>
        )
      }
    />
  );

  if (rows.length === 0) {
    return (
      <section
        aria-label="Member desk"
        className="relative selection:bg-primary/30 selection:text-foreground"
      >
        <MembersLoadingBar active={loading} />
        <div
          aria-busy={loading}
          className={cn(
            "overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)] transition-opacity duration-200",
            loading && "opacity-60",
          )}
        >
          <div className="p-3.5 sm:p-4">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
              <MembersSearch
                value={q}
                onCommit={actions.setSearch}
                className="w-full md:w-72 lg:w-80"
              />
              <div className="flex flex-wrap items-center gap-2 md:ml-auto">
                <MemberFilterMenu
                  sections={filters}
                  activeCount={activeFilterCount}
                  onSelect={actions.setFilter}
                  onClear={actions.clearFilters}
                  className="flex-1 justify-center sm:flex-none"
                />
                <MemberSortMenu
                  value={sort}
                  onChange={actions.setSort}
                  className="flex-1 justify-center sm:flex-none"
                />
              </div>
            </div>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <MembersStatusSegment
                value={status ?? "all"}
                counts={statusCounts}
                onChange={actions.setStatus}
                className="w-full sm:w-auto"
              />
              <MembersExpiringToggle
                active={expiring}
                count={expiringCount}
                onChange={actions.setExpiring}
                className="w-full sm:w-auto"
              />
            </div>
            {activeChips.length > 0 && (
              <MembersActiveFilters
                chips={activeChips}
                onRemove={actions.removeChip}
                onClear={actions.clearAll}
                className="mt-3 border-t border-border/70 pt-3"
              />
            )}
          </div>
          <div className="border-t border-border">{emptyState}</div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Member desk"
      className="relative selection:bg-primary/30 selection:text-foreground"
    >
      <MembersLoadingBar active={loading} />
      <div
        aria-busy={loading}
        className={cn(
          "grid items-start gap-5 transition-opacity duration-200 xl:grid-cols-[360px_minmax(0,1fr)] 2xl:grid-cols-[392px_minmax(0,1fr)]",
          loading && "opacity-60",
        )}
      >
        <div className="min-w-0 overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)]">
          <div className="p-3.5 sm:p-4">
            <MembersSearch
              value={q}
              onCommit={actions.setSearch}
              className="w-full"
              placeholder="Search the roster…"
            />
            <MembersStatusSegment
              value={status ?? "all"}
              counts={statusCounts}
              onChange={actions.setStatus}
              className="mt-2.5 flex w-full"
            />
            <MembersExpiringToggle
              active={expiring}
              count={expiringCount}
              onChange={actions.setExpiring}
              className="mt-1.5 w-full"
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-x-0.5 gap-y-0.5">
              {filters.map((section) => (
                <MemberInlineFilterMenu
                  key={section.key}
                  section={section}
                  onSelect={actions.setFilter}
                />
              ))}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  aria-label="Clear filters"
                  onClick={actions.clearFilters}
                  className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="border-t border-border/70 px-3.5 py-2.5 sm:px-4">
              <MembersActiveFilters
                chips={activeChips}
                onRemove={actions.removeChip}
                onClear={actions.clearAll}
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-border bg-background/40 px-3.5 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="font-display text-[22px] font-semibold uppercase leading-none tracking-[0.03em] text-foreground">
                Members
              </h2>
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                {formatNumber(totalDocs)} total
              </span>
            </div>
            <MemberSortMenu value={sort} onChange={actions.setSort} align="end" />
          </div>

          <ul className="border-t border-border">
            {rows.map((row) => {
              const selected = selectedRow?.memberId === row.memberId;
              const contact = row.phone ?? row.email ?? "No contact on file";
              return (
                <li key={row.memberId} className="border-b border-border/70 last:border-b-0">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedId(row.memberId)}
                    className={cn(
                      "flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors sm:px-4",
                      selected ? "bg-primary/10 hover:bg-primary/15" : "hover:bg-accent/50",
                    )}
                  >
                    <MembersInitials
                      name={row.memberName}
                      className={cn(
                        "size-9 rounded-xl text-[11px]",
                        selected && "bg-primary text-primary-foreground",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold leading-tight text-foreground">
                        {row.memberName}
                      </span>
                      <span
                        className={cn(
                          "mt-1 block truncate text-[11px]",
                          selected ? "text-foreground/70" : "text-muted-foreground",
                        )}
                      >
                        {contact}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5 pl-1 text-right">
                      <MemberStatusMark state={row.state} />
                      {row.dues > 0 ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold tabular-nums text-foreground">
                          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                          {formatINR(row.dues)} due
                        </span>
                      ) : row.state === "active" ? (
                        <span
                          className={cn(
                            "whitespace-nowrap text-[11px] font-medium tabular-nums",
                            selected ? "text-foreground/70" : "text-muted-foreground",
                          )}
                        >
                          {formatNumber(row.credits)} credits
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "whitespace-nowrap text-[11px]",
                            selected ? "text-foreground/70" : "text-muted-foreground",
                          )}
                        >
                          {row.passesCount > 0 ? "Expired" : "No pass"}
                        </span>
                      )}
                    </span>
                  </button>

                  {selected && selectedRow && (
                    <div className="border-t border-border/70 bg-background/50 px-4 pb-5 pt-4 xl:hidden">
                      <MemberFile row={selectedRow} nowMs={nowMs} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="border-t border-border px-3.5 py-3 sm:px-4">
            <MembersPagination
              page={page}
              totalPages={totalPages}
              totalDocs={totalDocs}
              pageSize={pageSize}
              buildHref={actions.buildHref}
              compact
            />
          </div>
        </div>

        <aside className="hidden min-w-0 xl:sticky xl:top-24 xl:block" aria-label="Selected member file">
          {selectedRow && (
            <div className="overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)]">
              <MemberFile row={selectedRow} nowMs={nowMs} />
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
