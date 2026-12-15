import { Platform } from 'react-native';
import {
  AndroidImportance,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';

export const TUESDAY_ADVISORY_CHANNEL_ID = 'tuesday-price-advisories';

export function configureNotificationHandler(): void {
  setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export interface PushRegistrationResult {
  granted: boolean;
  expoPushToken: string | null;
}

export async function registerForTuesdayPriceAdvisories(): Promise<PushRegistrationResult> {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(TUESDAY_ADVISORY_CHANNEL_ID, {
      name: 'Tuesday Fuel Price Advisories',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1D4ED8',
    });
  }

  const existing = await getPermissionsAsync();
  let finalStatus = existing.status;

  if (finalStatus !== 'granted') {
    const requested = await requestPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== 'granted') {
    return { granted: false, expoPushToken: null };
  }

  try {
    const tokenResponse = await getExpoPushTokenAsync();
    return {
      granted: true,
      expoPushToken: tokenResponse.data ?? null,
    };
  } catch {
    return {
      granted: true,
      expoPushToken: null,
    };
  }
}

export async function scheduleMondayPreHikeReminder(): Promise<string> {
  return scheduleNotificationAsync({
    content: {
      title: 'Tuesday Fuel Price Advisory',
      body: 'Weekly 6:00 AM oil price adjustments take effect tomorrow. Open iKarga to check nearby lowest prices.',
      data: { type: 'tuesday_advisory' },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.WEEKLY,
      weekday: 2, // Monday (1=Sunday, 2=Monday)
      hour: 18,
      minute: 0,
    },
  });
}
