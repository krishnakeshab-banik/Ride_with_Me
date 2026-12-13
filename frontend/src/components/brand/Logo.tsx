import { CarFront } from 'lucide-react';
import { Link } from 'react-router-dom';
import { paths } from '@/routes/paths';

export function Logo({ to = paths.splash }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-control bg-primary text-on-primary md:size-11">
        <CarFront className="size-5 md:size-6" aria-hidden />
      </div>
      <div className="whitespace-nowrap leading-tight">
        <p className="text-base font-bold">Ride With Me</p>
        <p className="hidden text-xs text-ink-muted sm:block">Your Journey, Together.</p>
      </div>
    </Link>
  );
}
