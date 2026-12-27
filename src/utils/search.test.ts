import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSearchText, searchPlatformContent } from './search';

test('normalizeSearchText strips accents and normalizes casing', () => {
  assert.equal(normalizeSearchText('  Coração  '), 'coracao');
  assert.equal(normalizeSearchText('Feijão'), 'feijao');
});

test('searchPlatformContent finds "Faca" when searching "cuchillo"', () => {
  const results = searchPlatformContent('cuchillo');
  const match = results.find((r) => r.type === 'vocabulario' && r.title === 'Faca');
  assert.ok(match, 'Expected Faca in search results for cuchillo');
  assert.equal(match.subtitle, 'cuchillo');
  assert.ok(match.meta.includes('Cocina'));
  assert.ok(match.meta.includes('femenino'));
});

test('searchPlatformContent matches without Portuguese accents (e.g., "coracao", "feijao")', () => {
  const resFeijao = searchPlatformContent('feijao');
  assert.ok(resFeijao.some((r) => r.title === 'Feijão'));

  const resCoracao = searchPlatformContent('coracao');
  assert.ok(resCoracao.some((r) => r.type === 'regla'));
});

test('searchPlatformContent finds verbs even by conjugated form ("faço")', () => {
  const results = searchPlatformContent('faço');
  assert.ok(results.some((r) => r.type === 'verbo' && r.title === 'Fazer'));
});

test('searchPlatformContent returns empty array for blank query', () => {
  assert.deepEqual(searchPlatformContent('   '), []);
});
