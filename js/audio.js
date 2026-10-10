window.VigiLens = window.VigiLens || {};

VigiLens.createAlertAudio = function createAlertAudio() {
  let ctx = null;
  let repeatHandle = null;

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
    });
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
    }
  }

  return { unlock, playBurst, setLooping };
};
