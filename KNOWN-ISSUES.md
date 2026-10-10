# Known Issues

Disposition of every finding from the `/multi-ai-framework` review pass
(Codex on code correctness, Antigravity on 3D composition/presenter UX).
Every finding below was independently verified against the running page
or the actual code before being acted on — see `TESTING.md`. Full raw
reports: `docs/superpowers/plans/2026-10-10-vigilens-3d-dummy-review-codex.md`
and `-review-antigravity.md`.

## Codex findings

| # | Finding | Verified? | Outcome |
|---|---|---|---|
| 1 | Clicking a component label's caption got overwritten on the very next animation frame by the per-frame step-caption sync | Confirmed by reading `js/main.js`'s `animate()` | **Fixed** — caption now only re-syncs when `stateMachine`'s index actually changes, not every frame |
| 2 | Turning off the alert didn't cancel an already-scheduled beep burst — up to ~1.8s of residual audio after reset | Confirmed via `playBurst()`'s absolute-time oscillator scheduling in `js/audio.js` | **Fixed** — active oscillators are now tracked and stopped immediately in `setLooping(false)` |
| 3 | No `dispose()` path to clear timers if a state-machine/audio instance were discarded and replaced | Confirmed this doesn't happen in the current one-time `main.js` init flow | **No change needed** — correctly scoped as a future concern, not a present bug; noted in `FUTURE-WORK.md` if scene reinitialization is ever added |
| 4–7 | Bluetooth beam math, timer cleanup during normal use, Three.js r160 API usage, classic-script namespace/load order | Codex reviewed and found no issue in all four | No action needed |

## Antigravity findings

**Fixed** (high-priority, verified against real measurements before and after):

| # | Finding | Verification | Fix |
|---|---|---|---|
| 3 | Temple module extended sideways (+X, like a wing) instead of backward (-Z, hugging the head) | Confirmed by reading the `BoxGeometry` args in `js/device.js`; re-confirmed visually from a 3/4 angle after the fix | Swapped box dimensions and repositioned along -Z |
| 4 | Left temple arm was missing entirely — asymmetric "half-glasses" look | Confirmed by reading `js/device.js` — only a right-side `temple` mesh existed | Added a slender `leftTemple` bar |
| 5 | Solid opaque rim boxes fully occluded the lens and the eyelid behind it — Step 3's eye-closure state was invisible | Confirmed geometrically (rim box larger than lens, same position) and visually (no pixel difference between open/closed screenshots before the fix) | Rims rebuilt as hollow 4-bar frames; eye area now visibly changes between open/closed states |
| 6 | Control bar wrapped into 2 uneven rows at 1366×768 and 1280×800 (common presenter laptop resolutions) | Confirmed via `getBoundingClientRect()` — 2 distinct row Y-positions at both sizes | `flex-wrap: nowrap` + smaller button padding/font forces one row at all tested sizes (1280×800 through 1920×1080) |
| 10 | Component labels overlapped — "Vibration motor" sat 12.3px into "ESP32 controller + battery temple" | Confirmed via `getBoundingClientRect()` matching the reviewer's exact numbers | Increased per-label vertical stagger from 22px to 32px (a chip renders at ~28px tall; 22px was not enough) |
| 7 | No visual hierarchy on "Next step" vs. other buttons — easy to misclick Reset mid-pitch | Accepted as correct on inspection (all 6 buttons were visually identical) | Gave `#btnNext` a cyan accent style while fixing the control bar anyway (low-cost, same CSS pass) |

**Deferred to `FUTURE-WORK.md`** (real suggestions, not defects — judged out of scope for this build pass):

- Torso capsule reads as a stylized "bowling pin" rather than an anatomical bust, and the neck is an abrupt cylinder seam (findings #1–2). This is a deliberate simplicity trade-off from the design spec, not a bug — the spec explicitly asked for a stylized, not anatomically accurate, dummy. Worth revisiting only if there's time for a sculpted mesh pass.
- No step-progress indicator, no leader lines connecting labels to anchors, no occlusion culling on labels when orbited behind the head, no "close/return to step" affordance on a clicked label, no visible timer countdown in step 3, no visible vibration ripple effect in step 4, no keyboard shortcuts, no idle "booth attract loop" (findings #8, #11–20 besides #7). All real, concrete UX ideas — listed individually in `FUTURE-WORK.md` rather than silently dropped, but not fixed in this pass: they're polish, not correctness or demo-blocking defects, and the build was already at a presentable state after the high-priority fixes above.
- Caption box can visually collide with the mannequin's head if the camera is panned to an extreme angle (finding #9) — not reproduced in the default or any tested preset camera angle; noted as a real edge case a presenter could hit by over-rotating, not fixed.

## Not from either review — self-found during the build

- The Bluetooth beam mesh existed and toggled `.visible` correctly, but nothing ever positioned or oriented it between the temple and the phone until a fix during the Task 9 test-writing pass. Caught by writing the end-to-end screenshot checks, not by either delegate review — worth noting since it shows the local Playwright pass and the delegate review pass catch different classes of bug.
