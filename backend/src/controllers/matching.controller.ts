import type { Request, Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { matchingService } from '../matching/matching.service';
import { AppError } from '../utils/AppError';

const userIdOf = (req: Request) => (req as Request & AuthedRequest).userId;

const assertRequester = (req: Request) => {
  const userId = userIdOf(req);
  if (req.body?.requester?.id && req.body.requester.id !== userId.replace(/^dev-/, '')) {
    // Preview tokens are `dev-<userId>`. The signed-in profile id must match the token subject.
    const tokenSubject = userId.startsWith('dev-') ? userId.slice(4) : userId;
    if (req.body.requester.id !== tokenSubject && req.body.requester.id !== userId) {
      throw AppError.forbidden('The travel request does not belong to the signed-in user.');
    }
  }
  return req.body.requester;
};

export const getMyTravelRequest = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ request: matchingService.getRequestForUser(subject) });
};

export const syncRequester = (req: Request, res: Response) => {
  const requester = assertRequester(req);
  res.json({ request: matchingService.syncRequester(requester) });
};

export const shareTravelRequest = (req: Request, res: Response) => {
  res.json({ request: matchingService.shareRequest(subjectOf(req), req.body?.shared !== false) });
};

export const createTravelRequest = (req: Request, res: Response) => {
  const requester = assertRequester(req);
  const request = matchingService.createRequest(requester, {
    pickup: req.body.pickup,
    destination: req.body.destination,
    date: req.body.date,
    departure: req.body.departure,
    flexibilityMinutes: req.body.flexibilityMinutes,
    seats: req.body.seats,
    transport: req.body.transport ?? null,
  });
  res.status(201).json({ request });
};

export const startSearch = (req: Request, res: Response) => {
  const requester = assertRequester(req);
  res.status(201).json({ search: matchingService.startSearch(requester) });
};

export const getCurrentSearch = (req: Request, res: Response) => {
  res.json({ search: matchingService.getCurrentSearch(subjectOf(req)) });
};

export const getSearch = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ search: matchingService.getSearch(String(req.params.searchId), subject) });
};

export const continueSearch = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ search: matchingService.continueSearch(String(req.params.searchId), subject) });
};

export const cancelSearch = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ search: matchingService.cancelSearch(String(req.params.searchId), subject) });
};

export const browsePartners = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ partners: matchingService.browse(subject, req.query) });
};

export const getPartner = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  res.json({ partner: matchingService.getPartner(String(req.params.requestId), subject) });
};

export const sendInvitation = (req: Request, res: Response) => {
  const userId = userIdOf(req);
  const subject = userId.startsWith('dev-') ? userId.slice(4) : userId;
  const invitation = matchingService.sendInvitation(subject, req.body.toRequestId);
  res.status(201).json({ invitation });
};

const subjectOf = (req: Request) => {
  const userId = userIdOf(req);
  return userId.startsWith('dev-') ? userId.slice(4) : userId;
};

export const listInvitations = (req: Request, res: Response) => {
  res.json(matchingService.listInvitations(subjectOf(req)));
};

export const getInvitation = (req: Request, res: Response) => {
  res.json({ invitation: matchingService.getInvitation(String(req.params.invitationId), subjectOf(req)) });
};

export const acceptInvitation = (req: Request, res: Response) => {
  res.json({ invitation: matchingService.acceptInvitation(String(req.params.invitationId), subjectOf(req)) });
};

export const declineInvitation = (req: Request, res: Response) => {
  res.json({ invitation: matchingService.declineInvitation(String(req.params.invitationId), subjectOf(req)) });
};
