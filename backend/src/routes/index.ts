import { Router } from 'express';
import { healthRouter } from './health.routes';
import { groupRouter } from './group.routes';
import { matchingRouter } from './matching.routes';
import { tripRouter } from './trip.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/matching', matchingRouter);
apiRouter.use('/groups', groupRouter);
apiRouter.use('/trips', tripRouter);

// Feature routers are mounted here as each phase is built, e.g.:
// apiRouter.use('/auth', authRouter);
