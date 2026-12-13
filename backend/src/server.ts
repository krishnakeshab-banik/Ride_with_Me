import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Ride With Me API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});
