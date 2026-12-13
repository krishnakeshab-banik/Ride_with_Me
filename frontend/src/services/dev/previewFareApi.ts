import type { FareCategory, FareComparison, FareOption, FareProvider } from '@/types/fare';

/**
 * Transparent preview estimate model.
 * These figures are not live Uber, Ola or Rapido quotes.
 */
const categories: Array<{
  category: FareCategory;
  categoryLabel: string;
  vehicleLabel: string;
  baseFare: number;
  perKm: number;
  providers: FareProvider[];
}> = [
  { category: 'bike', categoryLabel: 'Bike', vehicleLabel: 'Bike', baseFare: 25, perKm: 8, providers: ['rapido'] },
  { category: 'auto', categoryLabel: 'Auto', vehicleLabel: 'Auto', baseFare: 30, perKm: 12, providers: ['uber', 'ola', 'rapido'] },
  { category: 'cab', categoryLabel: 'Cab', vehicleLabel: 'Cab', baseFare: 55, perKm: 16, providers: ['uber', 'ola', 'rapido'] },
  { category: 'xl', categoryLabel: 'XL', vehicleLabel: 'XL cab', baseFare: 90, perKm: 22, providers: ['uber', 'ola'] },
];

const providerMeta: Record<FareProvider, { name: string; multiplier: number; etaBase: number; handoffUrl: string }> = {
  uber: { name: 'Uber', multiplier: 1.08, etaBase: 6, handoffUrl: 'https://m.uber.com/' },
  ola: { name: 'Ola', multiplier: 1, etaBase: 7, handoffUrl: 'https://book.olacabs.com/' },
  rapido: { name: 'Rapido', multiplier: 0.92, etaBase: 5, handoffUrl: 'https://www.rapido.bike/' },
};

const roundRupee = (value: number) => Math.round(value);

export const previewFareApi = {
  compare(distanceKm: number, travellers: number, category: FareCategory | 'all' = 'all'): FareComparison {
    const safeDistance = Math.max(1, Math.min(200, distanceKm));
    const safeTravellers = Math.max(1, travellers);
    const options: FareOption[] = [];

    for (const item of categories) {
      if (category !== 'all' && item.category !== category) continue;
      for (const provider of item.providers) {
        const meta = providerMeta[provider];
        const baseFare = roundRupee(item.baseFare * meta.multiplier);
        const distanceFare = roundRupee(item.perKm * safeDistance * meta.multiplier);
        const taxesAndFees = roundRupee((baseFare + distanceFare) * 0.05);
        const estimatedTotal = baseFare + distanceFare + taxesAndFees;
        options.push({
          id: `${provider}-${item.category}`,
          provider,
          providerName: meta.name,
          category: item.category,
          categoryLabel: item.categoryLabel,
          vehicleLabel: `${meta.name} ${item.vehicleLabel}`,
          etaMinutes: meta.etaBase + (item.category === 'xl' ? 3 : 0),
          breakdown: {
            baseFare,
            distanceFare,
            taxesAndFees,
            estimatedTotal,
            estimatedShare: roundRupee(estimatedTotal / safeTravellers),
          },
          lowest: false,
          handoffUrl: meta.handoffUrl,
        });
      }
    }

    options.sort((left, right) => left.breakdown.estimatedTotal - right.breakdown.estimatedTotal);
    const lowest = options[0];
    if (lowest) lowest.lowest = true;

    return {
      source: 'preview',
      distanceKm: safeDistance,
      travellers: safeTravellers,
      options,
      lowestOptionId: lowest?.id ?? null,
      note: 'Preview estimates from a transparent fare model. They are not live Uber, Ola or Rapido quotes.',
    };
  },
};
