import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getShortcutDigitLabel,
  moveOrderedWord,
  removeOrderedPosition,
  resolveBankIndexFromDigitKey,
  shiftOrderedWord,
  toggleBankWordSelection,
} from './sentenceOrderState';

test('getShortcutDigitLabel and resolveBankIndexFromDigitKey map 1-9 and 0 cleanly within bounds', () => {
  assert.equal(getShortcutDigitLabel(0), '1');
  assert.equal(getShortcutDigitLabel(8), '9');
  assert.equal(getShortcutDigitLabel(9), '0');
  assert.equal(getShortcutDigitLabel(10), null);

  assert.equal(resolveBankIndexFromDigitKey('1', 6), 0);
  assert.equal(resolveBankIndexFromDigitKey('6', 6), 5);
  assert.equal(resolveBankIndexFromDigitKey('7', 6), null);
  assert.equal(resolveBankIndexFromDigitKey('0', 6), null);
  assert.equal(resolveBankIndexFromDigitKey('0', 10), 9);
  assert.equal(resolveBankIndexFromDigitKey('a', 6), null);
});

test('toggleBankWordSelection places a word on first press and removes it on second press', () => {
  let state: number[] = [];
  state = toggleBankWordSelection(state, 0, 5);
  assert.deepEqual(state, [0]);

  state = toggleBankWordSelection(state, 2, 5);
  assert.deepEqual(state, [0, 2]);

  // Pressing bank index 0 again deselects it while preserving remaining order
  state = toggleBankWordSelection(state, 0, 5);
  assert.deepEqual(state, [2]);

  // Out-of-bounds index leaves state untouched
  assert.deepEqual(toggleBankWordSelection(state, 5, 5), [2]);
});

test('moveOrderedWord, shiftOrderedWord, and removeOrderedPosition reorder and remove placed words', () => {
  const initial = [2, 0, 3, 1];
  assert.deepEqual(moveOrderedWord(initial, 3, 0), [1, 2, 0, 3]);
  assert.deepEqual(moveOrderedWord(initial, 0, 2), [0, 3, 2, 1]);
  assert.deepEqual(moveOrderedWord(initial, 1, 1), initial);
  assert.deepEqual(shiftOrderedWord(initial, 1, -1), [0, 2, 3, 1]);
  assert.deepEqual(shiftOrderedWord(initial, 1, 1), [2, 3, 0, 1]);
  assert.deepEqual(shiftOrderedWord(initial, 0, -1), initial);
  assert.deepEqual(removeOrderedPosition(initial, 2), [2, 0, 1]);
});
