# Launch kit - hold for approval

Use these drafts once the spatial changes and license are public. Check the actual release tag before each post. Always identify preview builds and the maintainer relationship.

## One sentence

Rizzvolt is an Android charging companion with a spoken reminder at your chosen percentage and a customizable charging screen.

## LinkedIn

I built Rizzvolt because I wanted to hear when my phone reached my chosen charge level without checking the screen. The Android app combines spoken reminders, session history and a charging gallery. The hardest part has been understanding how different phones handle background work. If you can test a device or review the React Native code, I would love your feedback. The current download is a development preview. https://github.com/vanshsharma69/Rizzvolt

## Reddit

**I made an Android charging reminder and need help comparing phone behavior**

I'm the developer of Rizzvolt. You can choose a target and message, then monitor with a visible notification. It cannot cut power. If your manufacturer restricts background tasks, what happened when the screen was locked? Please include Android version and phone model, with personal information removed. Preview and source at https://github.com/vanshsharma69/Rizzvolt

## Product Hunt

**Rizzvolt - Hear when your phone reaches your charging target**

Set a spoken reminder, preview a message and pick a charging screen. Review past sessions locally. Core features work without an account. The Android preview is for testers. Help us improve reliability across devices.

## Show HN

**Show HN: Rizzvolt, local Android charging reminders with React Native and Kotlin**

https://github.com/vanshsharma69/Rizzvolt

I use a serialized battery sampling path and session latches so repeated reports at the same percentage don't speak repeatedly. I'd value feedback on priority when multiple thresholds coincide, and on testing across Android power policies.

## Dev.to draft

**How I test a charging reminder without waiting for a battery to fill**

A phone can report 85 percent several times. Triggering speech on every matching sample makes the feature frustrating. In Rizzvolt, transition in src/features/battery/batteryUtils.ts takes a previous state and an observation. It returns an event and the state to persist. The target flag survives a small drop and resets when unplugged.

One regression test runs levels just below, at and back below each threshold. Another passes the new state through JSON between samples. Those tests run on Node with npm test. They caught a design question that a screenshot cannot answer. If heat and target arrive together, the heat warning wins and the target latch is consumed.

A deterministic event still needs a working audio route. For that I use an Android device, record permission status and check what is actually audible. If you can reproduce a missed event, attach the smallest redacted trace. The test matrix is at https://github.com/vanshsharma69/Rizzvolt/blob/main/TESTING.md.

## Contributor invitation

New to Android? Try a screen reader pass or verify the build guide. Experienced with Kotlin? Help measure wake reliability and memory. Comment on a task with the device or workflow you can test. https://github.com/vanshsharma69/Rizzvolt/issues

## Welcome discussion

Welcome to Rizzvolt! I wanted a reminder I could hear while my phone was across the room. Find the Android preview under Releases and review the signer and compatibility notes in the README. Start with a documentation correction or a good first issue. Fork the repo, follow CONTRIBUTING.md and open a focused PR. For bugs include device, Android version and expected and actual behavior. Use SECURITY.md for private reports.

## 45-second demo script

- 0-8 s - Show the target selector. "Choose when you want to hear a reminder."
- 8-17 s - Type a neutral message in Voice and record real preview audio.
- 17-29 s - Open Gallery, compare two layouts, select a picture and show the active preview.
- 29-38 s - Show the Guard notification and a consented test session in Insights. Identify any simulated battery readings.
- 38-45 s - End on the repository URL, Android preview label and a request for device testers. Add captions.

## Short social post

What does your Android phone do when a charging reminder runs with the screen locked? Help test Rizzvolt, a local-first reminder app with spoken alerts and custom charging screens. Preview details at https://github.com/vanshsharma69/Rizzvolt

## Sequence and directories

First ask Android enthusiasts and college clubs for device reports. Offer first-time GitHub contributors one scoped task each. Share the engineering article with React Native and Android developers after reproducing its tests. Post once per relevant community after checking self-promotion rules. Answer issues before expanding outreach. Track actionable reports and completed fixes.

- [F-Droid](https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/) - resolve source-build and nonfree dependency questions before requesting inclusion. Provide source, license, version tags and build instructions.
- [AlternativeTo](https://alternativeto.net/) - check for duplicates, use the add application form with project URL, Android platform, description and confirmed license. Choose relevant alternatives and disclose authorship. Verify the current form before submitting.

No submission or deployment is scheduled.
