import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import type { TravelRequest } from '@/types/discovery';

export function TravelRequestCard({ request, delayMs = 0 }: { request: TravelRequest; delayMs?: number }) {
  const [note, setNote] = useState<string>();

  return (
    <article
      className="rise-in rounded-card border border-line bg-surface p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="flex items-start gap-3">
        <Avatar name={request.name} className="size-12 text-sm" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold">{request.name}</h3>
              <p className="text-sm text-ink-muted">{request.universityLabel}</p>
            </div>
            <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              {request.matchPercent}% match
            </span>
          </div>
          <div className="mt-3 flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="font-semibold">{request.destination}</p>
              <p className="text-sm text-ink-muted">
                {request.pickup} · {request.whenLabel}
              </p>
            </div>
          </div>
          <p className="mt-2 text-sm font-semibold text-success">
            {request.seatsOpen} {request.seatsOpen === 1 ? 'seat' : 'seats'} open
          </p>
        </div>
      </div>
      <Button
        variant="secondary"
        className="mt-4"
        onClick={() => setNote('Sending an invitation will be available when matching is connected.')}
      >
        Connect
      </Button>
      {note && (
        <p role="status" className="mt-2 text-sm text-ink-muted">
          {note}
        </p>
      )}
    </article>
  );
}
