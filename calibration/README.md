# Per-effect reference calibration
All 770 IDs are initially reference_required. A passing renderer smoke test is not a CapCut match.

## Reference package
For each preset, record the CapCut effect name, app version, platform, exact settings, duration, resolution, FPS, color space, and matching source and reference SHA-256 hashes. Use media you own or have permission to use. Do not commit private footage; commit only permitted reports. Render the same source with the Gold VFX commit under review. Keep the reference version explicit: CapCut effects may vary by app version or platform.

## Evaluation
For static/color effects use controlled color charts and multiple scenes; for animated effects compare multiple aligned frames across the entire duration, movement and timing, not one frame. For random particles compare distributions and perceived behavior rather than exact random coordinates. For tracking use annotated motion, occlusion, edge quality and drift; for audio use aligned decoded signals, frequency/dynamics and listening checks. Generative AI needs a real model, temporal consistency and human quality review. Pixel metrics (MAE/RMSE/PSNR) support visual review but are not percentages of perceptual accuracy. Define numerical acceptance criteria per check before testing and document them in each report. Never mark a preset verified solely from a smoke test or a subjective estimate.

## Evidence and gate
For each passed check, put a JSON report in calibration/reports/ containing effectId, engineCommit, sourceSha256, referenceSha256, check, result, acceptanceCriteria and measurements. Record its relative path and SHA-256 in the registry evidence list: {check,result,report,sha256}. For verification also fill reference and review fields required by the validator. The review must be based on actual results; schema checks do not establish authenticity or perceptual quality by themselves.
Run `python3 tools/check_calibration.py` to validate the inventory. Run `python3 tools/check_calibration.py --release` for the all-770 release gate. This gate remains blocked until every preset has reviewed passing evidence; this is a proposed quality standard, not a claim of pixel-identical output. Development CI is separate from this gate. No automatic production deployment is configured here.
