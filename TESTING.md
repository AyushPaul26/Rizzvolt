# Verification guide

Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npx expo install --check` and `npx expo-doctor`. Inspect advisories with `npm audit`. Avoid automatic breaking downgrades. Use the [build guide](BUILD_GUIDE.md) for an actual Android install.

## Test matrix

Record the build ID, Android and manufacturer versions, speech engine, selected voice, media route, permissions, test inputs, observed outputs and reproduction steps. Distinguish actual devices, emulators, mocked services and code inspection. Use non-personal test data. Avoid logging keys and recordings.

| Scenario | Expected behavior |
| --- | --- |
| Fresh install, deny notifications, then allow | Clear explanation, retry and persistent monitoring notification |
| Update from VoltVision with settings | Existing preferences and charge history remain |
| Plug, unplug and reconnect rapidly | One appropriate alert per observed change, no stale queue |
| Lock, sleep, wake twice, dismiss and wake | Overlay returns while plugged in without repeating the plug announcement |
| Cross target, remain at 100%, set target to 100% | No duplicate alert |
| Quiet hours, muted voice, individual switches | Automatic speech is suppressed as configured |
| Missing voice, zero media volume, Bluetooth and airplane mode | Diagnostics explain failures, local voices work if installed |
| Preview and real charging event | Confirm audible playback independently of completion logs |
| Select every preset, own photo, slideshow, missing photo | No crash or duplicate timers, screen sleep pauses motion |
| Enable search, search twice, turn it off | Reuse last search, clear metadata on opt-out, saved images still work |
| Decline microphone, discard recording, leave screen | No unintended upload |
| Use a personal Groq key and a non-sensitive clip | Confirm transcript, remove key and check cache cleanup |
| Simulate 429, 401, timeout and no network | Actionable error, no automatic duplicate audio uploads |
| Small screen, large fonts, dark mode, reduced motion | Reachable controls and readable feedback |
| Swipe away, reboot and unlock | Record actual Guard behavior and recovery steps per manufacturer |

Use Android Studio’s Logcat and Profiler for redacted traces, memory growth and background CPU checks. Observe several charge and wake cycles. Reset any simulated battery state when finished. Add actual results to [TEST_REPORT.md](TEST_REPORT.md).
## Contributor checks

Run npm run check for formatting, lint, strict typing and Node tests including in-memory SQLite. For spatial changes compare Gallery and the full preview, test both tilt directions, Still mode, lock and unlock, and one high-resolution import. Use a physical device for power or audio claims.
