import { Skeleton } from "@/components/ui/skeleton";
import type { MembersView } from "./types";

function HeaderSkeleton() {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2.5">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-56 rounded-xl" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-card">
      <div className="grid grid-cols-3 gap-px bg-border">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="bg-card px-4 py-4 sm:px-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-2.5 h-8 w-20" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 border-t border-border px-4 py-3">
        <Skeleton className="h-9 w-full rounded-lg sm:w-72" />
        <Skeleton className="ml-auto hidden h-9 w-36 rounded-lg md:block" />
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-border bg-background/40 px-4 py-2.5">
        <Skeleton className="h-9 w-full rounded-lg sm:w-64" />
        <Skeleton className="hidden h-8 w-40 rounded-lg md:block" />
      </div>
      <div className="border-t border-border px-5 py-3">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-full" />
          ))}
        </div>
        {Array.from({ length: 7 }).map((_, index) => (
          <div
            key={index}
            className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border/60 pt-4 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.2fr)]"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="hidden space-y-1.5 md:block">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="hidden grid-cols-3 gap-3 md:grid">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeskSkeleton() {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)] 2xl:grid-cols-[392px_minmax(0,1fr)]">
      <div className="overflow-hidden rounded-[22px] border border-border bg-card">
        <div className="space-y-2.5 p-4">
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-8 w-3/4 rounded-lg" />
        </div>
        <div className="border-t border-border bg-background/40 px-4 py-3">
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="border-t border-border">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 border-b border-border/70 px-4 py-3 last:border-b-0"
            >
              <Skeleton className="size-9 rounded-xl" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="ml-auto h-3 w-20" />
                <Skeleton className="ml-auto h-3 w-14" />
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-border px-4 py-3">
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      </div>
      <div className="hidden overflow-hidden rounded-[22px] border border-border bg-card xl:block">
        <div className="space-y-5 p-6">
          <div className="flex items-start gap-4">
            <Skeleton className="size-14 rounded-2xl" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-9 w-56" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-32 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
          <div className="grid grid-cols-4 gap-px overflow-hidden rounded-2xl border border-border bg-border">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="space-y-2 bg-card px-4 py-3.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-16" />
              </div>
            ))}
          </div>
          <div className="space-y-4 pt-2">
            <Skeleton className="h-6 w-24" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-72 max-w-full" />
              <Skeleton className="h-3 w-56" />
            </div>
            <div className="space-y-2 border-t border-border/70 pt-4">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
              <Skeleton className="h-3 w-52" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MembersSkeleton({ view = "ledger" }: { view?: MembersView }) {
  return (
    <div>
      <HeaderSkeleton />
      {view === "desk" ? <DeskSkeleton /> : <LedgerSkeleton />}
    </div>
  );
}
