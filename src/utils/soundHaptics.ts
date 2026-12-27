import { AnswerVerdict } from '../types/learning';

export type SoundFeedbackKind = 'tap' | 'pop' | 'correct' | 'partial' | 'incorrect' | 'complete';

export interface ToneNote {
  freqStart: number;
  freqEnd?: number;
  delayMs: number;
  durationMs: number;
  gain: number;
  harmonicMix?: number;
  shimmerMix?: number;
}

let soundHapticsConfig = {
  enabled: true,
  volume: 1,
};

let sharedAudioCtx: AudioContext | null = null;
let sharedDelayNode: DelayNode | null = null;
let sharedDelayGain: GainNode | null = null;
let sharedMasterFilter: BiquadFilterNode | null = null;

export function setSoundHapticsConfig(next: { enabled?: boolean; volume?: number }) {
  soundHapticsConfig = {
    enabled: next.enabled ?? soundHapticsConfig.enabled,
    volume:
      typeof next.volume === 'number' && !Number.isNaN(next.volume)
        ? Math.min(1, Math.max(0, next.volume))
        : soundHapticsConfig.volume,
  };
}

export function getSoundHapticsConfig() {
  return { ...soundHapticsConfig };
}

export function getHapticPattern(kind: SoundFeedbackKind): number | number[] {
  switch (kind) {
    case 'tap':
      return 6;
    case 'pop':
      return 10;
    case 'correct':
      return [10, 22, 16];
    case 'partial':
      return [12, 26, 12];
    case 'incorrect':
      return [22, 28, 18];
    case 'complete':
      return [14, 22, 16, 22, 26];
  }
}

function semitoneRatio(semitones: number): number {
  return Math.pow(2, semitones / 12);
}

export function getSoundToneSequence(kind: SoundFeedbackKind, comboStreak = 0): ToneNote[] {
  // Ascending pentatonic lift for consecutive correct streaks (capped softly at +7 semitones)
  const liftSemis =
    kind === 'correct' && comboStreak > 1
      ? Math.min(7, [0, 0, 2, 4, 5, 7][Math.min(5, comboStreak)])
      : 0;
  const mult = semitoneRatio(liftSemis);

  switch (kind) {
    case 'tap':
      // Crisp, velvety wooden-glass marimba tick
      return [
        { freqStart: 587.33, freqEnd: 740, delayMs: 0, durationMs: 38, gain: 0.055, harmonicMix: 0.16 },
      ];
    case 'pop':
      // Delicate bubble-pluck for matching pairs / revealing cards
      return [
        { freqStart: 440, freqEnd: 660, delayMs: 0, durationMs: 62, gain: 0.07, harmonicMix: 0.2 },
      ];
    case 'correct':
      // Lush layered major-9th celesta chime (scales up gracefully with combo streak)
      return [
        { freqStart: 523.25 * mult, delayMs: 0, durationMs: 170, gain: 0.105, harmonicMix: 0.22, shimmerMix: 0.1 },
        { freqStart: 659.25 * mult, delayMs: 52, durationMs: 195, gain: 0.115, harmonicMix: 0.2, shimmerMix: 0.12 },
        { freqStart: 783.99 * mult, delayMs: 106, durationMs: 260, gain: 0.12, harmonicMix: 0.18, shimmerMix: 0.14 },
        { freqStart: 1046.5 * mult, delayMs: 162, durationMs: 310, gain: 0.075, harmonicMix: 0.12, shimmerMix: 0.1 },
      ];
    case 'partial':
      // Warm gentle double nudge (D5 -> E5)
      return [
        { freqStart: 587.33, delayMs: 0, durationMs: 130, gain: 0.09, harmonicMix: 0.15 },
        { freqStart: 659.25, delayMs: 92, durationMs: 175, gain: 0.09, harmonicMix: 0.14 },
      ];
    case 'incorrect':
      // Soft muffled low acoustic cue (warm, encouraging, never harsh)
      return [
        { freqStart: 293.66, freqEnd: 261.63, delayMs: 0, durationMs: 135, gain: 0.095, harmonicMix: 0.08 },
        { freqStart: 220, freqEnd: 196, delayMs: 96, durationMs: 210, gain: 0.1, harmonicMix: 0.06 },
      ];
    case 'complete':
      // Studio celesta chord fanfare (C5 -> E5 -> G5 -> B5 -> C6 + warm bass anchor)
      return [
        { freqStart: 261.63, delayMs: 0, durationMs: 420, gain: 0.065, harmonicMix: 0.08 },
        { freqStart: 523.25, delayMs: 0, durationMs: 185, gain: 0.095, harmonicMix: 0.2, shimmerMix: 0.1 },
        { freqStart: 659.25, delayMs: 68, durationMs: 210, gain: 0.105, harmonicMix: 0.2, shimmerMix: 0.12 },
        { freqStart: 783.99, delayMs: 136, durationMs: 245, gain: 0.11, harmonicMix: 0.18, shimmerMix: 0.12 },
        { freqStart: 987.77, delayMs: 204, durationMs: 290, gain: 0.095, harmonicMix: 0.16, shimmerMix: 0.14 },
        { freqStart: 1046.5, delayMs: 268, durationMs: 440, gain: 0.12, harmonicMix: 0.18, shimmerMix: 0.16 },
      ];
  }
}

