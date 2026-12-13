import { cn } from '@/utils/cn';

interface AvatarProps {
  name: string;
  src?: string | null;
  className?: string;
}

const getInitials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

export function Avatar({ name, src, className }: AvatarProps) {
  const sizing = cn('size-16 shrink-0 rounded-full', className);

  if (src) {
    return <img src={src} alt={name} className={cn(sizing, 'object-cover')} />;
  }

  return (
    <div
      aria-label={name}
      className={cn(sizing, 'flex items-center justify-center bg-primary-soft text-lg font-semibold text-primary')}
    >
      {getInitials(name)}
    </div>
  );
}
