// Subtle procedural Chinese pentatonic chime / guzheng pluck synthesizer (Web Audio API)

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay blocks
    });
  }
  return sharedCtx;
}

function playPluck(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  harmonic.type = 'sine';
  harmonic.frequency.setValueAtTime(freq * 2, now);

  const hGain = ctx.createGain();
  hGain.gain.setValueAtTime(volume * 0.25, now);
  hGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  harmonic.connect(hGain);
  hGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + duration + 0.05);
  harmonic.stop(now + duration + 0.05);
}

export function playChime(
  kind: 'select' | 'positive' | 'dramatic' | 'rankup' | 'ending' | 'start',
  muted: boolean
): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  // D major pentatonic: D4(293.66), E4(329.63), F#4(369.99), A4(440), B4(493.88), D5(587.33), E5(659.25)
  switch (kind) {
    case 'select':
      playPluck(ctx, 440, 0, 0.35, 0.09);
      break;
    case 'start':
      playPluck(ctx, 293.66, 0, 0.6, 0.1);
      playPluck(ctx, 440, 0.12, 0.7, 0.09);
      playPluck(ctx, 587.33, 0.24, 0.9, 0.08);
      break;
    case 'positive':
      playPluck(ctx, 369.99, 0, 0.45, 0.09);
      playPluck(ctx, 493.88, 0.1, 0.65, 0.09);
      break;
    case 'dramatic':
      playPluck(ctx, 293.66, 0, 0.7, 0.1);
      playPluck(ctx, 329.63, 0.15, 0.65, 0.08);
      break;
    case 'rankup':
      playPluck(ctx, 369.99, 0, 0.5, 0.09);
      playPluck(ctx, 440, 0.1, 0.55, 0.09);
      playPluck(ctx, 587.33, 0.22, 0.85, 0.11);
      playPluck(ctx, 659.25, 0.34, 1.0, 0.09);
      break;
    case 'ending':
      playPluck(ctx, 293.66, 0, 0.8, 0.09);
      playPluck(ctx, 369.99, 0.16, 0.8, 0.09);
      playPluck(ctx, 440, 0.32, 0.95, 0.09);
      playPluck(ctx, 587.33, 0.52, 1.35, 0.11);
      break;
  }
}
