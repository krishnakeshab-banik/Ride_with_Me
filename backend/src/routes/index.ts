import { Router } from 'express';
import { authRouter } from './auth.routes';
import { discoveryRouter } from './discovery.routes';
import { healthRouter } from './health.routes';
import { groupRouter } from './group.routes';
import { matchingRouter } from './matching.routes';
import { notificationRouter } from './notification.routes';
import { tripRouter } from './trip.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/discovery', discoveryRouter);
apiRouter.use('/notifications', notificationRouter);
apiRouter.use('/matching', matchingRouter);
apiRouter.use('/groups', groupRouter);
apiRouter.use('/trips', tripRouter);
