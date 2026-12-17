import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { discoveryService } from '../src/discovery/discovery.service';
import { matchingStore } from '../src/matching/matching.store';

const app = createApp();

describe('discovery APIs', () => {
  beforeEach(() => {
    matchingStore.reset();
  });

  it('requires a session for the home feed', async () => {
    const res = await request(app).get('/api/discovery/home');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('builds a home feed from stored travel requests', async () => {
    matchingStore.saveRequest({
      id: 'req-other',
      userId: 'student-2',
      name: 'Rohan Kulkarni',
      photoDataUrl: null,
      community: 'university',
      universityName: 'IIT Bombay',
      emailVerified: true,
      programmeLabel: 'Computer Science',
      academicYear: 'year-2',
      phone: null,
      pickup: 'IIT Main Gate',
      destination: 'CSMIA Terminal 2',
      date: '2026-12-15',
      departure: '17:30',
      flexibilityMinutes: 15,
      seats: 2,
      transport: null,
      createdAt: Date.now(),
    });

    const feed = await discoveryService.getHomeFeed('student-1');
    expect(feed.nearbyCount).toBe(1);
    expect(feed.popularDestinations[0]?.name).toBe('CSMIA Terminal 2');
    expect(feed.leavingSoon[0]?.name).toBe('Rohan Kulkarni');
  });

  it('lists open travel requests and notifications', () => {
    expect(discoveryService.listRequests('student-1', {})).toEqual([]);
    expect(discoveryService.listNotifications('student-1')).toEqual([]);
  });
});
