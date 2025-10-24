import React, { createContext, useContext, useMemo, useState } from 'react';
import { ColorSchemeName, useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export type Theme = {
  mode: ThemeMode;
  colors: {
    primary: string;
    background: string;
    surface: string;
    card: string;
    text: string;
    muted: string;
    border: string;
    success: string;
    danger: string;
    warning: string;
    bubbleUser: string;
    bubbleAssistant: string;
  };
  spacing: {
    xs: number; s: number; m: number; l: number; xl: number;
  };
  radii: { s: number; m: number; l: number };
  typography: {
    fontFamily?: string;
    sizes: { xs: number; s: number; m: number; l: number; xl: number; h1: number; h2: number; h3: number };
    weights: { regular: '400' | '500' | '600' | '700'; medium: '500' | '600'; bold: '700'; };
  };
};

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    primary: '#ff9800',
    background: '#f6f6f9',
    surface: '#ffffff',
    card: '#ffffff',
    text: '#111111',
    muted: '#666666',
    border: '#dddddd',
    success: '#2e7d32',
    danger: '#c62828',
    warning: '#ed6c02',
    bubbleUser: '#2e7d32',
    bubbleAssistant: '#ffffff',
  },
  spacing: { xs: 4, s: 8, m: 12, l: 16, xl: 24 },
  radii: { s: 6, m: 12, l: 18 },
  typography: {
    sizes: { xs: 12, s: 14, m: 16, l: 18, xl: 22, h1: 28, h2: 24, h3: 20 },
    weights: { regular: '400', medium: '500', bold: '700' },
  },
};

export const darkTheme: Theme = {
  ...lightTheme,
  mode: 'dark',
  colors: {
    primary: '#ff9800',
    background: '#0f0f12',
    surface: '#18181c',
    card: '#18181c',
    text: '#f5f5f5',
    muted: '#aaaaaa',
    border: '#2a2a2e',
    success: '#66bb6a',
    danger: '#ef5350',
    warning: '#ffb74d',
    bubbleUser: '#2e7d32',
    bubbleAssistant: '#222227',
  },
};

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme: ColorSchemeName = useColorScheme();
  const initial = (systemScheme === 'dark' ? 'dark' : 'light') as ThemeMode;
  const [mode, setMode] = useState<ThemeMode>(initial);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = mode === 'dark' ? darkTheme : lightTheme;
    return {
      theme,
      mode,
      setMode,
      toggleMode: () => setMode(prev => (prev === 'dark' ? 'light' : 'dark')),
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

// Helper: build styles with theme
import { useMemo as _useMemo } from 'react';
export function useThemedStyles<T>(factory: (t: Theme) => T): T {
  const { theme } = useTheme();
  return _useMemo(() => factory(theme), [factory, theme]);
}

// React Navigation theme bridge
import { DefaultTheme as NavDefaultTheme, Theme as NavTheme } from '@react-navigation/native';

export function navigationTheme(theme: Theme): NavTheme {
  // Start from React Navigation's default theme to preserve new v7 fields (e.g., fonts)
  const base = NavDefaultTheme;
  return {
    ...base,
    dark: theme.mode === 'dark',
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.primary,
    },
  } as NavTheme;
}
