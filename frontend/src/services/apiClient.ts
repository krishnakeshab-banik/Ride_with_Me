import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';
import { ApiError, NETWORK_ERROR_MESSAGE } from './ApiError';
import { isPublicAuthRequest, sessionExpiry, shouldHandleAuthFailure } from './sessionExpiry';
import { tokenStorage } from './tokenStorage';

interface ErrorResponseBody {
  error?: { code?: string; message?: string };
}

const TIMEOUT_ERROR_MESSAGE = 'The server took too long to respond. Please try again.';
const REQUEST_FAILED_MESSAGE = 'The request could not be completed. Please try again.';

const parseErrorBody = (data: unknown): ErrorResponseBody | undefined => {
  if (!data) return undefined;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as ErrorResponseBody;
    } catch {
      return undefined;
    }
  }
  if (typeof data === 'object') return data as ErrorResponseBody;
  return undefined;
};

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const url = `${config.baseURL ?? ''}${config.url ?? ''}`;
  if (sessionExpiry.isExpired() && !isPublicAuthRequest(url) && !isPublicAuthRequest(config.url ?? '')) {
    throw new ApiError('SESSION_EXPIRED', 'Your session has expired. Please log in again.', 401);
  }

  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof ApiError) throw error;

    if (error instanceof AxiosError) {
      const body = parseErrorBody(error.response?.data);
      const status = error.response?.status;
      const requestUrl = error.config?.url ?? '';
      const hadToken = Boolean(error.config?.headers?.Authorization);
      const timedOut = error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';

      if (
        status === 401 &&
        hadToken &&
        !isPublicAuthRequest(requestUrl) &&
        shouldHandleAuthFailure()
      ) {
        sessionExpiry.trigger('unauthorized');
      }

      throw new ApiError(
        body?.error?.code ?? (error.response ? 'REQUEST_FAILED' : timedOut ? 'TIMEOUT' : 'NETWORK_ERROR'),
        body?.error?.message ??
          (error.response ? REQUEST_FAILED_MESSAGE : timedOut ? TIMEOUT_ERROR_MESSAGE : NETWORK_ERROR_MESSAGE),
        status,
      );
    }
    throw error;
  },
);
