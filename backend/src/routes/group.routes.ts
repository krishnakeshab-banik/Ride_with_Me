import { Router } from 'express';
import {
  acceptContact,
  confirmGroup,
  declineContact,
  getGroup,
  inviteMember,
  leaveGroup,
  listContacts,
  listGroups,
  listMessages,
  requestContact,
  revokeContact,
  sendMessage,
  updateSeats,
} from '../controllers/group.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  contactParamsSchema,
  contactRequestSchema,
  groupParamsSchema,
  inviteSchema,
  messageSchema,
  revokeSchema,
  seatsSchema,
} from '../validators/group.validators';

export const groupRouter = Router();

groupRouter.use(requireAuth);
groupRouter.get('/', listGroups);
groupRouter.get('/:groupId', validate(groupParamsSchema, 'params'), getGroup);
groupRouter.post('/:groupId/confirm', validate(groupParamsSchema, 'params'), confirmGroup);
groupRouter.patch('/:groupId/seats', validate(groupParamsSchema, 'params'), validate(seatsSchema), updateSeats);
groupRouter.post('/:groupId/invitations', validate(groupParamsSchema, 'params'), validate(inviteSchema), inviteMember);
groupRouter.post('/:groupId/leave', validate(groupParamsSchema, 'params'), leaveGroup);
groupRouter.get('/:groupId/messages', validate(groupParamsSchema, 'params'), listMessages);
groupRouter.post('/:groupId/messages', validate(groupParamsSchema, 'params'), validate(messageSchema), sendMessage);
groupRouter.get('/:groupId/contacts', validate(groupParamsSchema, 'params'), listContacts);
groupRouter.post('/:groupId/contacts', validate(groupParamsSchema, 'params'), validate(contactRequestSchema), requestContact);
groupRouter.post(
  '/:groupId/contacts/:contactId/accept',
  validate(contactParamsSchema, 'params'),
  acceptContact,
);
groupRouter.post(
  '/:groupId/contacts/:contactId/decline',
  validate(contactParamsSchema, 'params'),
  declineContact,
);
groupRouter.post('/:groupId/contacts/revoke', validate(groupParamsSchema, 'params'), validate(revokeSchema), revokeContact);
