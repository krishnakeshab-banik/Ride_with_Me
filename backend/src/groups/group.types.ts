export type GroupStatus = 'forming' | 'confirmed';
export type ContactRequestStatus = 'pending' | 'accepted' | 'declined';

export interface GroupMemberRecord {
  userId: string;
  requestId: string;
  role: 'host' | 'member';
  joinedAt: number;
}

export interface TravelGroupRecord {
  id: string;
  name: string;
  hostUserId: string;
  status: GroupStatus;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  seats: number;
  members: GroupMemberRecord[];
  createdAt: number;
  confirmedAt: number | null;
}

export interface GroupMessageRecord {
  id: string;
  groupId: string;
  userId: string;
  body: string;
  createdAt: number;
}

export interface ContactRequestRecord {
  id: string;
  groupId: string;
  fromUserId: string;
  toUserId: string;
  status: ContactRequestStatus;
  createdAt: number;
  respondedAt: number | null;
}

export interface GroupMemberView {
  userId: string;
  requestId: string;
  name: string;
  photoDataUrl: string | null;
  community: 'university' | 'general';
  universityName: string | null;
  studyLabel: string | null;
  role: 'host' | 'member';
  isYou: boolean;
  joinedAt: number;
}

export interface PendingMemberView {
  invitationId: string;
  requestId: string;
  userId: string;
  name: string;
  photoDataUrl: string | null;
  universityName: string | null;
  studyLabel: string | null;
  invitedAt: number;
}

export interface GroupSummary {
  id: string;
  name: string;
  status: GroupStatus;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  seats: number;
  confirmedCount: number;
  seatsLeft: number;
  lastMessage: string | null;
  lastMessageAt: number | null;
}

export interface GroupView extends GroupSummary {
  hostUserId: string;
  isHost: boolean;
  createdByName: string;
  members: GroupMemberView[];
  pendingMembers: PendingMemberView[];
  canConfirm: boolean;
  confirmedAt: number | null;
}

export interface GroupMessageView {
  id: string;
  userId: string;
  name: string;
  photoDataUrl: string | null;
  body: string;
  createdAt: number;
  mine: boolean;
}

export interface ContactPersonView {
  userId: string;
  name: string;
  photoDataUrl: string | null;
  phone: string | null;
}

export interface ContactRequestView {
  id: string;
  status: ContactRequestStatus;
  direction: 'sent' | 'received';
  createdAt: number;
  person: ContactPersonView;
}

export interface ContactInbox {
  incoming: ContactRequestView[];
  outgoing: ContactRequestView[];
  sharedWithMe: ContactPersonView[];
  sharedByMe: ContactPersonView[];
}
