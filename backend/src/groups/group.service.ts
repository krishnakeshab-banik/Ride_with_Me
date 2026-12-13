import { randomUUID } from 'node:crypto';
import { matchingStore } from '../matching/matching.store';
import type { TravelRequestRecord } from '../matching/matching.types';
import { AppError } from '../utils/AppError';
import { groupStore } from './group.store';
import type {
  ContactInbox,
  ContactPersonView,
  ContactRequestRecord,
  ContactRequestView,
  GroupMemberView,
  GroupMessageView,
  GroupSummary,
  GroupView,
  PendingMemberView,
  TravelGroupRecord,
} from './group.types';

const yearLabel = (academicYear: string | null | undefined) => {
  const match = /^year-(\d)$/.exec(academicYear ?? '');
  if (!match) return null;
  const year = Number(match[1]);
  const suffix = year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th';
  return `${year}${suffix} Year`;
};

export const studyLabelFor = (request: TravelRequestRecord) => {
  const parts = [request.programmeLabel, yearLabel(request.academicYear)].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : null;
};

const periodFor = (departure: string) => {
  const hour = Number(departure.split(':')[0]);
  if (!Number.isFinite(hour)) return 'Ride';
  if (hour < 12) return 'Morning Ride';
  if (hour < 17) return 'Afternoon Ride';
  return 'Evening Ride';
};

const shortDestination = (destination: string) =>
  destination.replace(/Terminal\s*2/gi, 'T2').replace(/\s+/g, ' ').trim();

const groupNameFor = (request: TravelRequestRecord) => `${shortDestination(request.destination)} ${periodFor(request.departure)}`;

const requireMember = (groupId: string, userId: string) => {
  const group = groupStore.getGroup(groupId);
  if (!group || !group.members.some((member) => member.userId === userId)) {
    throw AppError.notFound('Travel group not found.');
  }
  return group;
};

const requestFor = (userId: string) => {
  const request = matchingStore.requestForUser(userId);
  if (!request) throw AppError.badRequest('A travel request is required for this group.');
  return request;
};

const memberView = (group: TravelGroupRecord, viewerId: string): GroupMemberView[] =>
  group.members.map((member) => {
    const request = matchingStore.getRequest(member.requestId) ?? matchingStore.requestForUser(member.userId);
    return {
      userId: member.userId,
      requestId: member.requestId,
      name: request?.name ?? 'Student',
      photoDataUrl: request?.photoDataUrl ?? null,
      community: request?.community ?? 'general',
      universityName: request?.universityName ?? null,
      studyLabel: request ? studyLabelFor(request) : null,
      role: member.role,
      isYou: member.userId === viewerId,
      joinedAt: member.joinedAt,
    };
  });

const pendingMembers = (group: TravelGroupRecord): PendingMemberView[] => {
  const memberIds = new Set(group.members.map((member) => member.userId));
  const memberRequestIds = new Set(group.members.map((member) => member.requestId));
  return matchingStore
    .listInvitations()
    .filter((invitation) => {
      if (invitation.status !== 'pending') return false;
      const fromInGroup = memberIds.has(invitation.fromUserId);
      const toInGroup = memberIds.has(invitation.toUserId);
      if (fromInGroup === toInGroup) return false;
      return memberRequestIds.has(invitation.fromRequestId) || memberRequestIds.has(invitation.toRequestId) || fromInGroup || toInGroup;
    })
    .map((invitation) => {
      const outsiderIsRecipient = memberIds.has(invitation.fromUserId);
      const requestId = outsiderIsRecipient ? invitation.toRequestId : invitation.fromRequestId;
      const request = matchingStore.getRequest(requestId);
      return {
        invitationId: invitation.id,
        requestId,
        userId: outsiderIsRecipient ? invitation.toUserId : invitation.fromUserId,
        name: request?.name ?? 'Student',
        photoDataUrl: request?.photoDataUrl ?? null,
        universityName: request?.universityName ?? null,
        studyLabel: request ? studyLabelFor(request) : null,
        invitedAt: invitation.createdAt,
      };
    })
    .filter((member, index, list) => list.findIndex((item) => item.userId === member.userId) === index);
};

