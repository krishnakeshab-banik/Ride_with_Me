export type TripStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface TripShareRecord {
  userId: string;
  amount: number;
  paid: boolean;
  paidAt: number | null;
}

export interface TripSplitRecord {
  fare: number;
  createdAt: number;
  createdBy: string;
  shares: TripShareRecord[];
}

export interface TripRatingRecord {
  fromUserId: string;
  toUserId: string;
  stars: number;
  createdAt: number;
}

export interface TripRecord {
  groupId: string;
  memberIds: string[];
  status: TripStatus;
  startedAt: number | null;
  completedAt: number | null;
  cancelledAt: number | null;
  cancelReason: string | null;
  split: TripSplitRecord | null;
  ratings: TripRatingRecord[];
}

export interface TripMemberView {
  userId: string;
  name: string;
  photoDataUrl: string | null;
  isYou: boolean;
  amount: number | null;
  paid: boolean;
}

export interface TripSummary {
  groupId: string;
  name: string;
  status: TripStatus;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  travellers: number;
  fare: number | null;
  myShare: number | null;
  myPaid: boolean;
}

export interface TripView extends TripSummary {
  isHost: boolean;
  members: TripMemberView[];
  canStart: boolean;
  canComplete: boolean;
  canCancel: boolean;
  canCreateSplit: boolean;
  canRate: boolean;
  rated: boolean;
  cancelReason: string | null;
  paidCount: number;
  pendingCount: number;
}
