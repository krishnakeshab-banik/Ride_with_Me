import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <span className={cn('skeleton-block block', className)} aria-hidden />;
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-card bg-surface p-5 shadow-sm', className)}>
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 rounded-full" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-2 h-3 w-48 max-w-full" />
        </div>
      </div>
      <Skeleton className="mt-4 h-16 w-full" />
      <Skeleton className="mt-3 h-10 w-28" />
    </div>
  );
}

export type SkeletonKind = 'cards' | 'list' | 'detail' | 'chat' | 'profile' | 'stats';

export function SkeletonGroup({ kind = 'cards' }: { kind?: SkeletonKind }) {
  if (kind === 'stats') {
    return (
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((item) => (
          <div key={item} className="rounded-control bg-field px-2 py-3">
            <Skeleton className="mx-auto h-6 w-8" />
            <Skeleton className="mx-auto mt-2 h-2.5 w-12" />
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'list') {
    return (
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex items-start gap-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="mt-2 h-3 w-full" />
              <Skeleton className="mt-2 h-2.5 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'chat') {
    return (
      <div className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-sm">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-12 w-3/4 rounded-control" />
        <Skeleton className="ml-auto h-12 w-2/3 rounded-control" />
        <Skeleton className="h-12 w-1/2 rounded-control" />
      </div>
    );
  }

  if (kind === 'profile' || kind === 'detail') {
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-card bg-surface p-5 shadow-sm">
          <div className="flex items-start gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-2 h-3 w-28" />
              <Skeleton className="mt-3 h-6 w-24 rounded-full" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </div>
        <Skeleton className="h-14 w-full rounded-control" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}
