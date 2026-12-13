const { withProjectBuildGradle } = require("expo/config-plugins");
module.exports = (config) =>
  withProjectBuildGradle(config, (c) => {
    if (!c.modResults.contents.includes("CMAKE_OBJECT_PATH_MAX=230")) {
      c.modResults.contents += `
subprojects { library ->
    if (library.name == "react-native-reanimated") {
        library.pluginManager.withPlugin("com.android.library") {
            library.android.defaultConfig.externalNativeBuild.cmake.arguments.add("-DCMAKE_OBJECT_PATH_MAX=230")
        }
    }
}
`;
    }
    return c;
  });
