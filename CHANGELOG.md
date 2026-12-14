# Unreleased

- Spatial charging scenes, four clock styles, three gallery densities and compressed wallpapers.
- Wikimedia Commons portrait search via Openverse.
- MIT licensing for original code and contributor infrastructure.

# Rizzvolt 2.0.0 preview

This is a test build of the successor to VoltVision 1.1. The application ID remains app.voltvision.charging to support upgrades with the same signing identity.

- Reworked Android speech startup and added playback diagnostics, message templates, variable insertion, language choices and quiet-day handling.
- Added alerts for low battery and charging pauses, custom warning thresholds and more session statistics with CSV export.
- Introduced charging profiles, selectable color themes, guided setup, help by manufacturer and developer contact links.
- Added wallpaper favorites, slideshow controls and charging display customization.
- Added optional Openverse discovery and consent-based Groq dictation. Core monitoring and local speech work without provider credentials.
- Added build and privacy documentation, service tests and a CI workflow.

## Installation

Use the ARM64 preview on a compatible Android phone. The preview uses a development signing identity. Keep existing data if Android reports a signing conflict. Install from your file browser, allow installation from that source only for this install and then restore your previous setting. Open Rizzvolt and follow setup. Check your target and quiet schedule after upgrading. Use the voice test before connecting a charger. Check the active Guard notification and allow display over other apps for automatic wallpaper display.

See [validation](TEST_REPORT.md) for release blockers and [known issues](KNOWN_ISSUES.md) for device restrictions.