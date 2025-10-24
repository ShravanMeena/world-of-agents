import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, TextInput, Pressable, Modal, ActivityIndicator, Platform, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../theme';
import { useAuth } from '../state/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { postAstroProfile, getProfile } from '../api/profile';

const avatarPlaceholder = require('../assets/logo.png');

export default function ProfileCompleteScreen() {
  const { theme } = useTheme();
  const { markProfileCompleted } = useAuth();
  const nav = useNavigation<any>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Prefer not to say'>('Prefer not to say');
  const [dob, setDob] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [pob, setPob] = useState('');
  const [tob, setTob] = useState('');
  const [sunSign, setSunSign] = useState('');
  const [moonSign, setMoonSign] = useState('');
  const [religiousPractice, setReligiousPractice] = useState('');
  const [guidanceType, setGuidanceType] = useState('');
  const [astroPractices, setAstroPractices] = useState<string[]>([]);
  const [beliefsPractices, setBeliefsPractices] = useState<string[]>([]);
  const [astroCharts, setAstroCharts] = useState<string[]>([]);
  const [tab, setTab] = useState<0 | 1 | 2>(0); // 0: Basic, 1: Birth, 2: Preferences

  useEffect(() => {
    // Load existing profile (best-effort)
    (async () => {
      try {
        const res = await getProfile();
        const r = res?.results || {};
        const pick = (...vals: any[]) => vals.find(v => v !== undefined && v !== null && v !== '') ?? '';
        const toDdMmYyyy = (s?: string) => {
          if (!s) return '';
          const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
          if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
          return s;
        };
        const to12h = (s?: string) => {
          if (!s) return '';
          const m = s.match(/^(\d{2}):(\d{2})(?::\d{2})?$/);
          if (!m) return s;
          let h = parseInt(m[1], 10);
          const min = m[2];
          const ampm = h >= 12 ? 'PM' : 'AM';
          h = h % 12; if (h === 0) h = 12;
          const hh = ('0' + h).slice(-2);
          return `${hh}:${min} ${ampm}`;
        };

        setName(pick(r.fullName, r.full_name, r.name));
        setEmail(pick(r.email));
        setGender(pick(r.gender, 'Prefer not to say'));
        setDob(toDdMmYyyy(pick(r.date_of_birth, r.dateOfBirth)));
        setPob(pick(r.place_of_birth, r.placeOfBirth, r.place));
        setTob(to12h(pick(r.time_of_birth, r.timeOfBirth)));
        setSunSign(pick(r.sun_sign, r.sunSign));
        setMoonSign(pick(r.moon_sign, r.moonSign));
        setReligiousPractice(pick(r.religiousPractice));
        setGuidanceType(pick(r.guidanceType));
        setAstroPractices(pick(r.astro_practices, r.astrologicalPractices, []) as any);
        setBeliefsPractices(pick(r.personal_interests, r.beliefsPractices, []) as any);
        setAstroCharts(pick(r.charts_horoscope_interests, r.astrologicalCharts, []) as any);
        console.log('[Profile] autofilled');
      } catch {}
    })();
  }, []);

  const continueNext = async () => {
    setSubmitting(true);
    try {
      const toIsoDate = (s: string) => {
        if (!s) return s;
        // Accept DD-MM-YYYY or YYYY-MM-DD; output YYYY-MM-DD
        const ddmmyyyy = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (ddmmyyyy) {
          const [, dd, mm, yyyy] = ddmmyyyy;
          return `${yyyy}-${mm}-${dd}`;
        }
        return s; // assume already ISO-like
      };
      const to24h = (s: string) => {
        if (!s) return s;
        const m = s.trim().match(/^(\d{1,2}):(\d{2})\s*([AaPp][Mm])$/);
        if (!m) {
          // maybe HH:MM:SS -> HH:MM
          const hms = s.match(/^(\d{2}):(\d{2})(?::\d{2})?$/);
          if (hms) return `${hms[1]}:${hms[2]}`;
          return s;
        }
        let h = parseInt(m[1], 10);
        const min = m[2];
        const ampm = m[3].toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        const hh = ('0' + h).slice(-2);
        return `${hh}:${min}`;
      };
      const body: any = {
        fullName: name,
        email,
        gender,
        date_of_birth: toIsoDate(dob),
        time_of_birth: to24h(tob),
        place_of_birth: pob,
        sun_sign: sunSign,
        moon_sign: moonSign,
        religiousPractice,
        guidanceType,
        astro_practices: astroPractices,
        personal_interests: beliefsPractices,
        charts_horoscope_interests: astroCharts,
      };
      await postAstroProfile(body);
      setSuccess(true);
      await markProfileCompleted();
      // Brief success flash then go to assistant picker
      setTimeout(() => {
        setSuccess(false);
        try { nav.reset({ index: 0, routes: [{ name: 'AgentPicker' }] }); } catch {}
      }, 800);
    } finally {
      setSubmitting(false);
    }
  };

  const skip = async () => {
    await markProfileCompleted();
    try { nav.reset({ index: 0, routes: [{ name: 'AgentPicker' }] }); } catch {}
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      {/* Scroll all content except bottom action bar */}
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }}>
        <Text style={[styles.heading, { color: theme.colors.text }]}>Complete your profile 📝</Text>
        <Text style={[styles.subheading, { color: theme.colors.muted }]}>Please enter your profile. Don't worry, only you can see your personal data. Or you can skip it for now.</Text>

        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <View style={{ width: 108, height: 108, borderRadius: 54, backgroundColor: theme.mode === 'dark' ? '#143D30' : '#E5F7F0', alignItems: 'center', justifyContent: 'center' }}>
            <Image source={avatarPlaceholder} style={{ width: 60, height: 60, resizeMode: 'contain' }} />
            <View style={{ position: 'absolute', bottom: 6, right: 6, width: 28, height: 28, borderRadius: 14, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>✎</Text>
            </View>
          </View>
        </View>

        <Tabs
          labels={[ 'Basic', 'Birth Details', 'Preferences' ]}
          active={tab}
          onChange={i => setTab(i as any)}
        />
        {tab === 0 && (
          <>
            <Field label="Full Name">
              <TextInput placeholder="Full Name" value={name} onChangeText={setName} style={[styles.input, { borderBottomColor: theme.colors.primary, color: theme.colors.text }]} placeholderTextColor={theme.colors.muted} />
            </Field>
            <Field label="Email">
              <TextInput placeholder="email@example.com" keyboardType="email-address" value={email} onChangeText={setEmail} style={[styles.input, { borderBottomColor: theme.colors.primary, color: theme.colors.text }]} placeholderTextColor={theme.colors.muted} />
            </Field>
            <Field label="Gender">
              <Dropdown value={gender} onSelect={setGender} options={[ 'Male','Female','Prefer not to say' ]} />
            </Field>
          </>
        )}
        {tab === 1 && (
          <>
            <Field label="Date of Birth">
              <DateField value={dob} onChange={setDob} />
            </Field>
            <Field label="Time of Birth">
              <TimeField value={tob} onChange={setTob} />
            </Field>
            <Field label="Place of Birth">
              <TextInput placeholder="City, Country" value={pob} onChangeText={setPob} style={[styles.input, { borderBottomColor: theme.colors.primary, color: theme.colors.text }]} placeholderTextColor={theme.colors.muted} />
            </Field>
            <Field label="Sun Sign">
              <Dropdown value={sunSign} onSelect={setSunSign} options={[ 'Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces' ]} />
            </Field>
            <Field label="Moon Sign">
              <TextInput placeholder="Moon sign" value={moonSign} onChangeText={setMoonSign} style={[styles.input, { borderBottomColor: theme.colors.primary, color: theme.colors.text }]} placeholderTextColor={theme.colors.muted} />
            </Field>
          </>
        )}
        {tab === 2 && (
          <>
            <Field label="Religious Practice">
              <Dropdown value={religiousPractice} onSelect={setReligiousPractice} options={[ 'Daily Prayer','Chanting Mantras','Puja & Ceremonies','Meditation','Fasting','Others' ]} />
            </Field>
            <Field label="Guidance Type">
              <Dropdown value={guidanceType} onSelect={setGuidanceType} options={[ 'General','Career','Health','Wealth','Relationship','Travel','Education' ]} />
            </Field>
            <Field label="Astrological Practices">
              <MultiChips value={astroPractices} onToggle={setAstroPractices} options={[ 'Vedic Astrology','Numerology','Palmistry','Tarot Card Reading','Western','Chinese' ]} />
            </Field>
            <Field label="Beliefs & Practices">
              <MultiChips value={beliefsPractices} onToggle={setBeliefsPractices} options={[ 'Daily Prayer','Gemstones','Chanting Mantras','Puja & Ceremonies','Abhimantrit products','Music','Astrology Consulting','Muhurt based decisions','Yoga','Community Service','Horoscopes','Donations','Meditation','Fasting' ]} />
            </Field>
            <Field label="Astrological Charts">
              <MultiChips value={astroCharts} onToggle={setAstroCharts} options={[ 'Birth Chart (Natal Chart)','Progressed Chart','Compatibility Match Making Report','Horary Chart','Tarot Card Report','Numerology Report','Transit Chart' ]} />
            </Field>
          </>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <Pill onPress={skip} text="Skip" light />
        <View style={{ width: 12 }} />
        <Pill
          onPress={() => {
            if (tab < 2) setTab((tab + 1) as any); else continueNext();
          }}
          text={submitting ? 'Please wait…' : tab < 2 ? 'Next' : 'Save'}
          primary
        />
      </View>

      <Modal visible={success} transparent animationType="fade">
        <View style={styles.modalWrap}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.surface }]}>
            <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: theme.colors.primary + '33', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.colors.primary }} />
            </View>
            <Text style={{ fontSize: 18, fontWeight: '800', marginTop: 16, color: theme.colors.primary }}>Sign up Successful!</Text>
            <Text style={{ fontSize: 13, textAlign: 'center', color: theme.colors.muted, marginTop: 6 }}>Please wait…{"\n"}You will be directed to the homepage.</Text>
            <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 16 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginHorizontal: 20, marginBottom: 14 }}>
      <Text style={{ fontSize: 12, color: '#6B7280', marginBottom: 6 }}>{label}</Text>
      {children}
    </View>
  );
}

