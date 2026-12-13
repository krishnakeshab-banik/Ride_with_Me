import { Router } from 'express';
import {
  cancelTrip,
  completeTrip,
  createSplit,
  getTrip,
  listTrips,
  markPaid,
  profileSummary,
  remindUnpaid,
  startTrip,
  submitRatings,
} from '../controllers/trip.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  cancelTripSchema,
  paidSchema,
  ratingsSchema,
  splitSchema,
  tripParamsSchema,
} from '../validators/trip.validators';

export const tripRouter = Router();

tripRouter.use(requireAuth);
tripRouter.get('/', listTrips);
tripRouter.get('/summary', profileSummary);
tripRouter.get('/:groupId', validate(tripParamsSchema, 'params'), getTrip);
tripRouter.post('/:groupId/start', validate(tripParamsSchema, 'params'), startTrip);
tripRouter.post('/:groupId/complete', validate(tripParamsSchema, 'params'), completeTrip);
tripRouter.post('/:groupId/cancel', validate(tripParamsSchema, 'params'), validate(cancelTripSchema), cancelTrip);
tripRouter.post('/:groupId/split', validate(tripParamsSchema, 'params'), validate(splitSchema), createSplit);
tripRouter.post('/:groupId/split/paid', validate(tripParamsSchema, 'params'), validate(paidSchema), markPaid);
tripRouter.post('/:groupId/split/remind', validate(tripParamsSchema, 'params'), remindUnpaid);
tripRouter.post('/:groupId/ratings', validate(tripParamsSchema, 'params'), validate(ratingsSchema), submitRatings);
