import { groupStore } from '../groups/group.store';
import type { InvitationRecord, MatchSearch, TravelRequestRecord } from './matching.types';

const requests = new Map<string, TravelRequestRecord>();
const searches = new Map<string, MatchSearch>();
const invitations = new Map<string, InvitationRecord>();

export const matchingStore = {
  saveRequest(request: TravelRequestRecord) {
    requests.set(request.id, request);
    return request;
  },
  getRequest(id: string) {
    return requests.get(id);
  },
  listRequests() {
    return [...requests.values()];
  },
  requestForUser(userId: string) {
    return [...requests.values()].find((request) => request.userId === userId);
  },
  saveSearch(search: MatchSearch) {
    searches.set(search.id, search);
    return search;
  },
  getSearch(id: string) {
    return searches.get(id);
  },
  latestSearchForUser(userId: string) {
    return [...searches.values()]
      .filter((search) => search.userId === userId)
      .sort((left, right) => right.startedAt - left.startedAt)[0];
  },
  saveInvitation(invitation: InvitationRecord) {
    invitations.set(invitation.id, invitation);
    return invitation;
  },
  findInvitation(fromUserId: string, toRequestId: string) {
    return [...invitations.values()].find(
      (invitation) => invitation.fromUserId === fromUserId && invitation.toRequestId === toRequestId,
    );
  },
  getInvitation(id: string) {
    return invitations.get(id);
  },
  listInvitations() {
    return [...invitations.values()];
  },
  reset() {
    requests.clear();
    searches.clear();
    invitations.clear();
    groupStore.reset();
  },
};
