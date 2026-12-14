# Android distribution runbook

## Current channel

GitHub reports v2.0.0-preview.4 with Rizzvolt.apk. This is an ARM64 development preview. The local spatial APK is a separate development build with the same version code 4. Do not distribute it as a production update. Compare `apksigner verify --print-certs Rizzvolt.apk` and `sha256sum Rizzvolt.apk` against trusted release records. Windows users can use `Get-FileHash Rizzvolt.apk -Algorithm SHA256`. Never force an update after a mismatch. Preserve local data and contact the maintainer. A production key change may require a separately planned migration.

## Draft notes for 2.1.0

Preview four clock styles and tilt-aware backgrounds, choose gallery density and search CC0 portrait photos. Compressed assets reduce the download. Requires Android 7+ ARM64. Restrictions on automatic screen wake still vary by phone. See [known limitations](../KNOWN_ISSUES.md).

## Owner release checklist

1. Use 2.1.0 as a candidate after beta QA. Update package.json, the lockfile root and app.json together. Raise Android versionCode above 4 and any existing store code. Preserve app.voltvision.charging. Confirm notification, lock-screen, speech and upgrade tests, dependency notices and privacy review.
2. Under Settings - Environments create android-release. Restrict to protected release tags and require owner review with self-review permitted. Restrict v* tag creation and updates to the owner using a ruleset. Keep releases disabled if approvals cannot be enforced. Review all workflow and dependency changes before tagging.
3. Supply the existing approved keystore as environment secret VOLT_STORE_BASE64, plus VOLT_UPLOAD_ALIAS, VOLT_STORE_PASSWORD and VOLT_KEY_PASSWORD. Set VOLT_CERT_SHA256 to the trusted certificate digest in lowercase without separators. Never store secrets on PR workflows. No production identity has been provisioned here.
4. Only after approval and a reviewed merge to main, run `git tag -a v2.1.0 -m "Rizzvolt 2.1.0"` then `git push origin v2.1.0`. The workflow verifies ancestry, versions and checks, signs and uploads Rizzvolt.apk and its digest to a draft. Verify the draft notes, actual signer, checksum and clean install. Publish via Releases - Edit draft - Publish release only on separate approval. The latest non-prerelease must keep the APK filename for in-app QR links.

For optional automated publication create a separate android-publish environment with required owner review and the same tag restrictions. Only then set repository variable ENABLE_APPROVED_PUBLISH to true. Inspect the draft before approving that job. Leave the variable unset for draft-only operation.

## Google Play preparation

**Short description** - Hear battery reminders and personalize your Android charging screen.

**Listing** - Choose a battery target, write spoken reminders and review charging sessions on your phone. Pick an offline wallpaper, arrange a slideshow or add a photo of your own. Core alerts need no account. Optional online photos and speech transcription use external services. Android power settings can affect alerts. Rizzvolt cannot disconnect a charger.

Use a verified [Play developer account](https://support.google.com/googleplay/android-developer/answer/6112435) with its registration fee and any applicable testing requirements. Confirm target API and signing strategy, especially whether Play and direct APK certificates match. Use [build instructions](../BUILD_GUIDE.md) for :app:bundleRelease with approved signing variables and no ARM64-only override. Upload android/app/build/outputs/bundle/release/app-release.aab to internal testing first.

Prepare 2-8 genuine phone screenshots in JPEG or opaque 24-bit PNG, 320-3840 px per side with longest side at most twice the shortest. Capture at 1080x1920 for the listing. The taller developer screenshots need new captures. Verify [Play asset rules](https://support.google.com/googleplay/android-developer/answer/9866151). Publish a reviewed [privacy notice](../PRIVACY_POLICY.md) at a public URL, check Data safety against actual network flows, complete content rating, audience, foreground service and sensitive permission declarations. Review overlay, microphone, notification and battery exemption behavior. No store submission is authorized.

## F-Droid assessment

Candidate metadata - AutoName Rizzvolt, Categories System, License MIT for code, SourceCode https://github.com/vanshsharma69/Rizzvolt, IssueTracker https://github.com/vanshsharma69/Rizzvolt/issues, AutoUpdateMode None. Do not enable builds yet. Confirm rights to illustrations and branding, review native dependencies and bundled binaries including Notifee AARs and Hermes. Determine whether optional Groq requires a NonFreeNet disclosure or a service-free flavor. Demonstrate an offline source build with pinned Gradle and npm inputs and compare independent unsigned outputs. npm ci and Expo prebuild alone do not establish reproducibility. Review [inclusion policy](https://f-droid.org/docs/Inclusion_Policy/) before requesting packaging.
