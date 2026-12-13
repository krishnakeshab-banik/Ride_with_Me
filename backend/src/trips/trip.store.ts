import type { TripRecord } from './trip.types';

const trips = new Map<string, TripRecord>();

export const tripStore = {
  save(trip: TripRecord) {
    trips.set(trip.groupId, trip);
    return trip;
  },
  get(groupId: string) {
    return trips.get(groupId);
  },
  list() {
    return [...trips.values()];
  },
  reset() {
    trips.clear();
  },
};
