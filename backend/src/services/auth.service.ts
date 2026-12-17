import type { User } from '@supabase/supabase-js';
import { isDbConnected } from '../config/db';
import { requireSupabaseAdmin, requireSupabasePublic } from '../config/supabase';
import { findUniversityEntry } from '../constants/universities';
import { UserModel, type UserDocument } from '../models/User';
import { AppError } from '../utils/AppError';
import { assertCampusEmailAvailable, assertUniversityEmail, normaliseCampusEmail } from './campusEmail';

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
  campusEmail: string | null;
  campusVerified: boolean;
  usualDestination: string | null;
  onboardingComplete: boolean;
}

export interface AuthSession {
  token: string;
  refreshToken?: string;
  user: SessionUser;
}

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
    campusEmail: (meta.campusEmail as string | null | undefined) ?? null,
    campusVerified: Boolean(meta.campusVerified || meta.community === 'university'),
    usualDestination: (meta.usualDestination as string | null | undefined) ?? null,
    onboardingComplete: Boolean(meta.onboardingComplete),
  };
};

const mapDbUser = (doc: UserDocument): SessionUser => ({
  id: doc.supabaseUserId,
  phone: doc.phone,
  firstName: doc.firstName,
  lastName: doc.lastName,
  photoDataUrl: doc.photoDataUrl,
  community: doc.community,
  universityName: doc.universityName,
  degreeLabel: doc.degreeLabel,
  programmeLabel: doc.programmeLabel,
  academicYear: doc.academicYear,
  email: doc.email,
  emailVerified: doc.emailVerified,
  campusEmail: doc.campusEmail ?? null,
  campusVerified: Boolean(doc.campusVerified),
  usualDestination: doc.usualDestination ?? null,
  onboardingComplete: doc.onboardingComplete,
});

