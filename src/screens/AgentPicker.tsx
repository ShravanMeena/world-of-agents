import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useTheme } from '../theme';
import { useNavigation } from '@react-navigation/native';

const logo = require('../assets/logo.png');

export default function AgentPicker() {
  const { theme } = useTheme();
  const nav = useNavigation<any>();

  // Agent catalog with categories
  const agents = useMemo(
    () => [
      { key: 'gita', title: 'Gita Assistant', subtitle: 'Answers with verses and sources', enabled: true, cats: ['Featured', 'Spiritual', 'Productivity'] },
      { key: 'girlfriend', title: 'AI Girlfriend', subtitle: 'Warm and supportive companion', enabled: true, cats: ['Featured', 'Companions'] },
      { key: 'mentor', title: 'Career Mentor', subtitle: 'Upcoming…', enabled: false, cats: ['Productivity'] },
      { key: 'fitness', title: 'Fitness Coach', subtitle: 'Upcoming…', enabled: false, cats: ['Wellness', 'Health'] },
      { key: 'finance', title: 'Financial Advisor', subtitle: 'Upcoming…', enabled: false, cats: ['Productivity'] },
      { key: 'travel', title: 'Travel Planner', subtitle: 'Upcoming…', enabled: false, cats: ['Lifestyle'] },
      { key: 'study', title: 'Study Buddy', subtitle: 'Upcoming…', enabled: false, cats: ['Learning', 'Productivity'] },
      { key: 'therapist', title: 'Therapist', subtitle: 'Upcoming…', enabled: false, cats: ['Companions', 'Wellness'] },
      { key: 'coding', title: 'Coding Assistant', subtitle: 'Upcoming…', enabled: false, cats: ['Learning', 'Productivity', 'Tech'] },
      { key: 'doctor', title: 'AI Doctor', subtitle: 'Upcoming…', enabled: false, cats: ['Wellness', 'Health'] },
    ],
    []
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    agents.forEach(a => a.cats.forEach(c => set.add(c)));
    return Array.from(set);
  }, [agents]);

  const [selectedCat, setSelectedCat] = useState<string>('All');

  const filteredAgents = useMemo(() => {
    const list = selectedCat === 'All' ? agents : agents.filter(a => a.cats.includes(selectedCat));
    return list.sort((a, b) => Number(b.enabled) - Number(a.enabled));
  }, [agents, selectedCat]);

  const Card = ({ title, subtitle, enabled, onPress }: { title: string; subtitle: string; enabled: boolean; onPress?: () => void }) => (
    <TouchableOpacity
      onPress={enabled ? onPress : undefined}
      activeOpacity={enabled ? 0.85 : 1}
      style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, opacity: enabled ? 1 : 0.9 }]}
    >
      <Image source={logo} style={{ width: 48, height: 48, marginRight: 12 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: theme.colors.text }]}>{title}</Text>
        <Text style={{ color: theme.colors.muted }}>{subtitle}</Text>
      </View>
      {enabled ? (
        <Text style={{ color: theme.colors.primary, fontWeight: '800' }}>›</Text>
      ) : (
        <View
          style={[
            styles.upcomingBadge,
            {
              borderColor: 'rgba(255,152,0,0.35)',
              backgroundColor: theme.mode === 'dark' ? 'rgba(255,152,0,0.12)' : 'rgba(255,152,0,0.15)',
            },
          ]}
        >
          <Text style={{ color: '#ff9800', fontWeight: '700', fontSize: 12 }}>Upcoming</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={{ paddingBottom: 24 }}>
      {/* Heading */}
      <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
        <Text style={[styles.heading, { color: theme.colors.text }]}>Choose an assistant</Text>
        <Text style={[styles.subtitle, { color: theme.colors.muted }]}>Pick a persona to start chatting</Text>
      </View>

      {/* Hero banner */}
      <View style={[styles.banner, { backgroundColor: theme.mode === 'dark' ? '#143D30' : '#E7F6EF', borderColor: theme.colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.bannerTitle, { color: theme.colors.text }]}>Welcome 👋</Text>
          <Text style={{ color: theme.colors.muted }}>Ask life questions, plan your day, or just chat.</Text>
        </View>
        <Image source={logo} style={{ width: 64, height: 64, marginLeft: 12 }} />
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}
      >
        {categories.map(cat => {
          const selected = selectedCat === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCat(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
                  borderColor: selected ? theme.colors.primary : theme.colors.border,
                },
              ]}
              activeOpacity={0.9}
            >
              <Text style={{ color: selected ? '#fff' : theme.colors.text, fontWeight: '700' }}>{cat}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Filtered agent list */}
      <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>
        {filteredAgents.map(a => (
          <Card
            key={a.key}
            title={a.title}
            subtitle={a.subtitle}
            enabled={a.enabled}
            onPress={() => nav.navigate('Chat', { agentKey: a.key, agentTitle: a.title })}
          />
        ))}
      </View>

      {/* Info strip */}
      <View style={{ paddingHorizontal: 20, paddingTop: 6 }}>
        <View style={[styles.infoStrip, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}>
          <Text style={{ color: theme.colors.muted }}>Private • Fast • Always improving</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heading: { fontSize: 22, fontWeight: '800' },
  subtitle: { marginTop: 6 },
  banner: { marginTop: 14, marginHorizontal: 20, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center' },
  bannerTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  upcomingBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, marginHorizontal: 4 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  infoStrip: { padding: 12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
});
