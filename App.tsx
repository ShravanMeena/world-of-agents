/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import './src/i18n';
import { SafeAreaProvider, useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { initializeNotifications, setupForegroundMessaging, getFcmToken } from './src/notifications';
import messaging from '@react-native-firebase/messaging';
import { getInitialDeepLink, subscribeToDeepLinks } from './src/deeplinking';
import RootNavigator from './src/navigation/RootNavigator';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from './src/state/AuthContext';
import { ThemeProvider, useTheme } from './src/theme';
import { Provider } from 'react-redux';
import { store } from './src/store';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <ThemeProvider>
          <SafeAreaProvider>
            <AuthProvider>
              <ThemedStatusBar />
              <AppContent />
            </AuthProvider>
          </SafeAreaProvider>
        </ThemeProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const [deepLink, setDeepLink] = useState<string | null>(null);
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    // Initialize notifications (permission + channel)
    initializeNotifications().then(() => console.log('[Push] Permission requested'));
    const unsubscribeMessaging = setupForegroundMessaging();
    getFcmToken().then(t => {
      if (t) {
        console.log('[FCM] Token:', t);
      } else {
        console.log('[FCM] Token unavailable');
      }
      setFcmToken(t ?? null);
    });

    // FCM token refresh
    const unsubscribeToken = messaging().onTokenRefresh(token => {
      console.log('[FCM] Token refreshed:', token);
      setFcmToken(token);
    });

    // Deep link handling
    getInitialDeepLink().then(url => {
      if (url) console.log('[DeepLink] Initial:', url);
      setDeepLink(url);
    });
    const unsubscribeLinking = subscribeToDeepLinks(url => {
      console.log('[DeepLink] Event:', url);
      setDeepLink(url);
    });

    return () => {
      unsubscribeMessaging?.();
      unsubscribeLinking?.();
      unsubscribeToken?.();
    };
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
        <RootNavigator />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Footer info removed per request
});

function ThemedStatusBar() {
  const { theme } = useTheme();
  return (
    <StatusBar
      barStyle={theme.mode === 'dark' ? 'light-content' : 'dark-content'}
      backgroundColor={theme.colors.background}
      animated
      translucent={false}
    />
  );
}

export default App;
