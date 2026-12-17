"use client";

import Link from "next/link";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SearchX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookingActions } from "./booking-actions";
import {
  ActiveFilters,
  BookingsSearch,
  DateJumpButton,
  FilterMenu,
  InitialsMark,
  LoadingIndicator,
  SortMenu,
  StatusMark,
} from "./controls";
import { dateBits, prettyDate, shiftDate } from "./utils";
import type { BookingsModel, BookingRow, FilterSectionDef } from "./types";

function DatePlate({
  dateISO,
  today,
  buildHref,
  standalone = false,
}: {
  dateISO: string;
  today: string;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  standalone?: boolean;
}) {
  const bits = dateBits(dateISO);
  const canGoNext = dateISO < today;
  const navClass =
    "flex size-8 items-center justify-center rounded-lg bg-primary-foreground/10 text-primary-foreground transition-colors hover:bg-primary-foreground/20";

  return (
    <div
      className={cn(
        "bg-primary px-5 pb-4 pt-4 text-primary-foreground",
        standalone ? "rounded-[22px]" : "rounded-t-[22px]",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-[24px] font-semibold uppercase leading-none tracking-[0.03em]">
          {prettyDate(dateISO)}
        </p>
        <div className="flex items-center gap-1">
          <Link
            href={buildHref({ date: shiftDate(dateISO, -1) })}
            aria-label="Previous day"
            title="Previous day"
            className={navClass}
          >
            <ChevronLeft className="size-4" />
          </Link>
          {canGoNext ? (
            <Link
              href={buildHref({ date: shiftDate(dateISO, 1) })}
              aria-label="Next day"
              title="Next day"
              className={navClass}
            >
              <ChevronRight className="size-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-label="Next day unavailable"
              className={cn(navClass, "cursor-not-allowed opacity-40 hover:bg-primary-foreground/10")}
            >
              <ChevronRight className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="arena-numeral text-[66px] font-semibold leading-[0.78] tracking-[-0.01em]">
          {bits.day}
        </p>
        <div className="pb-0.5 text-right">
          <p className="font-display text-[23px] font-semibold uppercase leading-none tracking-[0.04em]">
            {bits.month}
          </p>
          <p className="mt-1 text-xs font-extrabold tracking-[0.1em] text-primary-foreground/80">
            {bits.year}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <DateJumpButton
          value={dateISO}
          max={today}
          buildHref={buildHref}
          className="inline-flex h-9 flex-1 items-center justify-between gap-2 rounded-lg bg-primary-foreground/10 px-3 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/20"
        >
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="size-3.5" />
            Pick a date
          </span>
          <ChevronDown className="size-3.5" />
        </DateJumpButton>
        {dateISO !== today && (
          <Link
            href={buildHref({ date: undefined })}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary-foreground px-3 text-xs font-extrabold text-primary transition-colors hover:bg-primary-foreground/90"
          >
            Today
          </Link>
        )}
      </div>
    </div>
  );
}

function RailFilterSection({
  section,
  onSelect,
}: {
  section: FilterSectionDef;
  onSelect: (key: FilterSectionDef["key"], value: string) => void;
}) {
  const active = section.value !== "all";
  const options = section.options.filter((option) => option.value !== "all");

  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-2.5 pb-0.5 pt-0.5">
        <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
          <section.icon aria-hidden className="size-3.5" />
          <span>{section.label}</span>
        </div>
        <button
          type="button"
          aria-pressed={!active}
          onClick={() => onSelect(section.key, "all")}
          className={cn(
            "rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.1em] transition-colors",
            active
              ? "text-muted-foreground hover:bg-accent hover:text-foreground"
              : "bg-primary/10 text-foreground",
          )}
        >
          All
        </button>
      </div>
      <div role="group" aria-label={section.label} className="space-y-0.5">
        {options.map((option) => {
          const selected = option.value === section.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(section.key, option.value)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:bg-accent",
                selected
                  ? "bg-primary/10 font-bold text-foreground"
                  : "text-foreground/80 hover:bg-accent hover:text-foreground",
              )}
            >
              <span className="min-w-0 flex-1 truncate">{option.label}</span>
              {typeof option.count === "number" && (
                <span
                  className={cn(
                    "shrink-0 text-xs tabular-nums",
                    selected ? "font-bold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {option.count}
                </span>
              )}
              {selected && <Check className="size-3.5 shrink-0 text-primary" strokeWidth={3} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ConsoleCard({ row, model }: { row: BookingRow; model: BookingsModel }) {
  const { member, status } = row;
  const timeTone = {
    upcoming: "bg-primary/10",
    "in-gym": "bg-[var(--success)]/10",
    completed: "bg-secondary/70",
    cancelled: "bg-muted",
  }[status];
  const contact =
    row.memberPhone ?? row.memberEmail ?? (row.qrCode ? `QR ${row.qrCode.slice(-8)}` : "No contact on file");

  return (
    <article
      className={cn(
        "rounded-[20px] border bg-card p-4 shadow-[0_14px_34px_-28px_rgba(0,0,0,0.55)] transition-colors sm:p-4",
        status === "in-gym"
          ? "border-[var(--success)]/40 bg-[var(--success)]/5"
          : status === "cancelled"
            ? "border-border/70 bg-card/60"
            : "border-border hover:border-primary/35",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          className={cn(
            "flex w-full shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 sm:w-[108px] sm:flex-col sm:items-start sm:justify-center sm:gap-1 sm:px-3 sm:py-3",
            timeTone,
          )}
        >
          <p className="arena-numeral flex items-baseline gap-1 whitespace-nowrap leading-none">
            <span
              className={cn(
                "text-[30px] font-semibold sm:text-[32px]",
                row.isAllDay && "text-[24px] uppercase sm:text-[25px]",
                status === "cancelled" && "text-foreground/65 line-through",
              )}
            >
              {row.timePrimary}
            </span>
            {row.timeSuffix && (
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-foreground/65">
                {row.timeSuffix}
              </span>
            )}
          </p>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-foreground/65">
            {row.durationLabel}
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3
              className={cn(
                "font-display text-[22px] font-semibold uppercase leading-none tracking-[0.025em] text-foreground",
                status === "cancelled" &&
                  "text-muted-foreground line-through decoration-muted-foreground/50",
              )}
            >
              {row.activityLabel}
            </h3>
            {row.court && (
              <>
                <span aria-hidden className="size-1 rounded-full bg-muted-foreground/40" />
                <span className="text-xs font-bold text-muted-foreground">{row.court}</span>
              </>
            )}
            <span aria-hidden className="size-1 rounded-full bg-muted-foreground/40" />
            <span className="text-xs font-semibold text-muted-foreground">
              {row.credits} {row.credits === 1 ? "credit" : "credits"}
            </span>
          </div>

          <div className="mt-2.5 flex min-w-0 items-center gap-2.5">
            <InitialsMark name={row.memberName} />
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
              <p className="mt-1 truncate text-xs text-muted-foreground">{contact}</p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:pt-0">
          <StatusMark status={status} />
          <BookingActions
            row={row}
            isPartner={model.isPartner}
            canCancel={model.canCancel}
            cancelLabel="text"
            profile="icon"
          />
        </div>
      </div>
    </article>
  );
}

export function BookingsConsoleVariant({ model }: { model: BookingsModel }) {
  const { rows, loading, dateISO, today, actions, filters, activeChips, sort, totalCount } = model;
  const activeFilterCount = filters.filter((section) => section.value !== "all").length;

  return (
    <section
      aria-label="Desk console"
      className="relative selection:bg-primary/30 selection:text-foreground"
    >
      <LoadingIndicator active={loading} />
      <div
        aria-busy={loading}
        className={cn(
          "grid items-start gap-5 transition-opacity duration-200 xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)]",
          loading && "opacity-60",
        )}
      >
        <aside className="hidden xl:sticky xl:top-24 xl:block">
          <div className="overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_24px_60px_-42px_rgba(0,0,0,0.55)] xl:max-h-[calc(100dvh-6.5rem)] xl:overflow-y-auto xl:overscroll-contain xl:[scrollbar-color:var(--border)_transparent] xl:[scrollbar-width:thin]">
            <DatePlate dateISO={dateISO} today={today} buildHref={actions.buildHref} />
            <div className="px-1.5 py-0.5">
              {filters.map((section, index) => (
                <div
                  key={section.key}
                  className={cn("px-1 py-1", index > 0 && "border-t border-border/80")}
                >
                  <RailFilterSection section={section} onSelect={actions.setFilter} />
                </div>
              ))}
            </div>
            {activeFilterCount > 0 && (
              <div className="border-t border-border p-1.5">
                <button
                  type="button"
                  onClick={actions.clearFilters}
                  className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                  Reset {activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"}
                </button>
              </div>
            )}
          </div>
        </aside>

        <div className="xl:hidden">
          <DatePlate
            dateISO={dateISO}
            today={today}
            buildHref={actions.buildHref}
            standalone
          />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <div className="mr-auto flex items-baseline gap-2">
              <h2 className="font-display text-[30px] font-semibold uppercase leading-none tracking-[0.02em] text-foreground">
                Sessions
              </h2>
              <span className="arena-numeral text-[24px] font-semibold leading-none tabular-nums text-foreground">
                {rows.length}
              </span>
              <span className="text-xs text-muted-foreground">of {totalCount}</span>
            </div>
            <div className="hidden items-center gap-2 xl:flex">
              <BookingsSearch
                value={model.q}
                onCommit={actions.setSearch}
                className="w-52 2xl:w-64"
              />
              <SortMenu value={sort} onChange={actions.setSort} />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 xl:hidden">
            <BookingsSearch
              value={model.q}
              onCommit={actions.setSearch}
              className="w-full sm:w-auto sm:flex-1"
            />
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

          {activeChips.length > 0 && (
            <ActiveFilters
              chips={activeChips}
              onRemove={actions.removeChip}
              onClear={actions.clearAll}
              className="mt-3"
            />
          )}

          {rows.length === 0 ? (
            <div className="mt-4 flex flex-col items-center rounded-[22px] border border-dashed border-border px-6 py-16 text-center">
              <SearchX className="size-7 text-muted-foreground/60" strokeWidth={1.75} />
              <h3 className="arena-display mt-3 text-[28px] font-semibold text-foreground">
                Queue is clear
              </h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                {model.hasActiveFilters
                  ? "No sessions match the current search and filters. Clear them to bring the full day back."
                  : "No sessions are booked for this day yet. New reservations from the member app will drop into this queue."}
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
            <div className="mt-4 space-y-3">
              {rows.map((row) => (
                <ConsoleCard key={row.booking.id} row={row} model={model} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
