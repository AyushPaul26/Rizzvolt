const {
  withAndroidManifest,
  withAndroidStyles,
  withMainApplication,

  AndroidConfig,
} = require("expo/config-plugins");
module.exports = (config) => {
  const pkg = config.android.package;
  config = AndroidConfig.Permissions.withPermissions(
    config,
    [
      "FOREGROUND_SERVICE",
      "FOREGROUND_SERVICE_SPECIAL_USE",
      "SYSTEM_ALERT_WINDOW",

      "WAKE_LOCK",
      "POST_NOTIFICATIONS",
    ].map((p) => "android.permission." + p),
  );
  config = withAndroidStyles(config, (c) => {
    const splash = c.modResults.resources.style.find(
      (s) => s.$.name === "Theme.App.SplashScreen",
    );
    if (splash) {
      splash.item = (splash.item || []).filter(
        (item) =>
          ![
            "android:windowBackground",
            "android:windowSplashScreenAnimatedIcon",
            "android:windowSplashScreenBackground",
          ].includes(item.$.name),
      );
      for (const [name, value] of [
        ["android:windowBackground", "@drawable/rizzvolt_splash"],
        ["android:windowSplashScreenAnimatedIcon", "@drawable/volt"],
        ["android:windowSplashScreenBackground", "@color/volt_night"],
      ])
        splash.item.push({ $: { name }, _: value });
    }
    return c;
  });
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application[0];
    app.$["android:icon"] = "@drawable/volt_launcher";
    app.$["android:roundIcon"] = "@drawable/volt_launcher";
    app.service = (app.service ?? []).filter(
      (x) =>
        ![
          ".ChargingHeadlessService",
          "app.notifee.core.ForegroundService",
        ].includes(x.$["android:name"]),
    );
    app.service.push(
      {
        $: {
          "android:name": ".ChargingHeadlessService",
          "android:exported": "false",
        },
      },
      {
        $: {
          "android:name": "app.notifee.core.ForegroundService",
          "android:foregroundServiceType": "specialUse",
          "tools:replace": "android:foregroundServiceType",
        },
        property: [
          {
            $: {
              "android:name": "android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE",
              "android:value":
                "User-enabled continuous battery monitoring for spoken charge and temperature alerts",
            },
          },
        ],
      },
    );
    return c;
  });
  config = withMainApplication(config, (c) => {
    const fs = require("fs"),
      dir = require("path").join(
        c.modRequest.platformProjectRoot,
        "app/src/main/java",
        ...pkg.split("."),
      );
    for (const file of [
      "SpatialView",
      "RizzvoltSpeech",
      "ChargingBroadcastReceiver",
      "ChargingHeadlessService",
    ])
      fs.copyFileSync(__dirname + "/" + file + ".kt", dir + "/" + file + ".kt");
    const res = require("path").join(
      c.modRequest.platformProjectRoot,
      "app/src/main/res",
    );
    for (const folder of ["drawable", "drawable-v26", "values"])
      fs.mkdirSync(res + "/" + folder, { recursive: true });
    fs.copyFileSync(__dirname + "/bolt.xml", res + "/drawable/bolt.xml");
    fs.copyFileSync(__dirname + "/volt.xml", res + "/drawable/volt.xml");
    fs.copyFileSync(
      __dirname + "/volt.xml",
      res + "/drawable/volt_launcher.xml",
    );
    fs.copyFileSync(
      __dirname + "/launcher.xml",
      res + "/drawable-v26/volt_launcher.xml",
    );
    fs.writeFileSync(
      res + "/values/volt.xml",
      '<resources><color name="volt_night">#FFE09B</color></resources>',
    );
    fs.writeFileSync(
      res + "/drawable/rizzvolt_splash.xml",
      '<layer-list xmlns:android="http://schemas.android.com/apk/res/android"><item android:drawable="@color/volt_night"/><item android:drawable="@drawable/volt" android:gravity="center"/></layer-list>',
    );
    let s = c.modResults.contents;
    if (!s.includes("GuardPackage()"))
      s = s.replace(
        "PackageList(this).packages.apply {",
        "$&\n        add(GuardPackage())",
      );
    if (!s.includes("GuardPackage()"))
      throw Error("Check package registration");
    c.modResults.contents = s;
    return c;
  });
  return config;
};
