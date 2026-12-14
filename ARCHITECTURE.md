# Runtime boundaries

- Expo Router in src/app renders shared components from src/components. Settings flow through Zustand and MMKV. History lives in SQLite. SecureStore holds the optional transcription key.
- Android configuration plugins install ChargingBroadcastReceiver and ChargingHeadlessService. Battery sampling in src/features/battery/headlessTask.ts serializes reads. batteryUtils.ts emits at most one prioritized event per sample and keeps session latches. Test transitions separately from notification delivery.
- Native RizzvoltSpeech handles voice selection and playback. Permissions, quiet hours, audio routing and OEM power management can prevent delivery. An event alone does not prove audible output.
- The gallery uses small previews. Six scenes have separate artwork layers. Other bundled scenes have precomputed depth fields. SpatialView.kt draws a mesh from a cached image. Imported photos use a heuristic. This keeps model weights out of the APK. Still mode avoids sensor work.
- Online requests are opt-in. Search validates provider, source, license and dimensions. Treat remote metadata as untrusted. See [privacy](PRIVACY_POLICY.md).

Keep native edits in plugins so clean Expo prebuild can recreate the project. Keep the legacy Android identifier for update compatibility.
