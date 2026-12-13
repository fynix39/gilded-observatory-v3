// WebAudio SFX + a slow star-chart arpeggio. No audio files, no network.
let ctx = null;
let musicTimer = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  try {
    const a = ac();
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, a.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    osc.connect(g).connect(a.destination);
    osc.start();
    osc.stop(a.currentTime + dur);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  card: () => tone(660, 0.09, 'triangle', 0.05, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.07, -90),
  block: () => tone(320, 0.12, 'square', 0.04, -60),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.08, -50),
  coin: () => { tone(1180, 0.08, 'sine', 0.05); setTimeout(() => tone(1560, 0.12, 'sine', 0.05), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.07), i * 170)),
};

export function startMusic() {
  if (musicTimer) return;
  const notes = [262, 330, 392, 494, 587, 494, 392, 330];
  let i = 0;
  musicTimer = setInterval(() => tone(notes[i++ % notes.length], 0.9, 'sine', 0.018), 620);
}
