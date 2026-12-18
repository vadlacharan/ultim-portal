import type { LucideIcon } from "lucide-react";
import type { MembershipPlan, PayloadUser } from "@/lib/api";

export type MemberState = "active" | "lapsed" | "none";

export type MembersView = "ledger" | "desk";

export type MemberSort = "recent" | "oldest" | "name-asc" | "name-desc";

export type MemberFilterKey = "plan" | "activity" | "dues";

export type MemberChipKey = "status" | MemberFilterKey | "q" | "expiring";

export type MemberStatusFilter = "active" | "expired";

export type MemberPassSummary = {
  id: number;
  planName: string;
  planId: number | null;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  creditsLeft: number;
  creditsGranted: number | null;
  paid: number;
  due: number;
  activities: string[];
};

export type MemberLastPayment = {
  amount: number;
  date: string | null;
  method: string | null;
};

export type MemberRow = {
  member: PayloadUser;
  memberId: number;
  memberName: string;
  phone: string | null;
  email: string | null;
  joinedAt: string | null;
  state: MemberState;
  activePasses: number;
  passesCount: number;
  credits: number;
  paid: number;
  dues: number;
  passes: MemberPassSummary[];
  primaryPass: MemberPassSummary | null;
  lastPayment: MemberLastPayment | null;
};

export type MembersOverview = {
  totalMembers: number;
  activeMembers: number;
  noActiveMembers: number;
  membersWithDues: number;
  creditsLeft: number;
  outstandingDues: number;
};

export type MemberStatusCounts = {
  all: number;
  active: number;
  noActive: number;
};

export type MemberFilterOption = {
  value: string;
  label: string;
  count?: number;
};

export type MemberFilterSectionDef = {
  key: MemberFilterKey;
  label: string;
  icon: LucideIcon;
  value: string;
  options: MemberFilterOption[];
};

export type MemberActiveChip = {
  key: MemberChipKey;
  label: string;
  value: string;
};

export type MembersActions = {
  setStatus: (status: MemberStatusFilter | undefined) => void;
  setFilter: (key: MemberFilterKey, value: string) => void;
  setExpiring: (next: boolean) => void;
  setSort: (sort: MemberSort) => void;
  setSearch: (query: string) => void;
  removeChip: (key: MemberChipKey) => void;
  /** Clears status, plan, activity, dues and the expiring filter; leaves the search text alone. */
  clearFilters: () => void;
  /** Clears filters and search together. */
  clearAll: () => void;
  buildHref: (patch?: Record<string, string | undefined>) => string;
};

export type MembersModel = {
  rows: MemberRow[];
  overview: MembersOverview;
  statusCounts: MemberStatusCounts;
  filters: MemberFilterSectionDef[];
  activeChips: MemberActiveChip[];
  hasActiveFilters: boolean;
  loading: boolean;
  page: number;
  totalPages: number;
  totalDocs: number;
  pageSize: number;
  q: string;
  sort: MemberSort;
  view: MembersView;
  status: MemberStatusFilter | undefined;
  /** True when the "Expiring this week" quick filter is on. */
  expiring: boolean;
  /** Members with an active pass ending within the next 7 days (across all filters). */
  expiringCount: number;
  isAdmin: boolean;
  plans: MembershipPlan[];
  actions: MembersActions;
  /** Loader timestamp (ms) used for pure expiry countdowns while rendering. */
  nowMs: number;
};
