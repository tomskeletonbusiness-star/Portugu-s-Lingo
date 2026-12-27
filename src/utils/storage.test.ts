import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LIBRARY_STATE,
  isItemInBucket,
  loadLibraryState,
  saveLibraryState,
  StorageLike,
  toggleBucketItem,
  updateLibraryAudioSettings,
} from './storage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

test('toggleBucketItem adds and removes items cleanly without duplicates', () => {
  let state = { ...DEFAULT_LIBRARY_STATE };
  state = toggleBucketItem(state, 'words', 'cocina_ut_1');
  assert.equal(isItemInBucket(state, 'words', 'cocina_ut_1'), true);
  assert.deepEqual(state.words, ['cocina_ut_1']);

  state = toggleBucketItem(state, 'words', 'cocina_ut_1');
  assert.equal(isItemInBucket(state, 'words', 'cocina_ut_1'), false);
  assert.deepEqual(state.words, []);
});

test('saveLibraryState and loadLibraryState round-trip state safely', () => {
  const mem = createMemoryStorage();
  let state = toggleBucketItem(DEFAULT_LIBRARY_STATE, 'verbs', 'fazer');
  state = toggleBucketItem(state, 'pendingCategories', 'cocina');
  state = { ...state, reducedMotion: true };
  state = updateLibraryAudioSettings(state, { rate: 0.8 });

  saveLibraryState(state, mem);
  const loaded = loadLibraryState(mem);

  assert.deepEqual(loaded.verbs, ['fazer']);
  assert.deepEqual(loaded.pendingCategories, ['cocina']);
  assert.equal(loaded.reducedMotion, true);
  assert.equal(loaded.audioSettings.rate, 0.8);
});

test('loadLibraryState gracefully recovers from corrupted JSON', () => {
  const mem: StorageLike = {
    getItem: () => '{not-valid-json',
    setItem: () => {},
  };
  const loaded = loadLibraryState(mem);
  assert.deepEqual(loaded, DEFAULT_LIBRARY_STATE);
});
