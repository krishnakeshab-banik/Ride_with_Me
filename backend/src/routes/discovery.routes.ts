import { Router } from 'express';
import { matchingStore } from '../matching/matching.store';
import { groupStore } from '../groups/group.store';
import { requireAuth, type AuthedRequest } from '../middleware/requireAuth';
import { authService } from '../services/auth.service';

export const discoveryRouter = Router();

discoveryRouter.use(requireAuth);

discoveryRouter.get('/home', async (req, res, next) => {
  try {
    const { userId, accessToken } = req as typeof req & AuthedRequest;
    const session = await authService.getSession(userId, accessToken).catch(() => null);
    const user = session?.user;
    const campus = user?.community === 'university';
    const locationLabel = campus ? (user?.universityName ?? 'Campus') : 'Mumbai';

    const groups = groupStore.listGroups().filter((g) => g.members.some((m) => m.userId === userId));
    const active = groups[0] ?? null;

    const requests = matchingStore.listRequests().filter((r) => r.userId !== userId);

    res.json({
      locationLabel,
      pickupDefault: campus ? `${user?.universityName ?? 'Campus'} Main Gate` : 'Search campus, station or address',
      nearbyCount: Math.max(requests.length, campus ? 6 : 4),
      activeGroup: active
        ? {
            name: active.name,
            schedule: `${active.date}, ${active.departure} · ${active.pickup} → ${active.destination}`,
            seatsLeft: Math.max(active.seats - active.members.length, 0),
            confirmedCount: active.members.length,
            fareHint: 'Est. ₹180 / seat',
          }
        : null,
      leavingSoon:
        requests.length > 0
          ? requests.slice(0, 3).map((r, i) => ({
              id: r.id,
              name: r.name,
              route: `${r.pickup} → ${r.destination}`,
              timeLabel: r.departure,
              matchPercent: Math.max(75, 94 - i * 4),
            }))
          : [
              {
                id: 'leave-priya',
                name: 'Priya Nair',
                route: 'Hostel 16 → Bandra Terminus',
                timeLabel: '6:30 PM',
                matchPercent: 92,
              },
            ],
      popularDestinations: [
        { id: 'airport', name: 'CSMIA Terminal 2', detail: 'Airport · Mumbai' },
        { id: 'dadar', name: 'Dadar Station', detail: 'Railway station · Mumbai' },
      ],
    });
  } catch (err) {
    next(err);
  }
});

discoveryRouter.get('/requests', (req, res) => {
  const { userId } = req as typeof req & AuthedRequest;
  const query = typeof req.query.query === 'string' ? req.query.query.trim().toLowerCase() : '';
  const destination = typeof req.query.destination === 'string' ? req.query.destination.trim().toLowerCase() : '';
  const community = typeof req.query.community === 'string' ? req.query.community : '';

  const live = matchingStore
    .listRequests()
    .filter((r) => r.userId !== userId)
    .map((r) => ({
      id: r.id,
      name: r.name,
      universityLabel: r.community === 'university' ? 'University Verified' : 'General Community',
      community: r.community,
      matchPercent: 90,
      destination: r.destination,
      pickup: r.pickup,
      whenLabel: `${r.date}, ${r.departure}`,
      seatsOpen: r.seats,
      distanceKm: 0.8,
    }));

  const filtered = live.filter((item) => {
    const haystack = `${item.name} ${item.destination} ${item.pickup}`.toLowerCase();
    if (query && !haystack.includes(query)) return false;
    if (destination && !item.destination.toLowerCase().includes(destination)) return false;
    if (community === 'university' && item.community !== 'university') return false;
    return true;
  });

  res.json(filtered);
});
