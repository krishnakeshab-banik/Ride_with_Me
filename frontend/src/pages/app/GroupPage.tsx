import { Check, MapPin, Minus, Plus, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MemberRow } from '@/components/groups/MemberRow';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { fareService } from '@/services/fareService';
import { groupService } from '@/services/groupService';
import type { SharedBooking } from '@/types/fare';
import type { GroupView } from '@/types/group';
import { formatInr } from '@/utils/fareFormat';
import { formatTripDate, formatTripTime, invitedAgo } from '@/utils/tripFormat';

const memberSubtitle = (studyLabel: string | null, universityName: string | null) =>
  [studyLabel, universityName].filter(Boolean).join(' · ') || 'Travel partner';

export default function GroupPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [group, setGroup] = useState<GroupView | null>(null);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [managing, setManaging] = useState(false);
  const [booking, setBooking] = useState<SharedBooking | null>(null);

  useEffect(() => {
    if (!groupId) return;
    groupService
      .getGroup(groupId)
      .then(setGroup)
      .catch((caught) => setError(toApiError(caught).message));
    const shared = fareService.getSharedBooking();
    setBooking(shared && (!shared.groupId || shared.groupId === groupId) ? shared : null);
  }, [groupId]);

  const shareText = group
    ? `Ride With Me group: ${group.pickup} to ${group.destination} on ${formatTripDate(group.date)} at ${formatTripTime(group.departure)}. Sign in and accept a ride invitation to join.`
    : '';

  const copyShareLink = async () => {
    if (!group) return;
    const link = `${window.location.origin}${paths.appGroup.replace(':groupId', group.id)}`;
    try {
      await navigator.clipboard.writeText(`${shareText} ${link}`);
      setNotice('Group link copied.');
    } catch {
      setNotice(link);
    }
  };

  const shareWhatsApp = () => {
    if (!group) return;
    const link = `${window.location.origin}${paths.appGroup.replace(':groupId', group.id)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${link}`)}`, '_blank', 'noopener,noreferrer');
  };

  const confirmGroup = async () => {
    if (!groupId) return;
    setLoading(true);
    try {
      setGroup(await groupService.confirmGroup(groupId));
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const changeSeats = async (seats: number) => {
    if (!groupId || !group) return;
    try {
      setGroup(await groupService.updateSeats(groupId, seats));
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  const leaveGroup = async () => {
    if (!groupId) return;
    setLoading(true);
    try {
      await groupService.leaveGroup(groupId);
      navigate(paths.appTrips);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const requestPhone = async (userId: string) => {
    if (!groupId) return;
    try {
      await groupService.requestContact(groupId, userId);
      setNotice('Phone request sent. The number stays private unless they accept.');
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  if (!group && !error) return <PageLoader kind="detail" label="Loading group…" />;
  if (!group) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error}
      </p>
    );
  }

  const confirmed = group.status === 'confirmed';
  const seatLabel = group.seatsLeft === 1 ? '1 Seat Left' : `${group.seatsLeft} Seats Left`;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appTrips)} />
        <div>
          <h1 className="text-2xl font-bold">{confirmed ? 'Group Details' : 'Group Formation'}</h1>
          <p className="text-sm text-ink-muted">{confirmed ? group.name : 'Coordinate members before booking'}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="flex flex-col gap-5">
          {confirmed ? (
            <section className="rounded-card bg-success-soft p-5">
              <p className="flex items-center gap-2 font-semibold text-success">
                <Check className="size-5" aria-hidden />
                Travel group confirmed
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {group.confirmedCount} travellers confirmed · {group.seatsLeft} seat{group.seatsLeft === 1 ? '' : 's'} available
              </p>
            </section>
          ) : (
            <section className="rounded-card bg-surface p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{group.name}</h2>
                  <p className="mt-1 text-sm text-ink-muted">Created by {group.createdByName}{group.isHost ? ' (You)' : ''}</p>
                </div>
                <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">{seatLabel}</span>
              </div>
              <p className="mt-4 flex items-start gap-2 font-semibold">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {group.pickup} → {group.destination}
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <p className="text-ink-muted">
                  {formatTripDate(group.date)} · {formatTripTime(group.departure)}
                </p>
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                  {group.confirmedCount} / {group.seats} seats
                </span>
              </div>
            </section>
          )}

          {confirmed && (
            <section className="rounded-card bg-surface p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Journey summary</h2>
                <p className="text-sm text-ink-muted">
                  {formatTripDate(group.date)} · {formatTripTime(group.departure)}
                </p>
              </div>
              <p className="mt-3 font-semibold">{group.pickup}</p>
              <p className="mt-1 font-semibold">{group.destination}</p>
            </section>
          )}

          {confirmed && (
            <section className="rounded-card bg-surface p-2 shadow-sm">
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-control px-3 py-3 text-left hover:bg-field"
                onClick={() => navigate(paths.appFares)}
              >
                <span>
                  <span className="block font-semibold">{booking ? 'Booking shared' : 'Booking not yet shared'}</span>
                  <span className="text-sm text-ink-muted">
                    {booking
                      ? `${booking.providerName} · ${formatInr(booking.fare)}`
                      : 'Compare estimates or add a booking made in a provider app.'}
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-control px-3 py-3 text-left hover:bg-field"
                onClick={() => setManaging((open) => !open)}
              >
                <span>
                  <span className="block font-semibold">Manage group</span>
                  <span className="text-sm text-ink-muted">Update seats or remove participation.</span>
                </span>
              </button>
            </section>
          )}

          {managing && (
            <section className="rounded-card bg-surface p-5 shadow-sm">
              <h2 className="font-bold">Manage group</h2>
              {group.isHost && (
                <div className="mt-4">
                  <p className="text-sm font-medium">Seats</p>
                  <div className="mt-2 flex items-center gap-4">
                    <button
                      type="button"
                      aria-label="Fewer seats"
                      className="flex size-11 items-center justify-center rounded-full bg-field"
                      onClick={() => void changeSeats(group.seats - 1)}
                    >
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <span className="min-w-8 text-center text-lg font-semibold">{group.seats}</span>
                    <button
                      type="button"
                      aria-label="More seats"
                      className="flex size-11 items-center justify-center rounded-full bg-field"
                      onClick={() => void changeSeats(group.seats + 1)}
                    >
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              )}
              <Button className="mt-4" variant="secondary" loading={loading} onClick={() => void leaveGroup()}>
                Leave group
              </Button>
            </section>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <section className="rounded-card bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold">Confirmed Members ({group.members.length})</h2>
              <button type="button" className="text-sm font-semibold text-primary" onClick={() => navigate(paths.appPartners)}>
                Add Members
              </button>
            </div>
            <div className="mt-2 divide-y divide-line">
              {group.members.map((member) => (
                <MemberRow
                  key={member.userId}
                  name={member.isYou ? `${member.name} (You)` : member.name}
                  photoDataUrl={member.photoDataUrl}
                  subtitle={memberSubtitle(member.studyLabel, member.universityName)}
                  status="Confirmed"
                  actionLabel={member.isYou ? undefined : 'Request phone'}
                  onAction={member.isYou ? undefined : () => void requestPhone(member.userId)}
                />
              ))}
            </div>
          </section>

          {!confirmed && (
            <section className="rounded-card bg-surface p-5 shadow-sm">
              <h2 className="font-bold">Pending Members ({group.pendingMembers.length})</h2>
              {group.pendingMembers.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">No pending invitations.</p>
              ) : (
                <div className="mt-2 divide-y divide-line">
                  {group.pendingMembers.map((member) => (
                    <MemberRow
                      key={member.invitationId}
                      name={member.name}
                      photoDataUrl={member.photoDataUrl}
                      subtitle={invitedAgo(member.invitedAt)}
                      status="Pending"
                      tone="pending"
                    />
                  ))}
                </div>
              )}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button variant="secondary" onClick={shareWhatsApp}>
                  WhatsApp invite
                </Button>
                <Button variant="secondary" onClick={() => void copyShareLink()}>
                  <Share2 className="size-4" aria-hidden />
                  Share Link
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {confirmed && (
          <>
            <Button variant="secondary" onClick={() => navigate(paths.appPartners)}>
              Add Members
            </Button>
            <Button variant="secondary" onClick={() => navigate(paths.appGroupChat.replace(':groupId', group.id))}>
              Open Chat
            </Button>
          </>
        )}
        <Button onClick={() => navigate(paths.appFares)}>Compare Cab Prices</Button>
        {confirmed && (
          <Button variant="secondary" onClick={() => navigate(paths.appTrip.replace(':groupId', group.id))}>
            Trip details
          </Button>
        )}
        {!confirmed && (
          <Button variant="secondary" loading={loading} disabled={!group.canConfirm} onClick={() => void confirmGroup()}>
            Confirm Travel Group
          </Button>
        )}
        {confirmed && (
          <Button variant="secondary" onClick={() => navigate(paths.appGroupContacts.replace(':groupId', group.id))}>
            Contact sharing
          </Button>
        )}
      </div>

      {notice && <p className="text-sm text-ink-muted">{notice}</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
