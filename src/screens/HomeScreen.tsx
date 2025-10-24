import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { useNavigation } from '@react-navigation/native';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen(_props: Props) {
  const navigation = useNavigation<any>();
  const { theme } = useTheme();
  const { t } = useTranslation();

  const logo = require('../assets/logo.png');

  const agents: Array<{
    key: 'gita' | 'girlfriend' | string;
    title: string;
    subtitle: string;
    enabled: boolean;
  }> = [
    { key: 'gita', title: 'Gita Assistant', subtitle: 'Answers with verses and sources', enabled: true },
    { key: 'girlfriend', title: 'AI Girlfriend', subtitle: 'Warm and supportive companion', enabled: true },
    { key: 'doctor', title: 'AI Doctor', subtitle: 'Upcoming…', enabled: false },
    { key: 'mentor', title: 'Career Mentor', subtitle: 'Upcoming…', enabled: false },
    { key: 'fitness', title: 'Fitness Coach', subtitle: 'Upcoming…', enabled: false },
    { key: 'finance', title: 'Financial Advisor', subtitle: 'Upcoming…', enabled: false },
    { key: 'travel', title: 'Travel Planner', subtitle: 'Upcoming…', enabled: false },
    { key: 'study', title: 'Study Buddy', subtitle: 'Upcoming…', enabled: false },
    { key: 'therapy', title: 'Therapist', subtitle: 'Upcoming…', enabled: false },
    { key: 'coding', title: 'Coding Assistant', subtitle: 'Upcoming…', enabled: false },
  ];

  const Card = ({
    title,
    subtitle,
    enabled,
    onPress,
  }: {
    title: string;
    subtitle: string;
    enabled: boolean;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      onPress={enabled ? onPress : undefined}
      activeOpacity={enabled ? 0.8 : 1}
      style={[
        styles.card,
        { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, opacity: enabled ? 1 : 0.6 },
      ]}
    >
      <Image source={logo} style={{ width: 42, height: 42, marginRight: 12 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{title}</Text>
        <Text style={{ color: enabled ? theme.colors.muted : theme.colors.muted }}>{subtitle}</Text>
      </View>
      <Text style={{ color: enabled ? theme.colors.primary : theme.colors.muted, fontWeight: '800' }}>
        {enabled ? '›' : '…'}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }] }>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{t('nav.home')}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted }]}>Choose an assistant to start</Text>

        <View style={{ height: 8 }} />
        {agents.map((a) => (
          <Card
            key={a.key}
            title={a.title}
            subtitle={a.subtitle}
            enabled={a.enabled}
            onPress={() =>
              navigation.navigate('Chat', { agentKey: a.key, agentTitle: a.title })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  subtitle: { marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
});
