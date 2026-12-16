import type { Server as HttpServer } from 'node:http';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import { env } from '../config/env';
import { supabaseAdmin } from '../config/supabase';
import { groupService } from '../groups/group.service';
import type { GroupMessageView } from '../groups/group.types';

let io: SocketIOServer | null = null;

const normaliseSubject = (userId: string) => (userId.startsWith('dev-') ? userId.slice(4) : userId);

const resolveSocketUserId = async (socket: Socket): Promise<string | null> => {
  const raw =
    (typeof socket.handshake.auth?.token === 'string' && socket.handshake.auth.token) ||
    (typeof socket.handshake.headers.authorization === 'string' &&
    socket.handshake.headers.authorization.startsWith('Bearer ')
      ? socket.handshake.headers.authorization.slice('Bearer '.length).trim()
      : '');

  if (!raw || raw.length < 4) return null;

  if (supabaseAdmin && env.NODE_ENV !== 'test' && !raw.startsWith('dev-')) {
    const { data, error } = await supabaseAdmin.auth.getUser(raw);
    if (error || !data.user) return null;
    return data.user.id;
  }

  return normaliseSubject(raw);
};

export const initSocketServer = (httpServer: HttpServer): SocketIOServer => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const userId = await resolveSocketUserId(socket);
      if (!userId) {
        next(new Error('UNAUTHORIZED'));
        return;
      }
      socket.data.userId = userId;
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    void socket.join(`user:${userId}`);

    socket.on('group:join', (groupId: string) => {
      if (typeof groupId !== 'string' || !groupId) return;
      try {
        groupService.getGroup(groupId, userId);
        void socket.join(`group:${groupId}`);
      } catch {
        // Ignore unauthorized or missing group joins.
      }
    });

    socket.on('group:leave', (groupId: string) => {
      if (typeof groupId !== 'string' || !groupId) return;
      void socket.leave(`group:${groupId}`);
    });
  });

  return io;
};

export const emitGroupMessage = (groupId: string, message: GroupMessageView): void => {
  io?.to(`group:${groupId}`).emit('group:message', { groupId, message });
};

export const emitGroupUpdated = (groupId: string): void => {
  io?.to(`group:${groupId}`).emit('group:updated', { groupId });
};

export const emitToUser = (userId: string, event: string, payload: unknown): void => {
  io?.to(`user:${userId}`).emit(event, payload);
};