const resolveSessionUser = async (supaUser: User): Promise<SessionUser> => {
  const mapped = mapUser(supaUser);
  if (!isDbConnected()) return mapped;

  const existing = await UserModel.findOne({ supabaseUserId: mapped.id }).lean<UserDocument | null>();
  if (existing) return mapDbUser(existing);

  const created = await UserModel.findOneAndUpdate(
    { supabaseUserId: mapped.id },
    {
      $setOnInsert: {
        supabaseUserId: mapped.id,
        phone: mapped.phone,
        firstName: mapped.firstName,
        lastName: mapped.lastName,
        photoDataUrl: mapped.photoDataUrl,
        community: mapped.community,
        universityName: mapped.universityName,
        degreeLabel: mapped.degreeLabel,
        programmeLabel: mapped.programmeLabel,
        academicYear: mapped.academicYear,
        email: mapped.email,
        emailVerified: mapped.emailVerified,
        campusEmail: mapped.campusEmail,
        campusVerified: mapped.campusVerified,
        usualDestination: mapped.usualDestination,
        onboardingComplete: mapped.onboardingComplete,
      },
    },
    { upsert: true, new: true },
  ).lean<UserDocument>();

  return mapDbUser(created);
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
      refreshToken: data.session.refresh_token,
      user: await resolveSessionUser(data.user),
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
      refreshToken: data.session.refresh_token,
      user: await resolveSessionUser(data.user),
    };
  },

  async requestEmailOtp(
    email: string,
    community: 'university' | 'general' = 'general',
    universityId?: string,
    userId?: string,
  ): Promise<void> {
    const normalisedEmail = email.trim().toLowerCase();
    if (community === 'university') {
      assertUniversityEmail(normalisedEmail, universityId);
      await assertCampusEmailAvailable(normalisedEmail, userId);
    }
    const supabase = requireSupabasePublic();
    const { error } = await supabase.auth.signInWithOtp({ email: normalisedEmail });
    if (error) throw mapSupabaseAuthError(error, 'EMAIL_OTP_FAILED');
  },

  async verifyEmailOtp(email: string, code: string): Promise<void> {
    const normalisedEmail = email.trim().toLowerCase();
    const supabase = requireSupabasePublic();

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
      usualDestination?: string | null;
      notifications?: Record<string, unknown>;
    },
  ): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data: existingData, error: fetchError } = await admin.auth.admin.getUserById(userId);
    if (fetchError || !existingData.user) {
      throw AppError.unauthorized('Sign in again to finish setting up your account.');
    }

    const existingMeta = (existingData.user.user_metadata ?? {}) as Record<string, unknown>;
    const campusEmail = draft.universityEmail.trim().toLowerCase();
    const campusVerified = draft.community === 'university' && draft.emailVerified && Boolean(campusEmail);
    if (campusVerified) {
      assertUniversityEmail(campusEmail, draft.study?.universityId);
      await assertCampusEmailAvailable(campusEmail, userId);
    }
    const university = campusVerified ? findUniversityEntry(draft.study?.universityId ?? '') : undefined;
    const loginEmail = (draft.generalEmail || existingData.user.email || campusEmail).trim().toLowerCase();
    const email = campusVerified ? campusEmail : loginEmail;

    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        firstName: draft.firstName.trim(),
        lastName: draft.lastName.trim(),
        photoDataUrl: draft.photoDataUrl,
        community: campusVerified ? 'university' : 'general',
        universityName: university?.shortName ?? null,
        degreeLabel: null,
        programmeLabel: null,
        academicYear: null,
        email,
        emailVerified: draft.emailVerified,
        campusEmail: campusVerified ? campusEmail : null,
        campusVerified,
        usualDestination: draft.usualDestination?.trim() || null,
        preferences: draft.preferences ?? existingMeta.preferences,
        savedPlace: draft.savedPlace ?? existingMeta.savedPlace,
        notifications: draft.notifications ?? existingMeta.notifications,
        onboardingComplete: true,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(error ?? { message: 'Could not save onboarding profile.' }, 'ONBOARDING_FAILED');
    }

    const mapped = mapUser(data.user);
    if (isDbConnected()) {
      const saved = await UserModel.findOneAndUpdate(
        { supabaseUserId: userId },
        {
          $set: {
            phone: mapped.phone,
            firstName: mapped.firstName,
            lastName: mapped.lastName,
            photoDataUrl: mapped.photoDataUrl,
            community: mapped.community,
            universityName: mapped.universityName,
            degreeLabel: mapped.degreeLabel,
            programmeLabel: mapped.programmeLabel,
            academicYear: mapped.academicYear,
            email: mapped.email || existingData.user.email || '',
            emailVerified: mapped.emailVerified,
            campusEmail: mapped.campusEmail,
            campusVerified: mapped.campusVerified,
            usualDestination: mapped.usualDestination,
            preferences: draft.preferences ?? existingMeta.preferences,
            savedPlace: draft.savedPlace ?? existingMeta.savedPlace ?? null,
            notifications: draft.notifications ?? existingMeta.notifications,
            onboardingComplete: true,
          },
        },
        { upsert: true, new: true },
      ).lean<UserDocument>();
      return { token: accessToken, user: mapDbUser(saved) };
    }

    return { token: accessToken, user: mapped };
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

    const mapped = mapUser(data.user);
    if (isDbConnected()) {
      const saved = await UserModel.findOneAndUpdate(
        { supabaseUserId: userId },
        {
          $set: {
            firstName: mapped.firstName,
            lastName: mapped.lastName,
            photoDataUrl: mapped.photoDataUrl,
            programmeLabel: mapped.programmeLabel,
            academicYear: mapped.academicYear,
          },
        },
        { upsert: true, new: true },
      ).lean<UserDocument>();
      return { token: accessToken, user: mapDbUser(saved) };
    }

    return { token: accessToken, user: mapped };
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
    const campusEmail = normaliseCampusEmail(email);
    assertUniversityEmail(campusEmail, universityId);
    await assertCampusEmailAvailable(campusEmail, userId);
    const university = findUniversityEntry(universityId);
    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        community: 'university',
        universityName: university?.shortName ?? universityId,
        email: campusEmail,
        emailVerified: true,
        campusEmail,
        campusVerified: true,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(
        error ?? { message: 'Could not update university verification.' },
        'VERIFICATION_UPDATE_FAILED',
      );
    }

    const mapped = mapUser(data.user);
    if (isDbConnected()) {
      const saved = await UserModel.findOneAndUpdate(
        { supabaseUserId: userId },
        {
          $set: {
            community: 'university',
            universityName: university?.shortName ?? universityId,
            email: campusEmail,
            emailVerified: true,
            campusEmail,
            campusVerified: true,
          },
        },
        { upsert: true, new: true },
      ).lean<UserDocument>();
      return { token: accessToken, user: mapDbUser(saved) };
    }

    return { token: accessToken, user: mapped };
  },

  async setCommunity(userId: string, accessToken: string, community: 'university' | 'general'): Promise<AuthSession> {
    const admin = requireSupabaseAdmin();
    const { data: existingData, error: fetchError } = await admin.auth.admin.getUserById(userId);
    if (fetchError || !existingData.user) {
      throw AppError.unauthorized('Sign in again to update your ride mode.');
    }

    const existingMeta = (existingData.user.user_metadata ?? {}) as Record<string, unknown>;
    const campusVerified = Boolean(existingMeta.campusVerified || existingMeta.community === 'university');
    if (community === 'university' && !campusVerified) {
      throw new AppError(409, 'Verify a campus email before switching to Student mode.', 'STUDENT_VERIFICATION_REQUIRED');
    }

    const { data, error } = await admin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...existingMeta,
        community,
        campusVerified,
      },
    });

    if (error || !data.user) {
      throw mapSupabaseAuthError(error ?? { message: 'Could not update ride mode.' }, 'COMMUNITY_UPDATE_FAILED');
    }

    const mapped = mapUser(data.user);
    if (isDbConnected()) {
      const saved = await UserModel.findOneAndUpdate(
        { supabaseUserId: userId },
        { $set: { community, campusVerified } },
        { upsert: true, new: true },
      ).lean<UserDocument>();
      return { token: accessToken, user: mapDbUser(saved) };
    }

    return { token: accessToken, user: mapped };
  },

  async deleteAccount(userId: string): Promise<void> {
    const admin = requireSupabaseAdmin();
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) {
      throw mapSupabaseAuthError(error, 'ACCOUNT_DELETE_FAILED');
    }
    if (isDbConnected()) {
      await UserModel.deleteOne({ supabaseUserId: userId });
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
      user: await resolveSessionUser(data.user),
    };
  },
};
