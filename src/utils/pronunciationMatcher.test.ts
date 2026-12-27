import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSpokenPronunciation,
  toPtBrPhoneticKey,
} from './pronunciationMatcher';

test('toPtBrPhoneticKey normalizes common Sudeste Brazilian Portuguese equivalents', () => {
  assert.equal(toPtBrPhoneticKey('Brasil'), toPtBrPhoneticKey('Braziu'));
  assert.equal(toPtBrPhoneticKey('leite'), toPtBrPhoneticKey('leitchi'));
  assert.equal(toPtBrPhoneticKey('pão'), toPtBrPhoneticKey('pau'));
  assert.equal(toPtBrPhoneticKey('café'), toPtBrPhoneticKey('kafi'));
});

test('evaluateSpokenPronunciation picks the best hypothesis among alternatives', () => {
  const res = evaluateSpokenPronunciation({
    targetSentence: 'Eu gosto muito do suco de abacaxi',
    alternatives: [
      'eu costo muito do suco di abakasi',
      'eu gosto muito do suco de abacaxi',
    ],
  });
  assert.equal(res.passed, true);
  assert.equal(res.verdict, 'correct');
  assert.equal(res.scorePercent, 100);
  assert.ok(res.wordAlignments.every((w) => w.status === 'match'));
});

test('evaluateSpokenPronunciation rejects clearly wrong sentences', () => {
  const res = evaluateSpokenPronunciation({
    targetSentence: 'Onde fica a estação do metrô',
    alternatives: ['eu quero comprar pão e queijo agora'],
  });
  assert.equal(res.passed, false);
  assert.equal(res.verdict, 'incorrect');
  assert.ok(res.scorePercent < 50);
});

test('evaluateSpokenPronunciation highlights missing words and gives phonetic tips', () => {
  const res = evaluateSpokenPronunciation({
    targetSentence: 'Bom dia, eu quero um pão com café',
    alternatives: ['Bom dia eu quero café'],
  });
  assert.equal(res.passed, false);
  const pao = res.wordAlignments.find((w) => w.normalizedTarget === 'pao');
  assert.equal(pao?.status, 'missing');
  assert.match(pao?.tip ?? '', /Nasaliza/i);
});

test('evaluateSpokenPronunciation accepts colloquial Brazilian reductions like pro/ta/ce', () => {
  const res = evaluateSpokenPronunciation({
    targetSentence: 'Você está indo para o trabalho',
    alternatives: ['cê tá indo pro trabalho'],
  });
  assert.equal(res.passed, true);
  assert.ok(res.scorePercent >= 85);
});
