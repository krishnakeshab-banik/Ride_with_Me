import type { Request, Response } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { groupService } from '../groups/group.service';
import { emitGroupMessage, emitGroupUpdated } from '../realtime/socket';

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
  const groupId = String(req.params.groupId);
  const group = groupService.confirmGroup(groupId, subjectOf(req));
  emitGroupUpdated(groupId);
  res.json({ group });
};

export const updateSeats = (req: Request, res: Response) => {
  const groupId = String(req.params.groupId);
  const group = groupService.updateSeats(groupId, subjectOf(req), req.body.seats);
  emitGroupUpdated(groupId);
  res.json({ group });
};

export const inviteMember = (req: Request, res: Response) => {
  const groupId = String(req.params.groupId);
  const group = groupService.inviteToGroup(groupId, subjectOf(req), req.body.toRequestId);
  emitGroupUpdated(groupId);
  res.status(201).json({ group });
};

export const leaveGroup = (req: Request, res: Response) => {
  const groupId = String(req.params.groupId);
  const result = groupService.leaveGroup(groupId, subjectOf(req));
  emitGroupUpdated(groupId);
  res.json(result);
};

export const listMessages = (req: Request, res: Response) => {
  res.json({ messages: groupService.listMessages(String(req.params.groupId), subjectOf(req)) });
};

export const sendMessage = (req: Request, res: Response) => {
  const groupId = String(req.params.groupId);
  const messages = groupService.sendMessage(groupId, subjectOf(req), req.body.body);
  const latest = messages.at(-1);
  if (latest) emitGroupMessage(groupId, latest);
  res.status(201).json({ messages });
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
