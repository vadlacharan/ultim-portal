import type { LucideIcon } from "lucide-react";
import type { BookingDoc, PayloadUser } from "@/lib/api";

export type BookingStatus = "upcoming" | "in-gym" | "completed" | "cancelled";

export type SortKey =
  | "time-asc"
  | "time-desc"
  | "member-asc"
  | "activity-asc"
  | "status";

export type BookingsView = "sheet" | "desk" | "board";

export type FilterKey = "status" | "activity" | "court" | "plan";

export type ActiveChipKey = FilterKey | "q";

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

export type BookingSummary = {
  total: number;
  upcoming: number;
  inFacility: number;
  completed: number;
  cancelled: number;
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

export type ActiveChip = {
  key: ActiveChipKey;
  label: string;
  value: string;
};

export type BookingsActions = {
  setFilter: (key: FilterKey, value: string) => void;
  setSort: (sort: SortKey) => void;
  setSearch: (query: string) => void;
  removeChip: (key: ActiveChipKey) => void;
  /** Clears the four filter dimensions, leaving the search text alone. */
  clearFilters: () => void;
  /** Clears filters and search together. */
  clearAll: () => void;
  buildHref: (patch?: Record<string, string | undefined>) => string;
};

export type BookingsModel = {
  rows: BookingRow[];
  totalCount: number;
  summary: BookingSummary;
  statusCounts: Record<BookingStatus, number>;
  loading: boolean;
  dateISO: string;
  today: string;
  view: BookingsView;
  sort: SortKey;
  q: string;
  isPartner: boolean;
  canCancel: boolean;
  filters: FilterSectionDef[];
  activeChips: ActiveChip[];
  hasActiveFilters: boolean;
  actions: BookingsActions;
};
