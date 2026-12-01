// WebAudio synth sounds only: no audio files, everything is an oscillator
// shaped by a gain envelope. Created lazily on the first user gesture so the
// browser's autoplay policy never blocks the game.
let audioContext = null;
let masterGain = null;

export function ensureAudio() {
  if (audioContext !== null) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioContext = new AudioContextClass();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.22;
  masterGain.connect(audioContext.destination);
}

function playTone(startFreq, endFreq, duration, type, volume) {
  if (audioContext === null || masterGain === null) return;
  if (audioContext.state === 'suspended') void audioContext.resume();
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFreq, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

/** Bright two-note chime when a mote is collected; higher when it was a risk bonus. */
export function playCollectSound(risky) {
  playTone(risky ? 880 : 660, risky ? 1320 : 990, 0.12, 'sine', 0.5);
  playTone(risky ? 1320 : 990, risky ? 1760 : 1320, 0.1, 'sine', 0.25);
}

/** Airy sweep for a dash. */
export function playDashSound() {
  playTone(240, 720, 0.18, 'triangle', 0.35);
}

/** Low thud when a wisp catches the ember. */
export function playHitSound() {
  playTone(180, 55, 0.3, 'sawtooth', 0.5);
}

/** Rising arpeggio when a new wave begins. */
export function playWaveSound() {
  playTone(440, 440, 0.09, 'square', 0.18);
  window.setTimeout(() => playTone(554, 554, 0.09, 'square', 0.18), 90);
  window.setTimeout(() => playTone(659, 659, 0.14, 'square', 0.18), 180);
}

/** Slow falling notes for game over. */
export function playGameOverSound() {
  playTone(392, 392, 0.22, 'triangle', 0.3);
  window.setTimeout(() => playTone(311, 311, 0.22, 'triangle', 0.3), 200);
  window.setTimeout(() => playTone(233, 196, 0.5, 'triangle', 0.3), 400);
}
