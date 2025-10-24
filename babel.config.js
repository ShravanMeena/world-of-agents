const plugins = [];

// Add Reanimated plugin only if installed
try {
  require.resolve('react-native-reanimated/plugin');
  plugins.push('react-native-reanimated/plugin');
} catch (e) {
  // plugin not installed; ignore
}

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins,
};