function getAudioBus(): { ctx: AudioContext; dry: AudioNode; wet: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
    sharedMasterFilter = sharedAudioCtx.createBiquadFilter();
    sharedMasterFilter.type = 'lowpass';
    sharedMasterFilter.frequency.value = 4800;
    sharedMasterFilter.Q.value = 0.7;
    sharedMasterFilter.connect(sharedAudioCtx.destination);

    // Subtle soft ambient tail (echo-reverb warmth)
    sharedDelayNode = sharedAudioCtx.createDelay(0.5);
    sharedDelayNode.delayTime.value = 0.11;
    sharedDelayGain = sharedAudioCtx.createGain();
    sharedDelayGain.gain.value = 0.14;
    const feedbackFilter = sharedAudioCtx.createBiquadFilter();
    feedbackFilter.type = 'lowpass';
    feedbackFilter.frequency.value = 2600;
    sharedDelayNode.connect(feedbackFilter);
    feedbackFilter.connect(sharedDelayGain);
    sharedDelayGain.connect(sharedMasterFilter);
  }

  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }

  return {
    ctx: sharedAudioCtx,
    dry: sharedMasterFilter ?? sharedAudioCtx.destination,
    wet: sharedDelayNode ?? sharedAudioCtx.destination,
  };
}

function triggerVibrate(kind: SoundFeedbackKind) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(getHapticPattern(kind));
  } catch {
    // Ignore vibration errors on unsupported browsers
  }
}

function triggerSoftTones(
  kind: SoundFeedbackKind,
  volumeOverride?: number,
  comboStreak = 0
) {
  const bus = getAudioBus();
  if (!bus) return;

  const { ctx, dry, wet } = bus;
  const vol =
    typeof volumeOverride === 'number'
      ? Math.min(1, Math.max(0, volumeOverride))
      : soundHapticsConfig.volume;
  if (vol <= 0.01) return;

  const now = ctx.currentTime;
  const notes = getSoundToneSequence(kind, comboStreak);
  const sendToWet = kind === 'correct' || kind === 'complete' || kind === 'pop';

  for (const note of notes) {
    const startSec = now + note.delayMs / 1000;
    const durSec = Math.max(0.032, note.durationMs / 1000);
    const peakGain = Math.max(0.002, note.gain * vol);

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freqStart, startSec);
    if (note.freqEnd && note.freqEnd !== note.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(note.freqEnd, startSec + durSec);
    }

    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(peakGain, startSec + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startSec + durSec);

    osc.connect(env);
    env.connect(dry);
    if (sendToWet) env.connect(wet);
    osc.start(startSec);
    osc.stop(startSec + durSec + 0.02);

    if (note.harmonicMix && note.harmonicMix > 0) {
      const overtone = ctx.createOscillator();
      const overEnv = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note.freqStart * 2, startSec);
      const overDur = Math.min(durSec * 0.62, 0.14);
      overEnv.gain.setValueAtTime(0.0001, startSec);
      overEnv.gain.linearRampToValueAtTime(peakGain * note.harmonicMix, startSec + 0.005);
      overEnv.gain.exponentialRampToValueAtTime(0.0001, startSec + overDur);
      overtone.connect(overEnv);
      overEnv.connect(dry);
      overtone.start(startSec);
      overtone.stop(startSec + overDur + 0.015);
    }

    if (note.shimmerMix && note.shimmerMix > 0) {
      const shimmer = ctx.createOscillator();
      const shimmerEnv = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(note.freqStart * 3, startSec + 0.008);
      const shimDur = Math.min(durSec * 0.45, 0.12);
      shimmerEnv.gain.setValueAtTime(0.0001, startSec + 0.008);
      shimmerEnv.gain.linearRampToValueAtTime(peakGain * note.shimmerMix, startSec + 0.015);
      shimmerEnv.gain.exponentialRampToValueAtTime(0.0001, startSec + shimDur);
      shimmer.connect(shimmerEnv);
      shimmerEnv.connect(dry);
      if (sendToWet) shimmerEnv.connect(wet);
      shimmer.start(startSec + 0.008);
      shimmer.stop(startSec + shimDur + 0.015);
    }
  }
}

export function playSoundHaptic(
  kind: SoundFeedbackKind,
  options?: { enabled?: boolean; volume?: number; comboStreak?: number }
) {
  const enabled = options?.enabled ?? soundHapticsConfig.enabled;
  if (!enabled) return;
  triggerVibrate(kind);
  triggerSoftTones(kind, options?.volume, options?.comboStreak ?? 0);
}

export function playTapHaptic(options?: { enabled?: boolean; volume?: number }) {
  playSoundHaptic('tap', options);
}

export function playPopHaptic(options?: { enabled?: boolean; volume?: number }) {
  playSoundHaptic('pop', options);
}

export function playAnswerOutcomeFeedback(
  verdict: AnswerVerdict,
  options?: { enabled?: boolean; volume?: number; comboStreak?: number }
) {
  playSoundHaptic(verdict, options);
}
