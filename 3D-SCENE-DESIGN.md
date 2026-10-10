# 3D Scene Design

## Revision history

The first build used fully procedural Three.js primitives (a capsule
torso, box-frame glasses) with no external assets, chosen for build
reliability. User feedback on that build was blunt: it looked "ugly,"
like a bowling pin. The build was redone in Blender with a real sourced
glasses asset and a properly sculpted (not primitive-capsule) mannequin
bust — this document describes the current, second build.

## Why not a fully real/downloaded mannequin too

The ideal would have been a real mannequin *and* real glasses both
sourced from an asset marketplace. In practice: Sketchfab signup was
broken for the user (email verification/CAPTCHA failure, OAuth declined),
Poly Pizza needs the same kind of account-gated API key, Hyper3D Rodin's
shared free trial was out of balance, and Hunyuan3D/Tripo need paid
credentials this project doesn't have. Poly Haven was the one
zero-auth, zero-cost option — and it has real glasses assets but no
plain neutral mannequin (its library skews decorative/weathered art
props: marble busts, antique animal-head sculptures, nothing like a
store-display dummy). So: real sourced glasses, properly *sculpted*
(not primitive) mannequin. The full research trail, including what was
checked and rejected, is in
`docs/superpowers/plans/2026-10-10-asset-sourcing-research.md` and the
Antigravity report it's built from.

## The glasses: a real CC0 asset, surgically edited

Source: **"Round Spectacles" by Sean Buckley, Poly Haven, CC0** —
https://polyhaven.com/a/round_spectacles. Downloaded via the Blender MCP
integration at 2k resolution.

The original asset is vintage wire-frame spectacles with curly cable
temples (the kind that loop around the ear) — a real, correct feature of
that specific model, but not what a "smart glasses" silhouette needs.
Rather than discard the whole asset, it was surgically edited in
Blender: entered edit mode, selected every vertex beyond the hinge point
(local Y > 0.035, found by inspecting the real mesh's bounding box), and
deleted them — keeping only the round rim, lens, and hinge stub. That
front portion is 100% the original real asset geometry/UVs. Custom
temple arms and the electronics module were built fresh from there,
since no pre-made asset would have VigiLens's specific hardware layout
anyway.

## The mannequin: sculpted, not downloaded

No usable mannequin asset was found anywhere accessible (see above), so
this is built directly in Blender using real modeling technique instead
of Three.js primitives:

- **Torso**: a tapered cone (wide base, narrow neck-end), Y-scaled to
  flatten front-to-back, with a **Bevel modifier** (rounds the sharp
  cone edges into a smooth shoulder curve) and a **Subdivision Surface
  modifier** (smooths the whole form). This reads as a classic
  dress-form/tailor's-mannequin silhouette — a real, recognized
  display-mannequin archetype, not an accidental shape.
- **Neck**: a short cylinder with its own Subsurf modifier, bridging
  torso to head.
- **Head**: a UV sphere, slightly non-uniformly scaled, Subsurf-smoothed.
- **Nose bridge**: a small smooth bump (scaled sphere) added after the
  first assembly pass revealed the glasses had nothing to physically
  rest against — a plain sphere head has no nose, so the glasses looked
  like they were floating in a 3/4 view even though they were correctly
  positioned flush with the bare head surface from the front. Verified
  the fix via direct-render QA (see Known Issues) to confirm it actually
  closed the visual gap rather than causing new clipping.

## The hardware (custom-built, matching the source spec)

Same component list as the procedural build, same reasoning
(`COMPONENT-MAPPING.md`): IR sensor pod (emissive amber), temple
module housing the battery/ESP32/buzzer/vibration motor, USB-C port,
4-dot battery gauge, status LED. All built as simple primitives
(boxes, cylinders, spheres) directly attached to the real glasses'
hinge point in Blender — there was never going to be a pre-made asset
matching VigiLens's specific hardware layout, so these were always
going to be custom geometry regardless of asset-sourcing strategy.

**A real bug caught during this build, worth recording**: the temple
module's very first version had its scale set to half the intended
value (`scale=(w, LENGTH/2, h)` on a `size=1` cube, where `size=1`
means the scale *is* the full dimension — no `/2` needed). This left a
4.5cm floating gap between the glasses hinge and the temple module,
invisible from a front view but obvious from the side. It was caught by
switching from ad-hoc viewport screenshots (which turned out to give
visually misleading results from certain camera-orbit angles) to actual
`bpy.ops.render.render()` calls — a deterministic, reliable way to
visually QA a Blender scene, worth defaulting to over viewport
screenshots for any future Blender work on this project.

## Export pipeline

- Exported as GLB with `export_apply=True` (bakes all object transforms)
  and `export_yup=True` (standard glTF Y-up convention).
- Real PBR textures from the Poly Haven asset were stripped and replaced
  with flat `MeshStandardMaterial`-equivalent colors before export — the
  textured version was 23MB, the stripped version 1.6MB. For a stylized
  demo viewed at normal distance, the texture detail wasn't worth 14x the
  file size.
- Draco mesh compression was tested but dropped: once textures were
  stripped, the remaining geometry is tiny (simple primitives), so Draco
  saved little while requiring vendoring a separate WASM decoder — not
  worth the added pipeline complexity.
- The resulting 1.6MB GLB is base64-embedded directly into
  `js/model-data.js` rather than loaded via `fetch()`/`GLTFLoader.load()`,
  because Chrome blocks both for `file://` resources entirely (see
  `ARCHITECTURE.md`).
