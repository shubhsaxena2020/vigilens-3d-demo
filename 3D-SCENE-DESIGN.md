# 3D Scene Design

## Why procedural geometry, no downloaded 3D model

The spec (`docs/superpowers/specs/2026-10-10-vigilens-3d-dummy-design.md`)
chose a stylized procedural mannequin over a realistic human bust fetched
via Blender/Sketchfab for one reason: **reliability in front of judges
beats visual polish.** A procedural mesh built directly in `js/mannequin.js`
has zero external asset downloads, zero licensing considerations, zero
Blender-session dependency, and guaranteed instant load on any laptop —
there is nothing to fetch or fail to fetch. A realistic model is listed
as a future upgrade in `FUTURE-WORK.md` if time allows before the expo.

## The mannequin (`js/mannequin.js`)

- **Torso**: a `CapsuleGeometry(0.22, 0.4)`, non-uniformly scaled
  `(1.15, 1, 0.7)`, base at y=0, top at y≈0.84 — wide enough to read as
  shoulders, cut off below the chest since this is a bust/stand, not a
  full body.
- **Neck**: a short `CylinderGeometry`, y≈0.84–1.0.
- **Head**: a flattened `SphereGeometry(0.16)` at y≈1.15 — intentionally
  featureless except for the eyelids, so it reads as a neutral dummy
  rather than a specific face.
- **Eyelids**: two thin boxes positioned just above the glasses lens
  line, geometry-translated so `rotation.x` closes them from the top
  edge like a real eyelid, not a stretch/scale hack.
- **Material**: `MeshStandardMaterial`, color `0xf5f5f5`, high roughness
  — avoids a glossy "plastic toy" look.
- **`headAnchor`**: an empty `Object3D` at the front of the face that
  the device group attaches to as a child, so the glasses track head
  position/rotation automatically with no manual syncing needed.

Camera and lighting (`js/scene-setup.js`) were recalibrated once during
build (see the Task 3 commit) after the first pass framed the mannequin
too close/large — final camera sits at `(0, 1.25, 2.1)` looking at
`(0, 0.95, 0)`, with a bright white key light plus subtle blue/cyan fill
and rim lights so the mannequin reads as genuinely white rather than
lighting-tinted.

## The device (`js/device.js`)

Every shape traces back to the "finished device" concept art in
`main project file.html` — nothing invented:

- **Lenses + frame**: semi-transparent cyan-tinted boxes (matching the
  source SVG's lens gradient) with a dark frame.
- **IR eye sensor pod**: a small emissive amber box at the inner lens
  rim — the state machine raises its `emissiveIntensity` when the
  eye-closure step is active, mirroring the source file's `.sensorPulse`
  CSS animation.
- **Temple module**: an enlarged box running back from the right rim,
  representing the battery + ESP32 + buzzer + vibration motor housing
  from the source's "assembled concept" artwork, with a USB-C port
  detail and a 4-dot battery gauge.
- **Vibration motor**: a small cylinder inside the temple that the
  state machine jitters during the alert step.
- **Status LED**: an emissive sphere whose color/intensity encodes the
  current state (cyan = ready/monitoring, gold = timing, pink = alert).
- **Phone**: a simple dark box + emissive screen plane, floating
  independently in world space (not attached to the head) for the
  optional Bluetooth step.
- **Bluetooth beam**: a thin cylinder repositioned/reoriented every
  frame (`updateBluetoothBeam()` in `js/main.js`) to connect the
  temple's world position to the phone — this was a real bug caught
  during the build (see `KNOWN-ISSUES.md`): the mesh existed and toggled
  visible correctly, but nothing positioned it until that fix landed.

The device group is attached to `headAnchor` at `scale.setScalar(0.78)`
— the device dimensions were originally sized for a slightly larger head
radius before camera/mannequin recalibration, and this scale factor was
tuned visually rather than recalculated analytically.
