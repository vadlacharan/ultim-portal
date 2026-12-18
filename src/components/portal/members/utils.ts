import { formatDate } from "@/lib/format";
import type {
  MemberPassSummary,
  MemberRow,
  MemberSort,
  MemberState,
  MembersView,
} from "./types";

export const MEMBER_STATE_ORDER: MemberState[] = ["active", "lapsed", "none"];

export const STATE_META: Record<
  MemberState,
  {
    /** Filter chip and column wording. */
    label: string;
    /** Short wording for segmented controls. */
    segment: string;
    text: string;
    dot: string;
    soft: string;
  }
> = {
  active: {
    label: "Active pass",
    segment: "Active",
    text: "text-[var(--success)]",
    dot: "bg-[var(--success)]",
    soft: "bg-[var(--success)]/10",
  },
  lapsed: {
    label: "No active pass",
    segment: "No active",
    text: "text-muted-foreground",
    dot: "bg-muted-foreground/55",
    soft: "bg-muted",
  },
  none: {
    label: "No pass yet",
    segment: "No active",
    text: "text-muted-foreground",
    dot: "bg-transparent ring-1 ring-inset ring-muted-foreground/60",
    soft: "bg-muted",
  },
};

export const MEMBER_SORT_OPTIONS: {
  value: MemberSort;
  label: string;
  short: string;
  hint: string;
  apiSort: string;
}[] = [
  {
    value: "recent",
    label: "Newest first",
    short: "Newest first",
    hint: "Recently added members at the top",
    apiSort: "-createdAt",
  },
  {
    value: "oldest",
    label: "Oldest first",
    short: "Oldest first",
    hint: "Longest-standing members first",
    apiSort: "createdAt",
  },
  {
    value: "name-asc",
    label: "Name A–Z",
    short: "Name A–Z",
    hint: "Alphabetical by member name",
    apiSort: "fullName",
  },
  {
    value: "name-desc",
    label: "Name Z–A",
    short: "Name Z–A",
    hint: "Reverse alphabetical",
    apiSort: "-fullName",
  },
];

export const MEMBER_VIEW_OPTIONS: {
  value: MembersView;
  label: string;
  short: string;
  hint: string;
}[] = [
  {
    value: "ledger",
    label: "Roster ledger",
    short: "Ledger",
    hint: "Full-width roster grouped by pass state",
  },
  {
    value: "desk",
    label: "Member desk",
    short: "Desk",
    hint: "Split directory with one member file open",
  },
];

const SORT_VALUES = new Set<MemberSort>(MEMBER_SORT_OPTIONS.map((option) => option.value));
const VIEW_VALUES = new Set<MembersView>(MEMBER_VIEW_OPTIONS.map((option) => option.value));

export function parseMemberSort(value?: string | null): MemberSort {
  return value && SORT_VALUES.has(value as MemberSort) ? (value as MemberSort) : "recent";
}

export function parseMembersView(value?: string | null): MembersView {
  return value && VIEW_VALUES.has(value as MembersView) ? (value as MembersView) : "ledger";
}

export function apiSortFor(sort: MemberSort): string {
  return MEMBER_SORT_OPTIONS.find((option) => option.value === sort)?.apiSort ?? "-createdAt";
}

/** Days ahead that count as "expiring this week". */
export const EXPIRING_WINDOW_DAYS = 7;

/** Whole days remaining until an ISO timestamp, rounded up. Null when unparseable. */
export function daysUntil(value?: string | null, nowMs = Date.now()): number | null {
  if (!value) return null;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return null;
  return Math.ceil((time - nowMs) / 86_400_000);
}

/** True while an ISO timestamp is still in the future and within the next 7 days. */
export function isExpiringSoon(
  value: string | null | undefined,
  nowMs = Date.now(),
  windowDays = EXPIRING_WINDOW_DAYS,
): boolean {
  if (!value) return false;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return false;
  return time >= nowMs && time - nowMs <= windowDays * 86_400_000;
}

/**
 * How an active pass should be described in a roster row: the calendar end
 * date, plus a countdown once renewal is within a fortnight.
 */
export function activeExpiryCopy(
  pass: MemberPassSummary | null,
  nowMs = Date.now(),
): { text: string; urgent: boolean } {
  if (!pass || !pass.endDate) return { text: "Active pass", urgent: false };
  const days = daysUntil(pass.endDate, nowMs);
  if (days === null) return { text: "Active pass", urgent: false };
  if (days <= 0) return { text: "Ends today", urgent: true };
  const dateLabel = formatDate(pass.endDate);
  if (days <= 14) {
    return {
      text: `Ends ${dateLabel} · ${days} ${days === 1 ? "day" : "days"} left`,
      urgent: days <= 7,
    };
  }
  return { text: `Ends ${dateLabel}`, urgent: false };
}

export function lapsedExpiryCopy(pass: MemberPassSummary | null): string {
  if (!pass) return "No pass on file";
  if (!pass.endDate) return "No longer active";
  return `Ended ${formatDate(pass.endDate)}`;
}

export function passPeriodLabel(pass: MemberPassSummary): string {
  const start = pass.startDate ? formatDate(pass.startDate) : "—";
  const end = pass.endDate ? formatDate(pass.endDate) : "—";
  return `${start} → ${end}`;
}

/** Partitions rows into active → lapsed → no pass bands, preserving sort inside each. */
export function partitionRowsByState(
  rows: MemberRow[],
): { state: MemberState; rows: MemberRow[] }[] {
  return MEMBER_STATE_ORDER.map((state) => ({
    state,
    rows: rows.filter((row) => row.state === state),
  })).filter((group) => group.rows.length > 0);
}

export function pageItems(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  if (page <= 4) return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  if (page >= totalPages - 3) {
    return [1, "ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", totalPages];
}
