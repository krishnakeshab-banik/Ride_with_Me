import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { InvitationView } from '@/types/matching';
import { cn } from '@/utils/cn';

export default function InvitationsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const [received, setReceived] = useState<InvitationView[]>([]);
  const [sent, setSent] = useState<InvitationView[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    matchingService
      .listInvitations()
      .then((inbox) => {
        setReceived(inbox.received);
        setSent(inbox.sent);
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, []);

  const items = tab === 'received' ? received : sent;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Ride invitations</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Invitations</h1>
        <p className="mt-2 text-ink-muted">Review ride invitations. A group forms only after an invitation is accepted.</p>
      </div>

      <div className="flex gap-2">
        {(['received', 'sent'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setTab(option)}
            className={cn(
              'h-10 rounded-full border px-4 text-sm font-semibold capitalize transition',
              tab === option ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface',
            )}
          >
            {option}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader kind="cards" label="Loading invitations…" />
      ) : items.length === 0 ? (
        <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">
          {tab === 'received' ? 'No invitations received yet.' : 'No invitations sent yet.'}
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((invitation) => (
            <article key={invitation.id} className="rounded-card bg-surface p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <Avatar name={invitation.partner.name} src={invitation.partner.photoDataUrl} className="size-12 text-sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">{invitation.partner.name}</h2>
                      <p className="text-sm text-ink-muted">
                        {invitation.partner.pickup} → {invitation.partner.destination}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
                        invitation.status === 'accepted'
                          ? 'bg-success-soft text-success'
                          : invitation.status === 'declined'
                            ? 'bg-danger-soft text-danger'
                            : 'bg-primary-soft text-primary',
                      )}
                    >
                      {invitation.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">
                    {invitation.partner.date} · {invitation.partner.departure}
                  </p>
                </div>
              </div>
              <Button
                className="mt-4"
                variant={invitation.status === 'pending' && invitation.direction === 'received' ? 'primary' : 'secondary'}
                onClick={() => navigate(paths.appInvitation.replace(':invitationId', invitation.id))}
              >
                {invitation.status === 'pending' && invitation.direction === 'received' ? 'Review invitation' : 'View details'}
              </Button>
            </article>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
