import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Modal, FlatList, Image, Alert } from 'react-native';
import { useTheme } from '../theme';
import { useAuth } from '../state/AuthContext';
const logo = require('../assets/logo.png');

export default function LoginPhoneScreen() {
  const { loginWithPhone } = useAuth();
  const { theme } = useTheme();
  const [isd, setIsd] = useState('+91');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!/^\+?\d{1,4}$/.test(isd)) {
      Alert.alert('Invalid', 'Please select a valid ISD code');
      return;
    }
    if (!/^\d{10,15}$/.test(phone)) {
      Alert.alert('Invalid', 'Please enter a valid phone number (10-15 digits).');
      return;
    }
    try {
      setLoading(true);
      await loginWithPhone(phone.replace(/^0+/, ''), 'User', '', isd);
    } catch (e: any) {
      Alert.alert('Login failed', e?.message ?? 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const countries = useMemo(() => ([
    { code: 'IN', dial: '+91', name: 'India' },
    { code: 'US', dial: '+1', name: 'United States' },
    { code: 'UK', dial: '+44', name: 'United Kingdom' },
    { code: 'AE', dial: '+971', name: 'United Arab Emirates' },
  ]), []);

  const placeholderByIsd: Record<string, string> = useMemo(() => ({
    '+91': '98765 43210',
    '+1': '(586) 876-5513',
    '+44': '07123 456789',
    '+971': '058 123 4567',
  }), []);
  const phonePlaceholder = placeholderByIsd[isd] || 'Enter phone number';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <Image source={logo} style={{ width: 92, height: 92, resizeMode: 'contain' }} />
      </View>

      <Text style={[styles.label, { color: theme.colors.muted }]}>Enter your mobile number</Text>
      <View style={[styles.row, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Pressable onPress={() => setPickerOpen(true)} style={styles.isdBtn}>
          <Text style={{ fontWeight: '700', color: theme.colors.text }}>{isd}</Text>
        </Pressable>
        <TextInput
          placeholder={phonePlaceholder}
          keyboardType="phone-pad"
          style={[styles.phoneInput, { color: theme.colors.text }]}
          value={phone}
          onChangeText={setPhone}
          placeholderTextColor={theme.colors.muted}
        />
      </View>

      <Pressable onPress={submit} disabled={loading} style={[styles.loginBtn, { backgroundColor: theme.colors.primary, opacity: loading ? 0.7 : 1 }]} android_ripple={{ color: '#00000011' }}>
        <Text style={styles.loginText}>{loading ? 'Logging in…' : 'Login'}</Text>
      </Pressable>

      <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(false)}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}> 
            <FlatList
              data={countries}
              keyExtractor={i => i.code}
              renderItem={({ item }) => (
                <Pressable style={styles.countryRow} onPress={() => { setIsd(item.dial); setPickerOpen(false); }}>
                  <Text style={{ fontWeight: '700', width: 60 }}>{item.dial}</Text>
                  <Text style={{ flex: 1, color: theme.colors.text }}>{item.name}</Text>
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  label: { fontSize: 14, marginTop: 24, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 },
  isdBtn: { paddingVertical: 12, paddingRight: 12 },
  phoneInput: { flex: 1, fontSize: 16, paddingVertical: 12 },
  loginBtn: { marginTop: 20, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  loginText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  modalBackdrop: { flex: 1, backgroundColor: '#0006', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: 280, maxHeight: 360, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
  countryRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e5e7eb' },
});
