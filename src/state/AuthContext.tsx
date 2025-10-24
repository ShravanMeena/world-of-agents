import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { setCredentials, clearCredentials, createUser as createUserThunk } from '../store/authSlice';

type OnboardingData = {
  gender?: 'male' | 'female' | 'other';
  dob?: string; // YYYY-MM-DD
  tob?: string; // HH:mm
  city?: string;
  category?: string; // problem category
  maritalStatus?: 'married' | 'unmarried';
  extra?: string;
};

type AuthContextType = {
  isLoading: boolean;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  profileCompleted: boolean;
  onboarding?: OnboardingData;
  showSplash: boolean;
  loginWithPhone: (phone: string, fullname?: string, email?: string, isdCode?: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (data: OnboardingData) => Promise<void>;
  applyAuth: (token: string, user?: any) => Promise<void>;
  markProfileCompleted: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  token: 'auth.token',
  onboarding: 'auth.onboarding',
  profileCompleted: 'auth.profileCompleted',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [onboarding, setOnboarding] = useState<OnboardingData | undefined>();
  const [showSplash, setShowSplash] = useState(true);

  const dispatch = useDispatch();

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [token, onboardStr, profileDone] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.token),
          AsyncStorage.getItem(STORAGE_KEYS.onboarding),
          AsyncStorage.getItem(STORAGE_KEYS.profileCompleted),
        ]);
        if (!mounted) return;
        setIsAuthenticated(!!token);
        if (token) {
          try {
            const userStr = await AsyncStorage.getItem('auth.user');
            const user = userStr ? JSON.parse(userStr) : null;
            dispatch(setCredentials({ token, user }));
          } catch {}
        }
        if (onboardStr) {
          const parsed = JSON.parse(onboardStr) as OnboardingData;
          setOnboarding(parsed);
          setIsOnboarded(true);
        }
        setProfileCompleted(profileDone === 'true');
      } finally {
        setIsLoading(false);
        // Show splash briefly even after load for branding feel
        setTimeout(() => setShowSplash(false), 1200);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const loginWithPhone = useCallback(async (phone: string, fullname?: string, email?: string, isdCode: string = '+91') => {
    if (!phone) throw new Error('Invalid phone');
    const action: any = await dispatch(createUserThunk({ isdCode, phone, fullname: fullname || 'User', email: email || '' }));
    if (createUserThunk.rejected.match(action)) {
      throw new Error(action.payload || 'Login failed');
    }
    const token = action.payload.token as string;
    await AsyncStorage.setItem(STORAGE_KEYS.token, token);
    setIsAuthenticated(true);
    // Consider onboarding complete after successful login to avoid returning to Intro
    setIsOnboarded(true);
    try { await AsyncStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify({})) } catch {}
  }, [dispatch]);

  const applyAuth = useCallback(async (token: string, user?: any) => {
    await AsyncStorage.setItem(STORAGE_KEYS.token, token);
    if (user) {
      try { await AsyncStorage.setItem('auth.user', JSON.stringify(user)); } catch {}
    }
    dispatch(setCredentials({ token, user: user ?? null }));
    setIsAuthenticated(true);
  }, [dispatch]);

  const markProfileCompleted = useCallback(async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.profileCompleted, 'true');
    setProfileCompleted(true);
  }, []);

  const logout = useCallback(async () => {
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.token),
      // Keep onboarding so user doesn't redo it unless they choose to
    ]);
    setIsAuthenticated(false);
    dispatch(clearCredentials());
  }, [dispatch]);

  const completeOnboarding = useCallback(async (data: OnboardingData) => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify(data));
    setOnboarding(data);
    setIsOnboarded(true);
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    isLoading,
    isAuthenticated,
    isOnboarded,
    profileCompleted,
    onboarding,
    showSplash,
    loginWithPhone,
    logout,
    completeOnboarding,
    applyAuth,
    markProfileCompleted,
  }), [isLoading, isAuthenticated, isOnboarded, profileCompleted, onboarding, showSplash, loginWithPhone, logout, completeOnboarding, applyAuth, markProfileCompleted]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
