import { Router } from 'express';
import { matchingStore } from '../matching/matching.store';
import { requireAuth, type AuthedRequest } from '../middleware/requireAuth';

export const notificationRouter = Router();

notificationRouter.use(requireAuth);

notificationRouter.get('/', (req, res) => {
  const { userId } = req as typeof req & AuthedRequest;
  const invitations = matchingStore
    .listInvitations()
    .filter((inv) => inv.toUserId === userId && inv.status === 'pending');

  const items = invitations.map((inv) => ({
    id: `inv-${inv.id}`,
    section: 'today' as const,
    title: 'Invitation received',
    body: 'Someone travelling your way asked to share the next ride.',
    timeLabel: 'Just now',
    isNew: true,
  }));

  res.json(items);
});
