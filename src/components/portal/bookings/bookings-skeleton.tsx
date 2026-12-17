import { Skeleton } from "@/components/ui/skeleton";

export function BookingsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading bookings">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5">
          <Skeleton className="h-11 w-44" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-11 w-40 rounded-xl" />
      </div>

      <div className="overflow-hidden rounded-[22px] border border-border bg-card">
        <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className={
                index === 4
                  ? "col-span-2 space-y-3 bg-card px-5 py-4 sm:col-span-1"
                  : "space-y-3 bg-card px-5 py-4"
              }
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-8 w-12" />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3">
          <Skeleton className="h-9 w-44 rounded-lg" />
          <div className="ml-auto flex gap-2">
            <Skeleton className="h-9 w-48 rounded-lg" />
            <Skeleton className="h-9 w-36 rounded-lg" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border px-4 py-2">
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
        <div className="border-t border-border">
          <div className="h-9 border-b border-border bg-secondary/35" />
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-border/70 px-4 py-4 last:border-b-0"
            >
              <Skeleton className="h-7 w-14" />
              <Skeleton className="size-8 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-40 max-w-full" />
                <Skeleton className="h-3 w-56 max-w-full" />
              </div>
              <Skeleton className="hidden h-3 w-16 sm:block" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading bookings…</span>
    </div>
  );
}
