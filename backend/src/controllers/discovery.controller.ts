import type { Request, Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { discoveryService } from '../discovery/discovery.service';

const userIdOf = (req: Request) => (req as Request & AuthedRequest).userId;

export const getHomeFeed = async (req: Request, res: Response, next: (error: unknown) => void) => {
  try {
    res.json(await discoveryService.getHomeFeed(userIdOf(req)));
  } catch (error) {
    next(error);
  }
};

export const listRequests = (req: Request, res: Response) => {
  res.json(
    discoveryService.listRequests(userIdOf(req), {
      query: typeof req.query.query === 'string' ? req.query.query : undefined,
      destination: typeof req.query.destination === 'string' ? req.query.destination : undefined,
      community: typeof req.query.community === 'string' ? req.query.community : undefined,
      todayOnly: req.query.todayOnly === 'true' || req.query.today === '1',
    }),
  );
};

export const listNotifications = (req: Request, res: Response) => {
  res.json(discoveryService.listNotifications(userIdOf(req)));
};
