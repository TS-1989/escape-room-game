// Tiny synthesized sound effects with WebAudio — no audio files needed.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.12) {
  const audio = ensureContext();
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + length + 0.02);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function play(name) {
  if (muted) return;
  try {
    if (name === 'pickup') { tone(880, 0, 0.12); tone(1320, 0.09, 0.16); }
    else if (name === 'unlock') { tone(523, 0, 0.14, 'triangle'); tone(784, 0.12, 0.2, 'triangle'); tone(1046, 0.24, 0.3, 'triangle'); }
    else if (name === 'denied') { tone(196, 0, 0.18, 'square', 0.06); tone(165, 0.16, 0.24, 'square', 0.06); }
    else if (name === 'click') { tone(660, 0, 0.06, 'triangle', 0.07); }
    else if (name === 'dial') { tone(440, 0, 0.07, 'square', 0.05); }
    else if (name === 'win') { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.14, 0.34, 'triangle')); }
  } catch {
    // Audio is decoration; never let it break the game.
  }
}
