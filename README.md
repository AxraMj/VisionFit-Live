# VisionFit Live

A TV fitness studio with local squat tracking, private workout history, and optional AWS Bedrock coaching. Built for **Android-based Fire OS** using React Native TV and a bundled secure WebView. The browser preview and Android TV emulator have been exercised; physical Fire TV and Vega simulator validation remain outstanding.

![VisionFit workout screen](docs/preview.png)

## Run the preview

Requires Node 20.19.4+ or a supported newer LTS release.

~~~sh
npm install
npm run setup:models
npm run dev
~~~

Open **http://127.0.0.1:5173**. Select **Start session** to explore simulated squat movements. A demo follows the real rep-counting engine, finishes at the selected target, and saves a clearly labelled summary. Change the target to 6 in Preferences for a short walkthrough.

Camera mode asks for permission, loads the locally bundled MediaPipe Pose Landmarker Lite model, and detects actual camera frames in a worker. Camera mode requires a secure browser context, module workers, OffscreenCanvas, ImageBitmap, and a compatible camera. Browser permission denial and unsupported devices show recoverable errors. No cloud account is required for local workouts.

Use arrow keys/D-pad to navigate, Enter/Select to activate, and Escape/Back to pause or return. Tab navigation and visible focus are supported. Audio uses the platform's speech synthesis when available; visual cues remain available everywhere.

## Features

- Workout cockpit with skeletal overlay, measured angles, elapsed active time, rep target and landmark confidence.
- Demo and camera modes with explicit source labels in every saved summary.
- Rep counting with standing calibration, visibility gating, image aspect correction, threshold holds, minimum movement duration, and reset after tracking loss.
- Pause/resume, completion at the chosen target, early finish, JSON export, local history, adjustable targets, mirrored preview, and audio preference.
- Offline rule-based feedback and optional native Bedrock feedback with strict request and response validation.
- TV safe margins, spatial D-pad focus, Leanback launcher, native back handling, and a trusted-origin permission bridge.

Only **bodyweight squats** are currently implemented. Angles are visual estimates. The app does not diagnose knee valgus, injury, or biomechanics from a single view. It does not estimate calories or promise a particular inference frame rate.

## Architecture

~~~mermaid
flowchart LR
  Camera[Local camera] --> Capture[One frame in flight]
  Capture --> Worker[MediaPipe WASM worker]
  Worker --> Engine[Visibility and squat state machine]
  Engine --> UI[React overlay and TV controls]
  Engine --> Summary[Aggregate session metrics]
  Summary --> Local[Device history and offline coaching]
  Summary -->|User requests cloud coaching| Native[React Native AWS client]
  Cognito[Cognito temporary credentials] --> Native
  Native -->|SigV4 over HTTPS| Bedrock[AWS Bedrock Claude model]
  Bedrock -->|Validated JSON| UI
~~~

Camera pixels stay inside the local WebView/worker. They are not posted to React Native or AWS. The native bridge accepts a bounded allowlist of aggregate telemetry fields. There is never a raw landmark, photo, microphone, or video upload. SigV4 signs requests; HTTPS provides transport encryption.

The worker queues at most one frame, closes each transferred ImageBitmap in a finally block, and reports inference duration. Camera capture targets 20 fps and sampling is capped at 20 requests per second; real throughput is determined by the device. UI animation is independent of inference. The model and WASM files are local assets, without runtime CDN requests.

## Fire OS build and run

