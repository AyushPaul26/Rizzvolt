module.exports = ({ config }) => {
  // Dictation is optional and uses the user's own key at runtime. Never inline credentials.
  for (const entry of config.plugins) {
    if (Array.isArray(entry) && entry[0] === "expo-image-picker")
      entry[1] = { ...entry[1], cameraPermission: false };
    if (Array.isArray(entry) && entry[0] === "expo-audio")
      Object.assign(entry[1], {
        recordAudioAndroid: true,
        enableBackgroundRecording: false,
      });
  }
  return config;
};
