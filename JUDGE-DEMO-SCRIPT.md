# Judge Demo Script

A literal run-of-show for Tech Expo round 2.

## Before judges arrive

1. Double-click `index.html`. Confirm it opens with no browser warnings
   (it shouldn't ask for network access — there isn't any).
2. Click **⛶ Fullscreen**.
3. Click **⟲ Reset** so you start from step 1 every time, regardless of
   what the last visitor did.

## With each judge group

1. **Orient them (10 seconds).** "This is VigiLens — a drowsiness-alert
   safety glasses concept. What you're looking at is a 3D walkthrough of
   exactly how the real device works, built from our own component
   specs." Orbit-drag once to show it's a real freely-rotatable 3D
   scene, not a video.

2. **Click ▶ Play Auto-Demo.** Narrate each step as its caption appears
   at the top:
   - *Step 1–2 (power on, sensing)*: "The IR sensor and the MPU6050
     motion sensor are both live the moment it's switched on."
   - *Step 3 (eye closes, timer)*: "A normal blink is ignored — only
     prolonged closure past a threshold counts."
   - *Step 4 (alert)*: "At the threshold, it fires locally: buzzer,
     vibration motor, and the LED turns pink — you'll hear the beep
     pattern, three short beeps repeating."
   - *Step 5 (reset)*: "The moment the eyes reopen, it resets — no
     lingering alarm."
   - *Step 6 (Bluetooth)*: "Bluetooth is optional. No custom phone app
     is required — the local alert works with or without a phone
     connected."

3. **Invite questions, use the labels.** Click **🏷** labels directly on
   the glasses — IR sensor, the temple module (ESP32 + battery), the
   vibration motor, the phone — each gives a one-line answer sourced
   directly from the component spec, so you're never guessing on the
   spot.

4. **If asked about cost or market**: that's pitch content, not on
   screen here — have the numbers ready verbally (₹1,772 estimated
   build, target range ₹1,500–₹2,100; see the pptx deck / `RESEARCH.md`
   for the full breakdown and accident-statistics framing).

5. **Reset before the next group** (`⟲ Reset`).

## If something goes visually wrong mid-demo

- No sound playing: click anywhere on a control button first (browsers
  require a user gesture before audio can play — the first click in a
  session unlocks it automatically).
- Scene looks frozen: check nothing is covering the page (e.g. a
  browser permission popup) — the render loop itself has no pause state
  outside the intentional Play/Pause toggle.
- Wrong starting point: `⟲ Reset` always returns to step 1 regardless
  of where you are.

## The honest caveat, worth having ready

Per the source file's own disclaimer: this is a demonstration concept,
not a certified driving safety device, and the real hardware prototype
can miss or falsely flag drowsiness. It's fine to say that proactively —
it reads as rigor, not weakness.
