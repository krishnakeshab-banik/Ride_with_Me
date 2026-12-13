import { randomUUID } from 'node:crypto';
import { groupStore } from '../groups/group.store';
import { matchingStore } from '../matching/matching.store';
import { AppError } from '../utils/AppError';
import { tripStore } from './trip.store';
import type { TripMemberView, TripRecord, TripSummary, TripView } from './trip.types';

const memberName = (userId: string) => matchingStore.requestForUser(userId)?.name ?? 'Student';
const memberPhoto = (userId: string) => matchingStore.requestForUser(userId)?.photoDataUrl ?? null;

const ensureTrip = (groupId: string, userId: string): TripRecord => {
  const existing = tripStore.get(groupId);
  if (existing) {
    if (!existing.memberIds.includes(userId)) throw AppError.notFound('Trip not found.');
    return existing;
  }

  const group = groupStore.getGroup(groupId);
  if (!group || !group.members.some((member) => member.userId === userId)) {
    throw AppError.notFound('Trip not found.');
  }
  if (group.status !== 'confirmed') throw AppError.badRequest('Confirm the travel group before opening the trip.');

  return tripStore.save({
    groupId,
    memberIds: group.members.map((member) => member.userId),
    status: 'upcoming',
    startedAt: null,
    completedAt: null,
    cancelledAt: null,
    cancelReason: null,
    split: null,
    ratings: [],
  });
};

const groupFields = (trip: TripRecord) => {
  const group = groupStore.getGroup(trip.groupId);
  return {
    name: group?.name ?? 'Travel trip',
    pickup: group?.pickup ?? 'Pickup',
    destination: group?.destination ?? 'Destination',
    date: group?.date ?? '',
    departure: group?.departure ?? '',
    hostUserId: group?.hostUserId ?? trip.memberIds[0] ?? '',
  };
};

const toSummary = (trip: TripRecord, userId: string): TripSummary => {
  const fields = groupFields(trip);
  const share = trip.split?.shares.find((item) => item.userId === userId);
  return {
    groupId: trip.groupId,
    name: fields.name,
    status: trip.status,
    pickup: fields.pickup,
    destination: fields.destination,
    date: fields.date,
    departure: fields.departure,
    travellers: trip.memberIds.length,
    fare: trip.split?.fare ?? null,
    myShare: share?.amount ?? null,
    myPaid: share?.paid ?? false,
  };
};

const memberViews = (trip: TripRecord, viewerId: string): TripMemberView[] =>
  trip.memberIds.map((userId) => {
    const share = trip.split?.shares.find((item) => item.userId === userId);
    return {
      userId,
      name: memberName(userId),
      photoDataUrl: memberPhoto(userId),
      isYou: userId === viewerId,
      amount: share?.amount ?? null,
      paid: share?.paid ?? false,
    };
  });

const toView = (trip: TripRecord, userId: string): TripView => {
  const fields = groupFields(trip);
  const isHost = fields.hostUserId === userId;
  const paidCount = trip.split?.shares.filter((share) => share.paid).length ?? 0;
  const pendingCount = trip.split ? trip.split.shares.length - paidCount : 0;
  const rated = trip.ratings.some((rating) => rating.fromUserId === userId);
  return {
    ...toSummary(trip, userId),
    isHost,
    members: memberViews(trip, userId),
    canStart: isHost && trip.status === 'upcoming',
    canComplete: isHost && trip.status === 'ongoing',
    canCancel: isHost && (trip.status === 'upcoming' || trip.status === 'ongoing'),
    canCreateSplit: trip.status !== 'cancelled' && !trip.split,
    canRate: trip.status === 'completed' && !rated,
    rated,
    cancelReason: trip.cancelReason,
    paidCount,
    pendingCount,
  };
};

const splitShares = (fare: number, memberIds: string[]) => {
  const base = Math.floor(fare / memberIds.length);
  let remainder = fare % memberIds.length;
  return memberIds.map((userId) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    return { userId, amount: base + extra, paid: false, paidAt: null };
  });
};

