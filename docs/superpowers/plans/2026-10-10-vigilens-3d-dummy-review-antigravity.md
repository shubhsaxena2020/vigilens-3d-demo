# VigiLens 3D Demo Composition & Presenter UX Review

**Date:** 2026-10-10  
**Evaluator:** Antigravity (Spatial Computing, 3D Scene Composition & Presenter-Facing UX Specialist)  
**Target:** `C:\Users\shubh\Projects\VigiLens-3D-Demo\index.html`  
**Inspected Source Files:** `js/scene-setup.js`, `js/mannequin.js`, `js/device.js`, `js/labels.js`, `js/state-machine.js`, `js/main.js`, `css/style.css`  
**Test Artifacts Inspected:** `test-artifacts/review/*.png`, `test-artifacts/angles/*.png`, `test-artifacts/zoom-states/*.png` across 1920x1080, 1440x900, 1366x768, and 1280x800 viewports, plus multi-angle OrbitControls captures (front, 45° 3/4 right, 90° right profile, -90° left profile, top-down tilt).

---

## Executive Summary

The VigiLens 3D demo provides a solid Three.js r160 foundation with zero external CDN dependencies, running reliably on local `file://`. However, in its current state as a live Tech Expo judge demonstration, **three major spatial/visual flaws** severely compromise its effectiveness on stage:
1. **The dummy looks like an unarticulated bowling pin / pill bottle**, the glasses are completely missing the left temple arm, and the right temple module extends 90° sideways like an airplane wing rather than hugging the side of the head.
2. **The eyelids are completely hidden behind solid opaque box rims**; when Step 3 triggers the closed-eye state, nothing visibly changes on the dummy's face.
3. **The 3D component labels collide and overlap by ~12px vertically**, rendering key chips unreadable and covering the face, while the control bar breaks into an unbalanced two-row layout on standard 1366x768 / 1280x800 presentation laptops.

Below are the detailed findings and concrete observations organized across the four review areas.

---

## 1. Mannequin and Glasses Proportions: "White Dummy" vs. Broken / Toy-Like

1. **Torso Capsule Produces an Uncanny "Bowling Pin" / "Pill Bottle" Silhouette**  
   - *Observation & Geometry (`js/mannequin.js:8-10`):*  
     The torso is created with `new THREE.CapsuleGeometry(0.22, 0.4, 8, 16)` and scaled by `(1.15, 1, 0.7)` at `position (0, 0.42, 0)`. Because a capsule geometry terminates in perfect hemispherical caps, the top of the torso has no clavicle, shoulder line, or chest taper. In screenshots `01-front-default.png` and `02-angle-three-quarters-right.png`, the mannequin reads as a vertical pharmaceutical pill or a bowling pin rather than a retail dummy bust. At a depth scale of `0.7`, rotating the camera to a 3/4 or profile view (`03-side-profile-right.png`) reveals an unnaturally flat torso (depth ~0.308m) supporting an unanchored head.
   - *Recommendation:* Replace the capsule geometry with a stylized, faceted or tapered bust (e.g. a truncated cone or swept loft with defined shoulders ~0.46m across, tapering down to a clean circular pedestal base at `y = 0`).

2. **Neck Sits as an Abrupt Disconnected Chimney / Collar**  
   - *Observation & Geometry (`js/mannequin.js:14-16`):*  
     The neck is a standalone cylinder `new THREE.CylinderGeometry(0.075, 0.09, 0.16, 16)` positioned at `(0, 0.92, 0)`. In screenshots `01-front-default.png` and `task3-mannequin.png`, the neck connects to the torso capsule along a sharp circular seam with zero trapezius slope. It looks like an exhaust pipe inserted into a dome rather than an anatomical neck.
   - *Recommendation:* Add a tapered transition collar or blend the neck base into the shoulder plane to create a cohesive mannequin sculpture.

3. **Critical Geometry Defect: Temple Arm Extends Sideways Along X Instead of Backwards Along -Z**  
   - *Observation & Geometry (`js/device.js:36-37`, `03-side-profile-right.png`, `06-top-down-view.png`):*  
     In `js/device.js:36`, the temple is defined as `new THREE.BoxGeometry(0.22, 0.045, 0.05)` and placed at `position.set(0.22, 0, 0.0)`. In Three.js, `BoxGeometry(width, height, depth)` allocates width along the X axis. As a result, the 0.22m length spans horizontally along the face plane (from X = 0.11 to X = 0.33), sticking straight out to the right side of the head like a horizontal antenna! In side profile (`03-side-profile-right.png`), the temple does not run back over the ear at all; in top-down view (`06-top-down-view.png`), the glasses form a flat horizontal T-bar rather than a U-shape wrapping around the skull.
   - *Recommendation:* Swap the dimensions and orientation so the temple module spans along Z (`BoxGeometry(0.045, 0.045, 0.20)` positioned at `x = 0.11, y = 0, z = -0.09`), properly hugging the right temple backwards towards where the ear sits.

