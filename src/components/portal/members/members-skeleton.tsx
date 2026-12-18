import { Skeleton } from "@/components/ui/skeleton";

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

export function MembersSkeleton() {
  return (
    <div>
      <HeaderSkeleton />
      <LedgerSkeleton />
    </div>
  );
}
