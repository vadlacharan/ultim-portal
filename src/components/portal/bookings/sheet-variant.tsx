"use client";

import { Fragment } from "react";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BookingActions } from "./booking-actions";
import {
  ActiveFilters,
  BookingsSearch,
  DayStepper,
  FilterMenu,
  InlineFilterMenu,
  InitialsMark,
  LoadingIndicator,
  SortMenu,
  StatusMark,
} from "./controls";
import {
  PERIOD_LABEL,
  STATUS_META,
  groupByPeriod,
  type DayPeriod,
} from "./utils";
import type { BookingsModel, BookingRow } from "./types";

const ROW_GRID =
  "grid grid-cols-[60px_minmax(0,1fr)] items-start gap-x-3 gap-y-3 px-4 py-3.5 md:grid-cols-[76px_minmax(0,1fr)_244px] md:items-center md:gap-3 xl:grid-cols-[76px_minmax(0,1.3fr)_minmax(0,0.62fr)_minmax(0,0.48fr)_264px]";

const HEAD_GRID =
  "hidden items-center gap-3 border-b border-border bg-secondary/35 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground md:grid md:grid-cols-[76px_minmax(0,1fr)_244px] xl:grid-cols-[76px_minmax(0,1.3fr)_minmax(0,0.62fr)_minmax(0,0.48fr)_264px]";

function PeriodBand({ period, count }: { period: DayPeriod; count: number }) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-secondary/40 px-4 py-2">
      <span className="font-display text-[15px] font-semibold uppercase leading-none tracking-[0.12em] text-foreground">
        {PERIOD_LABEL[period]}
      </span>
      <span aria-hidden className="h-px flex-1 bg-border" />
      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {count} {count === 1 ? "session" : "sessions"}
      </span>
    </div>
  );
}

function SheetRow({ row, model }: { row: BookingRow; model: BookingsModel }) {
  const { member, status, booking } = row;
  const contact = row.memberPhone ?? row.memberEmail ?? (row.qrCode ? `QR ${row.qrCode.slice(-8)}` : "No contact on file");
  const compactMeta = [
    row.activityLabel,
    row.court,
    `${row.credits} ${row.credits === 1 ? "credit" : "credits"}`,
    row.memberPhone,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      className={cn(
        ROW_GRID,
        "border-b border-border/70 transition-colors last:border-b-0 hover:bg-accent/45",
        status === "cancelled" && "bg-destructive/5",
      )}
    >
      <div className="min-w-0">
        {row.isAllDay ? (
          <p className="arena-numeral whitespace-nowrap text-[17px] font-semibold uppercase leading-none text-foreground md:text-[21px]">
            All day
          </p>
        ) : (
          <p className="arena-numeral flex items-baseline gap-1 whitespace-nowrap leading-none">
            <span className="text-[25px] font-semibold text-foreground">{row.timePrimary}</span>
            {row.timeSuffix && (
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                {row.timeSuffix}
              </span>
            )}
          </p>
        )}
        <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {row.durationLabel}
        </p>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <InitialsMark name={row.memberName} />
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm font-bold leading-tight text-foreground",
              status === "cancelled" &&
                "text-muted-foreground line-through decoration-muted-foreground/50",
            )}
          >
            {member ? (
              <Link
                href={`/app/members/view?id=${member.id}`}
                className="underline-offset-4 hover:text-primary hover:underline"
              >
                {row.memberName}
              </Link>
            ) : (
              row.memberName
            )}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground xl:hidden">
            {compactMeta}
          </p>
          <p className="mt-1 hidden truncate text-xs text-muted-foreground xl:block">
            {contact}
          </p>
        </div>
      </div>

      <div className="hidden min-w-0 xl:block">
        <p className="truncate text-sm font-semibold text-foreground">{row.activityLabel}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {row.credits} {row.credits === 1 ? "credit" : "credits"}
        </p>
      </div>

      <div className="hidden min-w-0 xl:block">
        <p className="truncate text-sm font-semibold text-foreground">{row.court ?? "—"}</p>
        {booking.qrCode && status !== "cancelled" ? (
          <p
            className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground"
            title={booking.qrCode}
          >
            QR {booking.qrCode.slice(-8)}
          </p>
        ) : (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {status === "cancelled" ? "Booking cancelled" : "No QR pass"}
          </p>
        )}
      </div>

      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 md:col-span-1 md:justify-end md:gap-3 md:border-t-0 md:pt-0">
        <StatusMark status={status} />
        <BookingActions
          row={row}
          isPartner={model.isPartner}
          canCancel={model.canCancel}
          cancelLabel="icon"
          profile="icon"
        />
      </div>
    </article>
  );
}