The native app is in **mobile/**. It uses the official React Native TV 0.81 template and pins react-native-tvos 0.81.5-2 with the legacy native view-manager architecture. That makes the small custom WebView bridge explicit and inspectable. The native package uses legacy-peer-deps because npm treats the TV fork's version suffix as a prerelease outside otherwise compatible peer ranges.

Install JDK 17, Android Studio, SDK platform/build-tools 36, NDK 27.1.12297006, and the SDK platform-tools. The template's compile SDK is independent of the target Fire device's OS version; the minimum API is 24. Set ANDROID_HOME and add platform-tools to PATH, or create mobile/android/local.properties with sdk.dir pointing to the SDK. Verify SDK/JDK compatibility for your installed Android Gradle plugin.

~~~sh
npm run android:install
npm run setup:models
npm run build
cd mobile
npm start
~~~

In a second terminal, enable ADB debugging on an **Android-based Fire OS device** and accept the device's debugging authorization:

~~~sh
adb connect YOUR_FIRE_TV_IP:5555
adb devices
adb reverse tcp:8081 tcp:8081
cd mobile
npm run android -- --deviceId YOUR_FIRE_TV_IP:5555
~~~

If your CLI lists device selection differently, run npx react-native run-android --help. A generic Android TV AVD is useful for UI smoke testing but does not prove Fire OS camera support or qualify as device demonstration evidence by itself.

For a self-contained debug APK without Metro, compile the native bundle first:

~~~sh
npm run build
cd mobile
npm run bundle
cd android
# Windows:
.\gradlew.bat assembleDebug
# macOS/Linux:
./gradlew assembleDebug
~~~

The output is mobile/android/app/build/outputs/apk/debug/app-debug.apk. Install with adb install -r and launch the Leanback app. Debug builds may still connect to Metro if available; verify startup without a packager before recording. Release artifacts deliberately have no default upload signing key: configure your own signing before Appstore submission. Do not publish the template's public debug key as a production signer.

### Camera support is device dependent

Granting WebView permission cannot create a UVC camera driver or expose a USB device through Android's camera service. Test your actual Fire TV model, OS, WebView, USB adapter and webcam. If getUserMedia cannot see your UVC device, a device-specific native UVC capture adapter will be required; that adapter is not implemented here. Demo mode remains available.

The local UI loads from https://appassets.androidplatform.net/assets/web/index.html via AndroidX WebViewAssetLoader. The WebView blocks external navigation and network requests, denies file/content access, and only grants video capture to that origin after Android runtime CAMERA permission. Audio capture is not requested. Camera tracks and workers are stopped on pause, background, reset, finish and cleanup. Resume starts a fresh pipeline and standing calibration while preserving completed reps.

**Vega is a separate port.** This Android APK cannot run in the Vega simulator. No Vega package is included.

## Configure AWS coaching

Live Bedrock coaching is not configured or verified. `identityPoolId`, `guestRoleArn` and `modelId` remain empty in `mobile/src/aws-config.ts`; the region remains `us-east-1`. No live Bedrock invocation was performed and no AWS resources were deployed by this workflow.

1. Select an available Claude model/inference profile in your Bedrock region. Complete its access prerequisites. The guide's Claude 3.5 Sonnet ID is not hardcoded because availability and lifecycle change.
2. Review infra/cognito-bedrock.yaml. It enables Cognito basic/classic guest flow, restricts the guest role to exact Bedrock resource ARNs, and requires one trusted test network's public IPv4 /32 for both role assumption and Bedrock access. For cross-region inference, include the profile ARN and all required underlying model ARNs.
3. In a separately authorized deployment, supply AllowedBedrockResourceArns and PrototypeClientIpv4Cidr. Review all roles trusting this pool before enabling classic flow. No AWS resources have been deployed by this project build.
4. Put the returned identityPoolId, guestRoleArn and selected modelId in mobile/src/aws-config.ts. The region remains us-east-1. These are public identifiers. Never put access keys or secret keys in the app.
5. Rebuild the native app. Enable Allow AWS cloud coaching in Preferences. Finish a session and select Get Bedrock coaching.

The client uses GetId, GetOpenIdToken and regional STS AssumeRoleWithWebIdentity to request 15-minute temporary credentials. Enhanced guest credentials from GetCredentialsForIdentity have session restrictions that exclude Bedrock; they are not used. The required IAM source-IP restriction makes this a restricted-network prototype, not authenticated public access or a spending cap. For production, use authenticated identities or an authenticated, rate-limited backend. Cognito credentials and SigV4 do **not** fix browser CORS: Bedrock is called from native React Native networking. See [AWS coaching deployment prerequisites](docs/AWS_COACHING.md) for the complete account, model-access, IAM and deployment checklist.

The native bundle selects the SDK’s ES module and React Native entry points for the dedicated Cognito Identity, STS and Bedrock clients. The client sends anthropic_version bedrock-2023-05-31 and the chosen model ID. It validates configuration and aggregate telemetry, limits retries, shares a 20-second deadline across authentication and invocation, and validates bounded JSON feedback with a 0–100 integer score. Credentials stay in memory and are never returned to the WebView. Invalid or inaccessible model output leaves the local summary intact. A successful local summary is never described as an AWS call.

## Validation

~~~sh
npm test
npm run test:e2e
npm run build
npm --prefix mobile run typecheck
npm --prefix mobile run bundle
~~~

Engine tests cover mirrored/aspect-correct angles, degenerate geometry, rep holds, shallow movements, calibration, visibility, tracking loss, duplicate timestamps, interruption and repeated demo cycles. Browser tests cover D-pad flow, pause/resume, automatic completion, source labelling, persistence, export, camera denial, preferences, dialog focus and mobile/TV layouts. The camera integration test initializes the real WASM model, processes transferred frames from a synthetic blank video, and verifies that camera tracks end on pause and resume correctly. This validates the inference plumbing; it does not measure pose accuracy with a person.

Recorded validation as of October 17, 2026: JDK 17, Android SDK Platform 36, ADB and the existing `VisionFit_Android_TV_API_36` AVD were set up and used. The Android debug build succeeded using the existing Gradle wrapper after the outer project folder was renamed from `am` to `VisionFit-Live`. The debug APK is a development artifact, not a verified release build.

After the TV layout implementation, Step 19 recorded 31 passing unit tests, seven passing browser cases across runs, passing TypeScript checks and a successful Android build. A complete fresh test suite was not rerun during the latest submission-readiness audit (Step 25). These are recorded results, not a new test run for this documentation update.

Android TV emulator checks passed for Demo mode, 12/12 simulated reps, pause/resume, local History persistence, D-pad navigation and Back navigation. The corrected 30-second cold-start observation showed the Training UI and primary controls visible by +5.036 seconds and still visible/populated at the final +29-second sample. No input was sent during that observation; navigation was verified in earlier emulator tests.

Earlier intermittent blank screens and a WebView RenderThread crash remain unexplained; later host-rendering runs did not reproduce them consistently. The successful cold-start retest does not establish a permanent renderer fix. Real-person pose tracking, physical Fire TV/webcam compatibility and Vega simulator compatibility remain unverified. Live Bedrock coaching is also unverified. See [the validation record and remaining checks](docs/DEVICE_TESTING.md) for the evidence scope and outstanding work.

## Repository map

| Path | Purpose |
|---|---|
| src/engine | Rep state machine and simulated landmarks |
| src/pose | Worker inference and bounded frame dispatch |
| src/services | Schema validation, native bridge, local summaries and storage |
| src/App.tsx | Workout, summary, history and preferences UI |
| mobile | React Native TV shell, trusted Kotlin WebView and native AWS SDK |
| public/models | Offline pose model and version-matched WASM runtime |
| infra | Reviewable Cognito/Bedrock IAM prototype template |
| docs | Device checklist, demo storyboard, friction log and submission draft |

## Submission notes

Target track: Fire TV. Intended mini-challenges: AWS Builder and Open Source. MIT-licensed project source is ready for a public repository, but no repository, demo video, or Devpost entry has been published. A successful local web preview does not establish Fire TV eligibility. Record the app on the target Fire TV device or eligible Fire TV/Vega simulator, demonstrate the actual AWS integration before claiming it, and replace all placeholders in the submission draft.

Official references: [Amazon hackathon rules](https://amazonappdev2026.devpost.com/rules), [Amazon OS/SDK overview](https://www.developer.amazon.com/apps-and-games/sdks), [React Native TV](https://github.com/react-native-tvos/react-native-tvos), [Android local WebView content](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content), [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js), [Bedrock model lifecycle](https://docs.aws.amazon.com/bedrock/latest/userguide/model-lifecycle.html).

## License

Project source is MIT licensed. Third-party libraries, the official TV template and model/runtime retain their own licenses; see THIRD_PARTY_NOTICES.md.
