# Rizzvolt preview validation

Version 2.0.0, Android version code 4, ARM64. The standalone APK passed Android signature verification using the development key. Package name app.voltvision.charging preserves upgrade compatibility with prior previews signed by the same key.

TypeScript, ESLint and all 15 automated tests passed. A separate QR decoder read the intended GitHub download URL from the bundled PNG. The app was built locally. Physical device playback, installation from a phone camera, OEM lock screens, power use and Groq transcription remain unverified. See [test instructions](TESTING.md). Earlier dependency checks flagged Notifee maintenance and six moderate advisories. This build is for testing only.