import axios from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '../constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await getRefreshToken();
        if (refreshToken) {
          const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          await setTokens(data.data.accessToken, refreshToken);
          originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(originalRequest);
        }
      } catch {
        await clearTokens();
      }
    }
    return Promise.reject(error);
  },
);

async function getAccessToken(): Promise<string | null> {
  try {
    const { getItem } = await import('../store/storage');
    return getItem(STORAGE_KEYS.ACCESS_TOKEN);
  } catch {
    return null;
  }
}

async function getRefreshToken(): Promise<string | null> {
  try {
    const { getItem } = await import('../store/storage');
    return getItem(STORAGE_KEYS.REFRESH_TOKEN);
  } catch {
    return null;
  }
}

async function setTokens(access: string, refresh: string): Promise<void> {
  const { setItem } = await import('../store/storage');
  setItem(STORAGE_KEYS.ACCESS_TOKEN, access);
  setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh);
}

async function clearTokens(): Promise<void> {
  const { removeItem } = await import('../store/storage');
  removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  removeItem(STORAGE_KEYS.REFRESH_TOKEN);
}

export { setTokens, clearTokens };

export const SERVER_URL = API_BASE_URL;

export function getFullUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${SERVER_URL}${path}`;
}

export default api;
