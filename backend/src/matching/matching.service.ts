import { randomUUID } from 'node:crypto';
import { groupService } from '../groups/group.service';
import { AppError } from '../utils/AppError';
import { browsePartners, findCompatiblePartners, toCandidate } from './matching.rules';
import { matchingStore } from './matching.store';
import type {
  BrowseFilters,
  InvitationRecord,
  InvitationView,
  MatchSearch,
  PartnerCandidate,
  RequesterProfile,
  SearchStatus,
  TravelRequestRecord,
} from './matching.types';

const SEARCH_TTL_MS = 8 * 60_000;
const STAGE_MS = 800;

const runningStatuses: SearchStatus[] = [
  'initialising',
  'searching_nearby',
  'checking_destination',
  'checking_time',
  'finding_partners',
];

const statusMessage: Record<SearchStatus, string> = {
  initialising: 'Initialising search.',
  searching_nearby: 'Searching for nearby students.',
  checking_destination: 'Checking destination compatibility.',
  checking_time: 'Checking departure-time compatibility.',
  finding_partners: 'Finding compatible travel partners.',
  match_found: 'Compatible partner found.',
  no_matches: 'No compatible partners are currently available.',
  cancelled: 'Search cancelled.',
  expired: 'Search expired.',
  error: 'Search error.',
};

const stageForElapsed = (elapsed: number): SearchStatus => {
  if (elapsed < STAGE_MS) return 'initialising';
  if (elapsed < STAGE_MS * 2) return 'searching_nearby';
  if (elapsed < STAGE_MS * 3) return 'checking_destination';
  if (elapsed < STAGE_MS * 4) return 'checking_time';
  return 'finding_partners';
};

const refreshSearch = (search: MatchSearch): MatchSearch => {
  if (search.status === 'cancelled' || search.status === 'expired' || search.status === 'error') return search;
  const now = Date.now();
  if (now >= search.expiresAt) {
    search.status = 'expired';
    search.message = statusMessage.expired;
    search.candidates = [];
    return matchingStore.saveSearch(search);
  }

  const request = matchingStore.getRequest(search.requestId);
  if (!request) {
    search.status = 'error';
    search.message = 'The travel request for this search is no longer available.';
    return matchingStore.saveSearch(search);
  }

  const elapsed = now - search.stageStartedAt;
  const stage = stageForElapsed(elapsed);
  if (stage !== 'finding_partners') {
    search.status = stage;
    search.message = statusMessage[stage];
    search.candidates = [];
    return matchingStore.saveSearch(search);
  }

  const candidates = findCompatiblePartners(request, matchingStore.listRequests());
  search.candidates = candidates;
  search.status = candidates.length > 0 ? 'match_found' : 'no_matches';
  search.message = statusMessage[search.status];
  return matchingStore.saveSearch(search);
};

