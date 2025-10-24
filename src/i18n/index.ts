import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

const resources = {
  en: {
    translation: {
      app: { title: 'Geeta Chat', subtitle: 'Hindi Geeta Chat Agent' },
      nav: { home: 'Home', details: 'Details', settings: 'Settings', chat: 'Chat' },
      settings: {
        title: 'Settings',
        adjust: 'Adjust preferences here.',
        toLight: 'Switch to Light Mode',
        toDark: 'Switch to Dark Mode',
        language: 'Language',
        languageValue: '{{lng}}',
        toggleLanguage: 'Switch to {{lng}}',
      },
      chat: {
        greeting: 'Hello! I am your Geeta assistant. How can I help?',
        reply: 'Nice. Please share more details.',
        placeholder: 'Type your message...',
        send: 'Send',
      },
    },
  },
  hi: {
    translation: {
      app: { title: 'गीता चैट', subtitle: 'Hindi Geeta Chat Agent' },
      nav: { home: 'होम', details: 'विवरण', settings: 'सेटिंग्स', chat: 'चैट' },
      settings: {
        title: 'सेटिंग्स',
        adjust: 'यहाँ अपनी पसंद बदलें।',
        toLight: 'लाइट मोड पर स्विच करें',
        toDark: 'डार्क मोड पर स्विच करें',
        language: 'भाषा',
        languageValue: '{{lng}}',
        toggleLanguage: '{{lng}} पर स्विच करें',
      },
      chat: {
        greeting: 'प्रणाम! मैं गीता चैट सहायक हूँ। मैं आपकी कैसे सहायता कर सकती हूँ?',
        reply: 'यह सुनकर अच्छा लगा। कृपया और विवरण बताएँ।',
        placeholder: 'अपना संदेश लिखें...',
        send: 'भेजें',
      },
    },
  },
};

// Default language is English; user can toggle in Settings.
const deviceLng = 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: deviceLng,
    fallbackLng: 'en',
    compatibilityJSON: 'v3',
    interpolation: { escapeValue: false },
  });

export default i18n;
