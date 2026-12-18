"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelRight,
  RotateCcw,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatINR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  MEMBER_SORT_OPTIONS,
  MEMBER_VIEW_OPTIONS,
  STATE_META,
  pageItems,
} from "./utils";
import type {
  MemberActiveChip,
  MemberChipKey,
  MemberFilterKey,
  MemberFilterSectionDef,
  MemberSort,
  MemberState,
  MemberStatusCounts,
  MemberStatusFilter,
  MembersOverview,
  MembersView,
} from "./types";

const VIEW_ICONS: Record<MembersView, LucideIcon> = {
  ledger: Rows3,
  desk: PanelRight,
};

export function MembersLoadingBar({ active, label = "Refreshing members" }: { active: boolean; label?: string }) {
  if (!active) return null;
  return (
    <div
      role="progressbar"
      aria-label={label}
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden"
    >
      <div className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-pulse" />
    </div>
  );
}

export function MembersInitials({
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
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-[12px] font-extrabold tracking-[0.02em] text-secondary-foreground",
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}

export function MemberStatusMark({
  state,
  className,
}: {
  state: MemberState;
  className?: string;
}) {
  const meta = STATE_META[state];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.12em]",
        meta.text,
        className,
      )}
    >
      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function PassStateMark({ active, className }: { active: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.12em]",
        active ? "text-[var(--success)]" : "text-muted-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          active ? "bg-[var(--success)]" : "bg-muted-foreground/50",
        )}
      />
      {active ? "Active" : "Expired"}
    </span>
  );
}

