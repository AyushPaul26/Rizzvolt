# Android build guide

## Environment

Use Node 22.23 or a compatible 22.x release, npm, Java 21, Android SDK platform 37.0, Build Tools 37.0.0, NDK 27.1.12297006, CMake 3.22.1 and platform tools. Set ANDROID_HOME and JAVA_HOME. Choose a short checkout path on Windows. Review Android SDK license prompts in SDK Manager. The first build needs network access for Gradle and Maven dependencies.

## Install on a development phone

Enable USB debugging, connect the phone and accept its authorization request. From the checkout root run the following commands in PowerShell.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
& "$env:ANDROID_HOME\platform-tools\adb.exe" devices -l
npm.cmd ci
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npx.cmd expo install --check
npx.cmd expo prebuild --clean --platform android
npx.cmd expo run:android --device
```

Use a native Android build. Expo Go lacks the custom receiver and native libraries. The debug build needs Metro for JavaScript. The Expo plugins in `plugins/` regenerate native code, so save any changes there before running clean prebuild.

## Build an installable release variant

Keep signing material outside the repository. The build expects the absolute keystore path in VOLT_UPLOAD_STORE and private environment variables VOLT_UPLOAD_ALIAS, VOLT_STORE_PASSWORD and VOLT_KEY_PASSWORD. Never paste values into logs or issue reports. Use dedicated test credentials only for previews. For an update, Android requires matching signing identity and a compatible version code. The Android ID remains `app.voltvision.charging` for upgrade compatibility.

After prebuild, supply the signing variables through a trusted local credential mechanism. Use Gradle from the Android directory.

```powershell
Set-Location android
.\gradlew.bat :app:assembleRelease '-PreactNativeArchitectures=arm64-v8a'
.\gradlew.bat :app:assembleRelease :app:bundleRelease
```

Copy the ARM64 output before starting the multi-architecture build because the output name can be reused. Confirm each APK with `apksigner verify --print-certs` and inspect architecture, permissions and ID with `aapt dump badging`. Check the AAB using `jarsigner -verify` and test a generated install on a private track. Do not distribute a development-signed build as a public release.

## Connectivity

Leave .env empty. No project-owned service credential is needed. On-device Groq keys are optional and should never be embedded in source or public build variables. Clearing a key in Settings removes the local copy. Revocation must also be done with the provider if the key was compromised.

## Troubleshooting

- If ADB shows an unauthorized device, unlock it and review the debugging prompt.
- If CMake reports long paths, use a short checkout path and confirm the Windows path plugins ran during prebuild.
- If a previous build cannot launch after changing Android configuration, inspect logcat, regenerate native code and check the manifest. Preserve the original signing key and user data.
- For missing speech, test an installed offline voice, check media volume and Android notification permissions, then collect redacted diagnostics.
## Local environments

On Windows use PowerShell, a short path and the SDK in %LOCALAPPDATA%\Android\Sdk. On Linux the typical SDK is $HOME/Android/Sdk and on macOS it is $HOME/Library/Android/sdk. Set ANDROID_HOME and JAVA_HOME to the actual installations and put platform-tools on PATH. WSL users should run the Windows toolchain in PowerShell or keep Node, Java, SDK and adb entirely in Linux. Only Windows was locally exercised.

Start an AVD in Device Manager or enable USB debugging on a test phone and authorize the host. Check adb devices before running. Use npm run android:prepare after plugin changes. Clean prebuild replaces generated native files. No .env is required. Keep signing values outside Expo public variables.

The checked-in .npmrc matches the legacy peer resolution used to create the lockfile. Keep this setting for npm ci across platforms until the Expo peer dependency tree is reviewed.
