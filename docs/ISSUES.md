# Proposed issues

Drafts only. Search open and closed issues by symptom before posting. Use milestone boundaries in [Roadmap](../ROADMAP.md). Each outcome below is the expected behavior and acceptance criterion.

## 1. Explain blocked automatic displays

Overlay restrictions are easy to miss. Link to Help from the permission step in `src/app/onboarding.tsx`.

- Accept when denied users can finish setup and find recovery.
- Test procedure - Deny overlay on Android 15.
- Labels include android, difficulty: beginner, good first issue, priority: medium

## 2. Document signature conflicts

Updates may reject a different signer. Add illustrated certificate comparison in `BUILD_GUIDE.md`.

- Accept when guide preserves local data and separates preview and release keys.
- Test procedure - Rehearse with two test certificates.
- Labels include documentation, difficulty: beginner, good first issue, priority: medium

## 3. Label wallpaper previews

Saved photos share an identical accessible name. Add position and favorite state in `src/app/(tabs)/wallpapers.tsx`.

- Accept when talkBack distinguishes adjacent saved images.
- Test procedure - Navigate three imports without sight.
- Labels include accessibility, difficulty: beginner, good first issue, priority: medium

## 4. Explain third-party portrait rights

CC0 can be mistaken for permission to use a likeness. Link the CC0 deed next to search consent in `src/app/online.tsx`.

- Accept when users can read rights guidance before enabling.
- Test procedure - Try links online and offline.
- Labels include documentation, difficulty: beginner, good first issue, priority: medium

## 5. Make clock chips readable at large scale

Fixed chip height may clip large text. Allow growth and preserve touch targets in `src/components/charging/SceneStyles.tsx`.

- Accept when all four styles remain reachable.
- Test procedure - Check 200 percent font size.
- Labels include frontend, difficulty: beginner, good first issue, priority: medium

## 6. Localize clock samples

Stack samples split a literal colon. Use locale-aware time parts in `src/components/charging/SceneStyles.tsx`.

- Accept when sample follows chosen clock format.
- Test procedure - Test Arabic and English locales.
- Labels include localization, difficulty: intermediate, help wanted, priority: medium

## 7. Expose slideshow order to TalkBack

Ordering controls need a screen reader audit. Announce position and move results in `src/app/slideshow.tsx`.

- Accept when order is understandable without vision.
- Test procedure - Move the first item to last.
- Labels include accessibility, difficulty: intermediate, help wanted, priority: medium

## 8. Document a Linux development run

Current verification is Windows based. Record SDK paths and Linux setup in `BUILD_GUIDE.md`.

- Accept when fresh checkout runs with no private variables.
- Test procedure - Repeat on clean Ubuntu.
- Labels include documentation, difficulty: intermediate, help wanted, priority: medium

## 9. Handle unavailable remote previews

Both thumbnail and full image may fail. Add per-card retry and error state in `src/app/(tabs)/wallpapers.tsx`.

- Accept when one failure leaves other results usable.
- Test procedure - Simulate two failed image requests.
- Labels include bug, difficulty: intermediate, help wanted, priority: medium

## 10. Bound image work in large galleries

Saved images mount together. Prototype windowed rows and compare memory in `src/app/(tabs)/wallpapers.tsx`.

- Accept when offscreen photos stop decoding without losing scroll state.
- Test procedure - Profile 100 imports.
- Labels include performance, difficulty: intermediate, help wanted, priority: medium

## 11. Test revoked notification access

Permission may disappear after setup. Mock Notifee denial and recovery in `src/features/battery/headlessTask.ts`.

- Accept when no false active indication and retry succeeds.
- Test procedure - Run denied then granted integration cases.
- Labels include testing, difficulty: intermediate, help wanted, priority: high

## 12. Distinguish gaps in charge history

Missing samples can mislead estimates. Surface observation gaps near affected records in `src/app/(tabs)/history.tsx`.

- Accept when incomplete intervals are visibly marked.
- Test procedure - Test interrupted and uninterrupted sessions.
- Labels include enhancement, difficulty: intermediate, help wanted, priority: medium

## 13. Profile depth frame memory

A cached bitmap is retained per active scene. Measure overlapping transition frames and release behavior in `plugins/SpatialView.kt`.

- Accept when document peak memory and avoid sustained growth.
- Test procedure - Soak 100 slide transitions.
- Labels include performance, difficulty: advanced, help wanted, priority: medium

## 14. Verify manufacturer wake behavior

Vendor restrictions vary. Collect redacted wake traces and document fallback in `plugins/ChargingBroadcastReceiver.kt`.

- Accept when no bypass of lock and safe failure on blocked launch.
- Test procedure - Test Pixel and one restricted OEM.
- Labels include android, difficulty: advanced, help wanted, priority: high

## 15. Audit native redistribution notices

npm notices omit Gradle binaries. Inventory transitive AARs and bundled licenses in `THIRD_PARTY_LICENSES.md`.

- Accept when each shipped dependency has provenance or a blocker.
- Test procedure - Compare against release runtime classpath.
- Labels include security, difficulty: advanced, help wanted, priority: high

## 16. Exercise signing continuity

Signing changes can break upgrades. Add isolated test of unexpected certificate rejection in `.github/workflows/release.yml`.

- Accept when wrong signer fails before upload.
- Test procedure - Run with disposable fixtures outside production.
- Labels include devops, difficulty: advanced, help wanted, priority: high

## 17. Prototype a local battery widget

Home screen summary is deferred. Design opt-in Android widget using last sample in `plugins/withChargingReceiver.js`.

- Accept when disabled Guard reports stale state without polling.
- Test procedure - Check reboot and idle power.
- Labels include feature, difficulty: advanced, help wanted, priority: low

## 18. Explore settings transfer

Local settings cannot follow a device change. Design versioned export allowlist in `src/store/useAppStore.ts`.

- Accept when no keys, paths or personal speech exported.
- Test procedure - Reject malformed and future schema fixtures.
- Labels include security, difficulty: advanced, help wanted, priority: low

## Label catalog

good first issue, help wanted, bug, enhancement, feature, documentation, frontend, android, react-native, typescript, testing, accessibility, localization, performance, security, devops, priority: high, priority: medium, priority: low, difficulty: beginner, difficulty: intermediate, difficulty: advanced.
