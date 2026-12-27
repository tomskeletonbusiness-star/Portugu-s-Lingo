import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getMobileFramingLabel,
  getMobileScaleLabel,
  resolveEffectivePhoneMode,
  sanitizeMobileFramingConfig,
} from './mobileFrame.ts';

test('resolveEffectivePhoneMode activates phone framing automatically below 768px or on coarse-touch phones and respects overrides', () => {
  assert.equal(resolveEffectivePhoneMode('auto', 390), true);
  assert.equal(resolveEffectivePhoneMode('auto', 767), true);
  assert.equal(resolveEffectivePhoneMode('auto', 820, false), false);
  assert.equal(resolveEffectivePhoneMode('auto', 820, true), true);
  assert.equal(resolveEffectivePhoneMode('auto', 1440, true), false);
  assert.equal(resolveEffectivePhoneMode('auto', 1440), false);

  assert.equal(resolveEffectivePhoneMode('phone', 1440), true);
  assert.equal(resolveEffectivePhoneMode('desktop', 390, true), false);
});

test('sanitizeMobileFramingConfig defaults safely on malformed inputs', () => {
  assert.deepEqual(sanitizeMobileFramingConfig(null), {
    mode: 'auto',
    scale: 'compact',
  });
  assert.deepEqual(sanitizeMobileFramingConfig({ mode: 'invalid', scale: 'huge' }), {
    mode: 'auto',
    scale: 'compact',
  });
  assert.deepEqual(sanitizeMobileFramingConfig({ mode: 'phone', scale: 'balanced' }), {
    mode: 'phone',
    scale: 'balanced',
  });
});

test('labels return clear Spanish names for modes and scales', () => {
  assert.equal(getMobileFramingLabel('auto'), 'Automático');
  assert.equal(getMobileFramingLabel('phone'), 'Teléfono (Duolingo)');
  assert.equal(getMobileScaleLabel('compact'), 'Compacto (Duolingo)');
});
