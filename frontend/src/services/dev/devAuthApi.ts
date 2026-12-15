import { MAX_OTP_ATTEMPTS, MOCK_INVALID_OTP, OTP_LENGTH } from '@/constants/onboarding';
import { DEGREE_OPTIONS } from '@/constants/onboarding';
import { emailMatchesUniversity, findUniversity } from '@/constants/universities';
import { ApiError } from '@/services/ApiError';
import { sessionStore } from '@/services/sessionStore';
import { tokenStorage } from '@/services/tokenStorage';
import type { AuthSession, OnboardingDraft, SessionUser } from '@/types/onboarding';
import type { ProfileUpdate } from '@/types/profile';
import { isValidEmail } from '@/utils/email';
import { isValidIndianMobile, normalisePhone } from '@/utils/phone';

const delay = (ms = 450) => new Promise((resolve) => window.setTimeout(resolve, ms));

const attempts = new Map<string, number>();

const bumpAttempts = (key: string) => {
  const next = (attempts.get(key) ?? 0) + 1;
  attempts.set(key, next);
  return next;
};

const assertOtp = (key: string, code: string) => {
  if ((attempts.get(key) ?? 0) >= MAX_OTP_ATTEMPTS) {
    throw new ApiError('OTP_LOCKED', 'Too many attempts. Request a new code and try again.', 429);
  }
  if (code.length !== OTP_LENGTH || code === MOCK_INVALID_OTP) {
    const used = bumpAttempts(key);
    throw new ApiError(
      'INVALID_OTP',
      used >= MAX_OTP_ATTEMPTS
        ? 'Too many attempts. Request a new code and try again.'
        : 'Check the latest code or request a new one when the timer ends.',
      400,
    );
  }
  attempts.delete(key);
};

const toSession = (user: SessionUser): AuthSession => ({
  token: `dev-${user.id}`,
  user,
});

/**
 * Browser-only stand-in for the auth API.
 * Used until the real endpoints are provided. Not a production data store.
 */
