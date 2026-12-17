"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  PanelLeft,
  RotateCcw,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  SORT_OPTIONS,
  STATUS_META,
  VIEW_OPTIONS,
  parseSort,
  prettyDate,
  shiftDate,
  shortDateLabel,
} from "./utils";
import type {
  ActiveChip,
  ActiveChipKey,
  BookingStatus,
  BookingsView,
  FilterKey,
  FilterSectionDef,
  SortKey,
} from "./types";

const VIEW_ICONS: Record<BookingsView, LucideIcon> = {
  sheet: Rows3,
  desk: PanelLeft,
  board: Columns3,
};

export function LoadingIndicator({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div
      role="progressbar"
      aria-label="Refreshing bookings"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden"
    >
      <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
    </div>
  );
}

export function StatusMark({
  status,
  className,
  pulse = true,
}: {
  status: BookingStatus;
  className?: string;
  pulse?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.12em]",
        meta.text,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          meta.dot,
          pulse && status === "in-gym" && "motion-safe:animate-pulse",
        )}
      />
      {meta.label}
    </span>
  );
}

export function InitialsMark({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-[11px] font-extrabold tracking-[0.02em] text-secondary-foreground",
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}

export function DateJumpButton({
  value,
  max,
  buildHref,
  className,
  children,
  align = "start",
}: {
  value: string;
  max: string;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  className?: string;
  children: ReactNode;
  align?: "start" | "center" | "end";
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const yesterday = shiftDate(max, -1);

  const handleInput = (next: string) => {
    if (!next || next > max) return;
    setOpen(false);
    router.replace(buildHref({ date: next === max ? undefined : next }), { scroll: false });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={className}>
          {children}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        sideOffset={8}
        collisionPadding={8}
        className="max-h-(--radix-popover-content-available-height) w-[min(288px,calc(100vw-2rem))] gap-0 overflow-y-auto rounded-xl border border-border bg-popover p-0 shadow-xl"
      >
        <div className="border-b border-border px-3.5 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
            Jump to a date
          </p>
          <p className="mt-1 text-sm font-bold text-foreground">{shortDateLabel(value)}</p>
        </div>
        <div className="space-y-3 p-3.5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Pick any past day or today
            </span>
            <input
              type="date"
              value={value}
              max={max}
              onChange={(event) => handleInput(event.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-base font-medium text-foreground caret-primary outline-none transition-colors [color-scheme:light] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 dark:[color-scheme:dark] sm:text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Today", date: max },
              { label: "Yesterday", date: yesterday },
            ].map((item) => {
              const active = value === item.date;
              return (
                <Link
                  key={item.label}
                  href={buildHref({ date: item.date === max ? undefined : item.date })}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex flex-col rounded-lg border px-3 py-2 text-left transition-colors",
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background hover:border-primary/40 hover:bg-accent",
                  )}
                >
                  <span className="text-xs font-bold text-foreground">{item.label}</span>
                  <span className="mt-0.5 text-[11px] text-muted-foreground">
                    {shortDateLabel(item.date)}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DayStepper({
  dateISO,
  today,
  buildHref,
  className,
}: {
  dateISO: string;
  today: string;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  className?: string;
}) {
  const relative = prettyDate(dateISO);
  const short = shortDateLabel(dateISO);
  const canGoNext = dateISO < today;

  return (
    <div
      className={cn(
        "inline-flex h-9 shrink-0 items-stretch overflow-hidden rounded-lg border border-border bg-card",
        className,
      )}
    >
      <Link
        href={buildHref({ date: shiftDate(dateISO, -1) })}
        aria-label="Previous day"
        title="Previous day"
        className="flex w-9 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <ChevronLeft className="size-4" />
      </Link>
      <DateJumpButton
        value={dateISO}
        max={today}
        buildHref={buildHref}
        className="flex items-center gap-1.5 border-x border-border px-2.5 text-xs font-bold text-foreground transition-colors hover:bg-accent sm:gap-2 sm:px-3"
      >
        <CalendarDays className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="whitespace-nowrap">{relative}</span>
        {relative !== short && (
          <span className="hidden whitespace-nowrap text-[11px] font-medium text-muted-foreground sm:inline">
            {short}
          </span>
        )}
        <ChevronDown className="size-3 shrink-0 text-muted-foreground/70" />
      </DateJumpButton>
      {canGoNext ? (
        <Link
          href={buildHref({ date: shiftDate(dateISO, 1) })}
          aria-label="Next day"
          title="Next day"
          className="flex w-9 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <button
          type="button"
          disabled
          aria-label="Next day unavailable"
          className="flex w-9 cursor-not-allowed items-center justify-center text-muted-foreground/30"
        >
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  );
}

export function BookingsSearch({
  value,
  onCommit,
  className,
  placeholder = "Name, court or QR…",
}: {
  value: string;
  onCommit: (query: string) => void;
  className?: string;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);

  // Keep the field in step when the URL changes from outside (filters, back/forward).
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value);
  }

  useEffect(() => {
    const next = draft.trim();
    if (next === value) return;
    const timer = window.setTimeout(() => onCommit(next), 320);
    return () => window.clearTimeout(timer);
  }, [draft, onCommit, value]);

  return (
    <div className={cn("relative min-w-0", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        aria-label="Search bookings"
        maxLength={80}
        autoComplete="off"
        spellCheck={false}
        className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-8 text-base font-medium text-foreground caret-primary outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      {draft && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setDraft("");
            onCommit("");
          }}
          className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function FilterSectionList({
  section,
  onSelect,
}: {
  section: FilterSectionDef;
  onSelect: (key: FilterKey, value: string) => void;
}) {
  const active = section.value !== "all";
  return (
    <div>
      <div className="flex items-center gap-2 px-3.5 pb-1.5 pt-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
        <section.icon aria-hidden className="size-3.5" />
        <span>{section.label}</span>
        {active && (
          <span className="ml-auto text-[10px] font-bold normal-case tracking-normal text-muted-foreground">
            1 selected
          </span>
        )}
      </div>
      <div role="group" aria-label={section.label} className="space-y-0.5 px-1.5 pb-2">
        {section.options.map((option) => {
          const selected = option.value === section.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(section.key, option.value)}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:bg-accent",
                selected
                  ? "bg-primary/10 font-bold text-foreground"
                  : "text-foreground/85 hover:bg-accent hover:text-foreground",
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
              <span
                aria-hidden
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center",
                  selected ? "text-primary" : "text-transparent",
                )}
              >
                <Check className="size-3.5" strokeWidth={3} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FilterPanel({
  sections,
  onSelect,
  onClear,
  activeCount,
  showClear = true,
  className,
}: {
  sections: FilterSectionDef[];
  onSelect: (key: FilterKey, value: string) => void;
  onClear: () => void;
  activeCount: number;
  showClear?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("py-0.5", className)}>
      {sections.map((section, index) => (
        <div key={section.key} className={cn(index > 0 && "border-t border-border/80")}>
          <FilterSectionList section={section} onSelect={onSelect} />
        </div>
      ))}
      {showClear && activeCount > 0 && (
        <div className="border-t border-border p-2">
          <button
            type="button"
            onClick={onClear}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

export function InlineFilterMenu({
  section,
  onSelect,
}: {
  section: FilterSectionDef;
  onSelect: (key: FilterKey, value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const active = section.value !== "all";
  const selected =
    section.options.find((option) => option.value === section.value) ?? section.options[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "group inline-flex h-8 max-w-[220px] items-center gap-1.5 rounded-lg px-2 text-xs transition-colors hover:bg-accent aria-expanded:bg-accent",
            active && "bg-primary/10",
          )}
        >
          <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
            {section.label}
          </span>
          <span className="truncate font-bold text-foreground">{selected?.label ?? "All"}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        collisionPadding={8}
        className="max-h-(--radix-popover-content-available-height) w-[min(272px,calc(100vw-2rem))] gap-0 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-0 shadow-xl"
      >
        <FilterPanel
          sections={[section]}
          activeCount={active ? 1 : 0}
          showClear={false}
          onClear={() => undefined}
          onSelect={(key, value) => {
            onSelect(key, value);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function FilterMenu({
  sections,
  activeCount,
  onSelect,
  onClear,
  className,
}: {
  sections: FilterSectionDef[];
  activeCount: number;
  onSelect: (key: FilterKey, value: string) => void;
  onClear: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "group inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-bold text-foreground transition-colors hover:bg-accent aria-expanded:border-primary/50 aria-expanded:bg-accent",
            activeCount > 0 && "border-primary/40",
            className,
          )}
        >
          <SlidersHorizontal className="size-3.5 shrink-0 text-muted-foreground" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-primary px-1.5 text-[10px] font-extrabold text-primary-foreground">
              {activeCount}
            </span>
          )}
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionPadding={8}
        className="max-h-(--radix-popover-content-available-height) w-[min(340px,calc(100vw-2rem))] gap-0 overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-0 shadow-xl"
      >
        <FilterPanel
          sections={sections}
          activeCount={activeCount}
          onSelect={onSelect}
          onClear={onClear}
        />
      </PopoverContent>
    </Popover>
  );
}

export function SortMenu({
  value,
  onChange,
  className,
  align = "end",
}: {
  value: SortKey;
  onChange: (sort: SortKey) => void;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  const current = SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "group inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs text-foreground transition-colors hover:bg-accent aria-expanded:border-primary/50 aria-expanded:bg-accent",
            className,
          )}
        >
          <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="hidden text-muted-foreground sm:inline">Sort</span>
          <span className="font-bold">{current.short}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className="w-72 rounded-xl border border-border bg-popover p-1.5 shadow-xl"
      >
        <DropdownMenuLabel className="px-2 pb-1.5 pt-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
          Sort sessions
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onChange(parseSort(next))}
        >
          {SORT_OPTIONS.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              className="rounded-lg py-2 pl-2.5 pr-8 text-sm focus:bg-accent"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold leading-tight">{option.label}</span>
                <span className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
                  {option.hint}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ActiveFilters({
  chips,
  onRemove,
  onClear,
  className,
}: {
  chips: ActiveChip[];
  onRemove: (key: ActiveChipKey) => void;
  onClear: () => void;
  className?: string;
}) {
  if (chips.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
        Filtered by
      </span>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-lg border border-border bg-background pl-2.5 pr-1 text-xs text-foreground"
        >
          <span className="shrink-0 font-medium text-muted-foreground">{chip.label}:</span>
          <span className="max-w-[150px] truncate font-bold">{chip.value}</span>
          <button
            type="button"
            aria-label={`Remove ${chip.label} filter`}
            onClick={() => onRemove(chip.key)}
            className="ml-0.5 flex size-5 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="ml-0.5 text-xs font-bold text-foreground underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-primary"
      >
        Clear all
      </button>
    </div>
  );
}

export function BookingsSwitcher({
  view,
  buildHref,
  className,
}: {
  view: BookingsView;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  className?: string;
}) {
  return (
    <nav
      aria-label="Bookings page layout"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-[0_8px_24px_-20px_rgba(0,0,0,0.5)]",
        className,
      )}
    >
      {VIEW_OPTIONS.map((option) => {
        const active = option.value === view;
        const Icon = VIEW_ICONS[option.value];
        return (
          <Link
            key={option.value}
            href={buildHref({ view: option.value === "sheet" ? undefined : option.value })}
            aria-label={option.label}
            aria-current={active ? "page" : undefined}
            title={option.hint}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors md:h-8",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="hidden md:inline">{option.label}</span>
            <span className="md:hidden">{option.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}
