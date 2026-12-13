# Rizzvolt engineering handoff

The release candidate is a development preview. Each row records the implementation and what remains to verify or defer before a public release.

| Phase | Work in this checkout | Remaining work |
| --- | --- | --- |
| 1 Audit | Reviewed native startup, battery transitions, service, permissions, local data, old APK, speech and credentials | Physical device baseline |
| 2 Voice | Native Android engine lifecycle, audio policy checks, completion callbacks, diagnostics and seven alert events | Real speaker, Bluetooth and manufacturer background policies |
| 3 Voice Studio | Editable templates, variable buttons, language choices, voice and rate controls, preview | Native speaker review of localized prompts |
| 4 Brand | Rizzvolt name, assets, icon, splash and credits. Existing application ID retained | Confirm release identity and distribution channel |
| 5 Interface | Themed home, voice, wallpaper, history and settings tabs | Tablet and large-text audit |
| 6 Animation | Animated controls and display transitions | Low-end frame and reduced-motion measurements |
| 7 Gallery | Bundled collection, local selections, favorites and slideshow editor | Long-running playback and very large images |
| 8 Display | Lock-screen presentation, target and screen-wake handling while enabled | OEM-specific lock screens |
| 9 Inputs | Presets, chips, selectors, sliders and manual values | Accessibility walkthrough with TalkBack |
| 10 Battery | Target, full, low, heat and interrupted alerts, profiles, session summaries, CSV, source, voltage and observed estimates | Widget, system tile, custom sounds and settings backup deferred |
| 11 Online | Optional CC0 discovery and opt-in dictation with personal key. Local core requires no account | Real-key dictation test. No account sync |
| 12 Setup | Permission explanations, welcome steps, hardware and manufacturer guidance | Real devices with permissions denied or revoked |
| 13 Contact | Credit, verified public profile links and developer contact | Add repository and issue links when public |
| 14 Navigation | Five tabs, settings, appearance, profiles, diagnostics and help | Accessibility and back-navigation matrix |
| 15 Open source | Contribution, security, privacy, license proposal, notices and CI | Owner license selection, CI run and dependency review |
| 16 QA | See TEST_REPORT.md and TESTING.md | Execute remaining physical matrix |
| 17 Efficiency | Event-driven monitoring, serialized sampling and thumbnail assets | Overnight power measurements and memory soak |
| 18 Delivery | Local preview artifacts and reproducible build instructions | Owner signing, store declarations, wider ABI coverage and release QA |

Do not publish a development-signed binary. Recheck provider terms and third-party licenses before distribution. Do not commit local environment files or credentials.