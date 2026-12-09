// Lightweight Web Audio API sound synthesizer — zero external audio assets required.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;

  try {
    if (!sharedAudioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      sharedAudioCtx = new AudioCtx();
    }

    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }

    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext, duration: number, decayPower = 1): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const bufferSize = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const progress = i / bufferSize;
    const envelope = Math.pow(Math.sin(progress * Math.PI), decayPower);
    data[i] = (Math.random() * 2 - 1) * envelope;
  }

  return buffer;
}

/**
 * Soft paper-touch & subtle hardcover tap when selecting an option.
 */
export function playOptionTap(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Short, soft paper brush
    const brushDuration = 0.048;
    const brushSource = ctx.createBufferSource();
    brushSource.buffer = createNoiseBuffer(ctx, brushDuration, 0.8);

    const brushFilter = ctx.createBiquadFilter();
    brushFilter.type = "bandpass";
    brushFilter.frequency.setValueAtTime(1100, now);
    brushFilter.frequency.exponentialRampToValueAtTime(1650, now + brushDuration);
    brushFilter.Q.value = 1.1;

    const brushGain = ctx.createGain();
    brushGain.gain.setValueAtTime(0.18, now);
    brushGain.gain.exponentialRampToValueAtTime(0.001, now + brushDuration);

    brushSource.connect(brushFilter);
    brushFilter.connect(brushGain);
    brushGain.connect(ctx.destination);

    // 2. Subtle warm book-cover thump underneath
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(145, now);
    thump.frequency.exponentialRampToValueAtTime(68, now + 0.032);

    thumpGain.gain.setValueAtTime(0.055, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);

    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);

    brushSource.start(now);
    brushSource.stop(now + brushDuration + 0.005);
    thump.start(now);
    thump.stop(now + 0.038);
  } catch {
    // Ignore audio playback errors
  }
}

/**
 * Multi-stage paper page turn (page lift, arc rustle, and soft settle).
 */
export function playPageFlip(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // Stage 1: Crisp thumb/page lift
    const liftDuration = 0.045;
    const lift = ctx.createBufferSource();
    lift.buffer = createNoiseBuffer(ctx, liftDuration, 0.6);

    const liftFilter = ctx.createBiquadFilter();
    liftFilter.type = "highpass";
    liftFilter.frequency.setValueAtTime(2500, now);

    const liftGain = ctx.createGain();
    liftGain.gain.setValueAtTime(0.16, now);
    liftGain.gain.exponentialRampToValueAtTime(0.001, now + liftDuration);

    lift.connect(liftFilter);
    liftFilter.connect(liftGain);
    liftGain.connect(ctx.destination);

    // Stage 2: Main paper arc sweep
    const sweepDuration = 0.22;
    const sweep = ctx.createBufferSource();
    sweep.buffer = createNoiseBuffer(ctx, sweepDuration, 0.75);

    const sweepFilter = ctx.createBiquadFilter();
    sweepFilter.type = "bandpass";
    sweepFilter.frequency.setValueAtTime(1900, now + 0.015);
    sweepFilter.frequency.exponentialRampToValueAtTime(580, now + sweepDuration);
    sweepFilter.Q.value = 0.95;

    const sweepGain = ctx.createGain();
    sweepGain.gain.setValueAtTime(0.001, now);
    sweepGain.gain.linearRampToValueAtTime(0.32, now + 0.04);
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + sweepDuration);

    sweep.connect(sweepFilter);
    sweepFilter.connect(sweepGain);
    sweepGain.connect(ctx.destination);

    // Stage 3: Soft page settle onto the opposite side
    const settleStart = now + 0.145;
    const settleDuration = 0.075;
    const settle = ctx.createBufferSource();
    settle.buffer = createNoiseBuffer(ctx, settleDuration, 1.1);

    const settleFilter = ctx.createBiquadFilter();
    settleFilter.type = "lowpass";
    settleFilter.frequency.setValueAtTime(520, settleStart);
    settleFilter.frequency.exponentialRampToValueAtTime(240, settleStart + settleDuration);

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.14, settleStart);
    settleGain.gain.exponentialRampToValueAtTime(0.001, settleStart + settleDuration);

    settle.connect(settleFilter);
    settleFilter.connect(settleGain);
    settleGain.connect(ctx.destination);

    lift.start(now);
    lift.stop(now + liftDuration + 0.005);
    sweep.start(now + 0.015);
    sweep.stop(now + sweepDuration + 0.005);
    settle.start(settleStart);
    settle.stop(settleStart + settleDuration + 0.005);
  } catch {
    // Ignore audio playback errors
  }
}

/**
 * Warm two-note chime when personalized recommendations are revealed.
 */
export function playSuccessChime(enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25]; // C5 -> E5

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 0.32);
    });
  } catch {
    // Ignore audio playback errors
  }
}
