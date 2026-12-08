import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const SERVER_KEY = 'careerpath_expo_server_url';
const TOKEN_KEY = 'careerpath_expo_token';
export const RENDER_SERVER_URL = 'https://mobile-app-1-mw0u.onrender.com/api';

export function getLocalServerUrl() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';
  const host = hostUri.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:5000/api`;
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  return 'http://localhost:5000/api';
}

export function getDefaultServerUrl() {
  return RENDER_SERVER_URL;
}

export async function getServerUrl() {
  const saved = await AsyncStorage.getItem(SERVER_KEY);
  return saved || getDefaultServerUrl();
}

export async function setServerUrl(url) {
  const cleaned = (url || getDefaultServerUrl()).trim().replace(/\/+$/, '');
  await AsyncStorage.setItem(SERVER_KEY, cleaned);
  return cleaned;
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token) {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const baseUrl = await getServerUrl();
  const token = await getToken();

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
