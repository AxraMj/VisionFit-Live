## 1. MASTER PROMPT

Create one connected VisionFit Live prototype film through eighteen exactly 10.00-second source clips. Apply this master prompt to each complete clip prompt below. Storyboard document: [docs/amazon-fire-tv-18-clip-storyboard.md](amazon-fire-tv-18-clip-storyboard.md).

Lock one fictional adult woman, approximately 32: medium-brown skin, oval face, dark-brown eyes, black hair in a low ponytail, plain white crew-neck workout top, charcoal full-length leggings, white training shoes with light-grey soles, no visible brand marks. Keep her face, proportions, clothes and shoes unchanged. Her living room has an oak TV console against the north wall, a large flat 16:9 television, sage-green mat facing it, grey sofa on the right, leafy plant on the left, cream curtains and warm afternoon light from camera-left. Keep furniture, shadows and light direction consistent. No additional people. Her exercise is an illustrative performance, never proof of camera tracking.

Shoot 1920×1080, 16:9, 24 fps, natural 35–50 mm perspective, restrained dolly moves and small arcs, stable horizons, realistic skin and quiet documentary styling. Use forest #0d1513, panel green #15201c, lime #b7ef78 and warm off-white. Avoid holographic interfaces and unrelated exercise montages. Keep all four TV corners visible and unobstructed for screen replacement. Use one calm adult female English narrator at approximately 145 words per minute; narration occupies roughly 0.3–9.3 seconds. Keep the woman silent. Use one continuous original or appropriately licensed instrumental bed: gentle 78-BPM pulse, warm ambient texture, below narration. Continue its playhead across clips; do not restart eighteen songs or imitate a celebrity voice.

Paths are exact relative references to three roots: P = C:\Users\AksharaManoj\Pictures\VisionFit-Live; T = C:\Users\AksharaManoj\AppData\Local\Temp; F = proposed external production folder C:\Users\AksharaManoj\Videos\VisionFit-film. Files under F do not exist yet unless you create them during production. Clip 1 establishes the room and character: export its first approved frame to F/continuity/scene-lock.png and voice sample to F/audio/narrator-lock.wav. Export each final fully composited frame as F/continuity/clip-NN-last.png. For Clips 2–18, upload the exact preceding final frame named in that prompt, plus scene-lock.png. Preserve identity, screen position and action across the cut. The previous-frame references are future exports, not discovered repository assets. Keep screen inserts separate: a previous frame never authorizes AI to reconstruct its UI.

UI preservation is mandatory. P/docs/preview-tv-layout.png is the inspected, genuine 1920×1080 browser screenshot and primary visual source. P/docs/preview.png is a genuine 1440×1180 full-page browser capture, not a widescreen replacement unless letterboxed. Never redraw, retype, translate, enhance, remove badges from, animate numbers within or invent a successor state for either image. Whenever a TV or app screen appears, upload the screenshot named in that clip. If exact preservation is uncertain, generate a clean, flat #101010 TV surface with no text, glare or obstructions. In the editor, planar-track its four corners and corner-pin the complete original PNG inside the bezel. Fit/letterbox without cropping or stretching UI. Add no generative fill, correction or new controls. A screenshot composited into a generated living room is illustrative placement, not device footage. Add “Concept scene · Browser preview” outside the TV for browser inserts. Preserve BROWSER PREVIEW and SIMULATED DEMO. Insert actual screen recordings directly in the editor, never through generative transformation. All editorial diagrams, labels and titles belong outside the app and are typeset in postproduction.

The inspected implementation includes React/TypeScript UI in src/App.tsx, useWorkout and SquatTracker; the React Native TV Android shell in mobile/App.tsx; Kotlin WebView hosting in VisionFitSurfaceManager.kt; PosePipeline camera capture; and bundled MediaPipe Pose Landmarker Lite/WASM worker inference. Only squats have a counter. Demo landmarks and camera-worker landmarks are separate inputs to that counter. Camera mode can initially display seeded demo landmarks: a skeleton alone proves nothing about detection. Do not claim verified real-person counting, physical Fire TV/webcam support, Vega compatibility, 60-fps inference, injury prevention or release readiness. AWS classic Cognito → STS → Bedrock code exists, but identityPoolId, guestRoleArn and modelId are empty. No live invocation or deployment is verified. Offline summaries are not Bedrock output.

