import {
  browserSupportsWebAuthn,
  browserSupportsWebAuthnAutofill,
} from '@simplewebauthn/browser';
import { env } from '@/config/env';
import { apiClient } from '@/services/apiClient';
import { ApiError } from '@/services/ApiError';
import { devAuthApi } from '@/services/dev/devAuthApi';
import { sessionStore } from '@/services/sessionStore';
import { disconnectSocket } from '@/services/socketClient';
import { supabase } from '@/services/supabaseClient';
import { tokenStorage } from '@/services/tokenStorage';
import type { AuthSession, OnboardingDraft } from '@/types/onboarding';
import type { ProfileUpdate } from '@/types/profile';
import { mapPasskeyError } from '@/utils/passkeyErrors';

const persistSession = async (session: AuthSession): Promise<AuthSession> => {
  const previous = sessionStore.getSession();
  const next: AuthSession = {
    ...session,
    refreshToken: session.refreshToken ?? previous?.refreshToken,
  };
  tokenStorage.set(next.token);
  sessionStore.setSession(next);
  if (supabase && next.refreshToken) {
    await supabase.auth.setSession({
      access_token: next.token,
      refresh_token: next.refreshToken,
    });
  }
  return next;
};

const ensureSupabaseSession = async () => {
  if (!supabase) {
    throw new ApiError('SUPABASE_NOT_CONFIGURED', 'Supabase client is not configured.', 500);
  }
  const current = sessionStore.getSession();
  if (!current?.token || !current.refreshToken) {
    throw new ApiError('PASSKEY_SESSION_REQUIRED', 'Sign in with email or Google before adding a passkey.', 401);
  }
  const { error } = await supabase.auth.setSession({
    access_token: current.token,
    refresh_token: current.refreshToken,
  });
  if (error) throw mapPasskeyError(error, 'Could not start passkey setup. Sign in again.');
};

