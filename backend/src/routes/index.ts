import { Router } from 'express';
import { healthRouter } from './health.routes';
import { matchingRouter } from './matching.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/matching', matchingRouter);

// Feature routers are mounted here as each phase is built, e.g.:
// apiRouter.use('/auth', authRouter);