export function MembersSearch({
  value,
  onCommit,
  className,
  placeholder = "Name, phone or email…",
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
        aria-label="Search members"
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

const STATUS_SEGMENTS: { value: MemberStatusFilter | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "expired", label: "No active" },
];

export function MembersStatusSegment({
  value,
  counts,
  onChange,
  className,
}: {
  value: MemberStatusFilter | "all";
  counts: MemberStatusCounts;
  onChange: (status: MemberStatusFilter | undefined) => void;
  className?: string;
}) {
  const countsByValue: Record<string, number> = {
    all: counts.all,
    active: counts.active,
    expired: counts.noActive,
  };

  return (
    <div
      role="group"
      aria-label="Filter by pass status"
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-0.5 rounded-lg border border-border bg-background/70 p-0.5",
        className,
      )}
    >
      {STATUS_SEGMENTS.map((segment) => {
        const selected = value === segment.value;
        return (
          <button
            key={segment.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(segment.value === "all" ? undefined : (segment.value as MemberStatusFilter))}
            className={cn(
              "inline-flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 text-[11px] font-bold transition-colors sm:flex-none sm:px-2.5 sm:text-xs",
              selected
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <span>{segment.label}</span>
            <span
              className={cn(
                "text-[10px] font-extrabold tabular-nums",
                selected ? "text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {formatNumber(countsByValue[segment.value] ?? 0)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function MembersExpiringToggle({
  active,
  count,
  onChange,
  className,
}: {
  active: boolean;
  count: number;
  onChange: (next: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title="Show members whose active pass ends in the next 7 days"
      onClick={() => onChange(!active)}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        active
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "border-border bg-card text-foreground hover:bg-accent",
        className,
      )}
    >
      <CalendarClock
        aria-hidden
        className={cn(
          "size-3.5 shrink-0",
          active ? "text-primary-foreground" : "text-muted-foreground",
        )}
      />
      <span className="whitespace-nowrap">Expiring this week</span>
      <span
        className={cn(
          "inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10px] font-extrabold tabular-nums",
          active
            ? "bg-primary-foreground/20 text-primary-foreground"
            : "bg-secondary text-muted-foreground",
        )}
      >
        {formatNumber(count)}
      </span>
    </button>
  );
}

function FilterSectionList({
  section,
  onSelect,
}: {
  section: MemberFilterSectionDef;
  onSelect: (key: MemberFilterKey, value: string) => void;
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

export function MembersFilterPanel({
  sections,
  onSelect,
  onClear,
  activeCount,
  showClear = true,
  className,
}: {
  sections: MemberFilterSectionDef[];
  onSelect: (key: MemberFilterKey, value: string) => void;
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

export function MemberInlineFilterMenu({
  section,
  onSelect,
}: {
  section: MemberFilterSectionDef;
  onSelect: (key: MemberFilterKey, value: string) => void;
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
        <MembersFilterPanel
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

export function MemberFilterMenu({
  sections,
  activeCount,
  onSelect,
  onClear,
  className,
}: {
  sections: MemberFilterSectionDef[];
  activeCount: number;
  onSelect: (key: MemberFilterKey, value: string) => void;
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
        <MembersFilterPanel
          sections={sections}
          activeCount={activeCount}
          onSelect={(key, value) => {
            onSelect(key, value);
            setOpen(false);
          }}
          onClear={() => {
            onClear();
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export function MemberSortMenu({
  value,
  onChange,
  className,
  align = "end",
}: {
  value: MemberSort;
  onChange: (sort: MemberSort) => void;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  const current = MEMBER_SORT_OPTIONS.find((option) => option.value === value) ?? MEMBER_SORT_OPTIONS[0];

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
          Sort members
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            const match = MEMBER_SORT_OPTIONS.find((option) => option.value === next);
            if (match) onChange(match.value);
          }}
        >
          {MEMBER_SORT_OPTIONS.map((option) => (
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

export function MembersActiveFilters({
  chips,
  onRemove,
  onClear,
  className,
}: {
  chips: MemberActiveChip[];
  onRemove: (key: MemberChipKey) => void;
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
          <span className="max-w-[170px] truncate font-bold">{chip.value}</span>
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

export function MembersSwitcher({
  view,
  buildHref,
  className,
}: {
  view: MembersView;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  className?: string;
}) {
  return (
    <nav
      aria-label="Members page layout"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-[0_8px_24px_-20px_rgba(0,0,0,0.5)]",
        className,
      )}
    >
      {MEMBER_VIEW_OPTIONS.map((option) => {
        const active = option.value === view;
        const Icon = VIEW_ICONS[option.value];
        return (
          <Link
            key={option.value}
            href={buildHref({ view: option.value === "ledger" ? undefined : option.value })}
            aria-label={option.label}
            aria-current={active ? "page" : undefined}
            title={option.hint}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            <Icon className="size-3.5 shrink-0" />
            <span className="hidden sm:inline">{option.label}</span>
            <span className="sm:hidden">{option.short}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function RosterSummaryStrip({ overview }: { overview: MembersOverview }) {
  const cells = [
    {
      key: "members",
      label: "Members",
      value: formatNumber(overview.totalMembers),
      dot: null as string | null,
      labelClass: "text-muted-foreground",
      valueClass: "text-foreground",
    },
    {
      key: "active",
      label: "Active pass",
      value: formatNumber(overview.activeMembers),
      dot: STATE_META.active.dot,
      labelClass: "text-muted-foreground",
      valueClass: "text-foreground",
    },
    {
      key: "inactive",
      label: "No active",
      value: formatNumber(overview.noActiveMembers),
      dot: "bg-muted-foreground/55",
      labelClass: "text-muted-foreground",
      valueClass: "text-foreground",
    },
    {
      key: "credits",
      label: "Active credits",
      value: formatNumber(overview.creditsLeft),
      dot: null as string | null,
      labelClass: "text-muted-foreground",
      valueClass: "text-foreground",
    },
    {
      key: "dues",
      label: "Outstanding",
      value: formatINR(overview.outstandingDues),
      dot: overview.outstandingDues > 0 ? "bg-gold" : null,
      labelClass: "text-muted-foreground",
      valueClass: overview.outstandingDues > 0 ? "text-gold" : "text-foreground",
    },
  ];

  return (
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
              <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", cell.dot)} />
            )}
            {cell.label}
          </dt>
          <dd
            className={cn(
              "arena-numeral mt-1.5 text-[30px] font-semibold leading-none tabular-nums sm:text-[34px]",
              cell.valueClass,
            )}
          >
            {cell.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PageStepLink({
  href,
  enabled,
  label,
  children,
}: {
  href: string;
  enabled: boolean;
  label: string;
  children: ReactNode;
}) {
  const base =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors";
  if (!enabled) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        title={label}
        className={cn(base, "cursor-not-allowed border-border/60 bg-transparent text-muted-foreground/35")}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={cn(base, "border-border bg-card text-foreground hover:bg-accent")}
    >
      {children}
    </Link>
  );
}

export function MembersPagination({
  page,
  totalPages,
  totalDocs,
  pageSize,
  buildHref,
  compact = false,
  className,
}: {
  page: number;
  totalPages: number;
  totalDocs: number;
  pageSize: number;
  buildHref: (patch?: Record<string, string | undefined>) => string;
  compact?: boolean;
  className?: string;
}) {
  const from = totalDocs === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalDocs);
  const prevHref = buildHref({ page: page - 1 <= 1 ? undefined : String(page - 1) });
  const nextHref = buildHref({ page: String(page + 1) });

  const info = (
    <p className="text-xs text-muted-foreground">
      Showing{" "}
      <span className="font-bold tabular-nums text-foreground">
        {formatNumber(from)}–{formatNumber(to)}
      </span>{" "}
      of <span className="tabular-nums">{formatNumber(totalDocs)}</span> members
    </p>
  );

  if (compact) {
    return (
      <div className={cn("flex items-center justify-between gap-2", className)}>
        {info}
        <nav aria-label="Member pages" className="flex shrink-0 items-center gap-1">
          <PageStepLink href={prevHref} enabled={page > 1} label="Previous page">
            <ChevronLeft className="size-4" />
          </PageStepLink>
          <span className="min-w-[74px] text-center text-xs text-muted-foreground">
            Page <span className="font-bold tabular-nums text-foreground">{page}</span> of{" "}
            <span className="tabular-nums">{totalPages}</span>
          </span>
          <PageStepLink href={nextHref} enabled={page < totalPages} label="Next page">
            <ChevronRight className="size-4" />
          </PageStepLink>
        </nav>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      {info}
      <nav aria-label="Member pages" className="flex flex-wrap items-center gap-1">
        <PageStepLink href={prevHref} enabled={page > 1} label="Previous page">
          <ChevronLeft className="size-4" />
        </PageStepLink>
        {pageItems(page, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden
              className="inline-flex h-8 w-6 items-center justify-center text-xs text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Link
              key={item}
              href={buildHref({ page: item === 1 ? undefined : String(item) })}
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-bold tabular-nums transition-colors",
                item === page
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent",
              )}
            >
              {item}
            </Link>
          ),
        )}
        <PageStepLink href={nextHref} enabled={page < totalPages} label="Next page">
          <ChevronRight className="size-4" />
        </PageStepLink>
      </nav>
    </div>
  );
}

export function MembersEmpty({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-16 text-center", className)}>
      <Icon className="size-7 text-muted-foreground/60" strokeWidth={1.75} />
      <h3 className="arena-display mt-3 text-[26px] font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
