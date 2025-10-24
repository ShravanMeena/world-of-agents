import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import { Image } from 'react-native';
const logo = require('../assets/logo.png');

export default function SplashScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Image source={logo} style={{ width: 140, height: 140, resizeMode: 'contain' }} />
      <View style={{ height: 18 }} />
      <Text style={[styles.title, { color: theme.colors.text }]}>{t('app.title')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { marginTop: 6, fontSize: 14, color: '#666' },
});
