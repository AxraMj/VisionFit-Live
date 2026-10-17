# VisionFit Live on Fire TV — submission draft

## Inspiration

TV workouts are easy to follow but often offer little immediate movement feedback. VisionFit explores a private, accessible training experience on the living-room screen, with remote navigation and simple feedback after each set.

## What it does

VisionFit provides a squat workout, local pose inference, a visible rep counter and knee-angle estimates, pause/resume, saved progress and optional AWS coaching. A labelled demo mode lets reviewers explore without a webcam. Summaries record their source; offline feedback and cloud-generated feedback are distinguished.

## How we built it

React renders the TV interface inside a trusted local Android WebView hosted by React Native TV. MediaPipe Pose Landmarker Lite and its WASM runtime are bundled. A worker receives transferred ImageBitmaps with at most one frame in flight. The counting engine corrects for camera aspect ratio, gates landmark visibility, calibrates standing position and debounces squat transitions. Tracking loss discards an interrupted movement.

The optional native AWS SDK path requests temporary Cognito credentials, signs a Bedrock InvokeModel request and validates the returned coaching schema. Only aggregate telemetry is eligible for that path; camera video and landmark arrays stay local. The model/profile ID is configurable based on account and region availability.

## Current validation status

The browser UI and squat engine have automated tests. Real Fire TV installation, UVC compatibility, native remote behaviour, performance and live AWS invocation require the device/account validation checklist. Replace this paragraph with actual evidence before submission; do not claim verified hardware or AWS results until demonstrated.

## Open-source contribution

A complete MIT-licensed prototype with a reusable squat state machine, a bounded MediaPipe worker pipeline, a trusted-origin camera bridge, a native Bedrock/Cognito integration, browser tests and reproducible build instructions.

- Contribution URL: [REPLACE]
- Public repository URL: [REPLACE]
- GitHub username: [REPLACE]
- Public demo video URL: [REPLACE]
- Primary track: Fire TV
- Intended mini-challenges: AWS Builder, Open Source

## Final checks

- [ ] Build and demonstrate the app on an actual Fire TV or eligible Fire TV/Vega simulator. The included native app targets Fire OS, not Vega.
- [ ] Demonstrate a successful AWS coaching call and document the actual model/profile.
- [ ] Publish repository with LICENSE, source, lockfiles, assets and setup instructions.
- [ ] Record a public YouTube/Vimeo video under three minutes using English narration and authorized assets.
- [ ] Fill all Devpost fields and add observed product feedback/friction logs.
- [ ] Verify the current official rules before submitting.

Official deadline: October 23, 2026 at 12:00 p.m. PDT, which is October 24 at 12:30 a.m. IST. Source: https://amazonappdev2026.devpost.com/rules

No GitHub repository, video or submission has been published by this build.
