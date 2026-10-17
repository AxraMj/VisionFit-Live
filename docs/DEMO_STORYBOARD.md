# VisionFit Live demo storyboard — 2:45 target

Use the actual Fire TV device or eligible Fire TV simulator for submission footage. Label every simulated sequence. Replace estimated performance with measurements collected from DEVICE_TESTING.md. Use original footage and an English voiceover; do not include unlicensed content.

| Time | Screen/action | Voiceover |
|---|---|---|
| 0:00–0:15 | Original title and living-room problem visual | “Following a workout on TV can leave you wondering whether a movement counted. VisionFit brings simple, immediate feedback into that experience.” |
| 0:15–0:35 | Launch VisionFit from Fire TV; navigate with the remote | “A quiet movement studio, built for a big screen and a remote. Choose your target and move at your own pace.” |
| 0:35–1:25 | Actual compatible camera, side-on squat set, overlay and rep counter | “Pose detection runs locally. A background worker processes one frame at a time, while the interface stays responsive. Standing calibration and brief holds help filter incomplete movements and jitter.” |
| 1:25–1:45 | Pause/resume and permission/privacy preferences | “Camera frames stay on the device. Pausing stops capture. You decide whether to request cloud coaching.” |
| 1:45–2:15 | Finish a set; demonstrate a real configured AWS call | “With permission, only aggregate reps, angles and tracking events go to AWS Bedrock. Temporary Cognito credentials sign the native request. The app validates the coaching response and keeps a local summary available.” |
| 2:15–2:35 | Saved progress, source labels and export | “Your history is saved locally. Demo results are clearly labelled, and each summary can be exported.” |
| 2:35–2:45 | Project name, actual repository URL and license | “VisionFit Live. Your movement, understood. An open-source Fire TV fitness prototype.” |

If hardware camera capture has not been verified, show the simulated demo label and explicitly describe it as a simulation. Do not describe it as real camera inference. If AWS invocation has not succeeded, do not describe the offline summary as Bedrock-generated. Hardware/AWS evidence is needed before the submission makes those claims.
