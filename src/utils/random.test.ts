import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededRng, shuffleDeranged, trueShuffle } from './random.ts';

test('trueShuffle preserves multiset and produces varied permutations across runs', () => {
  const input = ['a', 'b', 'c', 'd', 'e', 'f'];
  const outputs = new Set<string>();

  for (let i = 0; i < 20; i++) {
    const shuffled = trueShuffle(input);
    assert.equal(shuffled.length, input.length);
    assert.deepEqual([...shuffled].sort(), [...input].sort());
    outputs.add(shuffled.join(','));
  }

  assert.ok(outputs.size >= 4, 'Expected runtime trueShuffle to vary across repeated calls');
});

test('shuffleDeranged eliminates fixed points and avoids constant [0,3,2,1] lockstep', () => {
  const items = ['um', 'dois', 'tres', 'quatro'];
  const observed = new Set<string>();

  for (let seed = 1; seed <= 30; seed++) {
    const rng = createSeededRng(seed * 97 + 13);
    const deranged = shuffleDeranged(items, (x) => x, rng);
    assert.equal(deranged.length, items.length);
    for (let idx = 0; idx < items.length; idx++) {
      assert.notEqual(
        deranged[idx],
        items[idx],
        `Fixed point at index ${idx} for seed ${seed}`
      );
    }
    observed.add(deranged.join('|'));
  }

  assert.ok(observed.size >= 4, 'Expected multiple distinct derangements');
});
