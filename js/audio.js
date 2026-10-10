window.VigiLens = window.VigiLens || {};

VigiLens.createAlertAudio = function createAlertAudio() {
  let ctx = null;
  let repeatHandle = null;
  let activeOscillators = [];

  function unlock() {
    try {
      if (!ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ctx = new Ctx();
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {
      // Audio unavailable; the demo continues visually without sound.
    }
  }

  function playBurst() {
    if (!ctx) return;
    const offsets = [0, 0.24, 0.48, 1.16, 1.40, 1.64];
    const now = ctx.currentTime;
    offsets.forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + offset;
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.095, t + 0.012);
      gain.gain.setValueAtTime(0.095, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
      activeOscillators.push(osc);
      osc.onended = () => {
        activeOscillators = activeOscillators.filter((o) => o !== osc);
      };
    });
  }

  function stopActiveOscillators() {
    activeOscillators.forEach((osc) => {
      try { osc.stop(); } catch (e) { /* already stopped */ }
    });
    activeOscillators = [];
  }

  function setLooping(on) {
    if (on) {
      if (!ctx) unlock();
      if (ctx && !repeatHandle) {
        playBurst();
        repeatHandle = setInterval(playBurst, 2200);
      }
    } else {
      clearInterval(repeatHandle);
      repeatHandle = null;
      // Stop any oscillators from a burst already in flight so the alert
      // doesn't keep audibly beeping for up to ~1.8s after the state
      // machine has moved past the alert step.
      stopActiveOscillators();
    }
  }

  return { unlock, playBurst, setLooping };
};
