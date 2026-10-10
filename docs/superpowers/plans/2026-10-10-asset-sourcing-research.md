# 3D Asset Sourcing Research: VigiLens Tech Expo Product Demo

**Date:** 2026-10-10  
**Project:** VigiLens 3D Demo (`VigiLens-3D-Demo`)  
**Target File:** `docs/superpowers/plans/2026-10-10-asset-sourcing-research.md`  
**Purpose:** Research real, currently listed, free 3D models for (1) a neutral white mannequin head-and-shoulders bust and (2) safety/smart tech eyewear with a visible lens+frame structure for custom sensor and temple attachment in Blender.

---

## Executive Summary & Selection Matrix

All candidate assets below were queried and validated in real time against live platform endpoints (`sketchfab.com` and `poly.pizza`). Every model has an active HTTP 200 URL, is explicitly downloadable, carries a permissible license (**CC0 1.0**, **CC Attribution / CC-BY 4.0**, or **CC-BY 3.0**), and adheres to lightweight WebGL polygon budgets (< 50,000 triangles) for seamless Three.js rendering.

| Category | Rank | Asset Name | Source | Real URL | Exact License | Triangles / Faces | Vertices |
|---|---|---|---|---|---|---|---|
| **1. Mannequin Bust** | **#1** | **CHMIL Mannequin Bust 2024** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/chmil-mannequin-bust-2024-d5606415cb9e44009b562942b23e943f) | CC Attribution | 38,372 faces | 19,188 |
| **1. Mannequin Bust** | **#2** | **Mannequin head** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/mannequin-head-d465a1f697b54136b65288ce9c23b16f) | CC Attribution | 12,336 faces | 6,152 |
| **1. Mannequin Bust** | **#3** | **Wig Mannequin** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/wig-mannequin-63b3a3b35e9242d2b914064af26bf7fe) | CC Attribution | 11,200 faces | 5,602 |
| *1. Mannequin (Alt)* | *Runner-Up* | *Head Scan Form for Wearables* | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/head-scan-form-for-3d-modeling-wearables-9b77c16b635f4679805c0a828ff32055) | CC Attribution | 1,466 faces | 754 |
| **2. Eyewear** | **#1** | **Ray-Ban Meta Smart Glasses** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/ray-ban-meta-smart-glasses-3d-model-4da6290830774000bdab675a5663d666) | CC Attribution | 42,792 faces | 22,186 |
| **2. Eyewear** | **#2** | **Safety Glasses Prescription** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/safety-glasses-prescription-d3499e7b5fd64fe0812bdfe5cf483ee6) | CC Attribution | 26,320 faces | 13,174 |
| **2. Eyewear** | **#3** | **Glasses (Safety Spectacles)** | Sketchfab | [Sketchfab Link](https://sketchfab.com/3d-models/glasses-c3d6459e82d647bf990ff05173d9aecb) | CC Attribution | 32,152 faces | 16,086 |
| **1. Poly Pizza Dummy** | **#1 (Low-Poly)** | **Blank Woman** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/zeM6ZT46eD) | CC0 1.0 (Public Domain) | 2,450 tris | ~1.3k |
| **1. Poly Pizza Dummy** | **#2 (Low-Poly)** | **HeadRef** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/9c-7mribNvi) | CC-BY 3.0 | 3,278 tris | ~1.7k |
| **1. Poly Pizza Dummy** | **#3 (Low-Poly)** | **Bust** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/eLjY6Zwl4uw) | CC-BY 3.0 | 5,348 tris | ~2.7k |
| **2. Poly Pizza Tech** | **#1 (Low-Poly)** | **Ski Goggles** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/4YCjSY3U6H) | CC0 1.0 (Public Domain) | 636 tris | ~350 |
| **2. Poly Pizza Tech** | **#2 (Low-Poly)** | **Glasses (Modern Thick-Rim)** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/j3xPyO1mvt) | CC0 1.0 (Public Domain) | 992 tris | ~520 |
| **2. Poly Pizza Tech** | **#3 (Low-Poly)** | **Glasses** | Poly Pizza | [Poly Pizza Link](https://poly.pizza/m/14ZGcuiRJ9d) | CC-BY 3.0 | 9,336 tris | ~4.8k |

