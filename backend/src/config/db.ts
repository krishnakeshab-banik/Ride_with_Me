import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env';

export const isDbConnected = (): boolean => mongoose.connection.readyState === 1;

export const connectDb = async (): Promise<void> => {
  if (!env.MONGODB_URI) {
    console.warn('MONGODB_URI is not set; running without MongoDB persistence.');
    return;
  }

  // Node's c-ares SRV lookup on Windows can fail with ECONNREFUSED against local ISP DNS.
  dns.setServers(['8.8.8.8', '1.1.1.1']);

  await mongoose.connect(env.MONGODB_URI);
  console.log('Connected to MongoDB');
};
