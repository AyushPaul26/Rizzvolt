![Rizzvolt](docs/banner.svg)

<img src="assets/branding/Rizzvolt.svg" alt="Rizzvolt shield" width="64">

# Rizzvolt - Android charging reminders

Hear a reminder at your chosen charge level. Pick a picture for the moment you plug in. Your preferences and charging history stay on your phone.

![stars](https://img.shields.io/github/stars/vanshsharma69/Rizzvolt) ![forks](https://img.shields.io/github/forks/vanshsharma69/Rizzvolt) ![contributors](https://img.shields.io/github/contributors/vanshsharma69/Rizzvolt) ![issues](https://img.shields.io/github/issues/vanshsharma69/Rizzvolt) ![v/release](https://img.shields.io/github/v/release/vanshsharma69/Rizzvolt) ![downloads](https://img.shields.io/github/downloads/vanshsharma69/Rizzvolt/total)
[![MIT](https://img.shields.io/badge/code-MIT-green)](LICENSE) [![Android checks](https://github.com/vanshsharma69/Rizzvolt/actions/workflows/android.yml/badge.svg)](https://github.com/vanshsharma69/Rizzvolt/actions/workflows/android.yml)
![Expo](https://img.shields.io/badge/Expo-58-171725) ![React Native](https://img.shields.io/badge/React_Native-0.88-147694) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)

[![Download Rizzvolt APK](https://img.shields.io/badge/Download_APK-Android_preview-6640AF?style=for-the-badge)](https://github.com/vanshsharma69/Rizzvolt/releases/latest/download/Rizzvolt.apk)
[Release history](https://github.com/vanshsharma69/Rizzvolt/releases) - [Contribute](CONTRIBUTING.md) - [Support](SUPPORT.md) - [Roadmap](ROADMAP.md)

**Android 7+ - ARM64 - development-signed preview.** The published preview predates the spatial gallery shown here. It is for testing only. Check the release notes and signer before installing. No production signature has been verified.

## See it in action

![Charging screen with four clock styles](site/layouts.png)

[Browse the gallery screenshot](site/gallery.png). These are real Android emulator captures from the wallpaper branch. For a hands-on demo, open Gallery, choose a scene, swipe between images and try Glass or Stack. Select Use this wallpaper, then preview your charging display. Still mode disables motion.

## Install and try a reminder

1. Download the APK above from the project release page. On supported phones allow installation from your browser for this install, then revoke that permission. If Android reports a signature conflict, keep the installed app and check [update guidance](docs/DISTRIBUTION.md).
2. Enable Charging Guard and allow notifications. Choose a target and try a message in Voice. Check media volume and install a local Android speech voice for offline use.
3. Allow display over other apps only if you want automatic charging screens. Pictures and names can appear while locked. Swipe up or double-tap to dismiss.
4. Review charging sessions in Insights or export CSV. Rizzvolt reminds you to unplug. It cannot interrupt charging hardware. Manufacturer restrictions and missing observations affect monitoring. See [limitations](KNOWN_ISSUES.md).

## Build and test

Use Node 22.23, npm, Java 21 and the [Android SDK setup](BUILD_GUIDE.md). Expo Go lacks the native receiver.

```sh
git clone https://github.com/vanshsharma69/Rizzvolt.git
cd Rizzvolt
npm ci
npm run typecheck
npm run lint
npm test
npx expo prebuild --platform android --no-install
npm run android -- --device
```

Use `npm run check` for the [full suite](TESTING.md). No environment file or service key is needed. Optional search sends queries to Openverse for CC0 images from Wikimedia Commons. Optional dictation sends confirmed clips to Groq with a personal key configured in Settings. [Privacy](PRIVACY_POLICY.md) - [Report security concerns](SECURITY.md)

## Inside the app

Expo Router screens read Zustand state. Native Android events feed a serialized battery monitor, which records SQLite history and sends reminders through notifications and speech. MMKV persists preferences. [Architecture](ARCHITECTURE.md) - [Verification](TEST_REPORT.md)

## Join the project

External contributions are welcome. Pick a [starter task](docs/ISSUES.md), [report a bug](https://github.com/vanshsharma69/Rizzvolt/issues/new/choose) or share a device test. The [roadmap](ROADMAP.md) starts with public beta reliability and accessibility. We credit design, translation, testing, documentation and bug reports alongside code in [Contributors](CONTRIBUTORS.md).

Maintained by [Vansh Sharma](https://github.com/vanshsharma69). Original code is [MIT licensed](LICENSE). Preserve [dependency notices](THIRD_PARTY_LICENSES.md) and [artwork terms](ASSET_CREDITS.md).
