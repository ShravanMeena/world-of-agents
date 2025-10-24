import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';

// Notifee removed: keep API surface but make no-ops where appropriate
export async function ensureNotificationChannel(): Promise<string> {
  // Without Notifee/local notifications, no explicit channel is created.
  return 'default';
}

export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const status = await messaging().requestPermission();
    // iOS returns an AuthorizationStatus enum; Android 13+ may behave similarly.
    // Treat any non-denied status as granted-like.
    return (typeof status === 'number' ? status : 0) > 0;
  } catch (e) {
    return false;
  }
}

export async function getFcmToken(): Promise<string | undefined> {
  try {
    const token = await messaging().getToken();
    return token || undefined;
  } catch (e) {
    return undefined;
  }
}

export async function displayNotificationFromMessage(
  msg: FirebaseMessagingTypes.RemoteMessage,
) {
  // Notifee removed: skip manual foreground display.
  // Background/quit notifications are handled by the OS when using notification payload.
  return;
}

export function setupForegroundMessaging() {
  // Foreground messages need manual display on Android
  return messaging().onMessage(async remoteMessage => {
    await displayNotificationFromMessage(remoteMessage);
  });
}

export async function initializeNotifications() {
  await requestNotificationPermission();
}
