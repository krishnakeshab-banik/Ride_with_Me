import { env } from '@/config/env';
import { apiClient } from '@/services/apiClient';
import { devDiscoveryApi, emptyExploreFilters } from '@/services/dev/devDiscoveryApi';
import type {
  AppNotification,
  ExploreFilters,
  HomeFeed,
  TravelRequest,
  TravelRequestDraft,
} from '@/types/discovery';
import type { SessionUser } from '@/types/onboarding';

export const discoveryService = {
  emptyExploreFilters,

  async getHomeFeed(user: SessionUser): Promise<HomeFeed> {
    if (env.useMockApi) return devDiscoveryApi.getHomeFeed(user);
    const { data } = await apiClient.get<HomeFeed>('/discovery/home');
    return data;
  },

  async listRequests(filters: ExploreFilters): Promise<TravelRequest[]> {
    if (env.useMockApi) return devDiscoveryApi.listRequests(filters);
    const { data } = await apiClient.get<TravelRequest[]>('/discovery/requests', { params: filters });
    return data;
  },

  async listNotifications(): Promise<AppNotification[]> {
    if (env.useMockApi) return devDiscoveryApi.listNotifications();
    const { data } = await apiClient.get<AppNotification[]>('/notifications');
    return data;
  },

  async saveTravelRequest(draft: TravelRequestDraft): Promise<void> {
    return devDiscoveryApi.saveTravelRequest(draft);
  },

  getTravelRequest(): TravelRequestDraft | null {
    return devDiscoveryApi.getTravelRequest();
  },
};
