import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';

export default function SettingsScreen() {
  const { theme, toggleMode, mode } = useTheme();
  const { t, i18n } = useTranslation();
  const nextLng = i18n.language === 'hi' ? 'en' : 'hi';
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>{t('settings.title')}</Text>
      <Text style={{ color: theme.colors.text, marginBottom: 12 }}>{t('settings.adjust')}</Text>
      <Button title={mode === 'dark' ? t('settings.toLight') : t('settings.toDark')} onPress={toggleMode} color={theme.colors.primary} />
      <View style={{ height: 8 }} />
      <Button title={t('settings.toggleLanguage', { lng: nextLng })} onPress={() => i18n.changeLanguage(nextLng)} color={theme.colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 12 },
});
