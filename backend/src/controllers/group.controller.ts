import type { Request, Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { groupService } from '../groups/group.service';

const subjectOf = (req: Request) => {
  const userId = (req as Request & AuthedRequest).userId;
  return userId.startsWith('dev-') ? userId.slice(4) : userId;
};

export const listGroups = (req: Request, res: Response) => {
  res.json({ groups: groupService.listGroups(subjectOf(req)) });
};

export const getGroup = (req: Request, res: Response) => {
  res.json({ group: groupService.getGroup(String(req.params.groupId), subjectOf(req)) });
};

export const confirmGroup = (req: Request, res: Response) => {
  res.json({ group: groupService.confirmGroup(String(req.params.groupId), subjectOf(req)) });
};

export const updateSeats = (req: Request, res: Response) => {
  res.json({ group: groupService.updateSeats(String(req.params.groupId), subjectOf(req), req.body.seats) });
};

export const inviteMember = (req: Request, res: Response) => {
  res.status(201).json({ group: groupService.inviteToGroup(String(req.params.groupId), subjectOf(req), req.body.toRequestId) });
};

export const leaveGroup = (req: Request, res: Response) => {
  res.json(groupService.leaveGroup(String(req.params.groupId), subjectOf(req)));
};

export const listMessages = (req: Request, res: Response) => {
  res.json({ messages: groupService.listMessages(String(req.params.groupId), subjectOf(req)) });
};

export const sendMessage = (req: Request, res: Response) => {
  res.status(201).json({ messages: groupService.sendMessage(String(req.params.groupId), subjectOf(req), req.body.body) });
};

export const listContacts = (req: Request, res: Response) => {
  res.json(groupService.listContacts(String(req.params.groupId), subjectOf(req)));
};

export const requestContact = (req: Request, res: Response) => {
  res.status(201).json(groupService.requestContact(String(req.params.groupId), subjectOf(req), req.body.toUserId));
};

export const acceptContact = (req: Request, res: Response) => {
  res.json(groupService.respondToContact(String(req.params.groupId), String(req.params.contactId), subjectOf(req), 'accepted'));
};

export const declineContact = (req: Request, res: Response) => {
  res.json(groupService.respondToContact(String(req.params.groupId), String(req.params.contactId), subjectOf(req), 'declined'));
};

export const revokeContact = (req: Request, res: Response) => {
  res.json(groupService.revokeContact(String(req.params.groupId), subjectOf(req), req.body.viewerUserId));
};
