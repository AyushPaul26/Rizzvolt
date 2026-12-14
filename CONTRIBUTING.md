# Welcome to Rizzvolt

We welcome external developers, accessibility testers, designers, writers and translators. Please follow our [conduct policy](CODE_OF_CONDUCT.md).

1. Look through [open issues](https://github.com/vanshsharma69/Rizzvolt/issues) and [proposed tasks](docs/ISSUES.md). Comment with your plan and ask for assignment if you want it. Small fixes need no reservation.
2. Click Fork on GitHub. Choose the branch containing your change. Replace YOUR_HANDLE below.

```sh
git clone https://github.com/YOUR_HANDLE/Rizzvolt.git
cd Rizzvolt
git remote add upstream https://github.com/vanshsharma69/Rizzvolt.git
git fetch upstream
git switch -c fix/clock-label upstream/main
npm ci
npx expo prebuild --platform android --no-install
npx expo run:android --device
```

Follow [Build guide](BUILD_GUIDE.md) to select an emulator or USB device. Edit Kotlin and config plugins in plugins, never generated Android files. Use strict TypeScript, small focused functions and existing components. Format changed files with Prettier. Add regression tests and run [checks](TESTING.md).

3. Use descriptive imperative commits such as `Label the gallery search button`. Stage only the intended files, commit and run `git push -u origin HEAD`. Open a PR against the same upstream branch. Link the issue, describe tests and include redacted before/after screenshots for UI work.
4. The maintainer reviews behavior, scope, accessibility, licensing and test evidence. Respond in the thread. Accepted contributions are credited in Git history and release notes where appropriate. Tell us how you want to be credited for non-code work.

Review and test AI-assisted work yourself. Explain substantial generated changes, verify provenance and never send private logs or credentials to tools. Submit only work you may contribute under MIT and document separate asset licenses.
