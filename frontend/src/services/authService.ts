import { env } from '@/config/env';
import { apiClient } from '@/services/apiClient';
import { devAuthApi } from '@/services/dev/devAuthApi';
import { sessionStore } from '@/services/sessionStore';
import { tokenStorage } from '@/services/tokenStorage';
import type { AuthSession, OnboardingDraft } from '@/types/onboarding';
import type { ProfileUpdate } from '@/types/profile';

const persistSession = (session: AuthSession): AuthSession => {
  tokenStorage.set(session.token);
  sessionStore.setSession(session);
  return session;
};

export const authService = {
  getSession: (): AuthSession | null => sessionStore.getSession(),

  async requestPhoneOtp(phone: string, purpose: 'signup' | 'login'): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestPhoneOtp(phone, purpose);
    await apiClient.post('/auth/otp/request', { phone, purpose });
  },

  async verifyPhoneOtp(phone: string, code: string): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.verifyPhoneOtp(phone, code);
    const { data } = await apiClient.post<AuthSession>('/auth/otp/verify', { phone, code });
    return persistSession(data);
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
    if (env.useMockApi) return devAuthApi.completeOnboarding(draft);
    const { data } = await apiClient.post<AuthSession>('/auth/onboarding/complete', draft);
    sessionStore.clearDraft();
    return persistSession(data);
  },

  async updateProfile(update: ProfileUpdate): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.updateProfile(update);
    const { data } = await apiClient.patch<AuthSession>('/auth/profile', update);
    return persistSession(data);
  },

  async updateUniversityVerification(universityId: string, email: string): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.updateUniversityVerification(universityId, email);
    const { data } = await apiClient.patch<AuthSession>('/auth/university-verification', {
      universityId,
      email,
    });
    return persistSession(data);
  },

  async deleteAccount(): Promise<void> {
    if (env.useMockApi) return devAuthApi.deleteAccount();
    await apiClient.delete('/auth/account');
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
  },

  logout(): void {
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
  },
};
