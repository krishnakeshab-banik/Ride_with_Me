import { apiClient } from '@/services/apiClient';
import type { ProfileSummary } from '@/types/profile';
import type { TripSummary, TripView } from '@/types/trip';

export const tripService = {
  async listTrips(): Promise<TripSummary[]> {
    const { data } = await apiClient.get<{ trips: TripSummary[] }>('/trips');
    return data.trips;
  },

  async getProfileSummary(): Promise<ProfileSummary> {
    const { data } = await apiClient.get<{ summary: ProfileSummary }>('/trips/summary');
    return data.summary;
  },

  async getTrip(groupId: string): Promise<TripView> {
    const { data } = await apiClient.get<{ trip: TripView }>(`/trips/${groupId}`);
    return data.trip;
  },

  async startTrip(groupId: string): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/start`);
    return data.trip;
  },

  async completeTrip(groupId: string): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/complete`);
    return data.trip;
  },

  async cancelTrip(groupId: string, reason: string): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/cancel`, { reason });
    return data.trip;
  },

  async createSplit(groupId: string, fare: number): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/split`, { fare });
    return data.trip;
  },

  async markPaid(groupId: string, memberId: string): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/split/paid`, { memberId });
    return data.trip;
  },

  async remindUnpaid(groupId: string): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/split/remind`);
    return data.trip;
  },

  async submitRatings(groupId: string, ratings: Array<{ userId: string; stars: number }>): Promise<TripView> {
    const { data } = await apiClient.post<{ trip: TripView }>(`/trips/${groupId}/ratings`, { ratings });
    return data.trip;
  },
};
