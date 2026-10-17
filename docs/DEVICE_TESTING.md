# Fire TV validation record

The recorded results below apply to the Android TV emulator. Physical Fire TV/webcam and Vega simulator compatibility have not been verified. Emulator and browser results do not substitute for target-device evidence.

## Recorded development and Android TV emulator results

JDK 17, Android SDK Platform 36 and ADB were set up and used with the existing `VisionFit_Android_TV_API_36` AVD (Android TV API 36). The corrected cold-start retest used the original Intel host-rendering backend and WebView 154.0.8037.106.

- [x] Android debug build succeeded with the existing Gradle wrapper after the outer project folder rename from `am` to `VisionFit-Live`.
- [x] The existing debug APK installed and launched on the Android TV emulator.
- [x] Demo mode completed 12/12 simulated reps, produced an offline summary and saved it in local History.
- [x] Pause/resume, D-pad/Select navigation, History navigation, Back to Training and intentional idle Training exit passed on the emulator.
- [x] The corrected 30-second cold-start observation on October 17, 2026 showed the Training UI and primary controls visible by +5.036 seconds and still visible/populated at the final +29-second sample. It sent no input. No observable JavaScript exception, failed resource request, GL initialization failure, fatal exception or destroyed-WebView warning was recorded during that run. Events before inspection attached were outside its coverage.

After the TV layout implementation, Step 19 recorded 31 passing unit tests, seven passing browser cases across runs, passing TypeScript checks and a successful Android build. The browser results were accumulated across runs, not a single complete archived suite report. A complete fresh test suite was not rerun during the latest submission-readiness audit (Step 25). Browser camera-pipeline tests used synthetic video; they do not verify pose tracking with a person.

## Unresolved limitations

- Earlier intermittent blank screens and a WebView RenderThread crash remain unexplained. Later host-rendering runs did not reproduce them consistently; the corrected cold-start pass does not establish a permanent renderer fix or long-term stability.
- Real-person camera pose tracking, physical Fire TV/webcam compatibility and Vega simulator compatibility remain unverified. No Vega package is included.
- Live Bedrock coaching has not been verified. `identityPoolId`, `guestRoleArn` and `modelId` in `mobile/src/aws-config.ts` remain empty; the region is `us-east-1`. No live invocation was performed and no AWS resources were deployed by this workflow.
- `mobile/android/app/build/outputs/apk/debug/app-debug.apk` is a development artifact, not a verified release build. Production readiness is not established.

## Local evidence

These QA artifacts are outside the project in the development machine's `%TEMP%` directory:

- `VisionFit-Step19-history-scrolled.json` records the completed 12/12 Demo session, offline feedback and local History. `VisionFit-Step19-logcat.log` contains the historical RenderThread crash evidence.
- `VisionFit-Step24-Retest-20261017-145126/observation.json` records the corrected cold-start samples and resource timing. The same directory contains `screen-05s.png`, `screen-29s.png`, `events.jsonl`, `logcat.log` and `final-checks.json`.

## Remaining target-device and account checklist

The unchecked items below require additional physical Fire TV or AWS account evidence; the emulator results above do not complete them.

### Build and launch

- [ ] Record device model, Fire OS version/API, WebView version, webcam model, USB adapter, SDK/JDK and app commit.
- [ ] Build/install the debug APK using README instructions. Record any Gradle warnings or failures.
- [ ] Launch from the Fire TV Leanback home screen; confirm the VisionFit banner and landscape orientation.
- [ ] Launch the bundled app without Metro and without an internet connection; complete a demo set.
- [ ] Confirm safe margins and text readability at 1080p and 4K display modes.

### Remote and lifecycle

- [ ] Navigate every primary action, preferences control, history item and dialog with only the remote.
- [ ] Verify Select, directional keys, hardware Back, pause/resume and exit from the training screen.
- [ ] Open settings/history mid-session; camera stops, completed reps remain, and resume recalibrates.
- [ ] Background/foreground the app and unplug/reconnect the camera. No worker or capture continues after cleanup.
- [ ] Verify spoken counts if the WebView provides speech synthesis; report availability accurately.

### Real capture and inference

- [ ] Camera permission is requested only on camera start. Denial leaves demo usable.
- [ ] The camera appears through getUserMedia. WebView permission alone does not guarantee UVC support.
- [ ] Whole-body, side-on standing calibration completes. Check frame/overlay alignment with mirror on and off.
- [ ] Ten controlled squats, shallow bends, jitter, occlusion, poor lighting and no person present: record observed counts and false positives.
- [ ] Measure UI frame times, median/p95 inference duration, input latency, memory and thermal effects over a 10-minute run.
- [ ] Observe network traffic: camera pixels/landmarks stay local; only the model assets are read locally.

### AWS

- [ ] Configure exact IAM resources, identity pool and an available model/profile.
- [ ] Default cloud consent is off. No Bedrock request occurs until the user asks for coaching.
- [ ] Enable consent and request coaching. Record one successful native InvokeModel call and schema-valid response.
- [ ] Disable networking/access or return invalid model JSON; local summary remains accessible with a clear error.
- [ ] Temporary credentials refresh. APK/source contains no long-lived AWS keys.

Record actual findings in FRICTION_LOG.md. Do not prefill successful results or frame-rate claims.
