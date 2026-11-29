// TUMBLEWORKS — synthesized sound effects.
// One clear job: every sound is made with WebAudio oscillators, no audio files.

export function createSfx() {
  let ctx = null;
  let enabled = true;
  function audioCtx() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gainValue, slideTo) {
    if (!enabled) return;
    const ac = audioCtx();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(gainValue, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }
  function noise(dur, gainValue) {
    if (!enabled) return;
    const ac = audioCtx();
    if (!ac) return;
    const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ac.createBufferSource();
    source.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(gainValue, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, ac.currentTime);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    source.start();
  }
  return {
    place() {
      tone(320, 0.08, "triangle", 0.12, 420);
    },
    pop() {
      tone(500, 0.06, "sine", 0.1, 700);
    },
    pin() {
      tone(880, 0.07, "square", 0.06, 660);
    },
    fuse() {
      tone(1200, 0.15, "sawtooth", 0.05, 900);
    },
    thud(strength = 0.2) {
      noise(0.12, Math.min(0.4, strength));
      tone(90, 0.12, "sine", 0.18, 50);
    },
    snap() {
      noise(0.08, 0.25);
      tone(220, 0.1, "square", 0.08, 110);
    },
    boom() {
      noise(0.5, 0.5);
      tone(70, 0.5, "sine", 0.35, 30);
    },
    star() {
      tone(523, 0.12, "sine", 0.15);
      setTimeout(() => tone(659, 0.12, "sine", 0.15), 110);
      setTimeout(() => tone(784, 0.22, "sine", 0.18), 220);
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    get enabled() {
      return enabled;
    },
  };
}
