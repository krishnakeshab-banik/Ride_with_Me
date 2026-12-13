import type { Request, Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { tripService } from '../trips/trip.service';

const subjectOf = (req: Request) => {
  const userId = (req as Request & AuthedRequest).userId;
  return userId.startsWith('dev-') ? userId.slice(4) : userId;
};

export const listTrips = (req: Request, res: Response) => {
  res.json({ trips: tripService.listTrips(subjectOf(req)) });
};

export const profileSummary = (req: Request, res: Response) => {
  res.json({ summary: tripService.profileSummary(subjectOf(req)) });
};

export const getTrip = (req: Request, res: Response) => {
  res.json({ trip: tripService.getTrip(String(req.params.groupId), subjectOf(req)) });
};

export const startTrip = (req: Request, res: Response) => {
  res.json({ trip: tripService.startTrip(String(req.params.groupId), subjectOf(req)) });
};

export const completeTrip = (req: Request, res: Response) => {
  res.json({ trip: tripService.completeTrip(String(req.params.groupId), subjectOf(req)) });
};

export const cancelTrip = (req: Request, res: Response) => {
  res.json({ trip: tripService.cancelTrip(String(req.params.groupId), subjectOf(req), req.body.reason ?? '') });
};

export const createSplit = (req: Request, res: Response) => {
  res.status(201).json({ trip: tripService.createSplit(String(req.params.groupId), subjectOf(req), req.body.fare) });
};

export const markPaid = (req: Request, res: Response) => {
  res.json({ trip: tripService.markPaid(String(req.params.groupId), subjectOf(req), req.body.memberId) });
};

export const remindUnpaid = (req: Request, res: Response) => {
  res.json({ trip: tripService.remindUnpaid(String(req.params.groupId), subjectOf(req)) });
};

export const submitRatings = (req: Request, res: Response) => {
  res.json({ trip: tripService.submitRatings(String(req.params.groupId), subjectOf(req), req.body.ratings) });
};
