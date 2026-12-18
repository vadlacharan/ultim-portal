import type { BookingStatus, BookingRow, SlotOption, SortKey } from "./types";
import { istDateString } from "@/lib/dates";
import { formatTime12h, titleCase } from "@/lib/format";
import type { BookingDoc, MembershipPlan, PayloadUser } from "@/lib/api";

export const GYM_ALL_DAY = "GYM_ALL_DAY";

/** Member app fallback slots when no plan configures `timeSlots`. */
export const DEFAULT_BOOKABLE_SLOTS = ["05:00", "06:00", "07:00", "08:00", "17:00", "18:00"];

/** Slots are hourly — a slot counts as finished once its hour is over. */
const SLOT_LENGTH_MINUTES = 60;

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

const STATUS_VALUES = new Set<BookingStatus>(STATUS_ORDER);

export function parseStatus(value?: string | null): BookingStatus | undefined {
  return value && STATUS_VALUES.has(value as BookingStatus) ? (value as BookingStatus) : undefined;
}

export function parseSort(value?: string | null): SortKey {
  return value && SORT_OPTIONS.some((option) => option.value === value)
    ? (value as SortKey)
    : "time-asc";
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

// ─── Time slots ──────────────────────────────────────────────────────────────

/** Canonical slot value (`HH:MM` or `GYM_ALL_DAY`) from raw times and URL parts. */
export function normalizeSlotValue(raw?: string | null): string | null {
  const value = String(raw ?? "").trim().toUpperCase();
  if (!value) return null;
  if (value === GYM_ALL_DAY) return GYM_ALL_DAY;
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return `${String(hour).padStart(2, "0")}:${match[2]}`;
}

export function slotLabel(value: string): string {
  if (value === GYM_ALL_DAY) return "All day";
  return formatTime12h(value);
}

/** Reads the multi-select `slot` URL param (`06:00,07:00,GYM_ALL_DAY`). */
export function parseSlotList(raw?: string | null): string[] {
  if (!raw) return [];
  const unique = new Set<string>();
  for (const part of raw.split(",")) {
    const value = normalizeSlotValue(part);
    if (value) unique.add(value);
  }
  return Array.from(unique).sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
}

/**
 * Slots offered on the board: every slot configured on the facility's plans
 * (or the member-app defaults when none are configured) plus any slot that has
 * a booking on the day, sorted chronologically with all-day first.
 */
export function configuredSlotValues(plans: MembershipPlan[], bookings: BookingDoc[]): string[] {
  const values = new Set<string>();
  let hasPlanSlots = false;

  for (const plan of plans) {
    for (const slot of plan.timeSlots ?? []) {
      const value = normalizeSlotValue(slot.slotStartTime);
      if (value && value !== GYM_ALL_DAY) {
        values.add(value);
        hasPlanSlots = true;
      }
    }
  }

  if (!hasPlanSlots) {
    for (const value of DEFAULT_BOOKABLE_SLOTS) values.add(value);
  }

  for (const booking of bookings) {
    const value = normalizeSlotValue(booking.sessionTime);
    if (value) values.add(value);
  }

  return Array.from(values).sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
}

const istClockFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Minutes since midnight in IST for the live clock. */
export function istMinutesNow(date = new Date()): number {
  const parts = istClockFormatter.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

/**
 * Only today's finished slots grey out; past days stay fully filterable so
 * staff can review earlier sessions by slot.
 */
export function isSlotCompleted(
  value: string,
  dateISO: string,
  today: string,
  nowMinutes: number,
): boolean {
  if (value === GYM_ALL_DAY || dateISO !== today) return false;
  const start = timeToMinutes(value);
  return start >= 0 && start + SLOT_LENGTH_MINUTES <= nowMinutes;
}

export function filterRowsBySlots(rows: BookingRow[], slots: string[]): BookingRow[] {
  if (slots.length === 0) return rows;
  const wanted = new Set(slots);
  return rows.filter((row) => {
    const value = normalizeSlotValue(row.booking.sessionTime);
    return value !== null && wanted.has(value);
  });
}

export function buildSlotOptions(
  values: string[],
  rows: BookingRow[],
  selected: string[],
  context: { dateISO: string; today: string; nowMinutes: number },
): SlotOption[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = normalizeSlotValue(row.booking.sessionTime);
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const selectedSet = new Set(selected);
  return values.map((value) => ({
    value,
    label: slotLabel(value),
    minutes: timeToMinutes(value),
    count: counts.get(value) ?? 0,
    completed: isSlotCompleted(value, context.dateISO, context.today, context.nowMinutes),
    selected: selectedSet.has(value),
  }));
}
