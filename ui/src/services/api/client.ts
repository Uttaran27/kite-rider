import axios, { AxiosError, isAxiosError } from 'axios';

import { API_BASE_URL } from './config';
import { getAccessToken } from './tokenStorage';

type UnauthorizedHandler = () => void;

let onUnauthorized: UnauthorizedHandler | null = null;

/** AuthContext registers this so a 401 can clear the in-memory session. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const url = error.config?.url ?? '';
    // Wrong password on login is also 401 — don't treat it as "session expired".
    if (error.response?.status === 401 && !url.includes('/auth/login')) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** Turn Nest / network failures into a short message for the UI. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.') {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (!error.response) {
    // Include the URL: on a phone, "localhost" here means a stale env or wrong IP.
    return `Cannot reach the API at ${API_BASE_URL}. Check the backend is running and the phone is on the same Wi-Fi.`;
  }

  const data = error.response.data as { message?: string | string[] } | undefined;
  const message = data?.message;

  if (Array.isArray(message)) {
    return message.join(' ');
  }
  if (typeof message === 'string' && message.length > 0) {
    return message;
  }

  return fallback;
}
