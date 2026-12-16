import { createClient, type User } from '@supabase/supabase-js';
import { env } from '../config/env';
import { requireSupabaseAdmin, requireSupabasePublic } from '../config/supabase';
import { AppError } from '../utils/AppError';

export interface SessionUser {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  photoDataUrl: string | null;
  community: 'university' | 'general';
  universityName: string | null;
  degreeLabel: string | null;
  programmeLabel: string | null;
  academicYear: 'year-1' | 'year-2' | 'year-3' | 'year-4' | null;
  email: string;
  emailVerified: boolean;
  onboardingComplete: boolean;
}

export interface AuthSession {
  token: string;
  user: SessionUser;
}

const DEGREE_LABELS: Record<string, string> = {
  btech: 'B.Tech',
  be: 'B.E.',
  mtech: 'M.Tech',
  mba: 'MBA',
  other: 'Other',
};

const normaliseIndianPhone = (raw: string): { digits: string; e164: string } => {
  const digits = raw.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    throw new AppError(400, 'Enter a valid 10-digit Indian mobile number.', 'INVALID_PHONE');
  }
  return { digits, e164: `+91${digits}` };
};

const mapUser = (user: User): SessionUser => {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawPhone = (user.phone ?? (meta.phone as string | undefined) ?? '').replace(/^\+91/, '');
  const fullName = ((meta.full_name as string | undefined) ?? (meta.name as string | undefined) ?? '').trim();
  const [googleFirst = '', ...googleRest] = fullName ? fullName.split(/\s+/) : [];
  const googleLast = googleRest.join(' ');

  return {
    id: user.id,
    phone: rawPhone,
    firstName: (meta.firstName as string | undefined) ?? googleFirst,
    lastName: (meta.lastName as string | undefined) ?? googleLast,
    photoDataUrl:
      (meta.photoDataUrl as string | null | undefined) ??
      (meta.avatar_url as string | null | undefined) ??
      (meta.picture as string | null | undefined) ??
      null,
    community: meta.community === 'university' ? 'university' : 'general',
    universityName: (meta.universityName as string | null | undefined) ?? null,
    degreeLabel: (meta.degreeLabel as string | null | undefined) ?? null,
    programmeLabel: (meta.programmeLabel as string | null | undefined) ?? null,
    academicYear: (meta.academicYear as SessionUser['academicYear'] | undefined) ?? null,
    email: user.email ?? (meta.email as string | undefined) ?? '',
    emailVerified: Boolean(user.email_confirmed_at || meta.emailVerified),
    onboardingComplete: Boolean(meta.onboardingComplete),
  };
};

const createAuthedSupabaseClient = (accessToken: string) => {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    throw new AppError(500, 'Supabase is not configured on the server.', 'SUPABASE_NOT_CONFIGURED');
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
};

const mapSupabaseAuthError = (error: { message: string; status?: number; code?: string }, fallbackCode: string) => {
  const msg = error.message || 'Authentication request failed.';
  if (/unsupported phone provider|sms.*provider|phone_provider_disabled|twilio/i.test(msg)) {
    return new AppError(
      502,
      'Phone OTP requires an SMS provider (such as Twilio) configured in Supabase Authentication settings.',
      'SMS_PROVIDER_NOT_CONFIGURED',
    );
  }
  if (/signups not allowed for otp/i.test(msg)) {
    return new AppError(404, 'No account uses this email or number. Create an account to continue.', 'ACCOUNT_NOT_FOUND');
  }
  if (/token has expired|invalid.*otp|otp.*expired/i.test(msg)) {
    return new AppError(400, 'Check the latest code or request a new one when the timer ends.', 'INVALID_OTP');
  }
  return new AppError(error.status && error.status >= 400 ? error.status : 400, msg, fallbackCode);
};