export const authService = {
  getSession: (): AuthSession | null => sessionStore.getSession(),

  passkeysSupported: () => typeof window !== 'undefined' && browserSupportsWebAuthn(),

  async passkeyAutofillSupported(): Promise<boolean> {
    if (!authService.passkeysSupported()) return false;
    return browserSupportsWebAuthnAutofill();
  },

  async requestPhoneOtp(phone: string, purpose: 'signup' | 'login'): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestPhoneOtp(phone, purpose);
    await apiClient.post('/auth/otp/request', { phone, purpose });
  },

  async verifyPhoneOtp(phone: string, code: string): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.verifyPhoneOtp(phone, code));
    const { data } = await apiClient.post<AuthSession>('/auth/otp/verify', { phone, code });
    return persistSession(data);
  },

  async requestEmailAuthOtp(email: string, purpose: 'signup' | 'login'): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestEmailAuthOtp(email, purpose);
    await apiClient.post('/auth/email-login/request', { email, purpose });
  },

  async verifyEmailAuthOtp(email: string, code: string): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.verifyEmailAuthOtp(email, code));
    const { data } = await apiClient.post<AuthSession>('/auth/email-login/verify', { email, code });
    return persistSession(data);
  },

  async signInWithGoogle(): Promise<void> {
    if (env.useMockApi) {
      throw new ApiError('MOCK_MODE', 'Google sign-in requires VITE_USE_MOCK_API=false.', 400);
    }
    if (!supabase) {
      throw new ApiError('SUPABASE_NOT_CONFIGURED', 'Supabase client is not configured.', 500);
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      throw new ApiError('GOOGLE_AUTH_FAILED', error.message, 400);
    }
  },

  async completeOAuthCallback(): Promise<AuthSession> {
    if (!supabase) {
      throw new ApiError('SUPABASE_NOT_CONFIGURED', 'Supabase client is not configured.', 500);
    }
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.access_token) {
      throw new ApiError(
        'GOOGLE_AUTH_FAILED',
        error?.message ?? 'Could not complete Google sign-in. Please try again.',
        401,
      );
    }
    tokenStorage.set(data.session.access_token);
    const response = await apiClient.get<AuthSession>('/auth/session');
    return persistSession({
      ...response.data,
      refreshToken: data.session.refresh_token,
    });
  },

  async signInWithPasskey(options?: {
    mediation?: CredentialMediationRequirement;
    signal?: AbortSignal;
  }): Promise<AuthSession> {
    if (env.useMockApi) {
      throw new ApiError('MOCK_MODE', 'Passkey sign-in requires the live authentication service.', 400);
    }
    if (!supabase) {
      throw new ApiError('SUPABASE_NOT_CONFIGURED', 'Supabase client is not configured.', 500);
    }
    if (!authService.passkeysSupported()) {
      throw new ApiError(
        'PASSKEY_UNSUPPORTED',
        'This device or browser does not support passkeys. Use email or Google instead.',
        400,
      );
    }

    const credentials = {
      options: {
        ...(options?.mediation ? { mediation: options.mediation } : {}),
        ...(options?.signal ? { signal: options.signal } : {}),
      },
    };

    let result = await supabase.auth.signInWithPasskey(credentials);
    if (result.error && /webauthn_challenge_expired|challenge expired/i.test(`${result.error.code ?? ''} ${result.error.message}`)) {
      result = await supabase.auth.signInWithPasskey(credentials);
    }
    const { data, error } = result;
    if (error || !data.session?.access_token) {
      throw mapPasskeyError(error, 'Could not sign in with a passkey. Try email or Google instead.');
    }

    tokenStorage.set(data.session.access_token);
    const response = await apiClient.get<AuthSession>('/auth/session');
    return persistSession({
      ...response.data,
      refreshToken: data.session.refresh_token,
    });
  },

  async registerPasskey(): Promise<void> {
    if (env.useMockApi) {
      throw new ApiError('MOCK_MODE', 'Passkey setup requires the live authentication service.', 400);
    }
    if (!authService.passkeysSupported()) {
      throw new ApiError(
        'PASSKEY_UNSUPPORTED',
        'This device or browser does not support passkeys.',
        400,
      );
    }
    await ensureSupabaseSession();
    const { error } = await supabase!.auth.registerPasskey();
    if (error) throw mapPasskeyError(error, 'Could not save a passkey on this device.');
  },

  async hasRegisteredPasskey(): Promise<boolean> {
    if (env.useMockApi || !supabase) return false;
    try {
      await ensureSupabaseSession();
      const { data, error } = await supabase.auth.passkey.list();
      if (error) return false;
      return (data?.length ?? 0) > 0;
    } catch {
      return false;
    }
  },

  async requestEmailOtp(
    email: string,
    community: 'university' | 'general',
    universityId?: string,
  ): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestEmailOtp(email, community, universityId);
    await apiClient.post('/auth/email-otp/request', { email, community, universityId });
  },

  async verifyEmailOtp(email: string, code: string): Promise<void> {
    if (env.useMockApi) return devAuthApi.verifyEmailOtp(email, code);
    await apiClient.post('/auth/email-otp/verify', { email, code });
  },

  async completeOnboarding(draft: OnboardingDraft): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.completeOnboarding(draft));
    const { data } = await apiClient.post<AuthSession>('/auth/onboarding/complete', draft);
    sessionStore.clearDraft();
    return persistSession(data);
  },

  async updateProfile(update: ProfileUpdate): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.updateProfile(update));
    const { data } = await apiClient.patch<AuthSession>('/auth/profile', update);
    return persistSession(data);
  },

  async updateUniversityVerification(universityId: string, email: string): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.updateUniversityVerification(universityId, email));
    const { data } = await apiClient.patch<AuthSession>('/auth/university-verification', {
      universityId,
      email,
    });
    return persistSession(data);
  },

  async setCommunity(community: 'university' | 'general'): Promise<AuthSession> {
    if (env.useMockApi) return persistSession(await devAuthApi.setCommunity(community));
    const { data } = await apiClient.patch<AuthSession>('/auth/community', { community });
    return persistSession(data);
  },

  async deleteAccount(): Promise<void> {
    if (env.useMockApi) return devAuthApi.deleteAccount();
    await apiClient.delete('/auth/account');
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
    if (supabase) await supabase.auth.signOut();
  },

  logout(): void {
    disconnectSocket();
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
    void supabase?.auth.signOut();
  },
};
