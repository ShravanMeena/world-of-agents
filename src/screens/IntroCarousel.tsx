import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, FlatList, NativeScrollEvent, NativeSyntheticEvent, Image } from 'react-native';
import { useTheme } from '../theme';
const logo = require('../assets/logo.png');
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../state/AuthContext';

const { width } = Dimensions.get('window');

type Slide = { key: string; title: string; subtitle: string };

const slides: Slide[] = [
  {
    key: 's1',
    title: 'The best AI Chatbot app in this century',
    subtitle: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor…',
  },
  {
    key: 's2',
    title: 'Various AI Assistants to help you more',
    subtitle: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor…',
  },
  {
    key: 's3',
    title: 'Try premium for your unlimited usage',
    subtitle: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor…',
  },
];

function PhoneMock({ accent }: { accent: string }) {
  return (
    <View style={{ alignItems: 'center', marginTop: 8 }}>
      <View style={{ width: width * 0.76, height: width * 1.1, borderRadius: 36, backgroundColor: '#fff', elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 8 } }}>
        <View style={{ height: 42, margin: 12, borderRadius: 20, backgroundColor: accent + '33' }} />
        <View style={{ height: 64, marginHorizontal: 12, borderRadius: 14, backgroundColor: accent }} />
        <View style={{ height: 18 }} />
        <View style={{ height: 64, marginHorizontal: 12, borderRadius: 14, backgroundColor: '#EFEFF4' }} />
      </View>
      <View style={{ position: 'absolute', width: width * 0.72, height: width * 0.72, backgroundColor: accent + '33', borderRadius: (width * 0.72) / 2, top: width * 0.18 }} />
      <View style={{ position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: accent, right: width * 0.12, top: 16 }} />
      <View style={{ position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: accent, left: width * 0.14, bottom: 24 }} />
    </View>
  );
}

export default function IntroCarousel() {
  const { theme } = useTheme();
  const nav = useNavigation<any>();
  const { completeOnboarding } = useAuth();
  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  const next = () => {
    if (index < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: index + 1, animated: true });
      setIndex(index + 1);
    } else {
      // Mark onboarding complete; RootNavigator will switch to Auth stack (LoginPhone)
      completeOnboarding({});
    }
  };
  const skip = () => {
    completeOnboarding({});
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={{ alignItems: 'center', paddingTop: 36 }}>
        <Image source={logo} style={{ width: 72, height: 72, resizeMode: 'contain' }} />
      </View>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={s => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: 24 }}>
            <PhoneMock accent={theme.colors.primary} />
            <View style={{ marginTop: 24 }} />
            <Text style={[styles.title, { color: theme.colors.text }]}>{item.title}</Text>
            <Text style={[styles.subtitle, { color: theme.colors.muted }]}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: theme.colors.text, opacity: index === i ? 1 : 0.35 }]} />)
          )}
        </View>
        <View style={styles.actions}>
          <Pressable onPress={skip} style={[styles.pill, { backgroundColor: theme.mode === 'dark' ? '#1f1f1f' : theme.colors.primary + '16', borderColor: theme.colors.primary + '33' }]}>
            <Text style={[styles.pillText, { color: theme.colors.text }]}>Skip</Text>
          </Pressable>
          <View style={{ width: 14 }} />
          <Pressable onPress={next} style={[styles.pill, { backgroundColor: theme.colors.primary }]}>
            <Text style={[styles.pillText, { color: '#fff' }]}>{index < slides.length - 1 ? 'Next' : 'Get started'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', paddingHorizontal: 8 },
  subtitle: { fontSize: 14, fontWeight: '400', textAlign: 'center', marginTop: 10, lineHeight: 20 },
  footer: { paddingHorizontal: 24, paddingBottom: 26 },
  dots: { flexDirection: 'row', alignSelf: 'center', marginVertical: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  pill: { flex: 1, height: 54, borderRadius: 28, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  pillText: { fontSize: 16, fontWeight: '700' },
});