const seatsLeft = (group: TravelGroupRecord) => Math.max(group.seats - group.members.length, 0);

const toSummary = (group: TravelGroupRecord): GroupSummary => {
  const messages = groupStore.listMessages(group.id);
  const last = messages.at(-1);
  return {
    id: group.id,
    name: group.name,
    status: group.status,
    pickup: group.pickup,
    destination: group.destination,
    date: group.date,
    departure: group.departure,
    seats: group.seats,
    confirmedCount: group.members.length,
    seatsLeft: seatsLeft(group),
    lastMessage: last?.body ?? null,
    lastMessageAt: last?.createdAt ?? null,
  };
};

const toView = (group: TravelGroupRecord, viewerId: string): GroupView => {
  const host = group.members.find((member) => member.role === 'host');
  const hostRequest = host ? matchingStore.getRequest(host.requestId) : undefined;
  return {
    ...toSummary(group),
    hostUserId: group.hostUserId,
    isHost: group.hostUserId === viewerId,
    createdByName: hostRequest?.name ?? 'Student',
    members: memberView(group, viewerId),
    pendingMembers: pendingMembers(group),
    canConfirm: group.hostUserId === viewerId && group.status === 'forming' && group.members.length >= 2,
    confirmedAt: group.confirmedAt,
  };
};

const addMember = (group: TravelGroupRecord, request: TravelRequestRecord) => {
  if (group.members.some((member) => member.userId === request.userId)) return group;
  if (seatsLeft(group) <= 0) throw AppError.badRequest('This travel group has no seats left.');
  const existing = groupStore.groupForUser(request.userId);
  if (existing && existing.id !== group.id) {
    throw AppError.conflict('This student is already in another travel group.');
  }
  group.members.push({
    userId: request.userId,
    requestId: request.id,
    role: 'member',
    joinedAt: Date.now(),
  });
  return groupStore.saveGroup(group);
};

const personView = (userId: string, phone: string | null): ContactPersonView => {
  const request = matchingStore.requestForUser(userId);
  return {
    userId,
    name: request?.name ?? 'Student',
    photoDataUrl: request?.photoDataUrl ?? null,
    phone,
  };
};

const contactView = (contact: ContactRequestRecord, viewerId: string): ContactRequestView => {
  const direction = contact.fromUserId === viewerId ? 'sent' : 'received';
  const otherId = direction === 'sent' ? contact.toUserId : contact.fromUserId;
  const revealed =
    contact.status === 'accepted' && direction === 'sent' ? matchingStore.requestForUser(otherId)?.phone ?? null : null;
  return {
    id: contact.id,
    status: contact.status,
    direction,
    createdAt: contact.createdAt,
    person: personView(otherId, revealed),
  };
};

