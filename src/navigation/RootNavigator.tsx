import React from 'react';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { enableScreens } from 'react-native-screens';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SplashScreen from '../screens/SplashScreen';
import LoginPhoneScreen from '../screens/LoginPhoneScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import IntroCarousel from '../screens/IntroCarousel';
import ChatScreen from '../screens/ChatScreen';
import AgentPicker from '../screens/AgentPicker';
import { useAuth } from '../state/AuthContext';
import { navigationTheme, useTheme } from '../theme';

enableScreens(true);

export type RootStackParamList = {
  Home: undefined;
  Details: { id?: string } | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator();
const OnboardStack = createNativeStackNavigator();
const ProtectedStack = createNativeStackNavigator();

function HomeStack() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Details" component={DetailsScreen} />
    </Stack.Navigator>
  );
}

const linking: LinkingOptions<any> = {
  prefixes: ['geetadevpunya://'],
  config: {
    screens: {
      // Unauthed
      LoginPhone: 'login',
      // Onboarding / Intro
      Intro: 'intro',
      // Protected area
      Chat: 'chat',
      Home: '',
      Details: 'details/:id?',
      Settings: 'settings',
    },
  },
};

function ProtectedArea({ initial = 'Chat' }: { initial?: 'Chat' | 'Profile' }) {
  const { theme } = useTheme();
  return (
    <ProtectedStack.Navigator initialRouteName={initial} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
      <ProtectedStack.Screen name="AgentPicker" component={AgentPicker} />
      <ProtectedStack.Screen name="Chat" component={ChatScreen} />
      <ProtectedStack.Screen name="Home" component={HomeScreen} />
      <ProtectedStack.Screen name="Details" component={DetailsScreen} />
      <ProtectedStack.Screen name="Settings" component={SettingsScreen} />
      <ProtectedStack.Screen name="Profile" component={ProfileCompleteScreen} />
    </ProtectedStack.Navigator>
  );
}

import ProfileCompleteScreen from '../screens/ProfileCompleteScreen';

export default function RootNavigator() {
  const { isLoading, isAuthenticated, isOnboarded, profileCompleted, showSplash } = useAuth();
  const { theme } = useTheme();

  return (
    <NavigationContainer linking={linking} theme={navigationTheme(theme)}>
      {isLoading || showSplash ? (
        <SplashScreen />
      ) : (!isOnboarded) ? (
        <OnboardStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
          <OnboardStack.Screen name="Intro" component={IntroCarousel} />
        </OnboardStack.Navigator>
      ) : !isAuthenticated ? (
        <AuthStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
          <AuthStack.Screen name="LoginPhone" component={LoginPhoneScreen} />
        </AuthStack.Navigator>
      ) : (
        <ProtectedArea initial={profileCompleted ? 'AgentPicker' : 'Profile'} />
      )}
    </NavigationContainer>
  );
}
