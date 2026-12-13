import { paths } from '@/routes/paths';
import type { AppNotification } from '@/types/discovery';
import type { GroupSummary } from '@/types/group';
import type { InvitationView } from '@/types/matching';
import type { TripSummary } from '@/types/trip';

export interface ActivityTarget {
  to: string;
  avatarName: string | null;
  avatarSrc: string | null;
}

export const resolveActivity = (
  item: AppNotification,
  context: {
    invitations: InvitationView[];
    groups: GroupSummary[];
    trips: TripSummary[];
  },
): ActivityTarget => {
  const title = item.title.toLowerCase();
  const pending = context.invitations.find((invitation) => invitation.status === 'pending' && invitation.direction === 'received');
  const anyInvitation = context.invitations[0];
  const group = context.groups[0];
  const trip = context.trips.find((entry) => entry.status === 'upcoming' || entry.status === 'ongoing') ?? context.trips[0];

  if (title.includes('invitation')) {
    const invitation = pending ?? anyInvitation;
    return {
      to: invitation ? paths.appInvitation.replace(':invitationId', invitation.id) : paths.appInvitations,
      avatarName: invitation?.partner.name ?? 'Invitation',
      avatarSrc: invitation?.partner.photoDataUrl ?? null,
    };
  }

  if (title.includes('group') || title.includes('seat')) {
    return {
      to: group ? paths.appGroup.replace(':groupId', group.id) : paths.appPartners,
      avatarName: group?.name ?? 'Travel group',
      avatarSrc: null,
    };
  }

  if (title.includes('trip') || title.includes('booking')) {
    return {
      to: trip ? paths.appTrip.replace(':groupId', trip.groupId) : paths.appTrips,
      avatarName: trip?.name ?? 'Trip',
      avatarSrc: null,
    };
  }

  if (title.includes('match')) {
    return {
      to: paths.appPartners,
      avatarName: 'Travel match',
      avatarSrc: null,
    };
  }

  return {
    to: paths.appNotifications,
    avatarName: item.title,
    avatarSrc: null,
  };
};