function Dropdown({ value, onSelect, options }: { value: string; onSelect: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  const { theme } = useTheme();
  return (
    <View>
      <Pressable onPress={() => setOpen(true)} style={[styles.input, { borderBottomColor: theme.colors.primary }]}> 
        <Text style={{ color: value ? theme.colors.text : theme.colors.muted }}>{value || 'Select'}</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalWrap} onPress={() => setOpen(false)}>
          <View style={[styles.modalCard, { backgroundColor: '#fff' }]}> 
            {options.map(opt => (
              <TouchableOpacity key={opt} onPress={() => { onSelect(opt); setOpen(false); }}>
                <Text style={{ paddingVertical: 10 }}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function MultiChips({ value, onToggle, options }: { value: string[]; onToggle: (v: string[]) => void; options: string[] }) {
  const { theme } = useTheme();
  const toggle = (opt: string) => {
    onToggle(value.includes(opt) ? value.filter(v => v !== opt) : [...value, opt]);
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {options.map(opt => (
        <Pressable key={opt} onPress={() => toggle(opt)} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 20, marginRight: 8, marginBottom: 8, backgroundColor: value.includes(opt) ? theme.colors.primary : (theme.mode === 'dark' ? '#2a2a2e' : '#E5E7EB') }}>
          <Text style={{ color: value.includes(opt) ? '#fff' : theme.colors.text }}>{opt}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Tabs({ labels, active, onChange }: { labels: string[]; active: number; onChange: (i: number) => void }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.tabsWrap, { backgroundColor: theme.mode === 'dark' ? '#1f1f1f' : '#f0f0f0' }]}> 
      {labels.map((l, i) => (
        <Pressable key={l} onPress={() => onChange(i)} style={[styles.tab, { backgroundColor: i === active ? theme.colors.primary : 'transparent' }]}> 
          <Text style={{ color: i === active ? '#fff' : theme.colors.text, fontWeight: '700' }}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Date and Time pickers with graceful fallback when community picker isn't installed
function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const dtp = (() => { try { return require('@react-native-community/datetimepicker'); } catch { return null; } })();
  const onConfirm = (_event: any, date?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (date) {
      const dd = ('0' + date.getDate()).slice(-2);
      const mm = ('0' + (date.getMonth() + 1)).slice(-2);
      const yyyy = date.getFullYear();
      onChange(`${dd}-${mm}-${yyyy}`);
    }
  };
  return (
    <View>
      <Pressable onPress={() => setOpen(true)} style={[styles.input, { borderBottomColor: theme.colors.primary }]}> 
        <Text style={{ color: value ? theme.colors.text : theme.colors.muted }}>{value || 'DD-MM-YYYY'}</Text>
      </Pressable>
      {open && dtp?.default && (
        <dtp.default mode="date" value={new Date()} onChange={onConfirm} display={Platform.OS === 'ios' ? 'inline' : 'default'} />
      )}
      {open && !dtp?.default && (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <Pressable style={styles.modalWrap} onPress={() => setOpen(false)}>
            <View style={[styles.modalCard]}> 
              <Text style={{ color: theme.colors.text }}>Install @react-native-community/datetimepicker for native selection.</Text>
              <Pressable onPress={() => setOpen(false)} style={{ marginTop: 12 }}>
                <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Close</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

function TimeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const dtp = (() => { try { return require('@react-native-community/datetimepicker'); } catch { return null; } })();
  const onConfirm = (_event: any, date?: Date) => {
    if (Platform.OS === 'android') setOpen(false);
    if (date) {
      let hours = date.getHours();
      const minutes = ('0' + date.getMinutes()).slice(-2);
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12; hours = hours ? hours : 12;
      const hh = ('0' + hours).slice(-2);
      onChange(`${hh}:${minutes} ${ampm}`);
    }
  };
  return (
    <View>
      <Pressable onPress={() => setOpen(true)} style={[styles.input, { borderBottomColor: theme.colors.primary }]}> 
        <Text style={{ color: value ? theme.colors.text : theme.colors.muted }}>{value || 'HH:MM AM/PM'}</Text>
      </Pressable>
      {open && dtp?.default && (
        <dtp.default mode="time" value={new Date()} onChange={onConfirm} display={Platform.OS === 'ios' ? 'spinner' : 'default'} />
      )}
      {open && !dtp?.default && (
        <Modal transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <Pressable style={styles.modalWrap} onPress={() => setOpen(false)}>
            <View style={[styles.modalCard]}> 
              <Text style={{ color: theme.colors.text }}>Install @react-native-community/datetimepicker for native selection.</Text>
              <Pressable onPress={() => setOpen(false)} style={{ marginTop: 12 }}>
                <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Close</Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

function Pill({ onPress, text, primary, light }: { onPress: () => void; text: string; primary?: boolean; light?: boolean }) {
  const { theme } = useTheme();
  const base = {
    height: 54,
    borderRadius: 28,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    flex: 1,
  };
  const style = primary
    ? [base, { backgroundColor: theme.colors.primary, elevation: 2 }]
    : [base, { backgroundColor: theme.mode === 'dark' ? '#2a2a2e' : '#E6F6F0' }];
  const color = primary ? '#fff' : theme.colors.text;
  return (
    <Pressable onPress={onPress} style={style} android_ripple={{ color: '#00000011' }}>
      <Text style={{ color, fontWeight: '800' }}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: Platform.select({ ios: 50, android: 12 }) },
  heading: { fontSize: 26, fontWeight: '800', marginHorizontal: 20 },
  subheading: { fontSize: 14, marginHorizontal: 20, marginTop: 6 },
  input: { borderBottomWidth: 2, paddingVertical: 8, fontSize: 16 },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 18, paddingHorizontal: 20, flexDirection: 'row' },
  modalWrap: { flex: 1, backgroundColor: '#0008', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: 280, borderRadius: 18, alignItems: 'center', paddingVertical: 20, paddingHorizontal: 16 },
  tabsWrap: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 8, borderRadius: 12, overflow: 'hidden' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 40 },
});
