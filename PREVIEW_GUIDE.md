# Gold VFX Studio V2 — 770 original CapCut-inspired presets

This is a **browser-based preview and developer library**, not a complete video editor, a CapCut project, or an official CapCut asset export. It extends the prior 220-preset pack. Presets are individual JSON definitions referencing shared renderers; many are parameter variations of the same underlying effect. The LUTs are original creative approximations for normalized Rec.709-like RGB input, not calibrated camera-log conversion LUTs.

## Start

Extract the entire archive. In the extracted Gold_VFX_Studio_V2 directory, run:

```sh
python -m http.server 8000
```

Open http://localhost:8000 in a modern browser. Alternatively, serve the folder on a static web host. Opening index.html directly may work for visual presets but automatic LUT loading is subject to browser file-origin restrictions; use the manual .cube picker if needed. On a phone, use a hosted URL or a computer's local server on the same network (do not expose the server publicly). The preview is responsive.

Upload a source image/video, select an effect category and preset, and adjust controls. Use the second source and progress slider for transitions (auto mode loops the transition). Enter custom text for text effects. For audio, select an audio preset, upload audio/video and press Preview audio effect; re-apply after adjusting intensity. The audio preview is separate from the visual timeline. Save adjusted JSON definitions as needed. One visual VFX plus a LUT can be previewed at a time.

## Contents

| Category | Presets |
|---|---:|
| Color LUTs | 100 |
| Particle & Environmental | 120 |
| Camera | 30 |
| Motion | 30 |
| Glitch | 30 |
| Distortion | 30 |
| Blur & Focus | 20 |
| Transitions | 100 |
| Body | 40 |
| Face | 30 |
| Text | 50 |
| Text animations | 50 |
| AI | 30 (20 tracking-based, 10 external-model templates) |
| Audio | 30 |
| 3D | 30 |
| Animations | 50 |
| Total | 770 |

### Readiness

- 100 LUTs: .cube 3D lookup tables with 33^3 RGB entries each.
- 570 local VFX/audio presets: shared procedural Canvas 2D / Web Audio renderers. Includes the original 120 VFX. Motion trails, 3D, datamosh, glass, etc. are stylized approximations, not actual 3D meshes, optical-flow or codec simulations. Some variants differ mainly by color, speed, size or direction, and some variants can look similar. Text styles are rendered text, not font assets.
- 90 body/face/tracking AI presets: illustrative coordinate overlays work without models; optional MediaPipe landmark tracking can attach them to a detected body or face. The outline/clone effects are landmark shapes/region copies, not segmentation or precise cutouts. If detection fails, the preview uses illustrative default landmarks. The app does not infer identity or swap faces.
- 10 external AI templates: AI Anime Transfer, Oil Painting, Watercolor, Background Replacement, Subject Removal, Face Swap, Video Generation, Relight, Super Resolution and Frame Interpolation. These are **not runnable AI models**. They specify intended operation/input/output and need a compatible model, preprocessing, inference and compositing integration. No provider or API key is configured. The UI marks them as model templates and does not pretend to render AI results.

Optional tracking: select a face/body/AI tracking preset and click Enable optional AI tracking. This downloads pinned MediaPipe Tasks Vision 0.10.14, WASM and one Google-hosted model. Inference uses the local source canvas. No media upload is coded. Model downloads need internet; the rest of the preview requires no external libraries. Tracking model downloads and inference were not tested in this environment; availability/performance vary by device. See https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker and https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker for model docs.

## Developer integration

- `catalog.json`: unified catalog with unique IDs and relative paths. `catalog.js` exposes the arrays for a no-build browser preview.
- `LUTs/`: original 100 .cube files; `lut.js` exposes `CubeLUT.parse(text)` and `CubeLUT.apply(imageData, lut, strength)`.
- `VFX/`: 670 JSON definitions grouped by category. `status` distinguishes local previews, optional tracking and external model requirements.
- `engine.js`: existing procedural particle/environment renderer.
- `advanced.js`: `AdvancedFX.render(ctx, preset, seconds, sourceCanvas, {second, progress, text, landmarks, state})`. Draw the source to the destination canvas before invoking the renderer. Pass a persistent per-effect `state` object, and reset it when switching presets. `progress` ranges from 0 to 1, or null for animation. Face landmarks are normalized MediaPipe face points; body landmarks are normalized pose points. Visual output is drawn directly to a Canvas 2D context.
- `audio.js`: `AudioFX.play(file, preset)` and `AudioFX.stop()`. Processes audio locally with Web Audio.
- `tracking.js`: `TrackingFX.enable('face'|'body')`, `TrackingFX.detect(canvas, kind, performance.now())`, `TrackingFX.ready(kind)`.
- `index.html`: mobile-responsive single-effect preview. `test_results.json`: browser smoke-test results.

Settings are common sliders (intensity, speed, density, size, opacity, glow, color). Not every setting applies to every effect; e.g. text or transition density has no effect, and audio uses only mode, variant and intensity where relevant. This library does not contain individual rendered MP4 overlays, standalone GLSL shaders, a timeline editor, video export, batch rendering, production tracking validation or official CapCut presets. JSON presets need the supplied engine or an equivalent port; only compatible .cube LUTs are standalone color files.

## Validation

All 770 catalog IDs and file paths checked. 630 visual presets (including manual tracking fallback) and 30 audio presets passed browser smoke tests, using synthetic inputs at one sample time/progress; no exceptions in the inline Chromium test. This is not a frame-by-frame visual or sound quality review. Local file/HTTP navigation was restricted in the test environment, so browser code was tested as an inline page. External models were not exercised.
