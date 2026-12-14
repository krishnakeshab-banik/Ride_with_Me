import { SkeletonGroup, type SkeletonKind } from '@/components/ui/Skeleton';

interface PageLoaderProps {
  label: string;
  kind?: SkeletonKind;
  variant?: string;
}

export function PageLoader({ label, kind = 'cards' }: PageLoaderProps) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-live="polite" aria-label={label}>
      <SkeletonGroup kind={kind} />
      <p className="sr-only">{label}</p>
    </div>
  );
}