export const matchingService = {
  createRequest(
    profile: RequesterProfile,
    input: Omit<
      TravelRequestRecord,
      | 'id'
      | 'userId'
      | 'name'
      | 'photoDataUrl'
      | 'community'
      | 'universityName'
      | 'emailVerified'
      | 'programmeLabel'
      | 'academicYear'
      | 'phone'
      | 'createdAt'
    >,
  ) {
    const existing = matchingStore.requestForUser(profile.id);
    const record: TravelRequestRecord = {
      id: existing?.id ?? randomUUID(),
      userId: profile.id,
      name: profile.name,
      photoDataUrl: profile.photoDataUrl,
      community: profile.community,
      universityName: profile.universityName,
      emailVerified: profile.emailVerified,
      programmeLabel: profile.programmeLabel ?? null,
      academicYear: profile.academicYear ?? null,
      phone: profile.phone ?? null,
      pickup: input.pickup,
      destination: input.destination,
      date: input.date,
      departure: input.departure,
      flexibilityMinutes: input.flexibilityMinutes,
      seats: input.seats,
      transport: input.transport,
      shared: existing?.shared ?? false,
      createdAt: existing?.createdAt ?? Date.now(),
    };
    return matchingStore.saveRequest(record);
  },

  shareRequest(userId: string, shared = true) {
    const request = matchingStore.requestForUser(userId);
    if (!request) throw AppError.badRequest('Create a travel request before sharing it.');
    return matchingStore.saveRequest({ ...request, shared });
  },

  getCurrentSearch(userId: string) {
    const existing = matchingStore.latestSearchForUser(userId);
    if (!existing) return null;
    return refreshSearch(existing);
  },

  startSearch(profile: RequesterProfile) {
    const request = matchingStore.requestForUser(profile.id);
    if (!request) throw AppError.badRequest('Create a travel request before searching for a partner.');
    const existing = matchingStore.latestSearchForUser(profile.id);
    if (existing && existing.requestId === request.id && existing.status !== 'cancelled' && existing.status !== 'expired' && existing.status !== 'error') {
      return refreshSearch(existing);
    }
    const now = Date.now();
    const search: MatchSearch = {
      id: randomUUID(),
      userId: profile.id,
      requestId: request.id,
      status: 'initialising',
      radiusKm: 2,
      startedAt: now,
      stageStartedAt: now,
      expiresAt: now + SEARCH_TTL_MS,
      candidates: [],
      message: statusMessage.initialising,
    };
    return matchingStore.saveSearch(search);
  },

  getSearch(searchId: string, userId: string) {
    const search = matchingStore.getSearch(searchId);
    if (!search || search.userId !== userId) throw AppError.notFound('Search not found.');
    return refreshSearch(search);
  },

  continueSearch(searchId: string, userId: string) {
    const search = this.getSearch(searchId, userId);
    if (search.status === 'cancelled' || search.status === 'expired') {
      throw AppError.badRequest('This search is no longer active.');
    }
    search.stageStartedAt = Date.now();
    search.radiusKm = Math.min(search.radiusKm + 1, 8);
    search.status = 'searching_nearby';
    search.candidates = [];
    search.message = statusMessage.searching_nearby;
    return matchingStore.saveSearch(search);
  },

  cancelSearch(searchId: string, userId: string) {
    const search = matchingStore.getSearch(searchId);
    if (!search || search.userId !== userId) throw AppError.notFound('Search not found.');
    search.status = 'cancelled';
    search.message = statusMessage.cancelled;
    search.candidates = [];
    return matchingStore.saveSearch(search);
  },

  getRequestForUser(userId: string) {
    return matchingStore.requestForUser(userId) ?? null;
  },

  syncRequester(profile: RequesterProfile) {
    const existing = matchingStore.requestForUser(profile.id);
    if (!existing) return null;
    return matchingStore.saveRequest({
      ...existing,
      name: profile.name,
      photoDataUrl: profile.photoDataUrl,
      community: profile.community,
      universityName: profile.universityName,
      emailVerified: profile.emailVerified,
      programmeLabel: profile.programmeLabel ?? null,
      academicYear: profile.academicYear ?? null,
      phone: profile.phone ?? existing.phone,
    });
  },

  browse(userId: string, filters: BrowseFilters) {
    const requester = matchingStore.requestForUser(userId) ?? null;
    return browsePartners(requester, matchingStore.listRequests(), filters, userId);
  },

  getPartner(requestId: string, viewerId: string) {
    const candidate = matchingStore.getRequest(requestId);
    if (!candidate || candidate.userId === viewerId) throw AppError.notFound('Travel partner not found.');
    const requester = matchingStore.requestForUser(viewerId) ?? null;
    return toCandidate(requester, candidate);
  },

  sendInvitation(fromUserId: string, toRequestId: string) {
    const target = matchingStore.getRequest(toRequestId);
    if (!target) throw AppError.notFound('Travel request not found.');
    if (target.userId === fromUserId) throw AppError.badRequest('You cannot invite yourself.');
    const fromRequest = matchingStore.requestForUser(fromUserId);
    if (!fromRequest) throw AppError.badRequest('Create a travel request before sending an invitation.');
    const existing = matchingStore.findInvitation(fromUserId, toRequestId);
    if (existing?.status === 'declined') {
      existing.status = 'pending';
      existing.respondedAt = null;
      existing.createdAt = Date.now();
      return matchingStore.saveInvitation(existing);
    }
    if (existing) return existing;
    return matchingStore.saveInvitation({
      id: randomUUID(),
      fromUserId,
      toUserId: target.userId,
      toRequestId,
      fromRequestId: fromRequest.id,
      status: 'pending',
      createdAt: Date.now(),
      respondedAt: null,
    });
  },

  listInvitations(userId: string) {
    const sent = matchingStore
      .listInvitations()
      .filter((invitation) => invitation.fromUserId === userId)
      .map((invitation) => this.toInvitationView(invitation, userId));
    const received = matchingStore
      .listInvitations()
      .filter((invitation) => invitation.toUserId === userId)
      .map((invitation) => this.toInvitationView(invitation, userId));
    return { sent, received };
  },

  getInvitation(invitationId: string, userId: string) {
    const invitation = matchingStore.getInvitation(invitationId);
    if (!invitation || (invitation.fromUserId !== userId && invitation.toUserId !== userId)) {
      throw AppError.notFound('Invitation not found.');
    }
    return this.toInvitationView(invitation, userId);
  },

  acceptInvitation(invitationId: string, userId: string) {
    return this.respondToInvitation(invitationId, userId, 'accepted');
  },

  declineInvitation(invitationId: string, userId: string) {
    return this.respondToInvitation(invitationId, userId, 'declined');
  },

  respondToInvitation(invitationId: string, userId: string, status: 'accepted' | 'declined') {
    const invitation = matchingStore.getInvitation(invitationId);
    if (!invitation || invitation.toUserId !== userId) throw AppError.notFound('Invitation not found.');
    if (invitation.status !== 'pending') throw AppError.badRequest('This invitation has already been answered.');
    if (status === 'accepted') {
      groupService.onInvitationAccepted(invitation.fromUserId, invitation.toUserId);
    }
    invitation.status = status;
    invitation.respondedAt = Date.now();
    return this.toInvitationView(matchingStore.saveInvitation(invitation), userId);
  },

  toInvitationView(invitation: InvitationRecord, viewerId: string): InvitationView {
    const direction = invitation.fromUserId === viewerId ? 'sent' : 'received';
    const partnerRequestId = direction === 'sent' ? invitation.toRequestId : invitation.fromRequestId;
    const partnerRequest = matchingStore.getRequest(partnerRequestId);
    if (!partnerRequest) throw AppError.notFound('The traveller for this invitation is no longer available.');
    const viewerRequest = matchingStore.requestForUser(viewerId);
    const partner: PartnerCandidate = viewerRequest
      ? toCandidate(viewerRequest, partnerRequest)
      : browsePartners(null, [partnerRequest], {}, viewerId)[0] ?? {
          requestId: partnerRequest.id,
          userId: partnerRequest.userId,
          name: partnerRequest.name,
          photoDataUrl: partnerRequest.photoDataUrl,
          community: partnerRequest.community,
          universityName: partnerRequest.universityName,
          universityVerified: partnerRequest.community === 'university' && partnerRequest.emailVerified,
          pickup: partnerRequest.pickup,
          destination: partnerRequest.destination,
          date: partnerRequest.date,
          departure: partnerRequest.departure,
          pickupDistanceKm: null,
          routeCompatibility: 'similar_route',
          matchPercent: 0,
          seatsAvailable: partnerRequest.seats,
        };
    return {
      id: invitation.id,
      status: invitation.status,
      direction,
      createdAt: invitation.createdAt,
      respondedAt: invitation.respondedAt,
      partner,
      groupId: invitation.status === 'accepted' ? groupService.groupIdForUser(viewerId) : null,
    };
  },

  isRunning(status: SearchStatus) {
    return runningStatuses.includes(status) || status === 'no_matches';
  },
};
