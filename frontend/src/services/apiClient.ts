import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const TOKEN_STORAGE_KEY = 'campus_smart_jwt_token';

const baseURL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:3000';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const url: string = error?.config?.url ?? '';
    const isAuthAttempt =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/forgot-password') ||
      url.includes('/auth/reset-password');

    if (status === 401 && !isAuthAttempt) {
      await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);
