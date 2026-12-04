// Tiny WebAudio synth: every sound is a few oscillators, no audio files, no network.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let hum = null;

  function ensure() {
    if (ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function blip(freq, dur, type, gain) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  return {
    toggleMute() {
      muted = !muted;
      if (muted) this.stopHum();
      return muted;
    },
    scan() {
      blip(880, 0.12, 'sine', 0.08);
      setTimeout(() => blip(1320, 0.18, 'sine', 0.08), 90);
    },
    hit() {
      blip(110, 0.25, 'sawtooth', 0.12);
    },
    pickup() {
      blip(660, 0.1, 'triangle', 0.09);
      setTimeout(() => blip(990, 0.14, 'triangle', 0.09), 80);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'sine', 0.1), i * 130));
    },
    startHum() {
      if (muted || hum !== null) return;
      const c = ensure();
      if (!c) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sawtooth';
      o.frequency.value = 52;
      g.gain.value = 0.025;
      o.connect(g).connect(c.destination);
      o.start();
      hum = { o, g };
    },
    stopHum() {
      if (hum === null) return;
      try {
        hum.o.stop();
      } catch {
        // Already stopped: nothing to do.
      }
      hum = null;
    },
  };
}
