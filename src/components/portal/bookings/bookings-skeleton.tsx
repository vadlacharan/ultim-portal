import { Skeleton } from "@/components/ui/skeleton";

function LaneSkeleton({ cards }: { cards: number }) {
  return (
    <div className="min-w-0">
      <div className="pb-3">
        <div className="flex items-end justify-between gap-3 pb-1.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-2 rounded-full" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-8 w-6" />
        </div>
        <Skeleton className="mt-1 h-1 w-full rounded-full" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="rounded-[18px] border border-border bg-card p-3.5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-3 w-12" />
            </div>
            <div className="mt-3.5 flex items-center gap-2.5">
              <Skeleton className="size-7 rounded-lg" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-2.5 w-24" />
              </div>
            </div>
            <Skeleton className="mt-3.5 h-7 w-full rounded-lg" />
            <Skeleton className="mt-3 h-8 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function BookingsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading bookings">
      <div className="space-y-2.5">
        <Skeleton className="h-11 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="rounded-[22px] border border-border bg-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
            <Skeleton className="h-9 flex-1 rounded-lg sm:w-56 sm:flex-none" />
            <Skeleton className="h-9 w-24 flex-1 rounded-lg sm:flex-none" />
            <Skeleton className="h-9 w-32 flex-1 rounded-lg sm:flex-none" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border/70 pt-3">
          <Skeleton className="h-4 w-24" />
          <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
            {Array.from({ length: 9 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-[84px] rounded-lg" />
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-6 md:grid-cols-2 xl:grid-cols-4">
        <LaneSkeleton cards={3} />
        <LaneSkeleton cards={2} />
        <LaneSkeleton cards={2} />
        <LaneSkeleton cards={1} />
      </div>
      <span className="sr-only">Loading bookings…</span>
    </div>
  );
}
