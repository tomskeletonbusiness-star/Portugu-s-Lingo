import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getHapticPattern,
  getSoundHapticsConfig,
  getSoundToneSequence,
  playAnswerOutcomeFeedback,
  playTapHaptic,
  setSoundHapticsConfig,
} from './soundHaptics.ts';

test('soundHaptics sequences remain short, soft, and non-robotic across all events', () => {
  const tap = getSoundToneSequence('tap');
  const correct = getSoundToneSequence('correct');
  const partial = getSoundToneSequence('partial');
  const incorrect = getSoundToneSequence('incorrect');
  const complete = getSoundToneSequence('complete');

  assert.equal(tap.length, 1);
  assert.ok(tap[0].durationMs <= 60);
  assert.ok(tap[0].gain <= 0.1);

  // Correct chime ascends cleanly
  assert.equal(correct.length, 3);
  assert.ok(correct[0].freqStart < correct[1].freqStart);
  assert.ok(correct[1].freqStart < correct[2].freqStart);

  // Incorrect tone descends softly
  assert.equal(incorrect.length, 2);
  assert.ok(incorrect[0].freqStart > incorrect[1].freqStart);

  assert.equal(partial.length, 2);
  assert.equal(complete.length, 4);
});

test('haptic patterns and config clamping work safely in non-DOM environments', () => {
  assert.equal(getHapticPattern('tap'), 8);
  assert.ok(Array.isArray(getHapticPattern('correct')));

  setSoundHapticsConfig({ enabled: false, volume: 1.8 });
  assert.deepEqual(getSoundHapticsConfig(), { enabled: false, volume: 1 });

  // Safe no-op calls without window/AudioContext
  playTapHaptic();
  playAnswerOutcomeFeedback('correct');
  playAnswerOutcomeFeedback('incorrect');

  setSoundHapticsConfig({ enabled: true, volume: 0.9 });
  assert.deepEqual(getSoundHapticsConfig(), { enabled: true, volume: 0.9 });
});
