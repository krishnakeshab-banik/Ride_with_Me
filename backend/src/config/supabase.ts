import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';
import { AppError } from '../utils/AppError';

const createSupabaseClient = (key?: string): SupabaseClient | null => {
  if (!env.SUPABASE_URL || !key) return null;
  return createClient(env.SUPABASE_URL, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
};

export const supabasePublic = createSupabaseClient(env.SUPABASE_PUBLISHABLE_KEY);
export const supabaseAdmin = createSupabaseClient(env.SUPABASE_SECRET_KEY);

export const requireSupabasePublic = (): SupabaseClient => {
  if (!supabasePublic) {
    throw new AppError(500, 'Supabase public client is not configured on the server.', 'SUPABASE_NOT_CONFIGURED');
  }
  return supabasePublic;
};

export const requireSupabaseAdmin = (): SupabaseClient => {
  if (!supabaseAdmin) {
    throw new AppError(500, 'Supabase admin client is not configured on the server.', 'SUPABASE_NOT_CONFIGURED');
  }
  return supabaseAdmin;
};
