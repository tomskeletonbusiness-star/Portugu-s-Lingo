import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getContinueKeyKind,
  isPlainEnterKey,
  isPlainSpaceKey,
  resolveEnterAction,
  shouldIgnoreEnterForTargetInfo,
} from './keyboardContinue';

test('isPlainEnterKey and isPlainSpaceKey accept plain keys and reject modified, repeated, or composing keys', () => {
  assert.equal(isPlainEnterKey({ key: 'Enter' }), true);
  assert.equal(isPlainEnterKey({ key: ' ' }), false);
  assert.equal(isPlainSpaceKey({ key: ' ' }), true);
  assert.equal(isPlainSpaceKey({ key: 'Spacebar' }), true);
  assert.equal(isPlainSpaceKey({ key: ' ', shiftKey: true }), false);
  assert.equal(getContinueKeyKind({ key: 'Enter' }), 'enter');
  assert.equal(getContinueKeyKind({ key: ' ' }), 'space');
  assert.equal(getContinueKeyKind({ key: 'a' }), null);
  assert.equal(isPlainEnterKey({ key: 'Enter', shiftKey: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', ctrlKey: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', metaKey: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', altKey: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', repeat: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', isComposing: true }), false);
  assert.equal(isPlainEnterKey({ key: 'Enter', defaultPrevented: true }), false);
});

test('shouldIgnoreEnterForTargetInfo protects unrelated buttons/inputs while allowing allowed selectors and disabled controls', () => {
  assert.equal(shouldIgnoreEnterForTargetInfo(null), false);
  assert.equal(shouldIgnoreEnterForTargetInfo({ tagName: 'BODY' }), false);
  assert.equal(shouldIgnoreEnterForTargetInfo({ tagName: 'BUTTON' }), true);
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'BUTTON', matchesAllowSelector: true }),
    false
  );
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'BUTTON', disabled: true }, { allowDisabled: true }),
    false
  );
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'INPUT', disabled: true }, { allowDisabled: true }),
    false
  );
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'INPUT', disabled: false }, { allowDisabled: true }),
    true
  );
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'DIV', role: 'button', disabled: false }, { allowDisabled: true }),
    true
  );
  assert.equal(
    shouldIgnoreEnterForTargetInfo({ tagName: 'DIV', role: 'button', disabled: true }, { allowDisabled: true }),
    false
  );
  assert.equal(shouldIgnoreEnterForTargetInfo({ tagName: 'TEXTAREA' }), true);
  assert.equal(shouldIgnoreEnterForTargetInfo({ tagName: 'SELECT' }), true);
  assert.equal(shouldIgnoreEnterForTargetInfo({ tagName: 'A', hasHref: true }), true);
});

test('resolveEnterAction transitions check -> advance -> exit cleanly for Enter and Spacebar', () => {
  assert.equal(
    resolveEnterAction({
      keyKind: 'enter',
      hasFeedback: false,
      isAnswerReady: false,
      isTargetIgnored: false,
    }),
    'none'
  );

  assert.equal(
    resolveEnterAction({
      keyKind: 'enter',
      hasFeedback: false,
      isAnswerReady: true,
      isTextInputFocused: true,
      isTargetIgnored: true,
    }),
    'check'
  );

  // Spacebar inside an enabled text input must NOT submit/check so users can type spaces
  assert.equal(
    resolveEnterAction({
      keyKind: 'space',
      hasFeedback: false,
      isAnswerReady: true,
      isTextInputFocused: true,
      isTextInputEnabled: true,
      isTargetIgnored: true,
    }),
    'none'
  );

  // Spacebar after feedback when input is disabled or blurred DOES advance
  assert.equal(
    resolveEnterAction({
      keyKind: 'space',
      hasFeedback: true,
      isAnswerReady: true,
      isTextInputFocused: false,
      isTextInputEnabled: false,
      isTargetIgnored: false,
    }),
    'advance'
  );

  // Spacebar on results screen exits cleanly
  assert.equal(
    resolveEnterAction({
      keyKind: 'space',
      isFinished: true,
      hasFeedback: false,
      isAnswerReady: false,
      isTargetIgnored: false,
    }),
    'exit'
  );

  // Modal blocks all background shortcuts
  assert.equal(
    resolveEnterAction({
      keyKind: 'space',
      isModalOpen: true,
      hasFeedback: true,
      isAnswerReady: true,
      isTargetIgnored: false,
    }),
    'none'
  );
});