export const tripService = {
  listTrips(userId: string): TripSummary[] {
    const group = groupStore.groupForUser(userId);
    if (group?.status === 'confirmed') ensureTrip(group.id, userId);
    return tripStore
      .list()
      .filter((trip) => trip.memberIds.includes(userId))
      .map((trip) => toSummary(trip, userId));
  },

  getTrip(groupId: string, userId: string) {
    return toView(ensureTrip(groupId, userId), userId);
  },

  startTrip(groupId: string, userId: string) {
    const trip = ensureTrip(groupId, userId);
    if (groupFields(trip).hostUserId !== userId) throw AppError.forbidden('Only the group host can start the trip.');
    if (trip.status !== 'upcoming') throw AppError.badRequest('Only an upcoming trip can be started.');
    trip.status = 'ongoing';
    trip.startedAt = Date.now();
    return toView(tripStore.save(trip), userId);
  },

  completeTrip(groupId: string, userId: string) {
    const trip = ensureTrip(groupId, userId);
    if (groupFields(trip).hostUserId !== userId) throw AppError.forbidden('Only the group host can complete the trip.');
    if (trip.status !== 'ongoing') throw AppError.badRequest('Start the trip before marking it complete.');
    trip.status = 'completed';
    trip.completedAt = Date.now();
    return toView(tripStore.save(trip), userId);
  },

  cancelTrip(groupId: string, userId: string, reason: string) {
    const trip = ensureTrip(groupId, userId);
    if (groupFields(trip).hostUserId !== userId) throw AppError.forbidden('Only the group host can cancel the trip.');
    if (trip.status !== 'upcoming' && trip.status !== 'ongoing') {
      throw AppError.badRequest('This trip can no longer be cancelled.');
    }
    trip.status = 'cancelled';
    trip.cancelledAt = Date.now();
    trip.cancelReason = reason.trim() || 'Trip cancelled by the host.';
    return toView(tripStore.save(trip), userId);
  },

  createSplit(groupId: string, userId: string, fare: number) {
    const trip = ensureTrip(groupId, userId);
    if (trip.status === 'cancelled') throw AppError.badRequest('A cancelled trip cannot be split.');
    if (trip.split) throw AppError.badRequest('This trip already has a fare split.');
    if (!Number.isInteger(fare) || fare < 1) throw AppError.badRequest('Enter the fare charged by the provider app.');
    trip.split = {
      fare,
      createdAt: Date.now(),
      createdBy: userId,
      shares: splitShares(fare, trip.memberIds),
    };
    return toView(tripStore.save(trip), userId);
  },

  markPaid(groupId: string, userId: string, memberId: string) {
    const trip = ensureTrip(groupId, userId);
    if (!trip.split) throw AppError.badRequest('Create the fare split before marking a payment.');
    if (memberId !== userId && groupFields(trip).hostUserId !== userId) {
      throw AppError.forbidden('You can mark only your own share as paid.');
    }
    const share = trip.split.shares.find((item) => item.userId === memberId);
    if (!share) throw AppError.notFound('That traveller is not part of this split.');
    share.paid = true;
    share.paidAt = Date.now();
    return toView(tripStore.save(trip), userId);
  },

  remindUnpaid(groupId: string, userId: string) {
    const trip = ensureTrip(groupId, userId);
    if (!trip.split) throw AppError.badRequest('Create the fare split before sending a reminder.');
    const unpaid = trip.split.shares.filter((share) => !share.paid).map((share) => memberName(share.userId));
    if (unpaid.length === 0) throw AppError.badRequest('Every share is already marked paid.');
    groupStore.saveMessage({
      id: randomUUID(),
      groupId,
      userId,
      body: `Fare reminder: ${unpaid.join(', ')} still need to settle their share.`,
      createdAt: Date.now(),
    });
    return toView(trip, userId);
  },

  profileSummary(userId: string) {
    const completedJourneys = this.listTrips(userId).filter((trip) => trip.status === 'completed').length;
    const received = tripStore.list().flatMap((trip) => trip.ratings.filter((rating) => rating.toUserId === userId));
    const averageRating =
      received.length === 0
        ? null
        : Math.round((received.reduce((sum, rating) => sum + rating.stars, 0) / received.length) * 10) / 10;
    return { completedJourneys, ratingCount: received.length, averageRating };
  },

  submitRatings(groupId: string, userId: string, ratings: Array<{ userId: string; stars: number }>) {
    const trip = ensureTrip(groupId, userId);
    if (trip.status !== 'completed') throw AppError.badRequest('Rate the trip after it is completed.');
    const others = trip.memberIds.filter((memberId) => memberId !== userId);
    if (ratings.length === 0) throw AppError.badRequest('Add at least one rating.');
    for (const rating of ratings) {
      if (!others.includes(rating.userId)) throw AppError.badRequest('You can rate only the other travellers on this trip.');
      if (!Number.isInteger(rating.stars) || rating.stars < 1 || rating.stars > 5) {
        throw AppError.badRequest('Ratings must be between 1 and 5 stars.');
      }
    }
    trip.ratings = trip.ratings.filter((rating) => rating.fromUserId !== userId);
    const now = Date.now();
    for (const rating of ratings) {
      trip.ratings.push({ fromUserId: userId, toUserId: rating.userId, stars: rating.stars, createdAt: now });
    }
    return toView(tripStore.save(trip), userId);
  },
};
