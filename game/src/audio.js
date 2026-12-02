// Sound effects, synthesized live with WebAudio. No audio files, no
// network, nothing to load. The context is created on the first user
// gesture and every call is safe before that.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.buffer = buffer;
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    pickup(combo) {
      const base = 520 + Math.min(combo, 8) * 60;
      tone(base, 0.09, 'sine', 0.18);
      tone(base * 1.5, 0.12, 'sine', 0.14, base * 2);
    },
    graze() {
      tone(1400, 0.05, 'square', 0.05, 1800);
    },
    hit() {
      noise(0.35, 0.3);
      tone(160, 0.3, 'sawtooth', 0.2, 50);
    },
    waveClear() {
      tone(523, 0.1, 'triangle', 0.16);
      setTimeout(() => tone(659, 0.1, 'triangle', 0.16), 90);
      setTimeout(() => tone(784, 0.16, 'triangle', 0.18), 180);
    },
    gameOver() {
      tone(392, 0.22, 'triangle', 0.18, 370);
      setTimeout(() => tone(311, 0.22, 'triangle', 0.18, 294), 200);
      setTimeout(() => tone(233, 0.4, 'triangle', 0.18, 196), 400);
    },
    start() {
      tone(440, 0.08, 'triangle', 0.15, 660);
      setTimeout(() => tone(660, 0.12, 'triangle', 0.15, 880), 80);
    },
  };
}
