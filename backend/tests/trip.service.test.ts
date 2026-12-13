import { afterEach, describe, expect, it } from 'vitest';
import { groupService } from '../src/groups/group.service';
import { matchingService } from '../src/matching/matching.service';
import { matchingStore } from '../src/matching/matching.store';
import { tripService } from '../src/trips/trip.service';
import type { RequesterProfile } from '../src/matching/matching.types';

const profile = (id: string, name: string): RequesterProfile => ({
  id,
  name,
  photoDataUrl: null,
  community: 'university',
  universityName: 'IIT Bombay',
  emailVerified: true,
});

const draft = {
  pickup: 'IIT Bombay Main Gate',
  destination: 'CSMIA Terminal 2',
  date: '2026-12-12',
  departure: '17:30',
  flexibilityMinutes: 15,
  seats: 4,
  transport: null,
};

const confirmedGroup = () => {
  matchingService.createRequest(profile('user-1', 'Aarav Mehta'), draft);
  const partner = matchingService.createRequest(profile('user-2', 'Ananya Sharma'), draft);
  const invitation = matchingService.sendInvitation('user-1', partner.id);
  matchingService.acceptInvitation(invitation.id, 'user-2');
  const groupId = groupService.listGroups('user-1')[0]!.id;
  groupService.confirmGroup(groupId, 'user-1');
  return groupId;
};

afterEach(() => {
  matchingStore.reset();
});

describe('trips and fare splitting', () => {
  it('opens a confirmed group as an upcoming trip and splits the provider fare', () => {
    const groupId = confirmedGroup();
    const trips = tripService.listTrips('user-1');
    expect(trips).toHaveLength(1);
    expect(trips[0]?.status).toBe('upcoming');

    const split = tripService.createSplit(groupId, 'user-1', 601);
    expect(split.fare).toBe(601);
    expect(split.members.reduce((sum, member) => sum + (member.amount ?? 0), 0)).toBe(601);
    expect(split.pendingCount).toBe(2);
  });

  it('lets a traveller mark only their own share paid and completes the rating flow', () => {
    const groupId = confirmedGroup();
    tripService.createSplit(groupId, 'user-1', 400);
    expect(() => tripService.markPaid(groupId, 'user-2', 'user-1')).toThrow('You can mark only your own share as paid.');
    const paid = tripService.markPaid(groupId, 'user-2', 'user-2');
    expect(paid.members.find((member) => member.userId === 'user-2')?.paid).toBe(true);

    tripService.startTrip(groupId, 'user-1');
    const completed = tripService.completeTrip(groupId, 'user-1');
    expect(completed.status).toBe('completed');
    const rated = tripService.submitRatings(groupId, 'user-2', [{ userId: 'user-1', stars: 5 }]);
    expect(rated.rated).toBe(true);
    expect(rated.canRate).toBe(false);
    expect(tripService.profileSummary('user-1').averageRating).toBe(5);
    expect(tripService.profileSummary('user-1').completedJourneys).toBe(1);
  });

  it('lets the host cancel an upcoming trip', () => {
    const groupId = confirmedGroup();
    expect(() => tripService.cancelTrip(groupId, 'user-2', 'Plans changed')).toThrow('Only the group host can cancel the trip.');
    const cancelled = tripService.cancelTrip(groupId, 'user-1', 'Plans changed');
    expect(cancelled.status).toBe('cancelled');
    expect(tripService.listTrips('user-2')[0]?.status).toBe('cancelled');
  });
});
