import type { BookingStatus, BookingsView, BookingRow, SortKey } from "./types";
import { istDateString } from "@/lib/dates";
import { formatTime12h, titleCase } from "@/lib/format";
import type { BookingDoc, PayloadUser } from "@/lib/api";

export const GYM_ALL_DAY = "GYM_ALL_DAY";

export const STATUS_ORDER: BookingStatus[] = ["upcoming", "in-gym", "completed", "cancelled"];

export const STATUS_META: Record<
  BookingStatus,
  {
    label: string;
    optionLabel: string;
    text: string;
    dot: string;
    soft: string;
    border: string;
    meter: string;
  }
> = {
  upcoming: {
    label: "Upcoming",
    optionLabel: "Upcoming",
    text: "text-foreground",
    dot: "bg-primary",
    soft: "bg-primary/10",
    border: "border-primary/35",
    meter: "bg-primary",
  },
  "in-gym": {
    label: "In facility",
    optionLabel: "In facility",
    text: "text-[var(--success)]",
    dot: "bg-[var(--success)]",
    soft: "bg-[var(--success)]/10",
    border: "border-[var(--success)]/40",
    meter: "bg-[var(--success)]",
  },
  completed: {
    label: "Completed",
    optionLabel: "Completed",
    text: "text-muted-foreground",
    dot: "bg-muted-foreground/55",
    soft: "bg-muted",
    border: "border-border",
    meter: "bg-muted-foreground/50",
  },
  cancelled: {
    label: "Cancelled",
    optionLabel: "Cancelled",
    text: "text-destructive",
    dot: "bg-destructive",
    soft: "bg-destructive/10",
    border: "border-destructive/30",
    meter: "bg-destructive",
  },
};

export const SORT_OPTIONS: {
  value: SortKey;
  label: string;
  short: string;
  hint: string;
}[] = [
  {
    value: "time-asc",
    label: "Time, earliest first",
    short: "Earliest first",
    hint: "Morning through to night",
  },
  {
    value: "time-desc",
    label: "Time, latest first",
    short: "Latest first",
    hint: "Night back through to morning",
  },
  {
    value: "member-asc",
    label: "Member name A–Z",
    short: "Member A–Z",
    hint: "Alphabetical by member",
  },
  {
    value: "activity-asc",
    label: "Activity A–Z",
    short: "Activity A–Z",
    hint: "Group the same sport together",
  },
  {
    value: "status",
    label: "Status priority",
    short: "Status priority",
    hint: "In facility, upcoming, completed, cancelled",
  },
];

export const VIEW_OPTIONS: {
  value: BookingsView;
  label: string;
  short: string;
  hint: string;
}[] = [
  { value: "sheet", label: "Match sheet", short: "Sheet", hint: "Ruled schedule grouped by time of day" },
  { value: "desk", label: "Desk console", short: "Console", hint: "Sticky day rail with visible filters" },
  { value: "board", label: "Status board", short: "Board", hint: "Four lanes arranged by booking status" },
];

const STATUS_VALUES = new Set<BookingStatus>(STATUS_ORDER);
const SORT_VALUES = new Set<SortKey>(SORT_OPTIONS.map((option) => option.value));
const VIEW_VALUES = new Set<BookingsView>(VIEW_OPTIONS.map((option) => option.value));

export function parseStatus(value?: string | null): BookingStatus | undefined {
  return value && STATUS_VALUES.has(value as BookingStatus) ? (value as BookingStatus) : undefined;
}

export function parseSort(value?: string | null): SortKey {
  return value && SORT_VALUES.has(value as SortKey) ? (value as SortKey) : "time-asc";
}

export function parseView(value?: string | null): BookingsView {
  return value && VIEW_VALUES.has(value as BookingsView) ? (value as BookingsView) : "sheet";
}

export function shiftDate(dateISO: string, days: number): string {
  const date = new Date(`${dateISO}T12:00:00+05:30`);
  date.setDate(date.getDate() + days);
  return istDateString(date);
}

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: "Asia/Kolkata",
});

const weekdayFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  timeZone: "Asia/Kolkata",
});

const monthFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  timeZone: "Asia/Kolkata",
});

export function shortDateLabel(dateISO: string): string {
  return dateFormatter.format(new Date(`${dateISO}T12:00:00+05:30`));
}

export function prettyDate(dateISO: string): string {
  const today = istDateString();
  const tomorrow = shiftDate(today, 1);
  const yesterday = shiftDate(today, -1);
  if (dateISO === today) return "Today";
  if (dateISO === tomorrow) return "Tomorrow";
  if (dateISO === yesterday) return "Yesterday";
  return shortDateLabel(dateISO);
}

export function dateBits(dateISO: string): {
  day: string;
  month: string;
  year: string;
  weekday: string;
} {
  const date = new Date(`${dateISO}T12:00:00+05:30`);
  const day = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
  const year = new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
  return {
    day,
    month: monthFormatter.format(date),
    year,
    weekday: weekdayFormatter.format(date),
  };
}

