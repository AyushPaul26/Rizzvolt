const { withAppBuildGradle } = require("expo/config-plugins");
module.exports = (config) =>
  withAppBuildGradle(config, (c) => {
    const src = (c.modResults.contents = c.modResults.contents.replace(
      /CMAKE_OBJECT_PATH_MAX=[0-9]+/,
      "CMAKE_OBJECT_PATH_MAX=255",
    ));
    if (src.includes("VOLT_UPLOAD_STORE")) return c;
    const marker =
      /(release\s*\{\s*(?:\/\/[^\n]*\n\s*)*)signingConfig signingConfigs.debug/;
    if (!marker.test(src) || !src.includes("signingConfigs {"))
      throw Error("Review release signing in the new Android template");
    c.modResults.contents = src
      .replace(
        "defaultConfig {",
        `defaultConfig {
        externalNativeBuild { cmake { arguments "-DCMAKE_OBJECT_PATH_MAX=255" } }`,
      )
      .replace(marker, "$1signingConfig signingConfigs.voltUpload")
      .replace(
        "signingConfigs {",
        `signingConfigs {
        voltUpload {
            if (System.getenv("VOLT_UPLOAD_STORE")) {
                storeFile file(System.getenv("VOLT_UPLOAD_STORE"))
                storePassword System.getenv("VOLT_STORE_PASSWORD")
                keyAlias System.getenv("VOLT_UPLOAD_ALIAS")
                keyPassword System.getenv("VOLT_KEY_PASSWORD")
            }
        }`,
      );
    return c;
  });
