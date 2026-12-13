import { describe, expect, it } from 'vitest';
import { getAge, isAdult, parseBirthDate } from './age';

describe('age helpers', () => {
  const today = new Date(2026, 11, 12);

  it('rejects impossible dates', () => {
    expect(parseBirthDate({ day: '31', month: '2', year: '2004' })).toBeNull();
  });

  it('calculates age and adult status', () => {
    expect(getAge({ day: '21', month: '8', year: '2004' }, today)).toBe(22);
    expect(isAdult({ day: '21', month: '8', year: '2004' }, today)).toBe(true);
    expect(isAdult({ day: '13', month: '12', year: '2008' }, today)).toBe(false);
  });
});
