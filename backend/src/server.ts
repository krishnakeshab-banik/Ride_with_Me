import http from 'node:http';
import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
import { initSocketServer } from './realtime/socket';

const start = async () => {
  await connectDb();
  const app = createApp();
  const server = http.createServer({ maxHeaderSize: 262144 }, app);
  initSocketServer(server);

  server.listen(env.PORT, () => {
    console.log(`Ride With Me API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
