import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import { useTheme } from '../theme';
import { useAuth } from '../state/AuthContext';

export default function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const { theme } = useTheme();
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>('');
  const [dob, setDob] = useState(''); // YYYY-MM-DD
  const [tob, setTob] = useState(''); // HH:mm
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [marital, setMarital] = useState<'married' | 'unmarried' | ''>('');
  const [extra, setExtra] = useState('');

  const submit = async () => {
    if (!gender || !dob || !city || !marital) {
      Alert.alert('कृपया आवश्यक विवरण भरें', 'लिंग, जन्मतिथि, शहर और वैवाहिक स्थिति अनिवार्य हैं');
      return;
    }
    await completeOnboarding({ gender, dob, tob, city, category, maritalStatus: marital, extra });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>आपके बारे में</Text>
      <TextInput placeholder="लिंग (male/female/other)" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={gender} onChangeText={t => setGender(t as any)} />
      <TextInput placeholder="जन्मतिथि (YYYY-MM-DD)" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={dob} onChangeText={setDob} />
      <TextInput placeholder="जन्म समय (HH:mm)" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={tob} onChangeText={setTob} />
      <TextInput placeholder="शहर" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={city} onChangeText={setCity} />
      <TextInput placeholder="समस्या श्रेणी" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={category} onChangeText={setCategory} />
      <TextInput placeholder="वैवाहिक स्थिति (married/unmarried)" placeholderTextColor={theme.colors.muted} style={[styles.input, { borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={marital} onChangeText={t => setMarital(t as any)} />
      <TextInput placeholder="अतिरिक्त जानकारी" placeholderTextColor={theme.colors.muted} style={[styles.input, { height: 80, borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }]} value={extra} onChangeText={setExtra} multiline />
      <Button title="जमा करें" onPress={submit} color={theme.colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 },
});
