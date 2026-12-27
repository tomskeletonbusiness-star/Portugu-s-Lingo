import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES } from '../data/categories';
import { EVERYDAY_EXPRESSIONS } from '../data/expressions';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import { BUILDER_OBJECTS } from '../utils/sentenceBuilder';
import {
  getExpressionVisualKey,
  getGrammarVisualKey,
  getRuleVisualKey,
  getSentenceDrillVisualKey,
  getSentenceObjectVisualKey,
  getVerbVisualKey,
} from '../utils/practiceVisuals';
import { hasCustomVisualGraphic } from './VisualIllustration';

test('expanded thematic categories meet depth target without duplicate IDs', () => {
  assert.equal(THEMATIC_CATEGORIES.length, 28);
  assert.ok(
    ALL_VOCAB_ITEMS.length >= 370,
    `Expected >= 370 vocabulary items, found ${ALL_VOCAB_ITEMS.length}`
  );

  const seenIds = new Set<string>();
  for (const cat of THEMATIC_CATEGORIES) {
    const count = cat.subsections.reduce((sum, s) => sum + s.items.length, 0);
    assert.ok(count >= 10, `Category "${cat.id}" only has ${count} items (expected >= 10)`);
    for (const sub of cat.subsections) {
      for (const item of sub.items) {
        assert.ok(!seenIds.has(item.id), `Duplicate VocabItem id found: ${item.id}`);
        seenIds.add(item.id);
      }
    }
  }
});

test('every vocabulary word (100%) resolves to a dedicated custom SVG illustration', () => {
  const missingCustomGraphic: string[] = [];
  const unmappedItems: string[] = [];

  for (const item of ALL_VOCAB_ITEMS) {
    if (!item.visualKey) {
      unmappedItems.push(`${item.id} (${item.pt})`);
    } else if (!hasCustomVisualGraphic(item.visualKey)) {
      missingCustomGraphic.push(`${item.id} (${item.pt} -> ${item.visualKey})`);
    }
  }

  assert.deepEqual(unmappedItems, []);
  assert.deepEqual(missingCustomGraphic, []);
});

test('every verb, grammar topic, rule, expression, and sentence drill resolves to a custom SVG illustration', () => {
  const invalid: string[] = [];

  for (const v of VERBS_DATA) {
    const key = getVerbVisualKey(v.id);
    if (!hasCustomVisualGraphic(key)) invalid.push(`verb:${v.id}->${key}`);
  }
  for (const t of GRAMMAR_TOPICS) {
    const key = getGrammarVisualKey(t.id);
    if (!hasCustomVisualGraphic(key)) invalid.push(`grammar:${t.id}->${key}`);
  }
  for (const r of COMPARISON_RULES) {
    const key = getRuleVisualKey(r.id);
    if (!hasCustomVisualGraphic(key)) invalid.push(`rule:${r.id}->${key}`);
  }
  for (const e of EVERYDAY_EXPRESSIONS) {
    const key = getExpressionVisualKey(e.situation, e.id);
    if (!hasCustomVisualGraphic(key)) invalid.push(`exp:${e.id}->${key}`);
  }
  for (const obj of BUILDER_OBJECTS) {
    const key = getSentenceObjectVisualKey(obj.id);
    if (!hasCustomVisualGraphic(key)) invalid.push(`sb_obj:${obj.id}->${key}`);
  }
  for (let i = 1; i <= 12; i++) {
    const drillId = `sd_${i}`;
    const key = getSentenceDrillVisualKey(drillId);
    if (!hasCustomVisualGraphic(key)) invalid.push(`sb_drill:${drillId}->${key}`);
  }

  assert.deepEqual(invalid, []);
});
