import { describe, expect, it } from 'vitest';
import { previewFareApi } from './previewFareApi';

describe('preview fare estimates', () => {
  it('sorts preview options by estimated total and marks the lowest', () => {
    const comparison = previewFareApi.compare(20, 3, 'all');
    expect(comparison.source).toBe('preview');
    expect(comparison.options.length).toBeGreaterThan(3);
    expect(comparison.options[0]?.lowest).toBe(true);
    expect(comparison.lowestOptionId).toBe(comparison.options[0]?.id);
    for (let index = 1; index < comparison.options.length; index += 1) {
      expect(comparison.options[index]!.breakdown.estimatedTotal).toBeGreaterThanOrEqual(
        comparison.options[index - 1]!.breakdown.estimatedTotal,
      );
    }
  });

  it('filters by vehicle category and splits the estimate across travellers', () => {
    const comparison = previewFareApi.compare(10, 4, 'cab');
    expect(comparison.options.every((option) => option.category === 'cab')).toBe(true);
    const option = comparison.options[0]!;
    expect(option.breakdown.estimatedShare).toBe(Math.round(option.breakdown.estimatedTotal / 4));
  });
});
