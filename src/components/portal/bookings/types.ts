import type { LucideIcon } from "lucide-react";
import type { BookingDoc, PayloadUser } from "@/lib/api";

export type BookingStatus = "upcoming" | "in-gym" | "completed" | "cancelled";

export type SortKey =
  | "time-asc"
  | "time-desc"
  | "member-asc"
  | "activity-asc"
  | "status";

export type FilterKey = "status" | "activity" | "court" | "plan";

export type ActiveChipKey = FilterKey | "slot" | "q";

export type BookingRow = {
  booking: BookingDoc;
  status: BookingStatus;
  credits: number;
  duration: number;
  member: PayloadUser | null;
  memberName: string;
  memberPhone: string | null;
  memberEmail: string | null;
  activityLabel: string;
  activityValue: string;
  court: string | null;
  isAllDay: boolean;
  timePrimary: string;
  timeSuffix: string | null;
  durationLabel: string;
  sortMinutes: number;
  qrCode: string | null;
};

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

export type FilterSectionDef = {
  key: FilterKey;
  label: string;
  icon: LucideIcon;
  value: string;
  options: FilterOption[];
};

/** One chip in the on-board time slot strip (multi-select). */
export type SlotOption = {
  /** Normalised `HH:MM` start time, or `GYM_ALL_DAY`. */
  value: string;
  label: string;
  /** Minutes since midnight (`-1` for all-day) — also the sort order. */
  minutes: number;
  /** Sessions in this slot under the other active filters. */
  count: number;
  /** Today's slots whose hour has already finished are greyed out. */
  completed: boolean;
  selected: boolean;
};

export type ActiveChip = {
  key: ActiveChipKey;
  label: string;
  value: string;
};

export type BookingsActions = {
  setFilter: (key: FilterKey, value: string) => void;
  /** Adds or removes one slot from the multi-select time filter. */
  toggleSlot: (value: string) => void;
  clearSlots: () => void;
  setSort: (sort: SortKey) => void;
  setSearch: (query: string) => void;
  removeChip: (key: ActiveChipKey) => void;
  /** Clears the filter dimensions (including slots), leaving the search text alone. */
  clearFilters: () => void;
  /** Clears filters and search together. */
  clearAll: () => void;
  buildHref: (patch?: Record<string, string | undefined>) => string;
};

export type BookingsModel = {
  rows: BookingRow[];
  slotOptions: SlotOption[];
  loading: boolean;
  dateISO: string;
  today: string;
  sort: SortKey;
  q: string;
  isPartner: boolean;
  canCancel: boolean;
  filters: FilterSectionDef[];
  activeChips: ActiveChip[];
  hasActiveFilters: boolean;
  actions: BookingsActions;
};
