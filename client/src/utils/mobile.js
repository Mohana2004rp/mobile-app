import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Network } from '@capacitor/network';
import { Share } from '@capacitor/share';
import { App as CapApp } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

export const isNative = () => Capacitor.isNativePlatform();

function hapticsEnabled() {
  return localStorage.getItem('careerpath_haptics') !== 'false';
}

export async function hapticImpact(style = 'light') {
  if (!hapticsEnabled()) return;
  try {
    if (isNative()) {
      const map = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy,
      };
      await Haptics.impact({ style: map[style] || ImpactStyle.Light });
    } else if (navigator.vibrate) {
      navigator.vibrate(style === 'heavy' ? 28 : style === 'medium' ? 18 : 10);
    }
  } catch {
    // ignore unsupported environments
  }
}

export async function hapticSuccess() {
  if (!hapticsEnabled()) return;
  try {
    if (isNative()) {
      await Haptics.notification({ type: NotificationType.Success });
    } else if (navigator.vibrate) {
      navigator.vibrate([12, 40, 18]);
    }
  } catch {
    // ignore
  }
}

export async function initNativeShell() {
  if (!isNative()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0A0F1A' });
  } catch {
    // ignore
  }
  try {
    await SplashScreen.hide();
  } catch {
    // ignore
  }
}

export function subscribeBackButton(handler) {
  if (!isNative()) return () => {};
  let listenerHandle;
  CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = handler();
    if (!handled && !canGoBack) {
      CapApp.exitApp();
    }
  }).then((h) => {
    listenerHandle = h;
  });
  return () => {
    listenerHandle?.remove();
  };
}

export function subscribeNetworkStatus(onChange) {
  let handle;
  if (isNative()) {
    Network.getStatus().then((s) => onChange(s.connected)).catch(() => {});
    Network.addListener('networkStatusChange', (s) => onChange(s.connected)).then((h) => {
      handle = h;
    });
  }
  const onOnline = () => onChange(true);
  const onOffline = () => onChange(false);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    handle?.remove();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}

export async function shareProgress({ title, text, url }) {
  try {
    if (isNative()) {
      await Share.share({ title, text, url, dialogTitle: 'Share CareerPath Progress' });
      return { ok: true, method: 'native' };
    }
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return { ok: true, method: 'web-share' };
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${title}\n${text}`);
      return { ok: true, method: 'clipboard' };
    }
  } catch {
    return { ok: false };
  }
  return { ok: false };
}

export async function scheduleDailyReminder(hour = 20, minute = 0) {
  try {
    if (isNative()) {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') return { ok: false, reason: 'Permission denied' };
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 1001,
            title: 'CareerPath Daily Sprint 🚀',
            body: 'Spend 15 minutes on your tech roadmap or take a quick Tech Quiz!',
            schedule: { on: { hour, minute }, repeats: true },
          },
        ],
      });
      return { ok: true, mode: 'native' };
    }

    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return { ok: false, reason: 'Browser notification permission denied' };
      new Notification('CareerPath Reminder Enabled 🚀', {
        body: `Daily study reminder set for ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}.`,
      });
      return { ok: true, mode: 'web' };
    }
  } catch (err) {
    return { ok: false, reason: err.message };
  }
  return { ok: false, reason: 'Notifications unsupported' };
}

const CACHE_PREFIX = 'careerpath_offline_cache_';

export function writeOfflineCache(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore storage quota
  }
}

export function readOfflineCache(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw).data;
  } catch {
    return null;
  }
}
