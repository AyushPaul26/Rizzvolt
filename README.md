![Rizzvolt — The Charging Safeguard App](docs/banner.svg)

# Rizzvolt for Android

Choose a charge target, hear reminders in your own words and wake your phone to a favorite picture. Rizzvolt is a free, local-first Android app by [Vansh Sharma](https://github.com/vanshsharma69). No account is needed for charging alerts or bundled wallpapers. Rizzvolt reminds you to unplug. It cannot switch off charging hardware.

[Build a local copy](BUILD_GUIDE.md) · [Testing guide](TESTING.md) · [Known issues](KNOWN_ISSUES.md) · [Privacy](PRIVACY_POLICY.md) · [Contribute](CONTRIBUTING.md)

## Download the Android preview

[Download Rizzvolt.apk](https://github.com/vanshsharma69/Rizzvolt/releases/latest/download/Rizzvolt.apk) for ARM64 phones. This is a development-signed test build. See [validation](TEST_REPORT.md) before installing.

<img src="assets/branding/download.png" width="220" alt="Scan for the Rizzvolt Android preview">

Choose **Settings ? Share App** to show this QR on a phone. For future releases keep the asset name Rizzvolt.apk so existing QR codes continue working.

## Get started

1. Install a trusted APK for your phone’s architecture. Check the signer and checksum against the builder’s report before installing. A preview signed with a development key is for testing only.
2. Start Charging Guard and allow notifications. The persistent notification tells you monitoring is active. Display over other apps enables the automatic charging display on compatible phones.
3. Pick a target and preview a message in Voice. For offline playback install a local voice using Android’s text-to-speech settings. Check media volume and Bluetooth routing if you hear nothing.
4. Set a wallpaper or slideshow. The display is temporary and can be visible while locked. Swipe up or double-tap to dismiss. Wake the screen again while charging to see it again.
5. Review recent sessions and observed charge changes in Insights. Missing observations can affect the statistics.

## Optional services

Open Online services in Settings to opt into photo search. Search uses Openverse and limits results to Flickr photos indexed as CC0. Verify the photographer’s page before redistribution. Saved images are available locally. The [bundled collection](assets/wallpapers/CREDITS.md) works offline.

For optional microphone dictation, add your own Groq key in Online services. The saved key is encrypted using Android-backed secure storage and is checked on the first request. Confirm the provider’s quotas before use. Type instead or use your keyboard’s own offline speech input if available. Ordinary charging alerts do not need a Groq key.

## Project map

| Directory | Purpose |
| --- | --- |
| `src/app` | Expo Router screens and navigation |
| `src/features` | Charging event rules, speech, wallpapers and online adapters |
| `src/store` and `src/database` | MMKV settings, Zustand state and SQLite history |
| `plugins` | Native Android source and repeatable Expo configuration |
| `tests` | Local regression tests |
| `assets/wallpapers` | Offline images, thumbnails and credits |

Use Node 22, Java 21 and the Android SDK. From the repository root run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npx expo prebuild --clean --platform android` and `npx expo run:android --device`. Generated native directories are disposable. See the [build guide](BUILD_GUIDE.md) for prerequisites.

## Credits and licensing

Created by [Vansh Sharma](https://vanshsharma0107.vercel.app/) · [Contact on LinkedIn](https://www.linkedin.com/in/vansh-sharma-sde).

The existing [Expo template notice](LICENSE) remains intact. [MIT is proposed for Rizzvolt's original code](LICENSE_PROPOSAL.md), pending owner approval. Review [third-party notices](THIRD_PARTY_LICENSES.md) and [asset credits](ASSET_CREDITS.md) before publication.