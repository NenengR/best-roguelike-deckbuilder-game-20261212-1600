// Tiny WebAudio synth: bell, punch, steam and fog, no audio files.
let ctx = null;
let muted = false;

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  bell() { tone(1568, 0.5, 'sine', 0.1); tone(2093, 0.35, 'sine', 0.05, null, 0.02); },
  punch() { noise(0.12, 0.16); tone(140, 0.14, 'triangle', 0.16, 60); },
  block() { tone(420, 0.16, 'triangle', 0.1, 300); noise(0.06, 0.05); },
  steam() { noise(0.4, 0.07); tone(300, 0.35, 'sawtooth', 0.03, 620); },
  draw() { noise(0.07, 0.045); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.09, 110); },
  heal() { tone(660, 0.25, 'sine', 0.08); tone(880, 0.3, 'sine', 0.07, null, 0.1); },
  coin() { tone(1320, 0.12, 'square', 0.045); tone(1760, 0.18, 'square', 0.04, null, 0.07); },
  power() { tone(392, 0.3, 'triangle', 0.1); tone(587, 0.35, 'triangle', 0.09, null, 0.1); tone(784, 0.4, 'triangle', 0.08, null, 0.2); },
  curse() { tone(196, 0.6, 'sine', 0.1, 98); noise(0.5, 0.04); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, null, i * 0.17)); },
  click() { tone(880, 0.06, 'sine', 0.05); },
};