4. **Missing Left Temple Arm Creates an Asymmetric "Half-Glasses" Look**  
   - *Observation & Geometry (`js/device.js:16-25, 70`, `05-side-profile-left.png`):*  
     `js/device.js` constructs `leftLens` and `leftRim`, but never instantiates a left temple arm. In screenshot `05-side-profile-left.png` (when a judge or presenter orbits to the left side), the glasses terminate abruptly at the edge of the left eye rim with empty air where an arm should be. While the project concept art locates the bulky ESP32 battery module only on the *right* temple, standard safety glasses still possess a standard slender arm on the left side to stay on the face.
   - *Recommendation:* Add a slender left temple bar (`BoxGeometry(0.012, 0.015, 0.20)` at `x = -0.11, z = -0.09`) so the glasses look structurally sound from all 360° camera angles.

5. **Solid Opaque Rims Occlude the Eyelids (Closed-Eye State Is Completely Invisible)**  
   - *Observation & Geometry (`js/device.js:22-25`, `js/mannequin.js:32-42`, `step1-zoom.png` vs `step3-zoom.png`):*  
     The rims are solid box meshes (`BoxGeometry(0.115, 0.08, 0.015)`) rendered in opaque dark navy `frameMat` (`0x1c344a`). The semi-transparent lenses (`BoxGeometry(0.1, 0.07, 0.01)`) sit inside these boxes at the identical center position. Because the rims are solid blocks, they completely enclose the front of the eye zone. Behind them, at `z = 0.145`, sit the flesh-colored eyelids (`makeEyelid`). In our zoom comparison tests between Step 1 (eyes open) and Step 3 (eyes closed), **the eye area does not change by a single pixel**. The judges cannot see the eyelids close because the solid rim geometry covers them entirely.
   - *Recommendation:* Hollow out the frame rims (e.g. four border bars or an open bevel profile) and increase lens clarity/transmission (`transmission: 0.85, opacity: 0.22`) so the eyelids and eye area are clearly visible behind the safety glasses.

---

## 2. Control Bar Live Usability for Live Judge Presentations

6. **Flex-Wrap Breaks the Control Bar into an Asymmetrical Two-Row Layout on Presenter Laptops**  
   - *Observation & Measurement (`css/style.css:12-14`, Playwright layout tests):*  
     The control bar has `display: flex; gap: 9px; flex-wrap: wrap; justify-content: center`. The 6 buttons have computed widths of 157.6px (Play), 143.7px (Prev), 114.9px (Next), 89.6px (Reset), 124.2px (Labels), and 120.0px (Fullscreen). Combined with 5 gaps of 9px, the minimal single-line width is **795px**.  
     - At 1920x1080 (`1080p-full.png`): all 6 buttons fit on one line (`y = 1017px`).
     - At standard laptop 1366x768 (`768p-full.png`): `btnFullscreen` wraps to line 2 alone (`y = 705px`), leaving 5 buttons on top and 1 centered below.
     - At 1280x800 (`800p-full.png`): 4 buttons stay on row 1 (`y = 705px`), while 2 buttons wrap to row 2 (`y = 755px`).  
     On typical laptops used at expo booths, this wrapping shifts the control bar upwards, covering the mannequin's chest and looking unpolished.
   - *Recommendation:* Set `white-space: nowrap; flex-wrap: nowrap` on `.control-bar`, reduce button padding from `10px 16px` to `8px 12px`, and reduce font-size to `13px` so the bar is guaranteed to stay on a single horizontal row across all screen sizes.

7. **Lack of Visual Hierarchy on the Primary Progression Action ("Next Step")**  
   - *Observation (`css/style.css:13`, `index.html:16-22`):*  
     All 6 buttons share identical styling: background `#112a43`, border `#3b6684`, white text `#eaf5ff`. During a live pitch to judges, the presenter's most frequent action is clicking "Next step →" to advance the story. In the current layout, "Next step →" is visually indistinguishable from "⟲ Reset" and "← Previous step". A presenter glancing quickly at the trackpad can easily hit "Reset" or "Play Auto-Demo" by mistake.
   - *Recommendation:* Give "Next step →" a prominent accent style (e.g. background `#5ce1e6`, text `#07111f`, font-weight 800) and group secondary tools (Labels, Fullscreen, Reset) into a subtle muted pill group.

