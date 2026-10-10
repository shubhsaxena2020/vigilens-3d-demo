# Research

What was read and verified from the two source files before any 3D code
was written, per the design spec's "Source of truth" requirement.

## Sources

1. `C:\Users\shubh\Downloads\VIGILENS SAFTEY SPECS.pptx` — the team's
   pitch deck (13 slides), extracted via `markitdown`.
2. `C:\Users\shubh\Downloads\main project file.html` — a single-file
   animated 2D blueprint with an embedded JavaScript state machine and
   Web Audio alert sound, read in full.

## Facts pulled and where they're used in the 3D build

- **Product name & team**: VigiLens ("Vigilance + Lens"), Team The Elo
  Escalators — Shantanu Gupta (leader, business & product strategy),
  Varchasva Pratap Singh (technical & product development), Shubh
  Tripathi (research & market analyst), Shreya Singh (sales &
  marketing), Shree Shankar (resource management). pptx slide 1. →
  `README.md`.
- **The 6-step detection/alert logic**: power on → sense → eye-closes
  (timer starts) → threshold reached (alert) → eyes reopen (reset) →
  optional Bluetooth. Both sources agree exactly; the html file's
  `scenes[]` JavaScript array is the more precise of the two and was
  ported verbatim. → `js/state-machine.js`, `STATE-MACHINE.md`.
- **Component list** (9–13 parts depending on source): ESP32 controller
  with built-in Bluetooth, IR eye-blink sensor, MPU6050 motion sensor,
  buzzer, vibration motor, status LED + resistor, on/off switch,
  rechargeable 3.7V LiPo battery, USB-C charge/protection/5V-boost
  board, battery level indicator, wires/breadboard, glasses frame. pptx
  slide 7; html "Device parts" card grid. → `js/device.js`,
  `COMPONENT-MAPPING.md`.
- **"Finished device" appearance**: the html file's own SVG concept art
  shows the battery/ESP32/buzzer/vibration-motor housed in one enlarged
  glasses-temple module, with a USB-C port and a 4-LED charge gauge —
  no separate helmet pack. This exact layout (not the alternate
  helmet-strap-pod version also present in the html file) was chosen as
  the 3D build's reference because it's the one the pptx's own cost
  slide and "why use our product" framing assume. → `js/device.js`.
- **Alert sound**: three short square-wave beeps at 880Hz, brief pause,
  repeat — the html file's `playAlertBurst()` function, with its exact
  oscillator timing offsets, was ported unchanged. pptx slide 9
  confirms the same "beep-beep-beep, pause, repeat" pattern verbally.
  → `js/audio.js`.
- **Cost estimate**: ₹1,772 total (target range ₹1,500–₹2,100), itemized
  across 13 parts with vendor sources. pptx slide 10; html price table.
  Not represented in the 3D scene — belongs in the verbal pitch, see
  `JUDGE-DEMO-SCRIPT.md`.
- **Problem framing**: 4,87,707 road accidents and 1,77,175 deaths
  (2024, Government of India/MoRTH figures per the pptx), 46.2%
  fatalities involving commercial drivers; target use cases are truck/
  heavy-vehicle drivers, commercial two-wheeler riders, and night/
  long-distance travelers. pptx slide 2. Not represented in the 3D
  scene — belongs in the verbal pitch.
- **Future improvements** (AI/camera detection, phone app with
  notifications/trip logs, smaller PCB + battery, low-battery warning,
  helmet integration): pptx slide 11. → `FUTURE-WORK.md`.
- **Safety disclaimer**: the html file explicitly warns the prototype
  "can miss or falsely flag drowsiness; it is not a certified driving
  safety device" and to demonstrate seated, never while riding/driving.
  This is a real constraint on how the demo should be presented — see
  `JUDGE-DEMO-SCRIPT.md`.

## What was deliberately not carried into the 3D build

- The alternate "helmet-strap pod" wearable concept from the html file
  (IR sensor on the glasses, everything else in a case on the helmet
  strap) — the 3D build uses the single-unit "finished device" concept
  instead, since it's the one the pptx's cost/value slides describe.
  Noted here so this choice is traceable, not silently dropped.
- Exact accident statistics, cost table, and team bios are not rendered
  as 3D geometry or on-screen text — they're pitch content for the
  presenter to deliver verbally, not claims the 3D model itself makes.
