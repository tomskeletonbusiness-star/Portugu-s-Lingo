import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_VOCAB_ITEMS } from '../data/categories';
import {
  buildSentenceWordGlosses,
  getPortugueseWordGloss,
  scrambleSentenceWordGlosses,
} from './wordGloss';

test('getPortugueseWordGloss translates contractions clearly for Spanish speakers', () => {
  assert.match(getPortugueseWordGloss('ao'), /al/i);
  assert.match(getPortugueseWordGloss('à'), /a la/i);
  assert.match(getPortugueseWordGloss('às'), /a las/i);
  assert.match(getPortugueseWordGloss('no'), /en el/i);
  assert.match(getPortugueseWordGloss('na'), /en la/i);
  assert.match(getPortugueseWordGloss('do'), /del/i);
  assert.match(getPortugueseWordGloss('da'), /de la/i);
});

test('buildSentenceWordGlosses and scrambleSentenceWordGlosses cover drill sentences completely', () => {
  const drills = [
    'Eu não trabalho hoje no escritório.',
    'Nós vamos comprar pão na padaria.',
    'Você fez o café na cozinha?',
    'Eles falam português todos os dias.',
    'Eu gosto de estudar em casa à noite.',
    'Quando você chegar no aeroporto, me manda uma mensagem.',
    'Onde fica a farmácia mais próxima?',
    'Eu gostaria de pagar a conta no cartão ou no Pix.',
    'Tem leite gelado na geladeira.',
    'Se eu tiver tempo amanhã, vou à praia.',
    'Eu preciso de um copo de água e uma colher.',
    'Hoje a gente vai de ônibus para o centro.',
  ];

  for (const sentence of drills) {
    const tokens = buildSentenceWordGlosses(sentence);
    assert.ok(tokens.length >= 5);
    for (const tok of tokens) {
      assert.ok(
        tok.gloss.length > 0,
        `Missing Spanish gloss for token "${tok.word}" in "${sentence}"`
      );
    }

    const scrambled = scrambleSentenceWordGlosses(sentence, 42);
    assert.equal(scrambled.length, tokens.length);
  }
});

test('getPortugueseWordGloss resolves 100% of words in all category example sentences', () => {
  const foiGloss = getPortugueseWordGloss('Foi');
  const openCount = (foiGloss.match(/\(/g) ?? []).length;
  const closeCount = (foiGloss.match(/\)/g) ?? []).length;
  assert.equal(openCount, closeCount, `Unbalanced parentheses in Foi gloss: "${foiGloss}"`);
  const missing: string[] = [];
  for (const item of ALL_VOCAB_ITEMS) {
    for (const tok of buildSentenceWordGlosses(item.examplePt)) {
      if (!tok.gloss) {
        missing.push(`${tok.word} (${item.id})`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
