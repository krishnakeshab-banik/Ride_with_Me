import { afterEach, describe, expect, it } from 'vitest';
import { groupService } from '../src/groups/group.service';
import { matchingService } from '../src/matching/matching.service';
import { matchingStore } from '../src/matching/matching.store';
import type { RequesterProfile } from '../src/matching/matching.types';

const profile = (id: string, name: string, phone: string): RequesterProfile => ({
  id,
  name,
  photoDataUrl: null,
  community: 'university',
  universityName: 'IIT Bombay',
  emailVerified: true,
  programmeLabel: 'Computer Science',
  academicYear: 'year-3',
  phone,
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

afterEach(() => {
  matchingStore.reset();
});

describe('travel groups', () => {
  it('forms a group only after an invitation is accepted', () => {
    matchingService.createRequest(profile('user-1', 'Aarav Mehta', '9876543210'), draft);
    const partner = matchingService.createRequest(profile('user-2', 'Ananya Sharma', '9876500001'), draft);
    const invitation = matchingService.sendInvitation('user-1', partner.id);

    expect(groupService.listGroups('user-1')).toEqual([]);
    matchingService.acceptInvitation(invitation.id, 'user-2');

    const groups = groupService.listGroups('user-1');
    expect(groups).toHaveLength(1);
    const group = groupService.getGroup(groups[0]!.id, 'user-1');
    expect(group.status).toBe('forming');
    expect(group.members.map((member) => member.name)).toEqual(['Aarav Mehta', 'Ananya Sharma']);
    expect(group.pendingMembers).toEqual([]);
    expect(group.seats).toBe(4);
    expect(group.seatsLeft).toBe(2);
    expect(() => groupService.getGroup(group.id, 'user-3')).toThrow('Travel group not found.');
  });

  it('lists a pending invitation and confirms the group for the host', () => {
    matchingService.createRequest(profile('user-1', 'Aarav Mehta', '9876543210'), draft);
    const ananya = matchingService.createRequest(profile('user-2', 'Ananya Sharma', '9876500001'), draft);
    const rohan = matchingService.createRequest(profile('user-3', 'Rohan Kulkarni', '9876500002'), draft);
    const accepted = matchingService.sendInvitation('user-1', ananya.id);
    matchingService.acceptInvitation(accepted.id, 'user-2');
    const groupId = groupService.listGroups('user-1')[0]!.id;

    groupService.inviteToGroup(groupId, 'user-1', rohan.id);
    const forming = groupService.getGroup(groupId, 'user-1');
    expect(forming.pendingMembers).toHaveLength(1);
    expect(forming.pendingMembers[0]?.name).toBe('Rohan Kulkarni');

    expect(() => groupService.confirmGroup(groupId, 'user-2')).toThrow('Only the group host can confirm the travel group.');
    const confirmed = groupService.confirmGroup(groupId, 'user-1');
    expect(confirmed.status).toBe('confirmed');
    expect(confirmed.confirmedCount).toBe(2);
  });

  it('stores chat messages for members and keeps phone numbers private until accepted', () => {
    matchingService.createRequest(profile('user-1', 'Aarav Mehta', '9876543210'), draft);
    const partner = matchingService.createRequest(profile('user-2', 'Ananya Sharma', '9876500001'), draft);
    const invitation = matchingService.sendInvitation('user-1', partner.id);
    matchingService.acceptInvitation(invitation.id, 'user-2');
    const groupId = groupService.listGroups('user-1')[0]!.id;

    const messages = groupService.sendMessage(groupId, 'user-1', 'I will compare the fares here.');
    expect(messages).toHaveLength(1);
    expect(messages[0]?.body).toBe('I will compare the fares here.');
    expect(() => groupService.listMessages(groupId, 'user-9')).toThrow('Travel group not found.');

    groupService.requestContact(groupId, 'user-2', 'user-1');
    const before = groupService.listContacts(groupId, 'user-2');
    expect(before.outgoing[0]?.person.phone).toBeNull();
    expect(before.sharedWithMe).toEqual([]);

    const contactId = before.outgoing[0]!.id;
    groupService.respondToContact(groupId, contactId, 'user-1', 'accepted');
    const after = groupService.listContacts(groupId, 'user-2');
    expect(after.sharedWithMe[0]?.phone).toBe('9876543210');

    groupService.revokeContact(groupId, 'user-1', 'user-2');
    expect(groupService.listContacts(groupId, 'user-2').sharedWithMe).toEqual([]);
  });
});
