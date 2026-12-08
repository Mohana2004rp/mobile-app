import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Share, Platform } from 'react-native';

export async function triggerHaptic(type = 'light', enabled = true) {
  if (!enabled || Platform.OS === 'web') return;
  try {
    if (type === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (type === 'medium') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // ignore on unsupported devices
  }
}

export async function shareCareerProgress({ title, message }) {
  try {
    await Share.share({ title, message });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function scheduleDailyStudyReminder(hour = 20, minute = 0) {
  try {
    if (Platform.OS === 'web') {
      return { ok: false, reason: 'Use Expo Go on Android/iOS for push reminders.' };
    }
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;
    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return { ok: false, reason: 'Notification permission denied.' };
    }

    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'CareerPath Daily Sprint 🚀',
        body: 'Rate a skill or finish one roadmap milestone to grow your readiness!',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

export async function saveCache(key, data) {
  try {
    await AsyncStorage.setItem(`cp_cache_${key}`, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export async function loadCache(key) {
  try {
    const raw = await AsyncStorage.getItem(`cp_cache_${key}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
