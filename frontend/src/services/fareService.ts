import { env } from '@/config/env';
import { ApiError } from '@/services/ApiError';
import { previewFareApi } from '@/services/dev/previewFareApi';
import { groupService } from '@/services/groupService';
import { matchingService } from '@/services/matchingService';
import type { FareCategory, FareComparison, FareSelection, FareTripContext, SharedBooking } from '@/types/fare';

const SELECTION_KEY = 'rwm.previewFareSelection';
const BOOKING_KEY = 'rwm.previewSharedBooking';
const DISTANCE_KEY = 'rwm.previewFareDistance';

const readJson = <T>(key: string): T | null => {
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const requirePreview = () => {
  if (!env.useMockApi) {
    throw new ApiError(
      'FARE_SOURCE_UNAVAILABLE',
      'Live fare estimates are not connected yet. Keep preview estimates on until a fare source is approved.',
      501,
    );
  }
};

export const fareService = {
  async getTripContext(): Promise<FareTripContext | null> {
    const groups = await groupService.listGroups();
    const group = groups[0];
    if (group) {
      return {
        groupId: group.id,
        groupName: group.name,
        pickup: group.pickup,
        destination: group.destination,
        date: group.date,
        departure: group.departure,
        travellers: Math.max(1, group.confirmedCount),
      };
    }

    const request = await matchingService.getMyTravelRequest();
    if (!request) return null;
    return {
      groupId: null,
      groupName: null,
      pickup: request.pickup,
      destination: request.destination,
      date: request.date,
      departure: request.departure,
      travellers: 1,
    };
  },

  getSavedDistance(): number | null {
    const value = Number(sessionStorage.getItem(DISTANCE_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  },

  saveDistance(distanceKm: number) {
    sessionStorage.setItem(DISTANCE_KEY, String(distanceKm));
  },

  async compare(distanceKm: number, travellers: number, category: FareCategory | 'all'): Promise<FareComparison> {
    requirePreview();
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    return previewFareApi.compare(distanceKm, travellers, category);
  },

  saveSelection(selection: FareSelection) {
    sessionStorage.setItem(SELECTION_KEY, JSON.stringify(selection));
  },

  getSelection(): FareSelection | null {
    return readJson<FareSelection>(SELECTION_KEY);
  },

  getSharedBooking(): SharedBooking | null {
    return readJson<SharedBooking>(BOOKING_KEY);
  },

  async shareBooking(booking: Omit<SharedBooking, 'sharedAt'>): Promise<SharedBooking> {
    const saved: SharedBooking = { ...booking, sharedAt: Date.now() };
    sessionStorage.setItem(BOOKING_KEY, JSON.stringify(saved));
    if (booking.groupId) {
      const reference = booking.bookingReference.trim() ? ` Reference ${booking.bookingReference.trim()}.` : '';
      const note = booking.note.trim() ? ` ${booking.note.trim()}` : '';
      await groupService.sendMessage(
        booking.groupId,
        `Booking shared: ${booking.providerName} ${booking.vehicleLabel}, fare ₹${booking.fare}.${reference}${note}`,
      );
    }
    return saved;
  },
};
