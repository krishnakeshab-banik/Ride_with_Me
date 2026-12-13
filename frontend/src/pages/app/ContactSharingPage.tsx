import { Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import type { ContactInbox, ContactRequestView } from '@/types/group';

export default function ContactSharingPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [inbox, setInbox] = useState<ContactInbox | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (!groupId) return;
    groupService
      .listContacts(groupId)
      .then(setInbox)
      .catch((caught) => setError(toApiError(caught).message));
  }, [groupId]);

  const pending = inbox?.incoming.filter((item) => item.status === 'pending') ?? [];

  const respond = async (request: ContactRequestView, action: 'accept' | 'decline') => {
    if (!groupId) return;
    setLoading(true);
    try {
      setInbox(
        action === 'accept'
          ? await groupService.acceptContact(groupId, request.id)
          : await groupService.declineContact(groupId, request.id),
      );
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const revoke = async (viewerUserId: string) => {
    if (!groupId) return;
    try {
      setInbox(await groupService.revokeContact(groupId, viewerUserId));
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(groupId ? paths.appGroup.replace(':groupId', groupId) : paths.appTrips)} />
        <div>
          <h1 className="text-2xl font-bold">Contact Sharing</h1>
          <p className="text-sm text-ink-muted">You control who sees your number</p>
        </div>
      </div>

      <section className="rounded-card bg-primary-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
          <Lock className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-2xl font-bold">Share only if you want to</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Ride With Me never shows your phone number to fellow travellers by default.
        </p>
      </section>

      {pending.length === 0 ? (
        <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">No phone requests waiting for you.</p>
      ) : (
        pending.map((request) => (
          <section key={request.id} className="rounded-card bg-surface p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar name={request.person.name} src={request.person.photoDataUrl} className="size-12 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{request.person.name}</p>
                <p className="text-sm text-ink-muted">Wants to coordinate pickup by phone</p>
              </div>
              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">Requested</span>
            </div>
            <div className="mt-4 rounded-control bg-field p-4">
              <p className="font-semibold">What happens if you accept?</p>
              <p className="mt-1 text-sm text-ink-muted">
                {request.person.name} can view your phone number. You can revoke access in sharing settings. This won't remove a
                number already saved.
              </p>
            </div>
            <div className="mt-4 grid gap-2">
              <Button loading={loading} onClick={() => void respond(request, 'accept')}>
                Accept request
              </Button>
              <Button variant="secondary" loading={loading} onClick={() => void respond(request, 'decline')}>
                Decline request
              </Button>
            </div>
          </section>
        ))
      )}

      <button
        type="button"
        className="text-left text-sm font-semibold text-primary"
        onClick={() => setShowSettings((open) => !open)}
      >
        Manage sharing settings
      </button>

      {showSettings && inbox && (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h2 className="font-bold">Who can see your number</h2>
          {inbox.sharedByMe.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">Nobody can see your number yet.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {inbox.sharedByMe.map((person) => (
                <li key={person.userId} className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{person.name}</span>
                  <button type="button" className="text-sm font-semibold text-primary" onClick={() => void revoke(person.userId)}>
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          )}
          <h2 className="mt-5 font-bold">Numbers shared with you</h2>
          {inbox.sharedWithMe.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">No group member has shared a number with you.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {inbox.sharedWithMe.map((person) => (
                <li key={person.userId} className="text-sm">
                  <span className="font-semibold">{person.name}</span>
                  {person.phone ? ` · ${person.phone}` : ' · Number unavailable'}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
