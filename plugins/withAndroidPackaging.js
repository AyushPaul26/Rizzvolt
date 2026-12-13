const { withGradleProperties } = require("expo/config-plugins");

module.exports = (config) =>
  withGradleProperties(config, (mod) => {
    const values = {
      "android.enableMinifyInReleaseBuilds": "false",
      "android.enableShrinkResourcesInReleaseBuilds": "false",
      "expo.useLegacyPackaging": "true",
    };
    mod.modResults = mod.modResults.filter(
      (item) => item.type !== "property" || !Object.hasOwn(values, item.key),
    );
    for (const [key, value] of Object.entries(values)) {
      mod.modResults.push({ type: "property", key, value });
    }
    return mod;
  });
