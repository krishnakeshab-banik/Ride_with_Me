import { previewFareApi } from '@/services/dev/previewFareApi';

/** Preview individual share for a shared cab. Not a live provider quote. */
export const estimatedSeatShare = (distanceKm: number, travellers: number): number => {
  const comparison = previewFareApi.compare(Math.max(4, distanceKm), Math.max(2, travellers), 'cab');
  const lowest = comparison.options.find((option) => option.lowest) ?? comparison.options[0];
  return lowest?.breakdown.estimatedShare ?? 0;
};