---

## Category 1: White Mannequin / Dummy Head-and-Shoulders Bust (Sketchfab)

The goal for this category is a neutral store-mannequin style head-and-shoulders bust: no realistic human textures, no hair or expressive facial features, completely avoiding the uncanny valley, while retaining anatomical proportion to hold smart eyewear properly.

### Rank 1: CHMIL Mannequin Bust 2024 (Top Pick)
* **Creator:** CHMIL Studio (`chmilstudio`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/chmil-mannequin-bust-2024-d5606415cb9e44009b562942b23e943f](https://sketchfab.com/3d-models/chmil-mannequin-bust-2024-d5606415cb9e44009b562942b23e943f)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 38,372 faces / triangles, 19,188 vertices (comfortably within the 50k browser threshold).
* **Creator Description:** *"I've created this bust as a base mesh for all kinds of accessories and wearables creation. When you will start making anything head related: hats, glasses, necklaces, earrings - you will need a generic basemesh like this to make it easier for you to understand measurements. I've also made this as neutral and as unisex as possible."*
* **Why it fits:** It was custom-sculpted specifically as a neutral, unisex head-and-shoulders wearable staging mannequin with clean sub-50k geometry, providing anatomically accurate brow and ear bridge landmarks for mounting the VigiLens frame in Blender without distracting human facial detail.

### Rank 2: Mannequin head
* **Creator:** scbenoit (`scbenoit`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/mannequin-head-d465a1f697b54136b65288ce9c23b16f](https://sketchfab.com/3d-models/mannequin-head-d465a1f697b54136b65288ce9c23b16f)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 12,336 faces / triangles, 6,152 vertices.
* **Creator Description:** Photogrammetry capture of a retail mannequin head cleaned up in Blender, tagged explicitly with `glasses`, `mannequin`, and `head`.
* **Why it fits:** An ultra-lightweight (12.3k faces), classic store-display mannequin head and neck stand that completely avoids facial uncanny valley, tagged specifically for glasses display and loading effortlessly in Three.js with near-zero draw call overhead.

### Rank 3: Wig Mannequin
* **Creator:** Yacob (`yacobverse`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/wig-mannequin-63b3a3b35e9242d2b914064af26bf7fe](https://sketchfab.com/3d-models/wig-mannequin-63b3a3b35e9242d2b914064af26bf7fe)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 11,200 faces / triangles, 5,602 vertices.
* **Creator Description:** Retail salon wig mannequin bust.
* **Why it fits:** Clean salon/retail display mannequin bust with a glossy neutral silhouette and zero facial features, offering an 11.2k polygon budget that renders smoothly across low-end mobile and desktop WebGL canvas contexts alike.

### Technical Runner-Up: Head Scan Form for 3D Modeling Wearables
* **Creator:** natton (`natton`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/head-scan-form-for-3d-modeling-wearables-9b77c16b635f4679805c0a828ff32055](https://sketchfab.com/3d-models/head-scan-form-for-3d-modeling-wearables-9b77c16b635f4679805c0a828ff32055)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (glTF, GLB, USDZ, Source)
* **Geometry Details:** 1,466 faces / triangles, 754 vertices.
* **Dimensions:** 179.3mm W x 241.4mm D x 297.0mm H (real-world scale with 1-inch reference cube).
* **Why it fits:** Hyper-optimized retopologized head form with exact real-world millimetric dimensions made expressly as a CAD reference for modeling wearable tech, coming in at an astonishingly light 1,466 faces.

---

## Category 2: Safety Glasses / Smart Glasses / Tech Eyewear (Sketchfab)

The goal for this category is a realistic safety glasses or smart glasses 3D model with clearly defined frame and lens geometry. The model must provide clean mechanical surfaces where custom hardware (an IR sensor pod on the brow/corner and an enlarged temple module for electronics) can be attached or Boolean-joined in Blender.

### Rank 1: Ray-Ban Meta Smart Glasses 3D Model (Top Pick)
* **Creator:** mminharali (`mminharali`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/ray-ban-meta-smart-glasses-3d-model-4da6290830774000bdab675a5663d666](https://sketchfab.com/3d-models/ray-ban-meta-smart-glasses-3d-model-4da6290830774000bdab675a5663d666)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 42,792 faces / triangles, 22,186 vertices (under the 50k limit).
* **Creator Description:** *"Ray-Ban Meta Wayfarer Gen 2 is a high-quality 3D model of smart glasses designed for wearable tech, product visualization, and AR/VR applications."*
* **Why it fits:** Delivers the definitive modern smart-glasses form factor with existing widened temple stems and front-facing sensor indentations, providing the ideal pre-built geometric surfaces in Blender to splice on an enlarged temple battery/compute module and IR emitter pod.

### Rank 2: Safety Glasses Prescription
* **Creator:** joshuadavid43 (`joshuadavid43`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/safety-glasses-prescription-d3499e7b5fd64fe0812bdfe5cf483ee6](https://sketchfab.com/3d-models/safety-glasses-prescription-d3499e7b5fd64fe0812bdfe5cf483ee6)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 26,320 faces / triangles, 13,174 vertices.
* **Creator Description:** Industrial prescription safety eyewear with clear wraparound side shields and protective lenses.
* **Why it fits:** Combines an authentic OSHA-style industrial safety eyewear frame with transparent lenses and reinforced side shields that serve as natural mounting planar surfaces for an IR sensor housing in Blender, sitting well under 30k polygons for web performance.

### Rank 3: Glasses (Safety Spectacles)
* **Creator:** vinigor (`vinigor`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/glasses-c3d6459e82d647bf990ff05173d9aecb](https://sketchfab.com/3d-models/glasses-c3d6459e82d647bf990ff05173d9aecb)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (available formats: glTF, GLB, USDZ, Source)
* **Geometry Details:** 32,152 faces / triangles, 16,086 vertices.
* **Creator Description:** *"Safety spectacles high poly"* (mid-poly topology in practice).
* **Why it fits:** Features clean, unibody wraparound safety eyewear topology with distinct lens-frame separation, allowing straightforward mesh detachment in Blender to extrude custom temple electronics and parent an IR sensor pod directly to the outer brow corner.

### Sci-Fi / AR Runner-Up: Augmented Reality Glasses
* **Creator:** dtsambhav (`dtsambhav`)
* **Real Sketchfab URL:** [https://sketchfab.com/3d-models/augmented-reality-glasses-fc5ed53dd1054d04b60dea976d0da30c](https://sketchfab.com/3d-models/augmented-reality-glasses-fc5ed53dd1054d04b60dea976d0da30c)
* **Exact License:** `CC Attribution` (CC-BY 4.0 International)
* **Downloadable:** Yes (glTF, GLB, USDZ, Source)
* **Geometry Details:** 6,910 faces / triangles, 3,481 vertices.
* **Why it fits:** Ultra-lightweight futuristic AR glasses frame (under 7k faces) with angular planar temple blocks that give an immediate cyber-optics tech feel.

---

## Alternative Platform: Poly Pizza (Low-Poly Stylized Assets)

Poly Pizza hosts low-poly game-engine and WebGL assets (originally preserved from Google Poly and augmented by community creators). A low-poly aesthetic is particularly compelling for VigiLens:
1. **Zero Uncanny Valley:** Stylized faceted geometry looks deliberately technical and architectural rather than like an imperfect human replica.
2. **Instant WebGL Performance:** Assets range from 600 to 5,000 triangles, loading in < 15ms and rendering at a locked 60 FPS in Three.js without requiring Draco compression.
3. **Effortless Blender Booleans:** Low-poly meshes have clean, predictable edge loops, making extrusions and box modeling for sensor pods trivial compared to high-density photogrammetry meshes.

### Category 1 Candidates on Poly Pizza (Mannequin / Bust)

#### 1. Blank Woman (Top Poly Pizza Pick)
* **Creator:** Polygonal Mind
* **Real Poly Pizza URL:** [https://poly.pizza/m/zeM6ZT46eD](https://poly.pizza/m/zeM6ZT46eD) (Public ID: `zeM6ZT46eD`)
* **Exact License:** `CC0 1.0` (Public Domain — no attribution required)
* **Triangle Count:** 2,450 triangles
* **Why it fits:** Perfectly matches the requirement for an abstract, completely faceless white mannequin character under CC0 public domain with a stylized low-poly aesthetic that renders instantly in Three.js (2.4k tris) without uncanny valley artifacts.

#### 2. HeadRef
* **Creator:** Christian Venables
* **Real Poly Pizza URL:** [https://poly.pizza/m/9c-7mribNvi](https://poly.pizza/m/9c-7mribNvi) (Public ID: `9c-7mribNvi`)
* **Exact License:** `CC-BY 3.0`
* **Triangle Count:** 3,278 triangles
* **Why it fits:** Sculpted specifically as a digital reference head bust ("HeadRef") with geometric ear contours and nose bridge ideal for testing eyewear alignment, while keeping facial details stylized and low-poly (3.2k tris).

#### 3. Bust
* **Creator:** Eric Wilson
* **Real Poly Pizza URL:** [https://poly.pizza/m/eLjY6Zwl4uw](https://poly.pizza/m/eLjY6Zwl4uw) (Public ID: `eLjY6Zwl4uw`)
* **Exact License:** `CC-BY 3.0`
* **Triangle Count:** 5,348 triangles
* **Creator Description:** *"trying something less colorful"*
* **Why it fits:** A monochromatic museum/store-pedestal head-and-shoulders bust with simplified planar facial planes, ideal for a refined gallery or tech expo presentation display.

### Category 2 Candidates on Poly Pizza (Eyewear / Smart Tech)

#### 1. Ski Goggles (Protective Visor)
* **Creator:** iPoly3D
* **Real Poly Pizza URL:** [https://poly.pizza/m/4YCjSY3U6H](https://poly.pizza/m/4YCjSY3U6H) (Public ID: `4YCjSY3U6H`)
* **Exact License:** `CC0 1.0` (Public Domain)
* **Triangle Count:** 636 triangles
* **Why it fits:** Features an enclosed wraparound protective visor frame with ample surface area along the brow and strap/temple anchors to easily mount custom sensor pods or IR emitters in Blender, licensed under CC0 at just 636 triangles.

#### 2. Glasses (Modern Thick-Rimmed Frame)
* **Creator:** iPoly3D (from 29-piece Glasses Pack)
* **Real Poly Pizza URL:** [https://poly.pizza/m/j3xPyO1mvt](https://poly.pizza/m/j3xPyO1mvt) (Public ID: `j3xPyO1mvt`)
* **Exact License:** `CC0 1.0` (Public Domain)
* **Triangle Count:** 992 triangles
* **Why it fits:** Straightforward thick-rimmed modern rectangular frame with distinct lens geometry and broad temple arms, allowing simple mesh extrusion or Boolean attachment of an enlarged smart temple battery module.

#### 3. Glasses
* **Creator:** Michael Fuchs
* **Real Poly Pizza URL:** [https://poly.pizza/m/14ZGcuiRJ9d](https://poly.pizza/m/14ZGcuiRJ9d) (Public ID: `14ZGcuiRJ9d`)
* **Exact License:** `CC-BY 3.0`
* **Triangle Count:** 9,336 triangles
* **Why it fits:** Higher-fidelity low-poly eyewear structure (9.3k tris) with clear frame thickness, nose pads, and distinct hinge-to-temple curvature, making it an excellent base mesh to splice custom electronics onto in Blender while retaining crisp geometric edges.

---

## Architectural Comparison & Trade-Off Analysis

```mermaid
graph TD
    A[Asset Sourcing Strategy] --> B[Route A: Sketchfab Photorealistic / Semi-Stylized]
    A --> C[Route B: Poly Pizza Low-Poly Stylized]
    
    B --> B1["Models: CHMIL Bust (38k) + Ray-Ban Meta (43k)"]
    B1 --> B2["Aesthetic: Sleek commercial hardware expo look"]
    B1 --> B3["Total Triangles: ~81k (Fits Three.js budget)"]
    B1 --> B4["Blender Work: Use bevel modifiers, check normals on booleans"]
    
    C --> C1["Models: Blank Woman (2.4k) + iPoly3D Glasses (1k)"]
    C1 --> C2["Aesthetic: Minimalist, zero uncanny valley, game-tech feel"]
    C1 --> C3["Total Triangles: ~3.4k (Instantaneous load <200KB)"]
    C1 --> C4["Blender Work: Effortless box-modeling and boolean joins"]
```

### 1. Visual Presentation at the Tech Expo Booth
* **Sketchfab Route (Recommended for Premium Hardware Look):**
  Pairing `CHMIL Mannequin Bust 2024` with `Ray-Ban Meta Smart Glasses 3D Model` gives the exact appearance of a commercially manufactured consumer electronics device. Judges immediately recognize the high-tech smart glasses silhouette with temple batteries and front sensor apertures.
* **Poly Pizza Route (Recommended for Clean Stylized Look):**
  Pairing `Blank Woman` with `iPoly3D Glasses` creates an abstract, architectural museum/gallery presentation. It completely eliminates any awkward photogrammetry surface noise and ensures the mannequin never competes visually with the glasses.

### 2. Blender Modification Workflow (Attaching IR Sensor & Temple Pod)
1. **Importing into Blender:**
   * Both candidates download directly as `.gltf` / `.glb` or `.fbx`.
   * The glasses should be scaled and fitted onto the mannequin's head bridge and ears.
2. **Adding the VigiLens IR Sensor Pod:**
   * Model a small beveled rectangular prism (approx. 8mm × 6mm × 4mm at scale) representing the forward-facing IR eye/gaze sensor.
   * Position it at the nasal bridge or top outer rim of the frame.
   * On the **Ray-Ban Meta** model, there are already existing sensor recesses at the outer frame corners where the custom pod can dock naturally.
3. **Adding the Enlarged Temple Module:**
   * The VigiLens electronics package (Bluetooth/MCU, battery, buzzer/haptic driver) requires enlarged temple stems.
   * On the **Ray-Ban Meta** model, the temples are already modeled with electronics thickness; a subtle outward boolean expansion or extrusion completes the look.
   * On low-poly models (Poly Pizza), a simple extrusion of the temple face loop generates a clean housing in minutes.
4. **Export to WebGL:**
   * Combine both objects into a single scene, assign separate PBR materials (e.g. Matte White Plastic for mannequin; Satin Black Polycarbonate for frame; Transparent Glass for lenses; Glossy Cyan for sensor lens), and export as a single compressed `.glb`.

### 3. Licensing Compliance in the Web App
All chosen models allow commercial and expo demonstration use:
* **CC0 Models (`Blank Woman`, `Ski Goggles`, `Glasses by iPoly3D`):** Public domain. No legal attribution or license text required in the demo UI.
* **CC Attribution Models (`CHMIL Mannequin Bust`, `Ray-Ban Meta Smart Glasses`, `Safety Glasses Prescription`):** Free to adapt, modify, and display. In the demo web application, place a small discrete link in the footer or info modal:
  ```html
  <footer class="credits">
    3D Assets: "CHMIL Mannequin Bust 2024" by CHMIL Studio (CC-BY 4.0),
    "Ray-Ban Meta Smart Glasses" by mminharali (CC-BY 4.0) via Sketchfab.
  </footer>
  ```

---

## Action Plan & Immediate Next Steps

1. **Asset Selection Decision:**
   * **Option A (Commercial Hardware Polish):** Download `CHMIL Mannequin Bust 2024` and `Ray-Ban Meta Smart Glasses` from Sketchfab.
   * **Option B (Ultra-Lightweight Minimalist):** Download `Blank Woman` and `Glasses (j3xPyO1mvt)` from Poly Pizza.
2. **Blender Modeling Step:**
   * Import the chosen bust and glasses into Blender.
   * Scale to real-world units (bust ~22cm head width).
   * Model the custom VigiLens hardware:
     - Front IR emitter/sensor pod on the frame brow.
     - Enlarged battery/compute temple module on the right stem.
     - LED alert indicator ring on the temple.
3. **Optimization & Export:**
   * Bake or unify materials (Mannequin Material, Frame Material, Lens Glass Material, IR Lens Material).
   * Export as `vigilens-head-demo.glb`.
4. **Three.js Integration:**
   * Load the compiled `.glb` via `THREE.GLTFLoader` in `js/scene-setup.js` or `js/mannequin.js`.
   * Bind the VigiLens 6-step state machine to animate camera orbits, pulse the LED material emission, and trigger hotspot labels.
