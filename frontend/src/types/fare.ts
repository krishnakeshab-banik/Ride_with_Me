export type FareProvider = 'uber' | 'ola' | 'rapido';
export type FareCategory = 'bike' | 'auto' | 'cab' | 'xl';

export interface FareTripContext {
  groupId: string | null;
  groupName: string | null;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  travellers: number;
}

export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  taxesAndFees: number;
  estimatedTotal: number;
  estimatedShare: number;
}

export interface FareOption {
  id: string;
  provider: FareProvider;
  providerName: string;
  category: FareCategory;
  categoryLabel: string;
  vehicleLabel: string;
  etaMinutes: number;
  breakdown: FareBreakdown;
  lowest: boolean;
  handoffUrl: string;
}

export interface FareComparison {
  source: 'preview';
  distanceKm: number;
  travellers: number;
  options: FareOption[];
  lowestOptionId: string | null;
  note: string;
}

export interface FareSelection {
  distanceKm: number;
  option: FareOption;
  context: FareTripContext;
}

export interface SharedBooking {
  groupId: string | null;
  provider: FareProvider;
  providerName: string;
  vehicleLabel: string;
  fare: number;
  bookingReference: string;
  note: string;
  sharedAt: number;
}
