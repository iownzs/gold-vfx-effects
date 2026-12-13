# Gold VFX Studio V2

Independent CapCut-inspired downloadable effects for video editing apps.

**Status:** Repository setup in progress. The original 770-preset archive has not yet been imported; hosting is not live.

## Effect inventory

| Category | Count |
|---|---:|
| Color LUTs | 100 |
| Particle & environmental | 120 |
| Camera | 30 |
| Motion | 30 |
| Glitch | 30 |
| Distortion | 30 |
| Blur & focus | 20 |
| Transitions | 100 |
| Body | 40 |
| Face | 30 |
| Text | 50 |
| Text animations | 50 |
| AI | 30 |
| Audio | 30 |
| 3D | 30 |
| Animation | 50 |
| Total | 770 |

## Structure

- LUTs/ — original 33³ CUBE files
- VFX/ — original JSON presets grouped by category
- catalog.json — original renderer catalog
- manifest.json — downloadable asset index
- version.json — update metadata
- checksums.json — SHA-256 integrity
- sdk/ — download and offline caching
- index.html and renderer scripts — browser preview

Original asset paths are retained for renderer compatibility.

## Integration

Fetch the published manifest, select a preset, download its asset, verify SHA-256, save locally and apply with the compatible renderer. Bundle the engine with the app; do not execute arbitrary downloaded code.

Planned hosting: https://iownzs.github.io/gold-vfx-effects/ (not yet active or verified).

For local preview, extract the original archive and run `python -m http.server 8000`, then visit http://localhost:8000.

## Limitations

These are custom procedural effects, not official CapCut assets. LUTs alter color only. Tracking effects require dependencies. Ten advanced AI presets are integration templates requiring external models or services. Final video export and timeline editing are not included.

## License

No public reuse license has been selected; the owner must approve licensing separately.