export const authService = {
  async requestPhoneOtp(phone: string, purpose: 'signup' | 'login'): Promise<void> {
    const { e164 } = normaliseIndianPhone(phone);
    const supabase = requireSupabasePublic();

    const { error } = await supabase.auth.signInWithOtp({
      phone: e164,
      options: { shouldCreateUser: purpose === 'signup' },
    });

    if (error) throw mapSupabaseAuthError(error, 'PHONE_OTP_FAILED');
  },

  async verifyPhoneOtp(phone: string, code: string): Promise<AuthSession> {
    const { e164 } = normaliseIndianPhone(phone);
    const supabase = requireSupabasePublic();

    const { data, error } = await supabase.auth.verifyOtp({
      phone: e164,
      token: code,
      type: 'sms',
    });

    if (error || !data.user || !data.session) {
      throw mapSupabaseAuthError(error ?? { message: 'Invalid verification code.' }, 'INVALID_OTP');
    }

    return {
      token: data.session.access_token,
      user: mapUser(data.user),
    };
  },

  async requestEmailAuthOtp(email: string, purpose: 'signup' | 'login'): Promise<void> {
    const normalisedEmail = email.trim().toLowerCase();
    const supabase = requireSupabasePublic();

    const { error } = await supabase.auth.signInWithOtp({
      email: normalisedEmail,
      options: { shouldCreateUser: purpose === 'signup' },
    });

    if (error) throw mapSupabaseAuthError(error, 'EMAIL_OTP_FAILED');
  },

  async verifyEmailAuthOtp(email: string, code: string): Promise<AuthSession> {
    const normalisedEmail = email.trim().toLowerCase();
    const supabase = requireSupabasePublic();

    const { data, error } = await supabase.auth.verifyOtp({
      email: normalisedEmail,
      token: code,
      type: 'email',
    });

    if (error || !data.user || !data.session) {
      throw mapSupabaseAuthError(error ?? { message: 'Invalid verification code.' }, 'INVALID_OTP');
    }

    return {
      token: data.session.access_token,
      user: mapUser(data.user),
    };
  },

  async requestEmailOtp(email: string, accessToken?: string): Promise<void> {
    const normalisedEmail = email.trim().toLowerCase();

    if (accessToken) {
      const userClient = createAuthedSupabaseClient(accessToken);
      const { error } = await userClient.auth.updateUser({ email: normalisedEmail });
      if (error) throw mapSupabaseAuthError(error, 'EMAIL_OTP_FAILED');
      return;
    }

    const supabase = requireSupabasePublic();
    const { error } = await supabase.auth.signInWithOtp({ email: normalisedEmail });
    if (error) throw mapSupabaseAuthError(error, 'EMAIL_OTP_FAILED');
  },

  async verifyEmailOtp(email: string, code: string, accessToken?: string): Promise<void> {
    const normalisedEmail = email.trim().toLowerCase();
    const supabase = requireSupabasePublic();

    if (accessToken) {
      const { error } = await supabase.auth.verifyOtp({
        email: normalisedEmail,
        token: code,
        type: 'email_change',
      });
      if (!error) return;
    }

    const { error } = await supabase.auth.verifyOtp({
      email: normalisedEmail,
      token: code,
      type: 'email',
    });
    if (error) throw mapSupabaseAuthError(error, 'INVALID_OTP');
  },

  async completeOnboarding(
    userId: string,
    accessToken: string,
    draft: {
      firstName: string;
      lastName: string;
      photoDataUrl: string | null;
      community: 'university' | 'general' | null;
      study?: {
        universityId: string;
        degreeId: string;
        programmeId: string;
        academicYear: 'year-1' | 'year-2' | 'year-3' | 'year-4';
      };
      universityEmail: string;
      generalEmail: string;
      emailVerified: boolean;
      preferences?: Record<string, unknown>;
      savedPlace?: Record<string, unknown> | null;
      notifications?: Record<string, unknown>;
    },
  ): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data: existingData, error: fetchError } = await admin.auth.admin.getUserById(userId);
    if (fetchError || !existingData.user) {
      throw AppError.unauthorized('Sign in again to finish setting up your account.');
    }

    const existingMeta = (existingData.user.user_metadata ?? {}) as Record<string, unknown>;
    const isUniversity = draft.community === 'university';
    const email = (isUniversity ? draft.universityEmail : draft.generalEmail).trim().toLowerCase();

    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        photoDataUrl: draft.photoDataUrl,
        community: draft.community ?? 'general',
        universityName: isUniversity ? (draft.study?.universityId ?? null) : null,
        degreeLabel: isUniversity && draft.study?.degreeId ? (DEGREE_LABELS[draft.study.degreeId] ?? null) : null,
        programmeLabel: isUniversity ? (draft.study?.programmeId ?? null) : null,
        academicYear: isUniversity ? (draft.study?.academicYear ?? null) : null,
        email,
        emailVerified: draft.emailVerified,
        preferences: draft.preferences ?? existingMeta.preferences,
        savedPlace: draft.savedPlace ?? existingMeta.savedPlace,
        notifications: draft.notifications ?? existingMeta.notifications,
        onboardingComplete: true,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(error ?? { message: 'Could not save onboarding profile.' }, 'ONBOARDING_FAILED');
    }

    return { token: accessToken, user: mapUser(data.user) };
  },

  async updateProfile(
    userId: string,
    accessToken: string,
    update: {
      firstName: string;
      lastName: string;
      photoDataUrl: string | null;
      programmeLabel: string | null;
      academicYear: 'year-1' | 'year-2' | 'year-3' | 'year-4' | null;
    },
  ): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data: existingData, error: fetchError } = await admin.auth.admin.getUserById(userId);
    if (fetchError || !existingData.user) {
      throw AppError.unauthorized('Sign in again to update your profile.');
    }

    const existingMeta = (existingData.user.user_metadata ?? {}) as Record<string, unknown>;
    const isUniversity = existingMeta.community === 'university';

    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        firstName: update.firstName.trim(),
        lastName: update.lastName.trim(),
        photoDataUrl: update.photoDataUrl,
        programmeLabel: isUniversity ? update.programmeLabel : null,
        academicYear: isUniversity ? update.academicYear : null,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(error ?? { message: 'Could not update profile.' }, 'PROFILE_UPDATE_FAILED');
    }

    return { token: accessToken, user: mapUser(data.user) };
  },

  async updateUniversityVerification(
    userId: string,
    accessToken: string,
    universityId: string,
    email: string,
  ): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data: existingData, error: fetchError } = await admin.auth.admin.getUserById(userId);
    if (fetchError || !existingData.user) {
      throw AppError.unauthorized('Sign in again to verify your campus email.');
    }

    const existingMeta = (existingData.user.user_metadata ?? {}) as Record<string, unknown>;
    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        community: 'university',
        universityName: universityId,
        email: email.trim().toLowerCase(),
        emailVerified: true,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(
        error ?? { message: 'Could not update university verification.' },
        'VERIFICATION_UPDATE_FAILED',
      );
    }

    return { token: accessToken, user: mapUser(data.user) };
  },

  async deleteAccount(userId: string): Promise<void> {
    const admin = requireSupabaseAdmin();
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      throw mapSupabaseAuthError(error, 'ACCOUNT_DELETE_FAILED');
    }
  },

  async getSession(userId: string, accessToken: string): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data.user) {
      throw AppError.unauthorized('Your session has expired. Please sign in again.');
    }
    return {
      token: accessToken,
      user: mapUser(data.user),
    };
  },
};
