import { afterEach, describe, expect, it, vi } from 'vitest';
import { matchingService } from '../src/matching/matching.service';
import { matchingStore } from '../src/matching/matching.store';
import { browsePartners } from '../src/matching/matching.rules';
import type { RequesterProfile } from '../src/matching/matching.types';

const profile = (id: string, name: string): RequesterProfile => ({
  id,
  name,
  photoDataUrl: null,
  community: 'university',
  universityName: 'IIT Bombay',
  emailVerified: true,
});

const draft = {
  pickup: 'IIT Bombay Main Gate',
  destination: 'CSMIA Terminal 2',
  date: '2026-12-12',
  departure: '17:30',
  flexibilityMinutes: 15,
  seats: 2,
  transport: null,
};

afterEach(() => {
  matchingStore.reset();
  vi.useRealTimers();
});

describe('matching search lifecycle', () => {
  it('keeps candidates empty until the backend finishes checking stored requests', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T12:00:00.000Z'));
    matchingService.createRequest(profile('user-1', 'Aarav'), draft);
    const started = matchingService.startSearch(profile('user-1', 'Aarav'));

    expect(matchingService.getSearch(started.id, 'user-1').status).toBe('initialising');
    expect(matchingService.getSearch(started.id, 'user-1').candidates).toEqual([]);

    vi.setSystemTime(new Date('2026-12-12T12:00:01.000Z'));
    expect(matchingService.getSearch(started.id, 'user-1').status).toBe('searching_nearby');

    vi.setSystemTime(new Date('2026-12-12T12:00:02.000Z'));
    expect(matchingService.getSearch(started.id, 'user-1').status).toBe('checking_destination');

    vi.setSystemTime(new Date('2026-12-12T12:00:03.000Z'));
    expect(matchingService.getSearch(started.id, 'user-1').status).toBe('checking_time');

    vi.setSystemTime(new Date('2026-12-12T12:00:04.000Z'));
    const finished = matchingService.getSearch(started.id, 'user-1');
    expect(finished.status).toBe('no_matches');
    expect(finished.candidates).toEqual([]);
  });

  it('returns a stored compatible request only after the search stages complete', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T12:00:00.000Z'));
    matchingService.createRequest(profile('user-1', 'Aarav'), draft);
    matchingService.createRequest(profile('user-2', 'Ananya'), { ...draft, departure: '17:40' });
    const started = matchingService.startSearch(profile('user-1', 'Aarav'));

    vi.setSystemTime(new Date('2026-12-12T12:00:03.000Z'));
    expect(matchingService.getSearch(started.id, 'user-1').status).toBe('checking_time');
    expect(matchingService.getSearch(started.id, 'user-1').candidates).toEqual([]);

    vi.setSystemTime(new Date('2026-12-12T12:00:04.000Z'));
    const finished = matchingService.getSearch(started.id, 'user-1');
    expect(finished.status).toBe('match_found');
    expect(finished.candidates).toHaveLength(1);
    expect(finished.candidates[0]?.name).toBe('Ananya');
  });

  it('lists only shared requests for the same destination when browsing', () => {
    const partner = matchingService.createRequest(profile('user-2', 'Ananya'), draft);
    expect(matchingService.browse('user-1', { destination: 'CSMIA Terminal 2' })).toHaveLength(0);
    matchingService.shareRequest('user-2', true);
    expect(matchingService.browse('user-1', { destination: 'CSMIA Terminal 2' })).toHaveLength(1);
    expect(matchingService.browse('user-1', { destination: 'Dadar Station' })).toHaveLength(0);
    expect(browsePartners(null, matchingStore.listRequests(), { pickup: 'Andheri', departureWindow: 'evening' }, 'user-1')).toHaveLength(
      0,
    );
    matchingService.createRequest(profile('user-1', 'Aarav'), draft);
    expect(matchingService.browse('user-1', { pickup: 'IIT Bombay Main Gate' })).toHaveLength(1);
    const invitation = matchingService.sendInvitation('user-1', partner.id);
    expect(invitation.status).toBe('pending');
    expect(matchingService.listInvitations('user-2').received).toHaveLength(1);
    const accepted = matchingService.acceptInvitation(invitation.id, 'user-2');
    expect(accepted.status).toBe('accepted');
    expect(matchingService.listInvitations('user-1').sent[0]?.status).toBe('accepted');
  });

  it('returns the active search instead of starting a second one', () => {
    matchingService.createRequest(profile('user-1', 'Aarav'), draft);
    const first = matchingService.startSearch(profile('user-1', 'Aarav'));
    const again = matchingService.startSearch(profile('user-1', 'Aarav'));
    expect(again.id).toBe(first.id);
    expect(matchingService.getCurrentSearch('user-1')?.id).toBe(first.id);
  });

  it('lets the recipient decline a pending invitation', () => {
    matchingService.createRequest(profile('user-1', 'Aarav'), draft);
    const partner = matchingService.createRequest(profile('user-2', 'Ananya'), draft);
    const invitation = matchingService.sendInvitation('user-1', partner.id);
    const declined = matchingService.declineInvitation(invitation.id, 'user-2');
    expect(declined.status).toBe('declined');
    expect(() => matchingService.acceptInvitation(invitation.id, 'user-2')).toThrow(
      'This invitation has already been answered.',
    );
  });
});
