// Disable autolinking for Notifee now that it is removed
module.exports = {
  dependencies: {
    '@notifee/react-native': {
      platforms: {
        android: null,
        ios: null,
      },
    },
    'react-native-worklets': {
      platforms: {
        android: null,
        ios: null,
      },
    },
    'react-native-reanimated': {
      platforms: {
        android: null,
        ios: null,
      },
    },
  },
};
