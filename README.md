# VigiLens — 3D Demo

A live, presenter-controlled 3D demonstration of **VigiLens**, a smart
drowsiness-detection safety glasses concept built by Team The Elo
Escalators for Tech Expo round 2.

VigiLens watches for prolonged eye closure (IR sensor) and head tilt
(MPU6050 motion sensor), and when both point to drowsiness it fires a
local alert — buzzer, vibration motor, status LED — through an ESP32
controller built into a thickened glasses temple, with an optional
Bluetooth link to a phone. Full product context: `RESEARCH.md`.

## What this is

A single HTML page showing a white mannequin bust wearing the VigiLens
glasses. The presenter freely orbits the camera, steps through the
device's real 6-stage logic (power on → sense → eye-closes-timer →
alert → reset → Bluetooth), and clicks on glowing component labels to
answer judges' questions on the spot.

## How to open it

Double-click `index.html`. That's it — no install, no `npm install`, no
server, no internet connection required. It was built and tested
specifically to survive an expo laptop with no network access (see
`TESTING.md` for how that's verified).

## Controls

| Button | What it does |
|---|---|
| ▶ Play Auto-Demo | Runs all 6 steps automatically, 4 seconds each |
| ← Previous step / Next step → | Manual stepping, for pacing Q&A |
| ⟲ Reset | Jumps back to step 1 |
| 🏷 Labels: On/Off | Toggles the clickable component callouts |
| ⛶ Fullscreen | For the judges' screen or projector |
| Mouse/touch drag | Orbits the camera — always live, independent of the buttons |

See `JUDGE-DEMO-SCRIPT.md` for a literal run-of-show.

## Project layout

See `ARCHITECTURE.md` for the full file map.

## Team

The Elo Escalators — Shantanu Gupta, Varchasva Pratap Singh, Shubh
Tripathi, Shreya Singh, Shree Shankar.
