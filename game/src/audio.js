// Tiny synthesized sound: no audio files, no network, just an oscillator. Created
// lazily on the first real input, so a browser's autoplay rules never break the game.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }
  function tone(freq, dur, type, gain) {
    const ac = ensure();
    if (!ac || ac.state === 'suspended') return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.05, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; a failure here must never stop the game.
    }
  }
  return {
    resume() { const ac = ensure(); if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); },
    scan() { tone(880, 0.12, 'sine', 0.05); tone(1320, 0.1, 'sine', 0.03); },
    sample() { tone(660, 0.1, 'triangle', 0.06); setTimeout(() => tone(990, 0.14, 'triangle', 0.06), 90); },
    warn() { tone(220, 0.25, 'square', 0.04); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.06), i * 110)); },
    lose() { [392, 311, 233].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sawtooth', 0.03), i * 140)); },
  };
}