8. **Missing Step Progress Indicator (No Visual Feedback on State Progression)**  
   - *Observation (`index.html:12-22`, `main.js:38-43`):*  
     The original 2D source file (`main project file.html`) included a prominent `sceneProgress` bar showing progress from 16% to 100%. In the 3D demo, there is no progress bar, step counter (e.g., "Step 3 of 6"), or state-pip track. The presenter must read the small top caption title to confirm which step is active.
   - *Recommendation:* Add 6 small step dots or a thin cyan progress line immediately above the control bar, allowing judges to glance and understand the 6-step sequence at a glance.

9. **Top Caption Box Competes with Head Composition at Default Zoom**  
   - *Observation (`css/style.css:9`, `01-front-default.png`):*  
     The caption box sits at `top: 18px` with `max-width: 560px`. At default camera position `(0, 1.25, 2.1)` and target `(0, 0.95, 0)`, the dummy head is projected at screen Y ~280px. While there is vertical clearance at 1080p, tilting or panning the camera up immediately brings the mannequin head into collision with the caption card.

---

## 3. Clickable Component Labels: Legibility & Overlap Across All 6 States & Angles

10. **Direct Text Collisions Due to Hardcoded 22px Vertical Stagger vs. 28px Chip Height**  
    - *Observation & Measurement (`js/labels.js:29`, Playwright bounding rect test):*  
      `js/labels.js:29` calculates chip position as:  
      `el.style.top = `${(-vector.y * 0.5 + 0.5) * height - index * 22}px`;`  
      Each `.chip-label` has `padding: 4px 9px`, `font-size: 12px`, rendering at a total height of **28px**. Because `22px < 28px`, the chips have an inherent **6px overlap** even before taking into account differences in 3D anchor heights.  
      In our automated check:
      - "ESP32 controller + battery temple" (index 1): `top: 252.5px, bottom: 280.5px`, `left: 625.9px, right: 837.8px`
      - "Vibration motor" (index 2): `top: 236.8px, bottom: 264.8px`, `left: 667.9px, right: 779.0px`
      - **Measured Overlap:** From `top: 252.5px` to `bottom: 264.8px` (a **12.3px vertical overlap**) across 111px of horizontal overlap (`01-front-default.png`, `07-front-close-up.png`).  
      "Vibration motor" sits directly on top of "ESP32 controller + battery temple", causing the text of both chips to collide.

11. **Labels Completely Obscure the Head and Glasses in the Default Presentation View**  
    - *Observation (`01-front-default.png`, `02-angle-three-quarters-right.png`):*  
      Because `device.irPod`, `device.temple`, and `device.vibrationMotorMesh` are all located within 0.25m of each other around the right eye and temple, all three labels project directly over the face. The very features being presented (the IR sensor pod, the temple module, the battery gauge) are physically covered by the opaque badge chips (`background: #0d1b2cdd`). In screenshots `01` through `05`, you cannot inspect the glasses details until you toggle labels off via `#btnLabels`.

12. **Absence of Leader Lines (Floating Badges Lack Spatial Grounding)**  
    - *Observation (`js/labels.js:6-14`, `01-front-default.png`):*  
      The chips float in screen space with no callout lines, pin heads, or connector lines pointing to the 3D meshes. Judges cannot tell which chip corresponds to which part. In fact, "Vibration motor" floats *above* the temple label, even though the physical vibration motor is mounted *underneath* the temple arm.

13. **Lack of Mesh Occlusion Culling Causes Phantom Labels Through the Head**  
    - *Observation (`js/labels.js:23-24`, `05-side-profile-left.png`):*  
      The label system only checks `vector.z > 1` (behind the camera plane). It does not test whether the anchor point is occluded by the mannequin's head mesh. When orbiting to the left side (`05-side-profile-left.png`), the right-side temple and sensor labels remain fully visible, appearing to float through the solid back of the dummy's skull.

14. **Label Click Has No "Return to Step Narrative" affordance**  
    - *Observation (`js/labels.js:9-11`, `js/main.js:127-129`):*  
      Clicking a chip updates the top caption with that component's details. However, there is no "✕ Close" or "Back to Step" button. A presenter who clicks a label to explain the IR sensor during judging has no way to restore the current step instructions without advancing or reversing the state machine.

---

## 4. Concrete Suggestions to Elevate the Demo for Tech Expo Judges (Zero Network Dependency)

