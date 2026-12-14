# Rizzvolt privacy notice

Draft for maintainer review before publication. Applies to this Android source snapshot.

## On the phone

Rizzvolt stores settings, alert text, optional nickname, selected wallpapers, slideshows, last observed battery state and speech diagnostic information on the device. Its SQLite history records session times, start and end levels and observed peak temperatures. MMKV stores preferences. Photos you choose may be copied to the app’s storage for offline use. A lock-screen picture can be seen without unlocking the phone. Choose it accordingly. Nearby people can hear announcements.

Charging Guard uses battery, power and wake events and a persistent notification. Its overlay permission allows a charging screen above other apps. Android may still prevent background activity starts. Optional battery settings affect whether monitoring continues. Rizzvolt does not control charging hardware.

Depth estimation for imported pictures is performed locally. Tilt information drives visual effects. Personal imports are not uploaded to the project artwork backup.

## Optional network activity

- Android speech synthesis is handled by the selected device engine. It may use a network voice. Download an offline voice through Android settings if desired. Keyboard dictation follows the keyboard provider’s policy.
- When online photos are enabled, queries go to [Openverse](https://openverse.org/) and image requests go to Openverse and [Wikimedia Commons](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy). The latest query and result metadata are cached locally and reused for up to 24 hours. They remain until replaced, cleared or disabled. Android image caches may retain previews. Imported copies stay until removed or app storage is cleared.
- Optional [Groq](https://groq.com/privacy-policy) transcription requires a personal key stored with Expo SecureStore. Rizzvolt requests the microphone when you choose recording. Only the explicit send action uploads a clip to Groq with your authorization token. Recordings are limited to 20 seconds. The app attempts to delete local clips after use or cancellation. Interrupted sessions may leave cache files. Clear app cache to remove those. The returned text can become an alert or change a setting. Removing a key stops new requests and does not revoke it at the provider.
- External services receive normal network metadata, including IP address. Their own policies apply. Opening links launches other apps. Files or messages you choose to share leave Rizzvolt and may remain with their recipients.

No account is required for core features. No advertising SDK or project-owned analytics server is configured. Do not include secrets in bug reports. Disable Guard from Home, revoke permissions in Android settings or clear app storage to delete local data. Copies exported outside the app require separate deletion. For privacy questions contact [Vansh Sharma](https://www.linkedin.com/in/vansh-sharma-sde).