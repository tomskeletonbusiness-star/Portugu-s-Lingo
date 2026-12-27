import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSentence, contractPrepositionArticle } from './sentenceBuilder';

test('contractPrepositionArticle applies mandatory Portuguese contractions', () => {
  assert.equal(contractPrepositionArticle('em', 'a'), 'na');
  assert.equal(contractPrepositionArticle('em', 'o'), 'no');
  assert.equal(contractPrepositionArticle('para', 'a'), 'para a');
  assert.equal(contractPrepositionArticle('em', 'none'), 'em');
});

test('buildSentence constructs affirmative SVO sentence with contraction', () => {
  const res = buildSentence({
    subjectId: 'eu',
    mode: 'afirmativa',
    verbId: 'cozinhar',
    objectId: 'arroz',
    locationId: 'cozinha',
    connectorId: 'none',
  });
  assert.equal(res.ptSentence, 'Eu cozinho arroz na cozinha.');
  assert.equal(res.esTranslation, 'Yo cocino arroz en la cocina.');
  assert.ok(res.grammarExplanation.includes('contracción'));
});

test('buildSentence handles "A gente" with 3rd person singular conjugation and negation', () => {
  const res = buildSentence({
    subjectId: 'a_gente',
    mode: 'negativa',
    verbId: 'fazer',
    objectId: 'cafe',
    locationId: 'casa',
    connectorId: 'none',
  });
  assert.equal(res.ptSentence, 'A gente não faz café em casa.');
  assert.ok(res.grammarExplanation.includes('A gente'));
});

test('buildSentence formats questions and future correctly', () => {
  const question = buildSentence({
    subjectId: 'voce',
    mode: 'pregunta',
    verbId: 'comprar',
    objectId: 'pao',
    locationId: 'mercado',
    connectorId: 'none',
  });
  assert.equal(question.ptSentence, 'Você compra pão no mercado?');
  assert.equal(question.esTranslation, '¿Tú compras pan en el mercado?');

  const future = buildSentence({
    subjectId: 'nos',
    mode: 'futuro',
    verbId: 'estudar',
    objectId: 'portugues',
    locationId: 'none',
    connectorId: 'todo_dia',
  });
  assert.equal(future.ptSentence, 'Nós vamos estudar português todos os dias.');
});
