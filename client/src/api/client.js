const isCapacitorNative =
  typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.();
const DEFAULT_SERVER_URL = isCapacitorNative ? 'http://10.0.2.2:5000/api' : '/api';
const STORAGE_SERVER_KEY = 'careerpath_server_url';
const STORAGE_TOKEN_KEY = 'careerpath_token';

export function getServerUrl() {
  return localStorage.getItem(STORAGE_SERVER_KEY) || DEFAULT_SERVER_URL;
}

export function setServerUrl(url) {
  const cleaned = (url || DEFAULT_SERVER_URL).trim().replace(/\/+$/, '');
  localStorage.setItem(STORAGE_SERVER_KEY, cleaned || DEFAULT_SERVER_URL);
  return cleaned || DEFAULT_SERVER_URL;
}

export function getToken() {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(STORAGE_TOKEN_KEY, token);
  else localStorage.removeItem(STORAGE_TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const baseUrl = getServerUrl();
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
