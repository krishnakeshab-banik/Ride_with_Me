import type { LucideIcon } from 'lucide-react';

/** Soft peach square holding a line icon; sits above step headings. */
export function IconTile({ icon: Icon, size = 'md' }: { icon: LucideIcon; size?: 'sm' | 'md' }) {
  const small = size === 'sm';
  return (
    <div
      className={`pop-in flex items-center justify-center rounded-control bg-primary-soft text-primary ${
        small ? 'size-9' : 'size-12'
      }`}
    >
      <Icon className={small ? 'size-4' : 'size-6'} aria-hidden />
    </div>
  );
}
