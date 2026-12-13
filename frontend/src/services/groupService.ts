import { apiClient } from '@/services/apiClient';
import type { ContactInbox, GroupMessageView, GroupSummary, GroupView } from '@/types/group';

export const groupService = {
  async listGroups(): Promise<GroupSummary[]> {
    const { data } = await apiClient.get<{ groups: GroupSummary[] }>('/groups');
    return data.groups;
  },

  async getGroup(groupId: string): Promise<GroupView> {
    const { data } = await apiClient.get<{ group: GroupView }>(`/groups/${groupId}`);
    return data.group;
  },

  async confirmGroup(groupId: string): Promise<GroupView> {
    const { data } = await apiClient.post<{ group: GroupView }>(`/groups/${groupId}/confirm`);
    return data.group;
  },

  async updateSeats(groupId: string, seats: number): Promise<GroupView> {
    const { data } = await apiClient.patch<{ group: GroupView }>(`/groups/${groupId}/seats`, { seats });
    return data.group;
  },

  async inviteMember(groupId: string, toRequestId: string): Promise<GroupView> {
    const { data } = await apiClient.post<{ group: GroupView }>(`/groups/${groupId}/invitations`, { toRequestId });
    return data.group;
  },

  async leaveGroup(groupId: string): Promise<void> {
    await apiClient.post(`/groups/${groupId}/leave`);
  },

  async listMessages(groupId: string): Promise<GroupMessageView[]> {
    const { data } = await apiClient.get<{ messages: GroupMessageView[] }>(`/groups/${groupId}/messages`);
    return data.messages;
  },

  async sendMessage(groupId: string, body: string): Promise<GroupMessageView[]> {
    const { data } = await apiClient.post<{ messages: GroupMessageView[] }>(`/groups/${groupId}/messages`, { body });
    return data.messages;
  },

  async listContacts(groupId: string): Promise<ContactInbox> {
    const { data } = await apiClient.get<ContactInbox>(`/groups/${groupId}/contacts`);
    return data;
  },

  async requestContact(groupId: string, toUserId: string): Promise<ContactInbox> {
    const { data } = await apiClient.post<ContactInbox>(`/groups/${groupId}/contacts`, { toUserId });
    return data;
  },

  async acceptContact(groupId: string, contactId: string): Promise<ContactInbox> {
    const { data } = await apiClient.post<ContactInbox>(`/groups/${groupId}/contacts/${contactId}/accept`);
    return data;
  },

  async declineContact(groupId: string, contactId: string): Promise<ContactInbox> {
    const { data } = await apiClient.post<ContactInbox>(`/groups/${groupId}/contacts/${contactId}/decline`);
    return data;
  },

  async revokeContact(groupId: string, viewerUserId: string): Promise<ContactInbox> {
    const { data } = await apiClient.post<ContactInbox>(`/groups/${groupId}/contacts/revoke`, { viewerUserId });
    return data;
  },
};
