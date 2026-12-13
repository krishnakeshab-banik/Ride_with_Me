export type TripStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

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
