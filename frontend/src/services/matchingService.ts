import { apiClient } from '@/services/apiClient';
import type { TravelRequestDraft } from '@/types/discovery';
import type {
  BrowsePartnerFilters,
  InvitationInbox,
  InvitationResult,
  InvitationView,
  MatchSearch,
  PartnerCandidate,
  SavedTravelRequest,
} from '@/types/matching';
import { PROGRAMME_OPTIONS } from '@/constants/onboarding';
import type { SessionUser } from '@/types/onboarding';

const requesterFrom = (user: SessionUser) => ({
  id: user.id,
  name: `${user.firstName} ${user.lastName}`.trim(),
  photoDataUrl: user.photoDataUrl,
  community: user.community,
  universityName: user.universityName,
  emailVerified: user.emailVerified,
  programmeLabel:
    PROGRAMME_OPTIONS.find((option) => option.value === user.programmeLabel)?.label ?? user.programmeLabel,
  academicYear: user.academicYear,
  phone: user.phone,
});

export const matchingService = {
  async getMyTravelRequest(): Promise<SavedTravelRequest | null> {
    const { data } = await apiClient.get<{ request: SavedTravelRequest | null }>('/matching/travel-requests/me');
    return data.request;
  },

  async syncProfile(user: SessionUser) {
    const { data } = await apiClient.patch<{ request: SavedTravelRequest | null }>('/matching/travel-requests/me', {
      requester: requesterFrom(user),
    });
    return data.request;
  },

  async createTravelRequest(user: SessionUser, draft: TravelRequestDraft) {
    const { data } = await apiClient.post('/matching/travel-requests', {
      requester: requesterFrom(user),
      pickup: draft.pickup,
      destination: draft.destination,
      date: draft.date,
      departure: draft.departure,
      flexibilityMinutes: Number(draft.flexibility),
      seats: draft.seats,
      transport: null,
    });
    return data.request;
  },

  async shareTravelRequest(shared: boolean) {
    const { data } = await apiClient.patch<{ request: SavedTravelRequest }>('/matching/travel-requests/me/share', { shared });
    return data.request;
  },

  async startSearch(user: SessionUser): Promise<MatchSearch> {
    const { data } = await apiClient.post<{ search: MatchSearch }>('/matching/searches', {
      requester: requesterFrom(user),
    });
    return data.search;
  },

  async getCurrentSearch(): Promise<MatchSearch | null> {
    const { data } = await apiClient.get<{ search: MatchSearch | null }>('/matching/searches/current');
    return data.search;
  },

  async getSearch(searchId: string): Promise<MatchSearch> {
    const { data } = await apiClient.get<{ search: MatchSearch }>(`/matching/searches/${searchId}`);
    return data.search;
  },

  async continueSearch(searchId: string): Promise<MatchSearch> {
    const { data } = await apiClient.post<{ search: MatchSearch }>(`/matching/searches/${searchId}/continue`);
    return data.search;
  },

  async cancelSearch(searchId: string): Promise<MatchSearch> {
    const { data } = await apiClient.post<{ search: MatchSearch }>(`/matching/searches/${searchId}/cancel`);
    return data.search;
  },

  async browse(filters: BrowsePartnerFilters): Promise<PartnerCandidate[]> {
    const { data } = await apiClient.get<{ partners: PartnerCandidate[] }>('/matching/partners', {
      params: {
        query: filters.query || undefined,
        destination: filters.destination || undefined,
        date: filters.date || undefined,
        departure: filters.departure || undefined,
        departureWindow: filters.departureWindow || undefined,
        pickup: filters.pickup || undefined,
        pickupDistance: filters.pickupDistance || undefined,
        community: filters.community || undefined,
        seats: filters.seats || undefined,
        transport: filters.transport || undefined,
        sort: filters.sort,
      },
    });
    return data.partners;
  },

  async getPartner(requestId: string): Promise<PartnerCandidate> {
    const { data } = await apiClient.get<{ partner: PartnerCandidate }>(`/matching/partners/${requestId}`);
    return data.partner;
  },

  async sendInvitation(toRequestId: string): Promise<InvitationResult> {
    const { data } = await apiClient.post<{ invitation: InvitationResult }>('/matching/invitations', { toRequestId });
    return data.invitation;
  },

  async listInvitations(): Promise<InvitationInbox> {
    const { data } = await apiClient.get<InvitationInbox>('/matching/invitations');
    return data;
  },

  async getInvitation(invitationId: string): Promise<InvitationView> {
    const { data } = await apiClient.get<{ invitation: InvitationView }>(`/matching/invitations/${invitationId}`);
    return data.invitation;
  },

  async acceptInvitation(invitationId: string): Promise<InvitationView> {
    const { data } = await apiClient.post<{ invitation: InvitationView }>(`/matching/invitations/${invitationId}/accept`);
    return data.invitation;
  },

  async declineInvitation(invitationId: string): Promise<InvitationView> {
    const { data } = await apiClient.post<{ invitation: InvitationView }>(`/matching/invitations/${invitationId}/decline`);
    return data.invitation;
  },
};

export const isSearchRunning = (status: MatchSearch['status']) =>
  status === 'initialising' ||
  status === 'searching_nearby' ||
  status === 'checking_destination' ||
  status === 'checking_time' ||
  status === 'finding_partners';
