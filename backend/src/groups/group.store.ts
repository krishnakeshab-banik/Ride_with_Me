import { tripStore } from '../trips/trip.store';
import type { ContactRequestRecord, GroupMessageRecord, TravelGroupRecord } from './group.types';

const groups = new Map<string, TravelGroupRecord>();
const messages = new Map<string, GroupMessageRecord>();
const contacts = new Map<string, ContactRequestRecord>();

export const groupStore = {
  saveGroup(group: TravelGroupRecord) {
    groups.set(group.id, group);
    return group;
  },
  getGroup(id: string) {
    return groups.get(id);
  },
  listGroups() {
    return [...groups.values()];
  },
  groupForUser(userId: string) {
    return [...groups.values()].find((group) => group.members.some((member) => member.userId === userId));
  },
  removeGroup(id: string) {
    groups.delete(id);
    for (const message of [...messages.values()]) {
      if (message.groupId === id) messages.delete(message.id);
    }
    for (const contact of [...contacts.values()]) {
      if (contact.groupId === id) contacts.delete(contact.id);
    }
  },
  saveMessage(message: GroupMessageRecord) {
    messages.set(message.id, message);
    return message;
  },
  listMessages(groupId: string) {
    return [...messages.values()]
      .filter((message) => message.groupId === groupId)
      .sort((left, right) => left.createdAt - right.createdAt);
  },
  saveContact(contact: ContactRequestRecord) {
    contacts.set(contact.id, contact);
    return contact;
  },
  getContact(id: string) {
    return contacts.get(id);
  },
  listContacts(groupId: string) {
    return [...contacts.values()].filter((contact) => contact.groupId === groupId);
  },
  findContact(groupId: string, fromUserId: string, toUserId: string) {
    return [...contacts.values()].find(
      (contact) => contact.groupId === groupId && contact.fromUserId === fromUserId && contact.toUserId === toUserId,
    );
  },
  reset() {
    groups.clear();
    messages.clear();
    contacts.clear();
    tripStore.reset();
  },
};
