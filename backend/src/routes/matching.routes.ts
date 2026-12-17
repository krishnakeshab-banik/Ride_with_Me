import { Router } from 'express';
import {
  acceptInvitation,
  browsePartners,
  cancelSearch,
  continueSearch,
  createTravelRequest,
  shareTravelRequest,
  declineInvitation,
  getInvitation,
  getMyTravelRequest,
  getPartner,
  syncRequester,
  getCurrentSearch,
  getSearch,
  listInvitations,
  sendInvitation,
  startSearch,
} from '../controllers/matching.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  browseQuerySchema,
  createRequestSchema,
  invitationParamsSchema,
  invitationSchema,
  partnerParamsSchema,
  searchParamsSchema,
  startSearchSchema,
} from '../validators/matching.validators';

export const matchingRouter = Router();

matchingRouter.use(requireAuth);
matchingRouter.get('/travel-requests/me', getMyTravelRequest);
matchingRouter.patch('/travel-requests/me', validate(startSearchSchema), syncRequester);
matchingRouter.post('/travel-requests', validate(createRequestSchema), createTravelRequest);
matchingRouter.patch('/travel-requests/me/share', shareTravelRequest);
matchingRouter.post('/searches', validate(startSearchSchema), startSearch);
matchingRouter.get('/searches/current', getCurrentSearch);
matchingRouter.get('/searches/:searchId', validate(searchParamsSchema, 'params'), getSearch);
matchingRouter.post('/searches/:searchId/continue', validate(searchParamsSchema, 'params'), continueSearch);
matchingRouter.post('/searches/:searchId/cancel', validate(searchParamsSchema, 'params'), cancelSearch);
matchingRouter.get('/partners', validate(browseQuerySchema, 'query'), browsePartners);
matchingRouter.get('/partners/:requestId', validate(partnerParamsSchema, 'params'), getPartner);
matchingRouter.get('/invitations', listInvitations);
matchingRouter.post('/invitations', validate(invitationSchema), sendInvitation);
matchingRouter.get('/invitations/:invitationId', validate(invitationParamsSchema, 'params'), getInvitation);
matchingRouter.post('/invitations/:invitationId/accept', validate(invitationParamsSchema, 'params'), acceptInvitation);
matchingRouter.post('/invitations/:invitationId/decline', validate(invitationParamsSchema, 'params'), declineInvitation);
