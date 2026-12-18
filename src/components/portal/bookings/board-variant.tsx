"use client";

import Link from "next/link";
import { Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookingActions, hasRowActions } from "./booking-actions";
import {
  ActiveFilters,
  BookingsSearch,
  DayStepper,
  FilterMenu,
  InitialsMark,
  LoadingIndicator,
  SlotFilterRow,
  SortMenu,
} from "./controls";
import { STATUS_META, STATUS_ORDER } from "./utils";
import type { BookingRow, BookingStatus, BookingsModel } from "./types";

const LANE_EMPTY_COPY: Record<BookingStatus, string> = {
  upcoming: "Nothing waiting on the books.",
  "in-gym": "Nobody is on the floor right now.",
  completed: "No sessions wrapped yet.",
  cancelled: "No cancellations today.",
};

function BoardCard({ row, model }: { row: BookingRow; model: BookingsModel }) {
  const { member, status } = row;
  const contact =
    row.memberPhone ?? row.memberEmail ?? (row.qrCode ? `QR ${row.qrCode.slice(-8)}` : "No contact on file");
  const showActions = hasRowActions(row, model.isPartner);
  const settled = status === "completed" || status === "cancelled";

  return (
    <article
      className={cn(
        "rounded-[18px] border bg-card p-3.5 shadow-[0_12px_30px_-26px_rgba(0,0,0,0.5)] transition-colors",
        status === "in-gym"
          ? "border-[var(--success)]/40 bg-[var(--success)]/5"
          : status === "cancelled"
            ? "border-border/70 bg-card/70"
            : "border-border hover:border-primary/40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="arena-numeral flex items-baseline gap-1 whitespace-nowrap leading-none">
          <span
            className={cn(
              "text-[27px] font-semibold text-foreground",
              row.isAllDay && "text-[21px] uppercase",
              status === "cancelled" && "text-muted-foreground line-through",
            )}
          >
            {row.timePrimary}
          </span>
          {row.timeSuffix && (
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              {row.timeSuffix}
            </span>
          )}
        </p>
        <span className="whitespace-nowrap pt-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
          {row.durationLabel}
        </span>
      </div>

      <div className="mt-3 flex min-w-0 items-center gap-2.5">
        <InitialsMark name={row.memberName} className="size-7 text-[10px]" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold leading-tight text-foreground">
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
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{contact}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg bg-secondary/60 px-2.5 py-1.5 text-xs">
        <span
          className={cn(
            "truncate font-bold text-foreground",
            status === "cancelled" &&
              "text-muted-foreground line-through decoration-muted-foreground/50",
          )}
        >
          {row.activityLabel}
        </span>
        {row.court && (
          <>
            <span aria-hidden className="text-foreground/40">
              /
            </span>
            <span className="truncate font-medium text-foreground/65">{row.court}</span>
          </>
        )}
        <span className="ml-auto whitespace-nowrap text-[11px] font-bold tabular-nums text-foreground/65">
          {row.credits} {row.credits === 1 ? "credit" : "credits"}
        </span>
      </div>

      {showActions && (
        <div className="mt-3">
          <BookingActions
            row={row}
            isPartner={model.isPartner}
            canCancel={model.canCancel}
            cancelLabel="icon"
            profile={settled || (status === "in-gym" && !model.isPartner) ? "label" : "icon"}
            block
          />
        </div>
      )}
    </article>
  );
}

export function BookingsBoardVariant({ model }: { model: BookingsModel }) {
  const { rows, loading, dateISO, today, actions, filters, activeChips, slotOptions, sort } =
    model;
  const activeFilterCount = filters.filter((section) => section.value !== "all").length;
  const statusFilter = filters.find((section) => section.key === "status")?.value ?? "all";
  const singleLane = statusFilter !== "all";
  const lanes = singleLane
    ? STATUS_ORDER.filter((lane) => lane === statusFilter)
    : STATUS_ORDER;
  const totalVisible = rows.length;

  return (
    <section
      aria-label="Status board"
      className="relative selection:bg-primary/30 selection:text-foreground"
    >
      <LoadingIndicator active={loading} />
      <div className={cn("transition-opacity duration-200", loading && "opacity-60")} aria-busy={loading}>
        <div className="rounded-[22px] border border-border bg-card p-3 shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)] sm:p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <DayStepper dateISO={dateISO} today={today} buildHref={actions.buildHref} />
            {dateISO !== today && (
              <Link
                href={actions.buildHref({ date: undefined })}
                className="inline-flex h-9 items-center rounded-lg px-2 text-xs font-bold text-muted-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary"
              >
                Jump to today
              </Link>
            )}

            <div className="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:flex-1 sm:justify-end">
              <BookingsSearch
                value={model.q}
                onCommit={actions.setSearch}
                className="w-full sm:w-56 lg:w-60"
              />
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <FilterMenu
                  sections={filters}
                  activeCount={activeFilterCount}
                  onSelect={actions.setFilter}
                  onClear={actions.clearFilters}
                  className="flex-1 justify-center sm:flex-none"
                />
                <SortMenu
                  value={sort}
                  onChange={actions.setSort}
                  className="flex-1 justify-center sm:flex-none"
                />
              </div>
            </div>
          </div>

          {slotOptions.length > 0 && (
            <div className="mt-3 border-t border-border/70 pt-3">
              <SlotFilterRow
                slots={slotOptions}
                onToggle={actions.toggleSlot}
                onClear={actions.clearSlots}
              />
            </div>
          )}

          {activeChips.length > 0 && (
            <ActiveFilters
              chips={activeChips}
              onRemove={actions.removeChip}
              onClear={actions.clearAll}
              className="mt-3 border-t border-border/70 pt-3"
            />
          )}
        </div>

        {rows.length === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-[22px] border border-dashed border-border px-6 py-16 text-center">
            <Columns3 className="size-7 text-muted-foreground/60" strokeWidth={1.75} />
            <h3 className="arena-display mt-3 text-[28px] font-semibold text-foreground">
              Nothing on the board
            </h3>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {model.hasActiveFilters
                ? "No sessions fit this view. Clear the search and filters to bring the day back."
                : "No member bookings are scheduled for this day. New reservations from the app will appear in their status lane."}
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
          <div
            className={cn(
              "mt-5 grid gap-x-4 gap-y-3 md:gap-y-6",
              singleLane ? "grid-cols-1" : "md:grid-cols-2 xl:grid-cols-4",
            )}
          >
            {lanes.map((lane) => {
              const meta = STATUS_META[lane];
              const laneRows = rows.filter((row) => row.status === lane);
              const share = totalVisible > 0 ? Math.round((laneRows.length / totalVisible) * 100) : 0;

              return (
                <section key={lane} aria-label={`${meta.label} sessions`} className="min-w-0">
                  <header className="pb-3">
                    <div className="flex items-end justify-between gap-3">
                      <div className="flex items-center gap-2 pb-1.5">
                        <span
                          aria-hidden
                          className={cn(
                            "size-2 shrink-0 rounded-full",
                            meta.dot,
                            lane === "in-gym" && "motion-safe:animate-pulse",
                          )}
                        />
                        <h2
                          className={cn(
                            "font-display text-[25px] font-semibold uppercase leading-none tracking-[0.025em]",
                            lane === "cancelled" ? "text-muted-foreground" : "text-foreground",
                          )}
                        >
                          {meta.label}
                        </h2>
                      </div>
                      <span className="arena-numeral text-[32px] font-semibold leading-none tabular-nums text-foreground">
                        {laneRows.length}
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-border/80">
                      <div
                        className={cn("h-full rounded-full transition-[width] duration-300", meta.meter)}
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </header>

                  {laneRows.length === 0 ? (
                    <div className="rounded-[18px] border border-dashed border-border px-3 py-7 text-center text-xs leading-relaxed text-muted-foreground">
                      {LANE_EMPTY_COPY[lane]}
                    </div>
                  ) : (
                    <div
                      className={cn(
                        singleLane
                          ? "grid gap-3 md:grid-cols-2 xl:grid-cols-3"
                          : "space-y-3",
                      )}
                    >
                      {laneRows.map((row) => (
                        <BoardCard key={row.booking.id} row={row} model={model} />
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
