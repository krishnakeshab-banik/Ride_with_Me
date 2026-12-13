import { env } from '@/config/env';
import { apiClient } from '@/services/apiClient';
import { ApiError } from '@/services/ApiError';
import { devAuthApi } from '@/services/dev/devAuthApi';
import { sessionStore } from '@/services/sessionStore';
import { tokenStorage } from '@/services/tokenStorage';
import type { AuthSession, OnboardingDraft } from '@/types/onboarding';
import type { ProfileUpdate } from '@/types/profile';

const requireLiveApi = () => {
  throw new ApiError(
    'API_NOT_CONFIGURED',
    'Authentication APIs are not connected yet. Keep VITE_USE_MOCK_API=true until the endpoints are provided.',
    501,
  );
};

export const authService = {
  getSession: (): AuthSession | null => sessionStore.getSession(),

  async requestPhoneOtp(phone: string, purpose: 'signup' | 'login'): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestPhoneOtp(phone, purpose);
    return requireLiveApi();
  },

  async verifyPhoneOtp(phone: string, code: string): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.verifyPhoneOtp(phone, code);
    const { data } = await apiClient.post<AuthSession>('/auth/otp/verify', { phone, code });
    return data;
  },

  async requestEmailOtp(
    email: string,
    community: 'university' | 'general',
    universityId?: string,
  ): Promise<void> {
    if (env.useMockApi) return devAuthApi.requestEmailOtp(email, community, universityId);
    return requireLiveApi();
  },

  async verifyEmailOtp(email: string, code: string): Promise<void> {
    if (env.useMockApi) return devAuthApi.verifyEmailOtp(email, code);
    return requireLiveApi();
  },

  async completeOnboarding(draft: OnboardingDraft): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.completeOnboarding(draft);
    return requireLiveApi();
  },

  async updateProfile(update: ProfileUpdate): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.updateProfile(update);
    return requireLiveApi();
  },

  async updateUniversityVerification(universityId: string, email: string): Promise<AuthSession> {
    if (env.useMockApi) return devAuthApi.updateUniversityVerification(universityId, email);
    return requireLiveApi();
  },

  async deleteAccount(): Promise<void> {
    if (env.useMockApi) return devAuthApi.deleteAccount();
    return requireLiveApi();
  },

  logout(): void {
    tokenStorage.clear();
    sessionStore.clearSession();
    sessionStore.clearDraft();
  },
};
