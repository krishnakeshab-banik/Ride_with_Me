import { describe, expect, it } from 'vitest';
import { findCompatiblePartners, isEligible } from '../src/matching/matching.rules';
import type { TravelRequestRecord } from '../src/matching/matching.types';

const request = (overrides: Partial<TravelRequestRecord>): TravelRequestRecord => ({
  id: 'req',
  userId: 'user',
  name: 'Student',
  photoDataUrl: null,
  community: 'university',
  universityName: 'IIT Bombay',
  emailVerified: true,
  programmeLabel: null,
  academicYear: null,
  phone: null,
  pickup: 'IIT Bombay Main Gate',
  destination: 'CSMIA Terminal 2',
  date: '2026-12-12',
  departure: '17:30',
  flexibilityMinutes: 15,
  seats: 2,
  transport: null,
  shared: false,
  createdAt: 1,
  ...overrides,
});

describe('matching rules', () => {
  it('accepts a same-campus traveller with a similar destination and time', () => {
    const requester = request({ id: 'a', userId: 'a' });
    const candidate = request({ id: 'b', userId: 'b', departure: '17:40' });
    expect(isEligible(requester, candidate)).toBe(true);
  });

  it('rejects a different destination and the requester themself', () => {
    const requester = request({ id: 'a', userId: 'a' });
    expect(isEligible(requester, request({ id: 'a', userId: 'a' }))).toBe(false);
    expect(isEligible(requester, request({ id: 'c', userId: 'c', destination: 'Dadar Station' }))).toBe(false);
  });

  it('returns only stored compatible requests', () => {
    const requester = request({ id: 'a', userId: 'a' });
    const matches = findCompatiblePartners(requester, [
      requester,
      request({ id: 'b', userId: 'b', name: 'Ananya' }),
      request({ id: 'c', userId: 'c', destination: 'Dadar Station' }),
    ]);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.name).toBe('Ananya');
    expect(matches[0]?.matchPercent).toBeGreaterThan(0);
  });

  it('does not match a different community or a destination that only shares a generic word', () => {
    const requester = request({ id: 'a', userId: 'a' });
    expect(
      isEligible(
        requester,
        request({ id: 'g', userId: 'g', community: 'general', universityName: null, destination: 'CSMIA Terminal 2' }),
      ),
    ).toBe(false);
    expect(isEligible(requester, request({ id: 't', userId: 't', destination: 'Andheri Station' }))).toBe(false);
  });
});
