# Charger connection can be silent

A user reported silence when plugging in a real phone. Its Android logs were unavailable. An Android 15 emulator running VoltVision 1.1 reproduced a speech startup race with media volume enabled.

| Baseline local log time | Observation |
| --- | --- |
| 23:01:03.437 | Android reported binding to Google TTS |
| 23:01:03.439 | Speech stop failed because the engine was unbound |
| 23:01:13.981 | Engine connected |
| 23:01:14.685 | Engine connection setup began |

The old path stopped speech before initialization, recorded dispatch without confirming playback and allowed the background task to expire during cold startup. Connection alone exceeded ten seconds. This is a plausible cause of the phone report. Routing, missing voice data or user sound settings could produce the same symptom.

## Fix and regression checks

RizzvoltSpeech waits for initialization, selects installed offline voice data, checks sound policy and requests audio focus. Completion comes from Android utterance callbacks. The service allows time for cold startup and uses bounded waits. Diagnostics distinguishes suppressed, failed and completed speech. The app avoids logging message contents.

For a regression check start Guard unplugged with sound on and quiet hours disabled. Background the app and attach power. Compare the time of the event with the voice diagnostic result. Verify audible speech once on the phone. Dismiss the display, lock and wake, then verify the display returns without replaying the connection message. Check target, full, removal, pause, temperature and low-charge messages using simulated battery values on an emulator. Avoid heating a real battery for a test.

[Android TextToSpeech](https://developer.android.com/reference/android/speech/tts/TextToSpeech) and [playback callbacks](https://developer.android.com/reference/android/speech/tts/UtteranceProgressListener) describe the lifecycle used by the bridge.