export function BookingsSheetVariant({ model }: { model: BookingsModel }) {
  const { rows, summary, loading, dateISO, today, actions, filters, activeChips, sort, totalCount } =
    model;
  const activeFilterCount = filters.filter((section) => section.value !== "all").length;
  const grouped = sort === "time-asc" || sort === "time-desc";
  const groups = grouped
    ? groupByPeriod(rows)
    : rows.length > 0
      ? [{ period: null as DayPeriod | null, rows }]
      : [];

  const cells = [
    {
      key: "total",
      label: "Sessions booked",
      value: summary.total,
      dot: null as string | null,
      labelClass: "text-muted-foreground",
      pulse: false,
    },
    {
      key: "upcoming",
      label: "Upcoming",
      value: summary.upcoming,
      dot: STATUS_META.upcoming.dot,
      labelClass: "text-muted-foreground",
      pulse: false,
    },
    {
      key: "in-facility",
      label: "In facility",
      value: summary.inFacility,
      dot: STATUS_META["in-gym"].dot,
      labelClass: summary.inFacility > 0 ? "text-[var(--success)]" : "text-muted-foreground",
      pulse: summary.inFacility > 0,
    },
    {
      key: "completed",
      label: "Completed",
      value: summary.completed,
      dot: STATUS_META.completed.dot,
      labelClass: "text-muted-foreground",
      pulse: false,
    },
    {
      key: "cancelled",
      label: "Cancelled",
      value: summary.cancelled,
      dot: STATUS_META.cancelled.dot,
      labelClass: summary.cancelled > 0 ? "text-destructive" : "text-muted-foreground",
      pulse: false,
    },
  ];

  return (
    <section
      aria-label="Day sheet"
      className="relative selection:bg-primary/30 selection:text-foreground"
    >
      <LoadingIndicator active={loading} />
      <div
        aria-busy={loading}
        className={cn(
          "overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)] transition-opacity duration-200",
          loading && "opacity-60",
        )}
      >
        <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-5">
          {cells.map((cell, index) => (
            <div
              key={cell.key}
              className={cn(
                "min-w-0 bg-card px-4 py-4 sm:px-5",
                index === cells.length - 1 && "col-span-2 sm:col-span-1",
              )}
            >
              <dt
                className={cn(
                  "flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em]",
                  cell.labelClass,
                )}
              >
                {cell.dot && (
                  <span
                    aria-hidden
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      cell.dot,
                      cell.pulse && "motion-safe:animate-pulse",
                    )}
                  />
                )}
                {cell.label}
              </dt>
              <dd className="arena-numeral mt-1.5 text-[32px] font-semibold leading-none tabular-nums text-foreground sm:text-[34px]">
                {formatNumber(cell.value)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-border px-4 py-3">
          <DayStepper dateISO={dateISO} today={today} buildHref={actions.buildHref} />
          {dateISO !== today && (
            <Link
              href={actions.buildHref({ date: undefined })}
              className="inline-flex h-9 items-center rounded-lg px-2 text-xs font-bold text-muted-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary"
            >
              Jump to today
            </Link>
          )}
          <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:flex-1 sm:justify-end">
            <BookingsSearch
              value={model.q}
              onCommit={actions.setSearch}
              className="w-full sm:w-52 xl:w-64"
            />
            <div className="hidden md:block">
              <SortMenu value={sort} onChange={actions.setSort} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-border bg-background/40 px-3 py-2 sm:px-4">
          <div className="hidden flex-wrap items-center gap-0.5 md:flex">
            {filters.map((section, index) => (
              <Fragment key={section.key}>
                {index > 0 && <span aria-hidden className="mx-1 h-5 w-px bg-border" />}
                <InlineFilterMenu section={section} onSelect={actions.setFilter} />
              </Fragment>
            ))}
          </div>

          <div className="flex w-full items-center gap-2 md:hidden">
            <FilterMenu
              sections={filters}
              activeCount={activeFilterCount}
              onSelect={actions.setFilter}
              onClear={actions.clearFilters}
              className="flex-1 justify-center"
            />
            <SortMenu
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
            Showing{" "}
            <span className="font-bold tabular-nums text-foreground">{rows.length}</span> of{" "}
            <span className="tabular-nums">{totalCount}</span> sessions
          </p>
        </div>

        {activeChips.length > 0 && (
          <div className="border-t border-border/70 px-4 py-2.5">
            <ActiveFilters
              chips={activeChips}
              onRemove={actions.removeChip}
              onClear={actions.clearAll}
            />
          </div>
        )}

        {rows.length === 0 ? (
          <div className="flex flex-col items-center border-t border-border px-6 py-16 text-center">
            <CalendarClock className="size-7 text-muted-foreground/60" strokeWidth={1.75} />
            <h3 className="arena-display mt-3 text-[26px] font-semibold text-foreground">
              No sessions on the sheet
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {model.hasActiveFilters
                ? "No bookings match the current search and filters. Widen them to see the rest of the day."
                : "Sessions booked by members in the app will line up here in time order."}
            </p>
            {model.hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={actions.clearAll}
              >
                Clear filters &amp; search
              </Button>
            )}
          </div>
        ) : (
          <div className="border-t border-border">
            <div className={HEAD_GRID}>
              <span>Time</span>
              <span>Session</span>
              <span className="hidden xl:block">Activity</span>
              <span className="hidden xl:block">Court</span>
              <span className="flex items-center justify-between gap-3">
                <span>Status</span>
                <span>Actions</span>
              </span>
            </div>

            {groups.map((group, index) => (
              <div key={group.period ?? `flat-${index}`}>
                {group.period && (
                  <PeriodBand
                    period={group.period}
                    count={group.rows.length}
                  />
                )}
                {group.rows.map((row) => (
                  <SheetRow key={row.booking.id} row={row} model={model} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