export const devAuthApi = {
  async requestPhoneOtp(phone: string, purpose: 'signup' | 'login'): Promise<void> {
    await delay();
    const normalised = normalisePhone(phone);
    if (!isValidIndianMobile(normalised)) {
      throw new ApiError('INVALID_PHONE', 'Enter a valid 10-digit Indian mobile number.', 400);
    }
    const users = sessionStore.getUsers();
    if (purpose === 'login' && !users[normalised]) {
      throw new ApiError('ACCOUNT_NOT_FOUND', 'No account uses this number. Create an account to continue.', 404);
    }
    if (purpose === 'signup' && users[normalised]?.onboardingComplete) {
      throw new ApiError('ACCOUNT_EXISTS', 'This number already has an account. Log in instead.', 409);
    }
    attempts.delete(`phone:${normalised}`);
  },

  async verifyPhoneOtp(phone: string, code: string): Promise<AuthSession> {
    await delay();
    const normalised = normalisePhone(phone);
    assertOtp(`phone:${normalised}`, code);
    const existing = sessionStore.getUsers()[normalised];
    const user: SessionUser =
      existing ??
      ({
        id: `user-${normalised}`,
        phone: normalised,
        firstName: '',
        lastName: '',
        photoDataUrl: null,
        community: 'general',
        universityName: null,
        degreeLabel: null,
        programmeLabel: null,
        academicYear: null,
        email: '',
        emailVerified: false,
        onboardingComplete: false,
      } satisfies SessionUser);

    const session = toSession(user);
    tokenStorage.set(session.token);
    sessionStore.setSession(session);
    return session;
  },

  async requestEmailOtp(email: string, community: 'university' | 'general', universityId?: string): Promise<void> {
    await delay();
    if (!isValidEmail(email)) {
      throw new ApiError('INVALID_EMAIL', 'Enter a valid email address.', 400);
    }
    if (community === 'university' && universityId && !emailMatchesUniversity(email, universityId)) {
      const university = findUniversity(universityId);
      throw new ApiError(
        'UNIVERSITY_DOMAIN_MISMATCH',
        `Use an email address ending in @${university?.emailDomains[0] ?? 'your campus domain'}.`,
        400,
      );
    }
    attempts.delete(`email:${email.toLowerCase()}`);
  },

  async verifyEmailOtp(email: string, code: string): Promise<void> {
    await delay();
    assertOtp(`email:${email.toLowerCase()}`, code);
  },

  async requestEmailAuthOtp(email: string, purpose: 'signup' | 'login'): Promise<void> {
    await delay();
    const normalised = email.trim().toLowerCase();
    if (!isValidEmail(normalised)) {
      throw new ApiError('INVALID_EMAIL', 'Enter a valid email address.', 400);
    }
    const users = sessionStore.getUsers();
    const existing = Object.values(users).find((u) => u.email.toLowerCase() === normalised);
    if (purpose === 'login' && !existing) {
      throw new ApiError('ACCOUNT_NOT_FOUND', 'No account uses this email. Create an account to continue.', 404);
    }
    if (purpose === 'signup' && existing?.onboardingComplete) {
      throw new ApiError('ACCOUNT_EXISTS', 'This email already has an account. Log in instead.', 409);
    }
    attempts.delete(`email-auth:${normalised}`);
  },

  async verifyEmailAuthOtp(email: string, code: string): Promise<AuthSession> {
    await delay();
    const normalised = email.trim().toLowerCase();
    assertOtp(`email-auth:${normalised}`, code);
    const users = sessionStore.getUsers();
    const existing = Object.values(users).find((u) => u.email.toLowerCase() === normalised);
    const user: SessionUser =
      existing ??
      ({
        id: `user-${normalised}`,
        phone: '',
        firstName: '',
        lastName: '',
        photoDataUrl: null,
        community: 'general',
        universityName: null,
        degreeLabel: null,
        programmeLabel: null,
        academicYear: null,
        email: normalised,
        emailVerified: true,
        onboardingComplete: false,
      } satisfies SessionUser);

    const session = toSession(user);
    tokenStorage.set(session.token);
    sessionStore.setSession(session);
    return session;
  },

  async completeOnboarding(draft: OnboardingDraft): Promise<AuthSession> {
    await delay();
    const session = sessionStore.getSession();
    if (!session) throw new ApiError('UNAUTHORIZED', 'Sign in again to finish setting up your account.', 401);

    const university = draft.community === 'university' ? findUniversity(draft.study.universityId) : undefined;
    const user: SessionUser = {
      ...session.user,
      firstName: draft.firstName,
      lastName: draft.lastName,
      photoDataUrl: draft.photoDataUrl,
      community: draft.community ?? 'general',
      universityName: university?.shortName ?? null,
      degreeLabel:
        draft.community === 'university'
          ? (DEGREE_OPTIONS.find((option) => option.value === draft.study.degreeId)?.label ?? null)
          : null,
      programmeLabel: draft.community === 'university' ? draft.study.programmeId : null,
      academicYear: draft.community === 'university' ? draft.study.academicYear : null,
      email: draft.community === 'university' ? draft.universityEmail : draft.generalEmail,
      emailVerified: draft.emailVerified,
      onboardingComplete: true,
    };

    const next = toSession(user);
    const users = sessionStore.getUsers();
    users[user.phone] = user;
    sessionStore.setUsers(users);
    sessionStore.setSession(next);
    sessionStore.clearDraft();
    tokenStorage.set(next.token);
    return next;
  },

  async updateProfile(update: ProfileUpdate): Promise<AuthSession> {
    await delay();
    const session = sessionStore.getSession();
    if (!session) throw new ApiError('UNAUTHORIZED', 'Sign in again to update your profile.', 401);
    if (!update.firstName.trim() || !update.lastName.trim()) {
      throw new ApiError('INVALID_NAME', 'Enter your first and last name.', 400);
    }

    const user: SessionUser = {
      ...session.user,
      firstName: update.firstName.trim(),
      lastName: update.lastName.trim(),
      photoDataUrl: update.photoDataUrl,
      programmeLabel: session.user.community === 'university' ? update.programmeLabel : null,
      academicYear: session.user.community === 'university' ? update.academicYear : null,
    };
    return persistUser(user);
  },

  async updateUniversityVerification(universityId: string, email: string): Promise<AuthSession> {
    await delay();
    const session = sessionStore.getSession();
    if (!session) throw new ApiError('UNAUTHORIZED', 'Sign in again to verify your campus email.', 401);
    const university = findUniversity(universityId);
    if (!university) throw new ApiError('INVALID_UNIVERSITY', 'Choose a listed university.', 400);
    if (!isValidEmail(email) || !emailMatchesUniversity(email, universityId)) {
      throw new ApiError(
        'UNIVERSITY_DOMAIN_MISMATCH',
        `Use an email address ending in @${university.emailDomains[0]}.`,
        400,
      );
    }

    const user: SessionUser = {
      ...session.user,
      community: 'university',
      universityName: university.shortName,
      email: email.trim().toLowerCase(),
      emailVerified: true,
    };
    return persistUser(user);
  },

  async deleteAccount(): Promise<void> {
    await delay();
    const session = sessionStore.getSession();
    if (!session) throw new ApiError('UNAUTHORIZED', 'Sign in again to delete this account.', 401);
    const users = sessionStore.getUsers();
    delete users[session.user.phone];
    sessionStore.setUsers(users);
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
  },
};

const persistUser = (user: SessionUser): AuthSession => {
  const next = toSession(user);
  const users = sessionStore.getUsers();
  users[user.phone] = user;
  sessionStore.setUsers(users);
  sessionStore.setSession(next);
  tokenStorage.set(next.token);
  return next;
};
