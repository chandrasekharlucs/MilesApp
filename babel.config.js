// babel.config.js
// Expo Router requires the 'expo-router/babel' plugin to enable
// file-based routing. Without it, the app/ folder won't be recognized.

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // ⚠️  REQUIRED for Expo Router — enables automatic route generation
      // from the app/ folder structure.
      "expo-router/babel",
    ],
  };
};
