"use client";

import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { UserSearch, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  MemberFilterMenu,
  MemberInlineFilterMenu,
  MemberSortMenu,
  MembersActiveFilters,
  MembersEmpty,
  MembersExpiringToggle,
  MembersInitials,
  MembersLoadingBar,
  MembersPagination,
  MembersSearch,
  MembersStatusSegment,
  RosterSummaryStrip,
} from "./controls";
import {
  STATE_META,
  activeExpiryCopy,
  lapsedExpiryCopy,
  partitionRowsByState,
} from "./utils";
import type { MembersModel, MemberRow } from "./types";

const LEDGER_COLS =
  "xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_100px_112px_124px]";

const ROW_CLASS = cn(
  "grid grid-cols-1 gap-x-4 gap-y-3 border-b border-border/70 px-4 py-4 transition-colors last:border-b-0 hover:bg-accent/45 sm:px-5",
  "md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]",
  LEDGER_COLS,
  "xl:items-center xl:gap-x-3",
);

const HEAD_CLASS = cn(
  "hidden items-center gap-x-3 border-b border-border bg-secondary/35 px-5 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground",
  "xl:grid",
  LEDGER_COLS,
);

function CellLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground xl:sr-only">
      {children}
    </span>
  );
}

function LedgerRow({ row, nowMs }: { row: MemberRow; nowMs: number }) {
  const { state, primaryPass } = row;
  const contact = row.phone ?? row.email ?? "No contact on file";
  const profileHref = `/app/members/view?id=${row.memberId}`;
  const active = state === "active";

  let passDetail: { text: string; urgent: boolean } | null = null;
  if (active) passDetail = activeExpiryCopy(primaryPass, nowMs);
  else if (state === "lapsed") passDetail = { text: lapsedExpiryCopy(primaryPass), urgent: false };

  return (
    <article className={ROW_CLASS}>
      {/* Member */}
      <div className="flex min-w-0 items-center gap-3.5">
        <MembersInitials name={row.memberName} className="size-11" />
        <div className="min-w-0">
          <p className="text-[20px] font-bold leading-tight tracking-[-0.015em] text-foreground [overflow-wrap:anywhere]">
            <Link
              href={profileHref}
              className="underline-offset-4 hover:text-primary hover:underline"
            >
              {row.memberName}
            </Link>
          </p>
          <p
            className="mt-1 text-[13px] leading-snug text-muted-foreground [overflow-wrap:anywhere]"
            title={contact}
          >
            {contact}
          </p>
        </div>
      </div>

      {/* Pass */}
      <div className="min-w-0 md:col-start-2">
        {primaryPass ? (
          <>
            <p
              className={cn(
                "truncate text-sm font-semibold leading-tight text-foreground",
                !active && "text-foreground/80",
              )}
              title={row.passes.map((pass) => pass.planName).join(" · ")}
            >
              {primaryPass.planName}
            </p>
            <p
              className={cn(
                "mt-1 flex flex-wrap items-center gap-x-1.5 text-xs leading-snug",
                passDetail?.urgent ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {passDetail?.urgent && (
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
              )}
              <span>{passDetail?.text}</span>
              {active && row.activePasses > 1 && (
                <span className="font-normal text-muted-foreground">
                  · +{row.activePasses - 1} more active
                </span>
              )}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold leading-tight text-muted-foreground">No pass yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Not activated at the desk</p>
          </>
        )}
      </div>

      {/* Metrics. At xl this wrapper dissolves into grid cells 3–5. */}
      <div className="flex flex-col gap-3 border-t border-border/60 pt-3 md:col-span-2 xl:contents">
        <div className="grid grid-cols-3 gap-x-4 gap-y-1 md:flex-1 xl:contents">
          <div className="flex min-w-0 flex-col gap-1">
            <CellLabel>Credits left</CellLabel>
            <span
              className={cn(
                "arena-numeral text-[26px] font-semibold leading-none tabular-nums",
                row.credits > 0 ? "text-foreground" : "text-muted-foreground/70",
              )}
            >
              {formatNumber(row.credits)}
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <CellLabel>Paid</CellLabel>
            <span className="text-sm font-bold leading-6 tabular-nums text-foreground">
              {formatINR(row.paid)}
            </span>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <CellLabel>Dues</CellLabel>
            {row.dues > 0 ? (
              <span className="inline-flex h-7 w-fit items-center gap-1.5 whitespace-nowrap rounded-lg border border-gold/30 bg-gold/15 px-2.5 text-xs font-extrabold tabular-nums leading-none text-foreground">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                {formatINR(row.dues)}
              </span>
            ) : (
              <span className="inline-flex h-7 items-center text-sm text-muted-foreground">—</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function MembersLedgerVariant({ model }: { model: MembersModel }) {
  const {
    rows,
    overview,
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

  const activeFilterCount = filters.filter((section) => section.value !== "all").length;
  const groups = partitionRowsByState(rows);
  const outOfRange = rows.length === 0 && totalDocs > 0 && page > 1;
  const lastPage = Math.max(1, totalPages);
  const lastPageHref = actions.buildHref({
    page: lastPage <= 1 ? undefined : String(lastPage),
  });

  return (
    <section
      aria-label="Roster ledger"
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
        <RosterSummaryStrip overview={overview} />

        <div className="flex flex-wrap items-center gap-2.5 border-t border-border px-4 py-3">
          <MembersSearch
            value={q}
            onCommit={actions.setSearch}
            className="w-full sm:w-64 lg:w-80"
          />
          <div className="hidden md:ml-auto md:block">
            <MemberSortMenu value={sort} onChange={actions.setSort} align="end" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-border bg-background/40 px-3 py-2 sm:px-4">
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

          <div className="hidden flex-wrap items-center gap-0.5 md:flex">
            <span aria-hidden className="mx-1 h-5 w-px bg-border" />
            {filters.map((section, index) => (
              <Fragment key={section.key}>
                {index > 0 && <span aria-hidden className="mx-1 h-5 w-px bg-border" />}
                <MemberInlineFilterMenu section={section} onSelect={actions.setFilter} />
              </Fragment>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 md:hidden">
            <MemberFilterMenu
              sections={filters}
              activeCount={activeFilterCount}
              onSelect={actions.setFilter}
              onClear={actions.clearFilters}
              className="flex-1 justify-center"
            />
            <MemberSortMenu
              value={sort}
              onChange={actions.setSort}
              className="flex-1 justify-center"
            />
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={actions.clearFilters}
                className="shrink-0 px-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
              >
                Reset
              </button>
            )}
          </div>

          <p className="ml-auto hidden text-xs text-muted-foreground xl:block">
            Showing <span className="font-bold tabular-nums text-foreground">{rows.length}</span> of{" "}
            <span className="tabular-nums">{totalDocs}</span> members
          </p>
        </div>

        {activeChips.length > 0 && (
          <div className="border-t border-border/70 px-4 py-2.5">
            <MembersActiveFilters
              chips={activeChips}
              onRemove={actions.removeChip}
              onClear={actions.clearAll}
            />
          </div>
        )}

        {rows.length === 0 ? (
          outOfRange ? (
            <MembersEmpty
              icon={UserSearch}
              title="This page is out of range"
              description={`This roster view has ${totalPages} ${totalPages === 1 ? "page" : "pages"}. Jump to the last page to keep browsing.`}
              action={
                <Button asChild variant="outline" size="sm">
                  <Link href={lastPageHref}>Go to page {lastPage}</Link>
                </Button>
              }
              className="border-t border-border"
            />
          ) : (
            <MembersEmpty
              icon={hasActiveFilters ? UserSearch : Users}
              title={hasActiveFilters ? "No members match these filters" : "No members yet"}
              description={
                hasActiveFilters
                  ? "No one on the roster fits this search and filter combination. Widen it to see the rest of the list."
                  : "Activate a membership for a new member and they will appear here."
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
              className="border-t border-border"
            />
          )
        ) : (
          <div className="border-t border-border">
            <div className={HEAD_CLASS}>
              <span>Member</span>
              <span>Pass</span>
              <span>Credits left</span>
              <span>Paid</span>
              <span>Dues</span>
            </div>

            {groups.map((group) => {
              const meta = STATE_META[group.state];
              return (
                <div key={group.state}>
                  <div className="flex items-center gap-2.5 border-b border-border bg-secondary/40 px-4 py-2 sm:px-5">
                    <span
                      aria-hidden
                      className={cn("size-1.5 shrink-0 rounded-full", meta.dot)}
                    />
                    <h2 className="font-display text-[16px] font-semibold uppercase leading-none tracking-[0.1em] text-foreground">
                      {meta.label}
                    </h2>
                    <span aria-hidden className="h-px flex-1 bg-border" />
                    <span className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      {group.rows.length} {group.rows.length === 1 ? "member" : "members"}
                    </span>
                  </div>
                  {group.rows.map((row) => (
                    <LedgerRow key={row.memberId} row={row} nowMs={nowMs} />
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {rows.length > 0 && (
          <div className="border-t border-border px-4 py-3.5 sm:px-5">
            <MembersPagination
              page={page}
              totalPages={totalPages}
              totalDocs={totalDocs}
              pageSize={pageSize}
              buildHref={actions.buildHref}
            />
          </div>
        )}
      </div>
    </section>
  );
}
