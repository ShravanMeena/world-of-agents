/**
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import { displayNotificationFromMessage } from './src/notifications';

// Handle FCM data-only messages in the background/quit state
messaging().setBackgroundMessageHandler(async remoteMessage => {
  try {
    // Only display if Android didn't already handle it (data-only or when needed)
    if (!remoteMessage.notification) {
      await displayNotificationFromMessage(remoteMessage);
    }
  } catch (e) {
    // no-op
  }
});

AppRegistry.registerComponent(appName, () => App);