Use recorded evidence, not imagined successes: README.md and docs/DEVICE_TESTING.md record 31 post-layout unit tests, seven browser cases across runs, TypeScript and Android build passes, not rerun for this storyboard. Historical Android TV QA recorded 12/12 simulated reps, pause/resume, D-pad/Back and History persistence. A corrected cold-start run showed UI at about +5 seconds through +29 seconds, not a startup guarantee. Earlier blank screens/RenderThread crashes remain unresolved; Step 28 later encountered an ANR and black relaunch. Older aspirational camera/AWS scenes in docs/DEMO_STORYBOARD.md are not achieved evidence. Inspected Step 19 active/History PNGs in T are corrupted or black: never use them as clean UI. The two partial Camera-idle PNGs in artifacts/devpost-screenshots are genuine but incomplete, without verified person capture. No clean completion/History screenshot or accepted-platform recording was verified during this review.

For compliance, reserve Clip 16 for genuine app operation on real Fire TV or an accepted Fire TV/Vega simulator; generic Android TV and generated composites cannot replace it. Obtain rights for people, music, footage and marks. Publish the English final video publicly on YouTube or Vimeo, with an accessible repository, license, setup instructions and product feedback. [Official rules, checked October 18, 2026](https://amazonappdev2026.devpost.com/rules). Balance technical implementation, design, potential impact and originality. [Official hackathon overview and judging criteria](https://amazonappdev2026.devpost.com/). Do not imply mini-challenge eligibility is established by this film alone.

Eighteen source clips total 180 seconds; that is not the submission cut. Remove 0.15–0.50 seconds of silent boundary holds per clip, never spoken qualifications or genuine evidence, to export approximately 2:54, within 2:50–2:58. Verify actual duration below 180 seconds including titles and final black. Matched cuts and audio bridges must fit inside that total, without extra transition padding. Assembly positions below refer to the untrimmed source timeline.

## 2. 18 CLIP-WISE PROMPTS

### Clip 01 — The question at home | assembly 00:00–00:10

**Prompt:** Generate exactly 10 seconds in the locked living room. Establish one adult woman, 32, medium-brown skin, black low ponytail, white workout top, charcoal leggings and white shoes beside the sage mat. Warm camera-left daylight, forest/lime palette, documentary realism. This is an illustrative customer situation, not recorded app operation.

**Upload:** P/docs/preview-tv-layout.png. No previous frame exists. Export the approved first frame as F/continuity/scene-lock.png and narrator sample as F/audio/narrator-lock.wav for subsequent clips.

**Start frame:** A 35-mm doorway-wide view shows woman, mat, sofa and TV. Show only the supplied UI on the television, not a generic workout video.

**Timeline:** 0.0–2.0: dolly into the room as she studies the TV. 2.0–5.0: she looks down at her stance, uncertain, without squatting. 5.0–8.0: she reaches toward the remote; editor title outside the TV: “A clearer home-workout experience?” 8.0–10.0: settle behind her right shoulder, remote at waist height, TV corners clear.

**Voice-over:** “Home workouts can leave you guessing. VisionFit Live explores a clearer fitness experience designed for Amazon Fire TV.”

**Screen treatment:** Preserve the complete uploaded PNG, with “Concept scene · Browser preview” outside the TV. If AI cannot preserve it, generate a flat #101010 screen; planar-track and corner-pin the original in the editor. Never animate its zero count or invent controls.

**End frame:** Hold the over-shoulder remote composition. Export F/continuity/clip-01-last.png for Clip 02.

### Clip 02 — Meet the studio | assembly 00:10–00:20

**Prompt:** Generate exactly 10 seconds with the identical adult woman, low ponytail, white top, charcoal leggings, white shoes, same room and afternoon light. Continue a restrained 35-mm dolly. Establish the product's Fire TV purpose without implying it is operating on this generated television.

**Upload:** F/continuity/clip-01-last.png as the start reference; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png.

**Start frame:** Match clip-01-last.png exactly: remote at waist height, right-shoulder view, TV unobstructed.

**Timeline:** 0.0–2.0: continue the forward dolly. 2.0–5.0: rack focus from remote to TV bezel; her thumb rests, without a fabricated response. 5.0–8.0: editor adds “VisionFit Live” and “Designed for Amazon Fire TV” outside the TV. 8.0–10.0: stop near-front to the TV, with a small shoulder edge still visible.

**Voice-over:** “Meet VisionFit Live: a living-room fitness prototype designed around the big screen and remote control.”

**Screen treatment:** Composite only the genuine browser screenshot, static, fully fitted and with its existing badges. If preservation fails, use a flat #101010 screen and editor corner-pin replacement. Keep “Concept scene · Browser preview” outside it. No invented launcher, logo or click result.

**End frame:** Hold the near-front TV and shoulder composition. Export F/continuity/clip-02-last.png for Clip 03.

### Clip 03 — Read the genuine interface | assembly 00:20–00:30

**Prompt:** Generate exactly 10 seconds with the same woman, clothes, room, daylight and narrator. Use a steady front-on 50-mm camera for readable UI. Show the actual interface, not a new dashboard.

**Upload:** F/continuity/clip-02-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png.

**Start frame:** Begin from clip-02-last.png without changing woman or TV location.

**Timeline:** 0.0–2.0: gently finish the push toward the television. 2.0–5.0: hold the full genuine screenshot, heading and pose stage visible. 5.0–8.0: editor adds small leaders outside the screenshot toward the rep target, time and knee-angle areas; change no image pixels. 8.0–10.0: drift toward Movement Source while retaining the complete TV in frame.

**Voice-over:** “The genuine interface brings session controls, a repetition target, time, and movement estimates into one readable view.”

**Screen treatment:** Insert P/docs/preview-tv-layout.png unchanged. Values are a static Demo preview, not live measurements. External label: “Browser preview · Static UI reference.” If AI cannot preserve the image, generate a clean flat screen and corner-pin the complete PNG in the editor. No added score, calories, voice assistant or exercise cards.

**End frame:** Full TV readable, Movement Source nearest the camera. Export F/continuity/clip-03-last.png for Clip 04.

### Clip 04 — Two sources, honestly separated | assembly 00:30–00:40

**Prompt:** Generate exactly 10 seconds with the same woman, wardrobe, room and afternoon light. Use an almost front-on 50-mm TV shot, her hand resting beside the remote. Explain source choice through editorial comparison, not a fabricated click-through.

**Upload:** F/continuity/clip-03-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png; P/artifacts/devpost-screenshots/03-camera-setup-idle-partial.png.

**Start frame:** Match clip-03-last.png and the source controls' location.

**Timeline:** 0.0–2.0: hold the Demo browser screenshot. 2.0–5.0: editor dissolves to the genuine partial Camera-idle screenshot, completely fitted and letterboxed if necessary. 5.0–8.0: hold with external caption “Camera mode idle · Person tracking unverified.” 8.0–10.0: ease the camera left to reveal her full-body standing position beside the mat.

**Voice-over:** “Demo uses simulated movement. Camera mode has a separate capture pipeline, but real-person tracking still needs validation.”

**Screen treatment:** Use both original PNGs without redrawing or repairing the partial image. The dissolve is editorial comparison, not successful camera initialization. Do not animate the preview or treat the seeded skeleton as detection. If preservation is uncertain, generate a flat #101010 screen and composite the originals in the editor.

**End frame:** Woman standing side-on to TV; Camera-idle screenshot static. Export F/continuity/clip-04-last.png for Clip 05.

### Clip 05 — One human movement | assembly 00:40–00:50

**Prompt:** Generate exactly 10 seconds with the same adult woman, white top, charcoal leggings, white shoes and warm living room. Use a waist-height 35-mm side-profile camera, whole body and mat visible. This is the film's only complete squat performance; do not repeat a squat montage later.

**Upload:** F/continuity/clip-04-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png; P/artifacts/devpost-screenshots/03-camera-setup-idle-partial.png for incoming screen continuity.

**Start frame:** Match clip-04-last.png, her stance and the TV position.

**Timeline:** 0.0–2.0: she steps onto the mat; editor transitions the TV back to the genuine Demo preview. 2.0–5.0: she lowers into one comfortable bodyweight squat. 5.0–8.0: she returns to standing at a controlled pace. 8.0–10.0: hold her side-on standing silhouette, with no second rep.

**Voice-over:** “The first exercise is bodyweight squats. This illustrative movement shows the intended experience, not verified camera tracking.”

**Screen treatment:** Keep the Demo screenshot static; never synchronize its skeleton or count to her movement. Add “Illustrative exercise · Tracking unverified” outside the TV. If UI preservation fails, generate a flat clean screen and corner-pin the complete original PNG in postproduction.

**End frame:** Standing woman, shoulder, hip, knee and ankle visible. Export F/continuity/clip-05-last.png for Clip 06.

### Clip 06 — What landmarks mean | assembly 00:50–01:00

**Prompt:** Generate exactly 10 seconds with the same standing woman, hairstyle, outfit and room. Use a slow 15-degree arc from her side toward a three-quarter view, without another squat. Introduce an explicitly illustrative landmark explanation outside the TV.

**Upload:** F/continuity/clip-05-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png. Editor-only references: P/src/components/PoseStage.tsx and P/src/engine/kinematics.ts; these are source files, not existing graphic assets.

**Start frame:** Match clip-05-last.png, preserving her standing pose and identity.

**Timeline:** 0.0–2.0: continue natural breathing. 2.0–5.0: editor adds four restrained lime points over shoulder, hip, knee and ankle on the cinematic woman. 5.0–8.0: connect the points, captioned “Illustrative landmarks · Not app output.” 8.0–10.0: fade the overlay, leaving a clean side view of her leg.

**Voice-over:** “Pose landmarks represent body positions. These illustrated points explain the idea; they are not measurements from this woman.”

**Screen treatment:** Keep the genuine Demo PNG unchanged on the TV, including its simulation badge. Never put the woman, illustrative dots or generated numbers inside the app. If necessary, generate a flat #101010 screen and composite the screenshot with editor planar tracking.

**End frame:** Clean standing side view, knee and ankle visible, overlay gone. Export F/continuity/clip-06-last.png for Clip 07.

### Clip 07 — How the counter is implemented | assembly 01:00–01:10

**Prompt:** Generate exactly 10 seconds in the same warm room, the same woman remaining upright in her white top, charcoal leggings and white shoes. Use a steady 50-mm hip-to-shoe detail, then tilt upward. No second squat. Explain implemented counting logic without claiming field accuracy.

**Upload:** F/continuity/clip-06-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png. Editor text reference: P/src/engine/kinematics.ts, SquatTracker.process.

**Start frame:** Preserve clip-06-last.png, then begin the controlled detail framing.

**Timeline:** 0.0–2.0: hold her standing leg position. 2.0–5.0: editor places a schematic beside her leg: “Standing calibration → Depth hold → Return.” 5.0–8.0: add “≤100° depth · ≥160° standing” and “Counting rules, not measured values.” 8.0–10.0: tilt back toward her relaxed upper body and television.

**Voice-over:** “The implemented squat counter uses standing calibration, movement thresholds, brief holds, and tracking-loss checks.”

**Screen treatment:** On any visible TV, composite the genuine static Demo screenshot with unchanged values. The schematic is outside the app; its angles are rules, never measured angles for this woman. If exact preservation fails, use a clean flat screen and corner-pin the original PNG afterward.

**End frame:** Upper-body three-quarter view, TV visible behind her, schematic faded. Export F/continuity/clip-07-last.png for Clip 08.

### Clip 08 — Progress that can be understood | assembly 01:10–01:20

**Prompt:** Generate exactly 10 seconds with the same woman recovering calmly, same outfit, room and warm daylight. Dolly from her upper body toward an over-shoulder TV view. No further exercise performance; maintain the same narrator and continuous music.

**Upload:** F/continuity/clip-07-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png.

**Start frame:** Match clip-07-last.png before starting the dolly.

**Timeline:** 0.0–2.0: she releases her shoulders and looks toward the TV. 2.0–5.0: frame the genuine rep target, time and pose stage together. 5.0–8.0: editor draws a subtle lime arc outside the TV, labelled “Progress visualisation · Illustration only”; no fabricated numbers. 8.0–10.0: the arc resolves into one small light point beside the console.

**Voice-over:** “Clear progress can make a session easier to follow. Demo progress is simulated; camera estimates still need real-person testing.”

**Screen treatment:** Keep the uploaded PNG static. Do not advance its time, confidence, reps or progress. If AI cannot preserve it, generate a flat #101010 rectangle and composite the complete original in post. Keep “Concept scene · Browser preview” outside the screen. The external arc is editorial illustration, not a product feature.

**End frame:** Over-shoulder TV view, one editorial light point beside the console. Export F/continuity/clip-08-last.png for Clip 09.

### Clip 09 — Computer vision, locally | assembly 01:20–01:30

**Prompt:** Generate exactly 10 seconds with the identical woman, clothes, room and lighting. Move a 50-mm camera slowly toward the console as she remains in the background. Use a small editorial diagram, not an invented app dashboard or active webcam indicator.

**Upload:** F/continuity/clip-08-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png. Editor sources: P/src/pose/pipeline.ts, P/src/pose/pose.worker.ts and P/public/models/manifest.json.

**Start frame:** Match clip-08-last.png and its light point. Do not invent physical webcam hardware or a working capture indicator.

**Timeline:** 0.0–2.0: the light point becomes an editorial frame outline beside the console. 2.0–5.0: editor reveals “Camera frames → MediaPipe Lite → Landmarks.” 5.0–8.0: add “Local WASM worker · One frame in flight,” with a fine conceptual connection. 8.0–10.0: settle the diagram into three aligned blocks beside the TV for the architecture explanation.

**Voice-over:** “Camera code sends captured frames to a local MediaPipe worker. That pipeline exists; real-person performance remains unverified.”

**Screen treatment:** The TV shows only the genuine static browser screenshot. All graphics stay outside it, labelled “Implementation diagram.” If preservation fails, generate a clean flat screen and planar-track the PNG in post. No fake live video, detection results or frame-rate claims.

**End frame:** Three editorial blocks beside the genuine TV insert. Export F/continuity/clip-09-last.png for Clip 10.

### Clip 10 — The verified software architecture | assembly 01:30–01:40

**Prompt:** Generate exactly 10 seconds with the identical woman, wardrobe and living room. Slowly pull back from the console to a medium-wide 35-mm composition. Explain inspected software architecture through editorial annotations, not additional application screens.

**Upload:** F/continuity/clip-09-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png. Editor sources: P/src/App.tsx; P/mobile/App.tsx; P/mobile/android/app/src/main/java/com/visionfit/live/VisionFitSurfaceManager.kt.

**Start frame:** Match clip-09-last.png, including its three-block diagram.

**Timeline:** 0.0–2.0: hold the room and diagram. 2.0–5.0: editor changes the external captions to “React + TypeScript,” “Trusted Android WebView,” and “React Native TV shell.” 5.0–8.0: add a two-way native-bridge/remote-input line and “Implemented architecture.” 8.0–10.0: fade the diagram as the camera settles front-on to the TV for evidence.

**Voice-over:** “React and TypeScript render the interface inside a trusted Android WebView, hosted by a React Native TV shell.”

**Screen treatment:** Preserve the uploaded browser UI exactly on the TV. No imaginary source code or architecture controls inside the app. If preservation is uncertain, generate the flat neutral TV and corner-pin the complete original PNG in post, retaining BROWSER PREVIEW.

**End frame:** Front-on TV, corners clear, no diagram. Export F/continuity/clip-10-last.png for Clip 11.

### Clip 11 — Genuine launch evidence, bounded claims | assembly 01:40–01:50

**Prompt:** Generate exactly 10 seconds continuing the same film, woman, room, lighting and narrator. Keep the TV front-on and camera nearly locked. The real insert is Android TV emulator evidence, not a Fire TV device demonstration.

**Upload:** F/continuity/clip-10-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Editor evidence: that directory's observation.json and P/docs/DEVICE_TESTING.md.

**Start frame:** Match clip-10-last.png exactly.

**Timeline:** 0.0–2.0: hold the room and browser insert. 2.0–5.0: editor inserts unaltered screen-29s.png, labelled “Recorded Android TV API 36 · Demo idle.” 5.0–8.0: hold it readable with external caption “Observed ~+5 to +29 s · Intermittent blank/crash/ANR issues unresolved.” 8.0–10.0: widen slightly to include the woman's remote hand.

**Voice-over:** “A recorded cold-start run showed the interface. Intermittent blank screens, a renderer crash, and a later ANR remain unresolved.”

**Screen treatment:** Insert the PNG directly in the editor; do not animate it into a session. Its FIRE OS badge is app text, not proof of Fire TV hardware. Use a flat-screen plate and exact editor composite if generation cannot preserve it. Never remove or falsify badges.

**End frame:** Genuine idle emulator screenshot on TV, remote hand visible. Export F/continuity/clip-11-last.png for Clip 12.

### Clip 12 — Demo and pause/resume evidence | assembly 01:50–02:00

**Prompt:** Generate exactly 10 seconds in the same living room, identical woman and clothes. Use a close over-shoulder 50-mm view of remote and TV. Distinguish recorded QA results from newly captured app footage; never synthesize interaction.

**Upload:** F/continuity/clip-11-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Editor evidence: P/docs/DEVICE_TESTING.md and T/VisionFit-Step19-history-scrolled.json. Optional future actual recording: F/evidence/12-demo-pause-resume.mp4, not verified to exist.

**Start frame:** Match clip-11-last.png and remote-hand position.

**Timeline:** 0.0–2.0: hold the genuine idle screenshot. 2.0–5.0: insert actual Demo playback/pause from the future recording if available; otherwise retain the PNG and add “Recorded QA: pause/resume passed.” 5.0–8.0: show actual resumed footage only if captured; otherwise add “Recorded QA: 12/12 simulated reps.” 8.0–10.0: return to the idle PNG while she lowers the remote.

**Voice-over:** “Recorded emulator checks passed Demo pause and resume, completing twelve simulated reps. These were not real-person measurements.”

**Screen treatment:** Obtain missing playback later from the actual app, preserving SIMULATED DEMO. Never use the corrupted Step 19 active PNG or make a static image respond to her remote. Generate clean flat TV plates and insert original images/recordings in the editor, without AI transformation.

**End frame:** Remote lowered, genuine idle emulator PNG unchanged. Export F/continuity/clip-12-last.png for Clip 13.

### Clip 13 — Summary and saved progress | assembly 02:00–02:10

**Prompt:** Generate exactly 10 seconds with the same woman beside the mat near the sofa, unchanged workout clothes and afternoon light. Use a gentle lateral dolly from remote toward TV. Explain implemented summaries and History through genuine captures or an explicitly documentary fallback.

**Upload:** F/continuity/clip-12-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Editor references: T/VisionFit-Step19-history-scrolled.json, P/src/App.tsx and P/src/services/storage.ts. Optional future captures: F/evidence/13-demo-summary.png and F/evidence/13-demo-history.png; neither is claimed to exist.

**Start frame:** Match clip-12-last.png, then begin the lateral move without relocating the woman.

**Timeline:** 0.0–2.0: hold room and genuine idle insert. 2.0–5.0: insert a future genuine Demo summary if available; otherwise keep idle UI and add “Implemented: offline summary.” 5.0–8.0: insert genuine History if captured; otherwise add “Recorded History: 12/12 · Simulated demo · Offline” outside the TV. 8.0–10.0: restore idle PNG as she rests the remote on the console.

**Voice-over:** “Local summaries and saved History are implemented. Recorded History contains a completed simulated session with offline feedback.”

**Screen treatment:** No fabricated summary layout, coaching text or scores. JSON is evidence, not a screenshot. Inspected Step 19 History PNGs are unusable. Use clean flat-screen plates and exact editor inserts; label Demo results explicitly. Never represent offline feedback as Bedrock output.

**End frame:** Remote on console, woman relaxed beside mat, genuine idle TV. Export F/continuity/clip-13-last.png for Clip 14.

### Clip 14 — Privacy as an implementation choice | assembly 02:10–02:20

**Prompt:** Generate exactly 10 seconds with the same woman, clothes, room, light and soundtrack. Use a slow 35-mm arc from console to her side, keeping TV corners clear. Convey privacy through understated editorial graphics, not fabricated settings or permission screens.

**Upload:** F/continuity/clip-13-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Editor-only sources: P/src/pose/pipeline.ts, P/src/hooks/useWorkout.ts, P/src/services/storage.ts and P/mobile/App.tsx.

**Start frame:** Match clip-13-last.png, including the remote on the console.

**Timeline:** 0.0–2.0: hold the natural room. 2.0–5.0: editor adds “Camera frames stay local” beside TV, labelled “Implementation design.” 5.0–8.0: add “Pause stops capture” and “Cloud coaching: explicit opt-in”; no successful network animation. 8.0–10.0: captions reduce to one small outline beside the TV, ready for the cloud-path diagram.

**Voice-over:** “The code keeps camera frames local, stops capture on pause, and makes optional cloud coaching an explicit user choice.”

**Screen treatment:** Keep the genuine idle screenshot unchanged. Do not invent a privacy-toggle interaction, permission grant or packet-capture proof. If AI cannot preserve the image, use a flat #101010 screen and editor corner-pin replacement, with “Recorded Android TV emulator UI” outside the screen.

**End frame:** Small editorial outline beside TV, same relaxed woman and remote placement. Export F/continuity/clip-14-last.png for Clip 15.

### Clip 15 — AWS path: implemented, not live | assembly 02:20–02:30

**Prompt:** Generate exactly 10 seconds continuing the same room, woman, clothes, soft light and narrator. Hold a stable front-three-quarter 50-mm TV angle. Present the existing optional cloud code as an unconfigured path, not working AI coaching.

**Upload:** F/continuity/clip-14-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Editor-only sources: P/mobile/src/aws-credentials.ts, P/mobile/src/coaching.ts, P/docs/AWS_COACHING.md and P/infra/cognito-bedrock.yaml. Never upload credentials, account details or tokens.

**Start frame:** Match clip-14-last.png and its editorial outline.

**Timeline:** 0.0–2.0: expand the outline outside TV into a small diagram. 2.0–5.0: editor labels it “Cognito classic → STS temporary credentials → Bedrock.” 5.0–8.0: dashed connectors and “Implemented · Not configured · No live call verified”; add “Aggregate metrics only.” 8.0–10.0: fade the diagram and settle front-on to TV for platform evidence.

**Voice-over:** “The optional Bedrock path uses Cognito and temporary STS credentials. Configuration is empty, and live coaching remains unverified.”

**Screen treatment:** Preserve the genuine idle PNG. No invented Bedrock response, selected Claude model, successful AWS badge or cloud-written summary. Use a clean flat-screen plate and exact editor replacement if needed. This sequence does not establish AWS Builder qualification or deployment.

**End frame:** Front-on TV, no cloud graphics, woman at left edge. Export F/continuity/clip-15-last.png for Clip 16.

### Clip 16 — Required target-platform proof | assembly 02:30–02:40

**Prompt:** Generate exactly 10 seconds with the same room, woman, wardrobe, light and narrator. Use a locked front-on TV plate. Reserve the middle six seconds for genuine target-platform evidence, never an AI recreation or browser composite described as device footage.

**Upload:** F/continuity/clip-15-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png. Required future editor-only footage: F/evidence/16-fire-tv-or-accepted-simulator.mp4. It is missing from verified assets; record on the supported target, not generic Android TV. Never pass it through a generative transform.

**Start frame:** Match clip-15-last.png precisely.

**Timeline:** 0.0–2.0: hold room and genuine emulator screenshot. 2.0–5.0: editor cuts to unaltered target footage showing launch and identifiable platform context. 5.0–8.0: continue the real recording through D-pad focus movement and Select. 8.0–10.0: return to the same room and emulator PNG. If target footage is unavailable, retain the static PNG throughout, with “Target-platform evidence pending”; do not fake launch or navigation.

**Voice-over:** “Fire TV hardware and Vega compatibility remain unverified. Genuine target-platform footage is still required before this submission is complete.”

**Screen treatment:** Real evidence must show Fire TV or an accepted Fire TV/Vega simulator. This Android project has no Vega port. Generated TV shots use the exact genuine PNG via flat-screen/editor compositing and cannot count as platform evidence. Without the real insert, keep this as an honest draft, not a compliant finished demonstration. If new testing changes a claim, update narration only to match its documented result.

**End frame:** Locked living-room TV, same woman position. Export F/continuity/clip-16-last.png for Clip 17.

### Clip 17 — The next improvements | assembly 02:40–02:50

**Prompt:** Generate exactly 10 seconds with the identical woman, clothes, furniture, light, palette, voice and music. Slowly pull back on a 35-mm lens. She straightens the mat edge with her foot, then stands relaxed; no repeated squat, new hardware or active camera demonstration.

**Upload:** F/continuity/clip-16-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png; T/VisionFit-Step24-Retest-20261017-145126/screen-29s.png for the incoming screen. Editor roadmap sources: P/docs/DEVICE_TESTING.md and P/docs/AWS_COACHING.md.

**Start frame:** Match clip-16-last.png without relocating woman, TV or furniture.

**Timeline:** 0.0–2.0: widen as she straightens the mat edge. 2.0–5.0: editor adds “Next: renderer reliability + real-person validation.” 5.0–8.0: add “Target-device camera testing + AWS setup,” labelled “Planned validation.” 8.0–10.0: she stands beside the mat while editor dissolves the TV back to the primary browser screenshot.

**Voice-over:** “Next: improve renderer reliability, validate real-person counting, test Fire TV cameras, and complete AWS setup before any live coaching claim.”

**Screen treatment:** Preserve both originals during the editorial transition. No new exercise menu, completed cloud setup, success checkmarks or Appstore badges. If preservation fails, generate a flat neutral TV and corner-pin the complete original images in postproduction.

**End frame:** Balanced wide room, woman beside mat, genuine browser screenshot on TV. Export F/continuity/clip-17-last.png for Clip 18.

### Clip 18 — A credible Fire TV vision | assembly 02:50–03:00 before trimming

**Prompt:** Generate the final exactly 10 seconds with the same woman, outfit, room, furniture and warm light. A stable 35-mm pullback echoes Clip 1, now with her relaxed about the project's direction. This emotional resolution does not imply successful personal tracking.

**Upload:** F/continuity/clip-17-last.png; F/continuity/scene-lock.png; F/audio/narrator-lock.wav; P/docs/preview-tv-layout.png. Optional editor artwork reference: P/mobile/android/app/src/main/res/drawable-nodpi/visionfit_banner.png, an existing app banner, not a certification mark.

**Start frame:** Match clip-17-last.png exactly, original browser UI still on TV.

**Timeline:** 0.0–2.0: continue the gentle pullback. 2.0–5.0: hold woman, mat and room; editor title “VisionFit Live.” 5.0–8.0: add “Designed for Amazon Fire TV” and “Your movement, understood.” 8.0–10.0: hold, then fade room and full screen insert together. Before fading, keep “Prototype · Camera, cloud and target-device validation pending” readable outside TV.

**Voice-over:** “VisionFit Live. Your movement, understood. A privacy-minded fitness prototype designed for Amazon Fire TV, with more validation ahead.”

**Screen treatment:** Preserve the supplied PNG throughout the hold. If needed, generate a flat #101010 screen and composite the original in post. No Amazon logo, endorsement, verified-compatibility claim, fabricated repository publication or release badge. Continue the same music into one gentle ending.

**End frame:** Export F/continuity/clip-18-last.png as the final fade frame. Trim silent holds across all eighteen clips to reach 2:50–2:58, preserving qualifications and required real platform evidence. Do not submit the untrimmed 180-second assembly.
