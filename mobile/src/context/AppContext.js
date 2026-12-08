import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { apiRequest, getServerUrl, getToken, setToken } from '../api/client';
import { THEMES } from '../theme/colors';
import { loadCache, saveCache } from '../utils/mobileHelpers';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [serverUrl, setServerUrlState] = useState('');
  const [themeId, setThemeId] = useState('emerald');
  const [hapticsOn, setHapticsOn] = useState(true);
  const [animationsOn, setAnimationsOn] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected !== false);
    });
    return () => unsub();
  }, []);

  const refreshServerDisplay = useCallback(async () => {
    const u = await getServerUrl();
    setServerUrlState(u);
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await apiRequest('/progress/dashboard');
      setDashboard(data);
      await saveCache('dashboard', data);
      return data;
    } catch {
      const cached = await loadCache('dashboard');
      if (cached) setDashboard(cached);
      return cached;
    }
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      const [savedTheme, savedHaptics, savedAnim] = await Promise.all([
        AsyncStorage.getItem('cp_theme'),
        AsyncStorage.getItem('cp_haptics'),
        AsyncStorage.getItem('cp_anim'),
      ]);
      if (savedTheme && THEMES[savedTheme]) setThemeId(savedTheme);
      if (savedHaptics !== null) setHapticsOn(savedHaptics !== 'false');
      if (savedAnim !== null) setAnimationsOn(savedAnim !== 'false');
      await refreshServerDisplay();

      const token = await getToken();
      if (token) {
        try {
          const me = await apiRequest('/auth/me');
          setUser(me.user);
          await fetchDashboard();
        } catch {
          await setToken(null);
          setUser(null);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [fetchDashboard, refreshServerDisplay]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await setToken(data.token);
    setUser(data.user);
    await fetchDashboard();
    return data.user;
  };

  const register = async (payload) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await setToken(data.token);
    setUser(data.user);
    await fetchDashboard();
    return data.user;
  };

  const reloadUser = async () => {
    const me = await apiRequest('/auth/me');
    setUser(me.user);
  };

  const updateProfile = async (payload) => {
    const res = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    await setToken(null);
    setUser(null);
    setDashboard(null);
  };

  const cycleTheme = async () => {
    const keys = Object.keys(THEMES);
    const nextKey = keys[(keys.indexOf(themeId) + 1) % keys.length];
    setThemeId(nextKey);
    await AsyncStorage.setItem('cp_theme', nextKey);
    showToast(`Theme: ${THEMES[nextKey].label}`);
  };

  const selectTheme = async (id) => {
    setThemeId(id);
    await AsyncStorage.setItem('cp_theme', id);
  };

  const toggleHaptics = async () => {
    const next = !hapticsOn;
    setHapticsOn(next);
    await AsyncStorage.setItem('cp_haptics', String(next));
  };

  const toggleAnimations = async () => {
    const next = !animationsOn;
    setAnimationsOn(next);
    await AsyncStorage.setItem('cp_anim', String(next));
  };

  const theme = THEMES[themeId] || THEMES.emerald;

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        dashboard,
        fetchDashboard,
        login,
        register,
        reloadUser,
        updateProfile,
        logout,
        serverUrl,
        refreshServerDisplay,
        theme,
        themeId,
        cycleTheme,
        selectTheme,
        hapticsOn,
        toggleHaptics,
        animationsOn,
        toggleAnimations,
        isOnline,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
