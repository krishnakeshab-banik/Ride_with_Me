import { CarFront, MapPin } from 'lucide-react';
import { cn } from '@/utils/cn';

export type BrandLoaderVariant = 'car' | 'route' | 'radar' | 'progress';
export type BrandLoaderSize = 'sm' | 'md' | 'lg';

interface BrandLoaderProps {
  variant?: BrandLoaderVariant;
  size?: BrandLoaderSize;
  className?: string;
}

const sizeClass: Record<BrandLoaderSize, string> = {
  sm: 'h-5',
  md: 'h-8',
  lg: 'h-16',
};

export function BrandLoader({ variant = 'car', size = 'md', className }: BrandLoaderProps) {
  if (variant === 'radar') {
    return (
      <span
        className={cn('relative inline-flex items-center justify-center', size === 'lg' ? 'size-16' : size === 'sm' ? 'size-8' : 'size-12', className)}
        aria-hidden
      >
        <span className="radar-wave absolute inset-0 rounded-full border border-primary" />
        <span className="radar-wave absolute inset-0 rounded-full border border-primary [animation-delay:450ms]" />
        <MapPin className={cn('soft-pulse text-primary', size === 'lg' ? 'size-7' : 'size-4')} />
      </span>
    );
  }

  if (variant === 'route') {
    return (
      <span className={cn('relative inline-flex w-28 items-center justify-between', sizeClass[size], className)} aria-hidden>
        <MapPin className="size-4 text-primary" />
        <span className="absolute inset-x-4 top-1/2 h-px -translate-y-1/2 bg-primary-line" />
        <CarFront className="loader-drive absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
        <MapPin className="size-4 text-primary" />
      </span>
    );
  }

  if (variant === 'progress') {
    return (
      <span className={cn('inline-flex w-24 flex-col justify-center gap-1', className)} aria-hidden>
        <CarFront className="loader-drive size-4 text-current" />
        <span className="block h-1 overflow-hidden rounded-full bg-current/20">
          <span className="loader-progress block h-full w-1/2 rounded-full bg-current" />
        </span>
      </span>
    );
  }

  return (
    <span className={cn('relative inline-flex overflow-hidden rounded-full bg-field', size === 'sm' ? 'h-5 w-10' : 'h-8 w-24', className)} aria-hidden>
      <span className="loader-road absolute inset-x-1 bottom-1.5 h-px opacity-70" />
      <CarFront className={cn('loader-drive absolute bottom-1.5 left-0 text-current', size === 'sm' ? 'size-3.5' : 'size-4')} />
    </span>
  );
}
