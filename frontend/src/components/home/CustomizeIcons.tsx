import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type IconProps = { className?: string };

function Mark({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[0.9rem] border border-primary-line bg-primary-soft text-primary',
        className ?? 'size-10',
      )}
    >
      {children}
    </span>
  );
}

export function JourneyMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M6 22c5-9 9-6 13-12 3-4 6-3 8 1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="7.2" cy="21.6" r="2.2" fill="currentColor" />
        <path d="M21.4 8.2 26 10.4l-2.4 4.4-2.2-6.6Z" fill="currentColor" />
      </svg>
    </Mark>
  );
}

export function CollegeMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M4 14.5 16 8l12 6.5-12 6.5L4 14.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 16.8v5.4c2.2 1.6 4.6 2.4 7 2.4s4.8-.8 7-2.4v-5.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M26.2 15.2v6.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </Mark>
  );
}

export function HomeMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M6 15.2 16 7l10 8.2V25H6V15.2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M13 25v-6.2h6V25" fill="none" stroke="currentColor" strokeWidth="1.7" />
      </svg>
    </Mark>
  );
}

export function AirportMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M5 18.5h8.2L22 9.4c.6-.6 1.6-.6 2.1.1.4.6.2 1.4-.4 1.8l-6.4 5.8L26 19.2c.7.3 1 1.1.6 1.8-.3.6-1.1.8-1.7.5l-8.4-3.2-3.2 3.1H10l1.6-3.1H5.8c-.7 0-1.2-.6-1.1-1.3.1-.6.6-1 1.3-.9Z" fill="currentColor" />
      </svg>
    </Mark>
  );
}

export function StationMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M8 9h10.5c2.2 0 4 1.7 4.4 3.8L24.5 20H8V9Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <rect x="10.2" y="11.2" width="4.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <rect x="15.4" y="11.2" width="4.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6 23.2h20M8.5 26.2h15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="12.2" cy="20.2" r="1.15" fill="currentColor" />
        <circle cx="20.4" cy="20.2" r="1.15" fill="currentColor" />
      </svg>
    </Mark>
  );
}

export function CampusMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M6 25V13.5L16 8l10 5.5V25" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M13 25v-6h6v6" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M16 8V5.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    </Mark>
  );
}

export function MetroMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M10.4 21.2V11.2h2.3l3.3 6.2 3.3-6.2h2.3v10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </Mark>
  );
}

export function CityMark({ className }: IconProps) {
  return (
    <Mark className={className}>
      <svg viewBox="0 0 32 32" className="size-6" aria-hidden>
        <path d="M7 25V12h7v13M14 25V8h11v17" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9.4 15.2h2.2M9.4 18.6h2.2M17.2 12h2.2M21.2 12h2.2M17.2 16h2.2M21.2 16h2.2M17.2 20h2.2M21.2 20h2.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </Mark>
  );
}

export function placeMark(id: string) {
  if (id === 'home') return HomeMark;
  if (id === 'airport') return AirportMark;
  if (id === 'station') return StationMark;
  if (id === 'campus') return CampusMark;
  if (id === 'metro') return MetroMark;
  if (id === 'mall') return CityMark;
  return HomeMark;
}
