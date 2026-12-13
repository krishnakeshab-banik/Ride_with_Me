import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';
import { ApiError, NETWORK_ERROR_MESSAGE } from './ApiError';
import { tokenStorage } from './tokenStorage';

interface ErrorResponseBody {
  error?: { code?: string; message?: string };
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError) {
      const body = error.response?.data as ErrorResponseBody | undefined;
      throw new ApiError(
        body?.error?.code ?? (error.response ? 'REQUEST_FAILED' : 'NETWORK_ERROR'),
        body?.error?.message ?? NETWORK_ERROR_MESSAGE,
        error.response?.status,
      );
    }
    throw error;
  },
);