export function timeToMinutes(sessionTime?: string | null): number {
  if (!sessionTime || sessionTime === GYM_ALL_DAY) return -1;
  const match = /^(\d{1,2}):(\d{2})/.exec(sessionTime);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function timeParts(sessionTime?: string | null): {
  primary: string;
  suffix: string | null;
} {
  if (!sessionTime || sessionTime === GYM_ALL_DAY) {
    return { primary: "All day", suffix: null };
  }
  const formatted = formatTime12h(sessionTime);
  const space = formatted.lastIndexOf(" ");
  if (space === -1) return { primary: formatted, suffix: null };
  return {
    primary: formatted.slice(0, space),
    suffix: formatted.slice(space + 1),
  };
}

export function durationText(duration: number): string {
  return `${duration} min`;
}

export function activityLabelOf(activity?: string | null): string {
  if (!activity) return "Session";
  return titleCase(activity);
}

export function memberNameOf(member: PayloadUser | null): string {
  if (!member) return "Member";
  return member.fullName?.trim() || member.email || "Member";
}

export function buildRow(
  booking: BookingDoc,
  rates: Map<string, number>,
  member: PayloadUser | null,
): BookingRow {
  const startAt = booking.successfulCheckedInTime;
  const endAt = booking.successfulCheckedOutTime;
  const cancelled = String(booking.status ?? "").toLowerCase() === "cancelled";
  const status: BookingStatus = cancelled
    ? "cancelled"
    : endAt
      ? "completed"
      : startAt
        ? "in-gym"
        : "upcoming";
  const duration = Number(booking.duration ?? 60);
  const activityValue = String(booking.activity ?? "").toLowerCase();
  const rate = rates.get(activityValue) ?? 1;
  const credits = Math.max(1, Math.ceil(duration / 60)) * rate;
  const isAllDay = booking.sessionTime === GYM_ALL_DAY;
  const time = timeParts(booking.sessionTime);
  const memberName = memberNameOf(member);

  return {
    booking,
    status,
    credits,
    duration,
    member,
    memberName,
    memberPhone: member?.phone?.trim() || null,
    memberEmail: member?.email?.trim() || null,
    activityLabel: activityLabelOf(booking.activity),
    activityValue,
    court: booking.court?.trim() || null,
    isAllDay,
    timePrimary: time.primary,
    timeSuffix: time.suffix,
    durationLabel: durationText(duration),
    sortMinutes: timeToMinutes(booking.sessionTime),
    qrCode: booking.qrCode?.trim() || null,
  };
}

export function matchesSearch(row: BookingRow, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    row.memberName,
    row.memberEmail,
    row.memberPhone,
    row.activityLabel,
    row.court,
    row.qrCode,
    String(row.booking.id),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

const STATUS_SORT_RANK: Record<BookingStatus, number> = {
  "in-gym": 0,
  upcoming: 1,
  completed: 2,
  cancelled: 3,
};

export function sortRows(rows: BookingRow[], sort: SortKey): BookingRow[] {
  const byTime = (a: BookingRow, b: BookingRow) =>
    a.sortMinutes - b.sortMinutes || a.memberName.localeCompare(b.memberName);
  const next = [...rows];
  switch (sort) {
    case "time-desc":
      next.sort((a, b) => b.sortMinutes - a.sortMinutes || a.memberName.localeCompare(b.memberName));
      break;
    case "member-asc":
      next.sort((a, b) => a.memberName.localeCompare(b.memberName) || byTime(a, b));
      break;
    case "activity-asc":
      next.sort(
        (a, b) =>
          a.activityLabel.localeCompare(b.activityLabel) ||
          (a.court ?? "").localeCompare(b.court ?? "") ||
          byTime(a, b),
      );
      break;
    case "status":
      next.sort(
        (a, b) => STATUS_SORT_RANK[a.status] - STATUS_SORT_RANK[b.status] || byTime(a, b),
      );
      break;
    case "time-asc":
    default:
      next.sort(byTime);
      break;
  }
  return next;
}

export function countByStatus(rows: BookingRow[]): Record<BookingStatus, number> {
  const counts: Record<BookingStatus, number> = {
    upcoming: 0,
    "in-gym": 0,
    completed: 0,
    cancelled: 0,
  };
  for (const row of rows) counts[row.status] += 1;
  return counts;
}

export type DayPeriod = "all-day" | "morning" | "afternoon" | "evening";

export const PERIOD_LABEL: Record<DayPeriod, string> = {
  "all-day": "All day",
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

export function periodOf(row: BookingRow): DayPeriod {
  if (row.sortMinutes < 0) return "all-day";
  if (row.sortMinutes < 12 * 60) return "morning";
  if (row.sortMinutes < 17 * 60) return "afternoon";
  return "evening";
}

/** Groups consecutive rows by day period, preserving the active sort order. */
export function groupByPeriod(rows: BookingRow[]): { period: DayPeriod; rows: BookingRow[] }[] {
  const groups: { period: DayPeriod; rows: BookingRow[] }[] = [];
  for (const row of rows) {
    const period = periodOf(row);
    const last = groups[groups.length - 1];
    if (last && last.period === period) last.rows.push(row);
    else groups.push({ period, rows: [row] });
  }
  return groups;
}
