import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Modal, Pressable, LayoutAnimation, UIManager } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTheme } from '../theme';
import { useAuth } from '../state/AuthContext';
import { askGita } from '../api/chat';
import Markdown from '../components/Markdown';

type Msg = { id: string; from: 'user' | 'assistant'; text: string };

const logo = require('../assets/logo.png');

export default function ChatScreen() {
  const { theme } = useTheme();
  const { logout } = useAuth();
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  // Read agent params from navigation (fallback to Gita)
  const params = (route?.params as any) || {};
  const agentKey: 'gita' | 'girlfriend' = (params.agentKey as any) || 'gita';
  const agentTitle: string = params.agentTitle || (agentKey === 'girlfriend' ? 'AI Girlfriend' : 'Gita Assistant');

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const currentReq = useRef(0);
  const listRef = useRef<FlatList<Msg>>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dots, setDots] = useState(1);

  // Enable layout animations on Android
  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      try { UIManager.setLayoutAnimationEnabledExperimental(true); } catch {}
    }
  }, []);

  // Typing dots animation
  useEffect(() => {
    if (!generating) return;
    const id = setInterval(() => setDots(d => (d % 3) + 1), 450);
    return () => clearInterval(id);
  }, [generating]);

  const pushMessage = (msg: Msg) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMessages(prev => [...prev, msg]);
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  };

  const send = async () => {
    if (!input.trim() || generating) return;
    const userMsg: Msg = { id: Date.now() + '', from: 'user', text: input.trim() };
    pushMessage(userMsg);
    const question = input.trim();
    setInput('');
    setGenerating(true);
    const myId = currentReq.current + 1; currentReq.current = myId;
    try {
      let answer = '';
      if (agentKey === 'girlfriend') {
        const res = await (await import('../api/chat')).askAiGirlfriend(question, { provider: 'google', auth: true });
        answer = res?.results?.reply || res?.results?.answer || res?.reply || res?.answer || 'Hi! I’m here for you.';
      } else {
        const res = await askGita(question, { provider: 'google', k: 5, auth: true });
        answer = res?.results?.answer || res?.answer || 'Sorry, I could not find an answer.';
        const sources = res?.results?.sources as Array<any> | undefined;
        if (sources && sources.length > 0) {
          answer = `${answer}\n\nSources:\n` + sources.map((s: any) => `• ${s?.ref || s?.chapter_verse || ''} ${s?.text ? '- ' + s.text : ''}`).join('\n');
        }
      }
      if (currentReq.current === myId) {
        pushMessage({ id: Date.now() + 'a', from: 'assistant', text: answer });
      }
    } catch (e: any) {
      if (currentReq.current === myId) {
        pushMessage({ id: Date.now() + 'e', from: 'assistant', text: 'Network error. Please try again.' });
      }
    } finally {
      if (currentReq.current === myId) setGenerating(false);
      listRef.current?.scrollToEnd({ animated: true });
    }
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  };

  const stop = () => {
    currentReq.current += 1;
    setGenerating(false);
  };

  const renderMessage = ({ item }: { item: Msg }) => {
    const isUser = item.from === 'user';
    return (
      <View style={{ flexDirection: 'row', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
        <View style={[styles.bubbleBase, isUser ? styles.userBubble : [styles.assistantBubble, { borderColor: theme.colors.border }], { backgroundColor: isUser ? theme.colors.primary : theme.colors.bubbleAssistant }]}>
          {isUser ? (
            <Text style={{ color: '#fff' }}>{item.text}</Text>
          ) : (
            <Markdown text={item.text} />
          )}
        </View>
      </View>
    );
  };

  const EmptyState = () => (
    <View style={{ alignItems: 'center', marginTop: 36 }}>
      <Image source={logo} style={{ width: 120, height: 120, resizeMode: 'contain' }} />
      <Text style={{ fontSize: 18, fontWeight: '700', marginTop: 14, color: theme.colors.text }}>Start chatting</Text>
      <Text style={{ marginTop: 6, color: theme.colors.muted, textAlign: 'center' }}>Ask anything. I’ll do my best to help.</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: theme.colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}> 
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image source={logo} style={{ width: 22, height: 22, marginRight: 8 }} />
          <Text style={{ fontWeight: '800', color: theme.colors.text }}>{agentTitle}</Text>
        </View>
        <TouchableOpacity onPress={() => setMenuOpen(true)}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border }}>
            <Text style={{ color: theme.colors.text }}>👤</Text>
          </View>
        </TouchableOpacity>
      </View>
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={m => m.id}
        contentContainerStyle={{ padding: 14, paddingBottom: 90 }}
        ListEmptyComponent={<EmptyState />}
        ListFooterComponent={
          generating
            ? () => (
                <View style={{ paddingHorizontal: 14 }}>
                  <View style={[styles.bubbleBase, styles.assistantBubble, { borderColor: theme.colors.border, backgroundColor: theme.colors.bubbleAssistant, alignSelf: 'flex-start' }]}> 
                    <Text style={{ color: theme.colors.muted }}>Typing{'.'.repeat(dots)}</Text>
                  </View>
                </View>
              )
            : undefined
        }
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      />
      <View style={[styles.inputBar, { borderTopColor: theme.colors.border }]}> 
        <View style={[styles.inputWrap, { backgroundColor: theme.mode === 'dark' ? '#143D30' : '#E7F6EF' }]}> 
          <TextInput
            style={[styles.input, { color: theme.colors.text }]}
            placeholder="Ask me anything..."
            placeholderTextColor="#94A3B8"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <TouchableOpacity onPress={generating ? stop : send} style={[styles.sendFab, { backgroundColor: theme.colors.primary }]}>
            <Text style={{ color: '#fff', fontWeight: '800' }}>{generating ? '✕' : '➤'}</Text>
          </TouchableOpacity>
        </View>
        {/* Stop chip removed; stop via ✕ icon */}
      </View>

      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.menuBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={[styles.menuCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}> 
            <TouchableOpacity onPress={() => { setMenuOpen(false); nav.navigate('Profile'); }} style={{ marginBottom: 6 }}>
              <Text style={{ color: theme.colors.text, paddingVertical: 10, fontWeight: '700' }}>Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setMenuOpen(false); logout(); }}>
              <Text style={{ color: theme.colors.text, paddingVertical: 10, fontWeight: '700' }}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bubbleBase: { borderRadius: 16, padding: 12 },
  userBubble: { alignSelf: 'flex-end', maxWidth: '78%' },
  assistantBubble: { alignSelf: 'flex-start', borderWidth: StyleSheet.hairlineWidth, maxWidth: '88%' },
  inputBar: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, borderTopWidth: StyleSheet.hairlineWidth },
  header: { height: 48, paddingHorizontal: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth },
  menuBackdrop: { flex: 1, backgroundColor: '#0005', alignItems: 'flex-end' },
  menuCard: { marginTop: 56, marginRight: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  inputWrap: { borderRadius: 16, paddingLeft: 12, paddingRight: 56, paddingVertical: 8 },
  input: { minHeight: 40, maxHeight: 120 },
  sendFab: { position: 'absolute', right: 6, bottom: 6, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  stopWrap: { paddingTop: 8, alignItems: 'flex-start' },
  capCard: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#F3F4F6', marginBottom: 10 },
  capText: { textAlign: 'center', color: '#6B7280' },
});
