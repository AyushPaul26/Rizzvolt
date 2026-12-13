# Contributing

Read the [build guide](BUILD_GUIDE.md) and [code of conduct](CODE_OF_CONDUCT.md). Once the project owner accepts contributions, discuss behavior changes first. Use a small branch and keep one feature or fix per pull request.

1. Reproduce the issue on a named Android version and record expected behavior.
2. Keep generated Android code out of commits. Update configuration plugins or their Kotlin source instead.
3. Write regression tests, run type checking, lint and unit tests, then validate relevant cases in [TESTING.md](TESTING.md).
4. Include before and after screenshots for visual changes. Test large fonts, dark mode, offline operation and denied permissions.
5. Document data flows for new integrations. Include source URLs and redistribution rights for assets. Keep private keys, email addresses, personal photos and raw device logs out of submissions.

In the pull request, state what changed, why, how it was tested and any behavior still awaiting a physical phone. Follow [SECURITY.md](SECURITY.md) for sensitive issues.