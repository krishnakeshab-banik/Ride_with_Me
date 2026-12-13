import type { LucideIcon } from 'lucide-react';

/** Soft peach square holding a line icon; sits above step headings. */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="pop-in flex size-12 items-center justify-center rounded-control bg-primary-soft text-primary">
      <Icon className="size-6" aria-hidden />
    </div>
  );
}
