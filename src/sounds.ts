// Lightweight Web Audio API sound effects — no external audio files required

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCoinSound(muted: boolean) {
  if (muted) return;
  // Bright Mario-style double coin chime
  playTone(987.77, 0, 0.12, 'triangle', 0.16); // B5
  playTone(1318.51, 0.09, 0.28, 'triangle', 0.18); // E6
}

export function playSpendSound(muted: boolean) {
  if (muted) return;
  playTone(523.25, 0, 0.12, 'sine', 0.12); // C5
  playTone(392.0, 0.09, 0.18, 'sine', 0.12); // G4
}

export function playPiggyPop(muted: boolean) {
  if (muted) return;
  playTone(620, 0, 0.08, 'sine', 0.12);
  playTone(880, 0.06, 0.12, 'sine', 0.12);
}

export function playLevelUpFanfare(muted: boolean) {
  if (muted) return;
  // Cheerful ascending fanfare: C5 - E5 - G5 - C6!
  const notes = [
    { f: 523.25, t: 0, d: 0.14 },
    { f: 659.25, t: 0.12, d: 0.14 },
    { f: 783.99, t: 0.24, d: 0.14 },
    { f: 1046.5, t: 0.38, d: 0.48 },
    { f: 1318.51, t: 0.52, d: 0.45 },
  ];
  notes.forEach((n) => playTone(n.f, n.t, n.d, 'triangle', 0.18));
}