export const groupService = {
  groupIdForUser(userId: string) {
    return groupStore.groupForUser(userId)?.id ?? null;
  },

  onInvitationAccepted(fromUserId: string, toUserId: string) {
    const fromRequest = matchingStore.requestForUser(fromUserId);
    const toRequest = matchingStore.requestForUser(toUserId);
    if (!fromRequest || !toRequest) throw AppError.badRequest('Both travellers need a saved travel request.');

    const fromGroup = groupStore.groupForUser(fromUserId);
    const toGroup = groupStore.groupForUser(toUserId);
    if (fromGroup && toGroup && fromGroup.id !== toGroup.id) {
      throw AppError.conflict('These travellers are already in different groups.');
    }
    if (fromGroup && toGroup && fromGroup.id === toGroup.id) return fromGroup;
    if (fromGroup) return addMember(fromGroup, toRequest);
    if (toGroup) return addMember(toGroup, fromRequest);

    const seats = Math.min(6, Math.max(fromRequest.seats, toRequest.seats, 2));
    const group: TravelGroupRecord = {
      id: randomUUID(),
      name: groupNameFor(fromRequest),
      hostUserId: fromUserId,
      status: 'forming',
      pickup: fromRequest.pickup,
      destination: fromRequest.destination,
      date: fromRequest.date,
      departure: fromRequest.departure,
      seats,
      members: [
        { userId: fromUserId, requestId: fromRequest.id, role: 'host', joinedAt: Date.now() },
        { userId: toUserId, requestId: toRequest.id, role: 'member', joinedAt: Date.now() },
      ],
      createdAt: Date.now(),
      confirmedAt: null,
    };
    return groupStore.saveGroup(group);
  },

  listGroups(userId: string): GroupSummary[] {
    const group = groupStore.groupForUser(userId);
    return group ? [toSummary(group)] : [];
  },

  getGroup(groupId: string, userId: string) {
    return toView(requireMember(groupId, userId), userId);
  },

  confirmGroup(groupId: string, userId: string) {
    const group = requireMember(groupId, userId);
    if (group.hostUserId !== userId) throw AppError.forbidden('Only the group host can confirm the travel group.');
    if (group.members.length < 2) throw AppError.badRequest('Confirm the group after at least two travellers have joined.');
    if (group.status !== 'confirmed') {
      group.status = 'confirmed';
      group.confirmedAt = Date.now();
      groupStore.saveGroup(group);
    }
    return toView(group, userId);
  },

  updateSeats(groupId: string, userId: string, seats: number) {
    const group = requireMember(groupId, userId);
    if (group.hostUserId !== userId) throw AppError.forbidden('Only the group host can update seats.');
    if (!Number.isInteger(seats) || seats < group.members.length || seats > 6) {
      throw AppError.badRequest('Seat count must cover confirmed members and stay within 6.');
    }
    group.seats = seats;
    return toView(groupStore.saveGroup(group), userId);
  },

  inviteToGroup(groupId: string, userId: string, toRequestId: string) {
    const group = requireMember(groupId, userId);
    if (seatsLeft(group) <= 0) throw AppError.badRequest('This travel group has no seats left.');
    const target = matchingStore.getRequest(toRequestId);
    if (!target) throw AppError.notFound('Travel request not found.');
    if (group.members.some((member) => member.userId === target.userId)) {
      throw AppError.badRequest('This student is already in the group.');
    }
    const existing = matchingStore.findInvitation(userId, toRequestId);
    if (existing?.status === 'declined') {
      existing.status = 'pending';
      existing.respondedAt = null;
      existing.createdAt = Date.now();
      matchingStore.saveInvitation(existing);
      return toView(group, userId);
    }
    if (existing?.status === 'pending' || existing?.status === 'accepted') return toView(group, userId);
    const fromRequest = requestFor(userId);
    matchingStore.saveInvitation({
      id: randomUUID(),
      fromUserId: userId,
      toUserId: target.userId,
      toRequestId,
      fromRequestId: fromRequest.id,
      status: 'pending',
      createdAt: Date.now(),
      respondedAt: null,
    });
    return toView(group, userId);
  },

  leaveGroup(groupId: string, userId: string) {
    const group = requireMember(groupId, userId);
    group.members = group.members.filter((member) => member.userId !== userId);
    if (group.members.length === 0) {
      groupStore.removeGroup(group.id);
      return { left: true, group: null };
    }
    if (group.hostUserId === userId) {
      const nextHost = group.members[0];
      if (nextHost) {
        group.hostUserId = nextHost.userId;
        nextHost.role = 'host';
      }
    }
    if (group.status === 'confirmed' && group.members.length < 2) {
      group.status = 'forming';
      group.confirmedAt = null;
    }
    groupStore.saveGroup(group);
    return { left: true, group: null };
  },

  listMessages(groupId: string, userId: string): GroupMessageView[] {
    const group = requireMember(groupId, userId);
    return groupStore.listMessages(group.id).map((message) => {
      const request = matchingStore.requestForUser(message.userId);
      return {
        id: message.id,
        userId: message.userId,
        name: request?.name ?? 'Student',
        photoDataUrl: request?.photoDataUrl ?? null,
        body: message.body,
        createdAt: message.createdAt,
        mine: message.userId === userId,
      };
    });
  },

  sendMessage(groupId: string, userId: string, body: string) {
    const group = requireMember(groupId, userId);
    const text = body.trim();
    if (!text) throw AppError.badRequest('Write a message before sending.');
    if (text.length > 1000) throw AppError.badRequest('Messages can be up to 1000 characters.');
    groupStore.saveMessage({
      id: randomUUID(),
      groupId: group.id,
      userId,
      body: text,
      createdAt: Date.now(),
    });
    return this.listMessages(group.id, userId);
  },

  listContacts(groupId: string, userId: string): ContactInbox {
    requireMember(groupId, userId);
    const contacts = groupStore.listContacts(groupId);
    const incoming = contacts.filter((contact) => contact.toUserId === userId).map((contact) => contactView(contact, userId));
    const outgoing = contacts.filter((contact) => contact.fromUserId === userId).map((contact) => contactView(contact, userId));
    const sharedWithMe = contacts
      .filter((contact) => contact.fromUserId === userId && contact.status === 'accepted')
      .map((contact) => personView(contact.toUserId, matchingStore.requestForUser(contact.toUserId)?.phone ?? null));
    const sharedByMe = contacts
      .filter((contact) => contact.toUserId === userId && contact.status === 'accepted')
      .map((contact) => personView(contact.fromUserId, null));
    return { incoming, outgoing, sharedWithMe, sharedByMe };
  },

  requestContact(groupId: string, userId: string, toUserId: string) {
    const group = requireMember(groupId, userId);
    if (toUserId === userId) throw AppError.badRequest('You already have your own number.');
    if (!group.members.some((member) => member.userId === toUserId)) {
      throw AppError.badRequest('You can only request a number from a confirmed group member.');
    }
    const existing = groupStore.findContact(groupId, userId, toUserId);
    if (existing?.status === 'declined') {
      existing.status = 'pending';
      existing.respondedAt = null;
      existing.createdAt = Date.now();
      groupStore.saveContact(existing);
      return this.listContacts(groupId, userId);
    }
    if (existing) return this.listContacts(groupId, userId);
    groupStore.saveContact({
      id: randomUUID(),
      groupId,
      fromUserId: userId,
      toUserId,
      status: 'pending',
      createdAt: Date.now(),
      respondedAt: null,
    });
    return this.listContacts(groupId, userId);
  },

  respondToContact(groupId: string, contactId: string, userId: string, status: 'accepted' | 'declined') {
    requireMember(groupId, userId);
    const contact = groupStore.getContact(contactId);
    if (!contact || contact.groupId !== groupId || contact.toUserId !== userId) {
      throw AppError.notFound('Contact request not found.');
    }
    if (contact.status !== 'pending') throw AppError.badRequest('This contact request has already been answered.');
    contact.status = status;
    contact.respondedAt = Date.now();
    groupStore.saveContact(contact);
    return this.listContacts(groupId, userId);
  },

  revokeContact(groupId: string, userId: string, viewerUserId: string) {
    requireMember(groupId, userId);
    const contact = groupStore.findContact(groupId, viewerUserId, userId);
    if (!contact || contact.status !== 'accepted') throw AppError.notFound('No shared number to revoke.');
    contact.status = 'declined';
    contact.respondedAt = Date.now();
    groupStore.saveContact(contact);
    return this.listContacts(groupId, userId);
  },
};