15. **Implement SVG / Canvas Leader Lines Connecting Labels to Anchors**  
    - *Actionable Fix:* Instead of hovering directly over the glasses, project the 3D anchor points to 2D coordinates, offset the label chips radially outward into empty background space (e.g. IR sensor offset up-left, ESP32 offset up-right, vibration motor offset down-right), and draw an SVG line with a subtle dot at the 3D anchor point (mirroring the clean callout lines from the project's source SVG in `main project file.html:20`). This keeps the glasses completely unobscured while making part identification instant.

16. **Add an Animated Timer Countdown / Progress Bar in Step 3**  
    - *Actionable Fix:* In Step 3 ("Eye closes: ESP32 starts its timer"), the caption states that the ESP32 is timing the closure. However, there is no visual timer on screen. Adding an animated circular or linear countdown bar (filling from 0% to 100% over 2.5 seconds) makes the core differentiation of the project ("does not alert on short normal blinks, only prolonged closures") intuitively obvious to non-technical judges.

17. **Visible Tactile Ripple / Vibration Effect in Step 4**  
    - *Actionable Fix:* Currently, `vibrationMotorMesh` only vibrates by `0.004` units inside the opaque temple (`js/state-machine.js:42`), which is completely invisible. In Step 4 ("Threshold reached: local alert"), add expanding translucent concentric rings around the temple module (or gently vibrate the entire glasses frame along Y/Z by 1.5mm) and pulse the temple with an amber/red glow. At a crowded expo where judges may struggle to hear the audio buzzer, a distinct visual vibration cue is essential.

18. **Presenter-Friendly Control Bar Overhaul**  
    - *Actionable Fix:*
      - Set `.control-bar { flex-wrap: nowrap; gap: 8px; }`.
      - Highlight `btnNext` with cyan accent: `background: #5ce1e6; color: #07111f; font-weight: 800;`.
      - Add a compact 6-step progress pip track above the buttons (`● ● ● ○ ○ ○  Step 3 / 6`).
      - Add keyboard navigation support (`ArrowRight` for next step, `ArrowLeft` for previous, `Space` for play/pause, `R` for reset, `L` for labels, `F` for fullscreen) so the presenter can step through the demo using a wireless presentation clicker without touching the trackpad.

19. **True Transparent Safety Glasses with Contrasting Eyelids**  
    - *Actionable Fix:*
      - Modify `js/device.js` to create hollow rim frames and set lens transmission to `0.85` with roughness `0.1`.
      - In `js/mannequin.js`, give the eyelids a subtle dark lash line or rim contrast.
      - When Step 3 rotates `leftEyelid` and `rightEyelid` by `-1.4` radians, the eye closure will be strikingly visible through the clear lenses.

20. **Self-Contained "Quick Presentation Mode" (Booth Attract Loop)**  
    - *Actionable Fix:* When the booth is unattended between judge visits, enable a slow orbital turntable rotation (`controls.autoRotate = true; controls.autoRotateSpeed = 1.0;`) during Auto-Demo playback, automatically pausing rotation whenever manual interaction occurs. This creates an eye-catching 3D showcase on the laptop screen that draws passersby to the table.

---

## Summary Matrix

| Review Dimension | Status Observed | Impact on Judge Pitch | Priority |
| :--- | :--- | :--- | :--- |
| **Dummy Proportions** | Capsule torso reads as a bowling pin; neck is an abrupt cylinder | Distracting, looks like an unrefined beginner mesh | Medium |
| **Glasses Anatomy** | Temple arm points sideways (+X); left temple arm is missing | Technically broken 3D anatomy; looks unnatural in rotation | **High** |
| **Eyelid Visibility** | Eyelids 100% occluded by solid frame boxes; Step 3 shows no eye closure | Core demo step fails to visually demonstrate eye closure | **High** |
| **Control Bar Layout** | Wraps into 2 asymmetric rows on 1366x768 and 1280x800 screens | Unbalanced, covers model, hard to tap live | **High** |
| **Control Hierarchy** | "Next step" looks identical to "Reset" and secondary controls | Risk of misclicking "Reset" during live pitch | Medium |
| **Label Overlap** | "Vibration motor" overlaps "ESP32" by 12.3px vertical / 111px horizontal | Text unreadable; labels cover the glasses | **High** |
| **Label Grounding** | Floating chips with no leader lines or occlusion culling | Judges cannot correlate labels with parts | Medium |
| **Alert Feedback** | Vibration is a hidden 4mm movement; buzzer may be inaudible at expo | Demo relies solely on audio in a noisy hall | **High** |
