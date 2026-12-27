import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES, getVocabItemById } from '../data/categories';
import { EVERYDAY_EXPRESSIONS } from '../data/expressions';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import {
  AppProgressDatabase,
  EvaluationModality,
  EvaluationQuestion,
  VocabItem,
} from '../types/learning';
import { generateEvaluationQuestions } from './evaluationEngine';

export type ReviewDateFilter = 'all' | 'today' | '7d' | '30d';
export type ReviewMasteryFilter = 'all' | 'failed' | 'learning' | 'mastered';
export type ReviewContentType =
  | 'all'
  | 'vocabulario'
  | 'errores'
  | 'verbos'
  | 'gramatica'
  | 'reglas'
  | 'expresiones';

export type ReviewSessionMode =
  | 'flashcards'
  | 'multiple_choice'
  | 'manual'
  | 'audio'
  | 'drag_drop'
  | 'translation'
  | 'mixed';

export interface ReviewFilters {
  dateRange: ReviewDateFilter;
  categoryId: string; // 'ALL' or specific categoryId
  upToCategoryId: string; // 'ALL' or categoryId cutoff (e.g. "hasta Cocina")
  mastery: ReviewMasteryFilter;
  contentType: ReviewContentType;
}

export interface ReviewPoolItem {
  id: string;
  contentType: Exclude<ReviewContentType, 'all'>;
  categoryId?: string;
  titlePt: string;
  subtitleEs: string;
  detail: string;
  priorityScore: number; // Higher = needs more urgent review (mistakes first, mastered spaced out)
  masteryBadge: 'Fallada' | 'En refuerzo' | 'Estudiada' | 'Dominada';
  lastReviewedAt?: string;
  vocabItem?: VocabItem;
}

function passesDateFilter(isoDate: string | undefined, filter: ReviewDateFilter, nowMs: number): boolean {
  if (filter === 'all') return true;
  if (!isoDate) return false;
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return false;
  const diffDays = (nowMs - ts) / 86400000;
  if (filter === 'today') return diffDays <= 1;
  if (filter === '7d') return diffDays <= 7;
  if (filter === '30d') return diffDays <= 30;
  return true;
}

export function buildSmartReviewPool(
  db: AppProgressDatabase,
  filters: ReviewFilters,
  nowMs = Date.now()
): ReviewPoolItem[] {
  const items: ReviewPoolItem[] = [];

  const cutoffIndex =
    filters.upToCategoryId === 'ALL'
      ? -1
      : THEMATIC_CATEGORIES.findIndex((c) => c.id === filters.upToCategoryId);
  const allowedCategorySet =
    cutoffIndex >= 0
      ? new Set(THEMATIC_CATEGORIES.slice(0, cutoffIndex + 1).map((c) => c.id))
      : null;

  const categoryMatches = (catId?: string) => {
    if (filters.categoryId !== 'ALL' && catId !== filters.categoryId) return false;
    if (allowedCategorySet && catId && !allowedCategorySet.has(catId)) return false;
    return true;
  };

  // 1. Unresolved failed evaluation questions (highest priority in spaced repetition)
  if (filters.contentType === 'all' || filters.contentType === 'errores') {
    for (const fq of db.failedQuestions) {
      if (fq.resolved) continue;
      if (!categoryMatches(fq.categoryId)) continue;
      if (!passesDateFilter(fq.lastFailedAt, filters.dateRange, nowMs)) continue;
      if (filters.mastery === 'mastered') continue;

      const linkedVocab = fq.targetWordId ? getVocabItemById(fq.targetWordId) : undefined;
      items.push({
        id: `rev_fail_${fq.id}`,
        contentType: 'errores',
        categoryId: fq.categoryId,
        titlePt: fq.correctAnswer,
        subtitleEs: fq.prompt,
        detail: `Fallada ${fq.failCount} ${fq.failCount === 1 ? 'vez' : 'veces'} · Tu respuesta anterior: "${fq.userAnswer}"`,
        priorityScore: 100 + fq.failCount * 20,
        masteryBadge: 'Fallada',
        lastReviewedAt: fq.lastFailedAt,
        vocabItem: linkedVocab,
      });
    }
  }

  // 2. Studied / seen / favorite vocabulary items
  if (filters.contentType === 'all' || filters.contentType === 'vocabulario') {
    const studiedOrFavWordIds = new Set<string>([
      ...Object.keys(db.wordProgress).filter((id) => {
        const rec = db.wordProgress[id];
        return rec.studied || rec.mastered || rec.incorrectCount > 0;
      }),
      ...db.library.words,
    ]);

    for (const wordId of studiedOrFavWordIds) {
      const vocab = getVocabItemById(wordId);
      if (!vocab) continue;
      if (!categoryMatches(vocab.categoryId)) continue;

      const rec = db.wordProgress[wordId];
      const dateRef = rec?.lastReviewedAt ?? rec?.firstStudiedAt;
      if (!passesDateFilter(dateRef, filters.dateRange, nowMs)) continue;

      const hasErrors = (rec?.incorrectCount ?? 0) > 0;
      const isMastered = Boolean(rec?.mastered);

      if (filters.mastery === 'failed' && !hasErrors) continue;
      if (filters.mastery === 'learning' && isMastered) continue;
      if (filters.mastery === 'mastered' && !isMastered) continue;

      // Smart spaced repetition scoring:
      // errors boost priority; repeated correct streaks lower frequency
      const errorBoost = (rec?.incorrectCount ?? 0) * 18 + (rec?.partialCount ?? 0) * 8;
      const streakPenalty = (rec?.correctStreak ?? 0) * 12;
      const masteryPenalty = isMastered ? 35 : 0;
      const priorityScore = Math.max(1, 55 + errorBoost - streakPenalty - masteryPenalty);

      const masteryBadge: ReviewPoolItem['masteryBadge'] = hasErrors && !isMastered
        ? 'En refuerzo'
        : isMastered
          ? 'Dominada'
          : 'Estudiada';

      items.push({
        id: `rev_word_${vocab.id}`,
        contentType: 'vocabulario',
        categoryId: vocab.categoryId,
        titlePt: vocab.pt,
        subtitleEs: vocab.es,
        detail: `${vocab.subsection} · ${vocab.examplePt}`,
        priorityScore,
        masteryBadge,
        lastReviewedAt: dateRef,
        vocabItem: vocab,
      });
    }
  }

  // 3. Grammar studied
  if (filters.contentType === 'all' || filters.contentType === 'gramatica') {
    if (filters.mastery !== 'failed') {
      for (const gramId of db.completedGrammarIds) {
        const topic = GRAMMAR_TOPICS.find((t) => t.id === gramId);
        if (!topic) continue;
        items.push({
          id: `rev_gram_${topic.id}`,
          contentType: 'gramatica',
          titlePt: topic.ptTitle,
          subtitleEs: topic.title,
          detail: topic.summary,
          priorityScore: 30,
          masteryBadge: 'Estudiada',
        });
      }
    }
  }

  // 4. Rules studied
  if (filters.contentType === 'all' || filters.contentType === 'reglas') {
    if (filters.mastery !== 'failed') {
      const ruleIds = new Set([...db.completedRuleIds, ...db.library.rules]);
      for (const rId of ruleIds) {
        const rule = COMPARISON_RULES.find((r) => r.id === rId);
        if (!rule) continue;
        items.push({
          id: `rev_rule_${rule.id}`,
          contentType: 'reglas',
          titlePt: rule.pattern,
          subtitleEs: rule.title,
          detail: rule.explanation,
          priorityScore: 32,
          masteryBadge: 'Estudiada',
        });
      }
    }
  }

  // 5. Verbs worked
  if (filters.contentType === 'all' || filters.contentType === 'verbos') {
    if (filters.mastery !== 'failed') {
      const verbIds = new Set([...db.practicedVerbIds, ...db.library.verbs]);
      for (const vId of verbIds) {
        const verb = VERBS_DATA.find((v) => v.id === vId);
        if (!verb) continue;
        items.push({
          id: `rev_verb_${verb.id}`,
          contentType: 'verbos',
          titlePt: verb.infinitive,
          subtitleEs: verb.es,
          detail: `${verb.group} · ${verb.meaningNote}`,
          priorityScore: 36,
          masteryBadge: 'Estudiada',
        });
      }
    }
  }

  // 6. Expressions learned / saved
  if (filters.contentType === 'all' || filters.contentType === 'expresiones') {
    if (filters.mastery !== 'failed') {
      for (const expId of db.library.expressions) {
        const exp = EVERYDAY_EXPRESSIONS.find((e) => e.id === expId);
        if (!exp) continue;
        items.push({
          id: `rev_exp_${exp.id}`,
          contentType: 'expresiones',
          titlePt: exp.pt,
          subtitleEs: exp.es,
          detail: `${exp.situation} · ${exp.register}`,
          priorityScore: 34,
          masteryBadge: 'Estudiada',
        });
      }
    }
  }

  // Sort strictly by smart spaced-repetition priority descending
  items.sort((a, b) => b.priorityScore - a.priorityScore);
  return items;
}

export function generateReviewEvaluationQuestions(
  pool: ReviewPoolItem[],
  mode: Exclude<ReviewSessionMode, 'flashcards'>,
  count = 8
): EvaluationQuestion[] {
  const vocabItems = pool
    .map((p) => p.vocabItem)
    .filter((v): v is VocabItem => Boolean(v));

  const modalityMap: Record<Exclude<ReviewSessionMode, 'flashcards'>, EvaluationModality> = {
    multiple_choice: 'B_multiple_choice',
    manual: 'A_manual',
    audio: 'G_audio',
    drag_drop: 'D_drag_drop',
    translation: 'I_translation',
    mixed: 'J_comprehensive',
  };

  if (vocabItems.length === 0) {
    // Fallback to kitchen essentials if pool has only grammar/rules/verbs
    const fallback = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId: ALL_VOCAB_ITEMS[0].categoryId,
      modality: modalityMap[mode],
      questionCount: Math.min(count, 6),
    });
    return fallback.questions;
  }

  const targetModality = modalityMap[mode];
  const questions: EvaluationQuestion[] = [];
  const limit = Math.min(count, Math.max(vocabItems.length, 4));
  const mixedCycle: Exclude<EvaluationModality, 'J_comprehensive'>[] = [
    'A_manual',
    'B_multiple_choice',
    'G_audio',
    'D_drag_drop',
    'I_translation',
  ];

  for (let i = 0; i < limit; i++) {
    const item = vocabItems[i % vocabItems.length];
    const generated = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId: item.categoryId,
      modality:
        targetModality === 'J_comprehensive'
          ? mixedCycle[i % mixedCycle.length]
          : targetModality,
      questionCount: 1,
      seed: i * 97 + item.pt.length,
    });

    const match =
      generated.questions.find((q) => q.targetWordId === item.id) ?? generated.questions[0];
    if (match) {
      questions.push({
        ...match,
        id: `rev_q_${item.id}_${i}_${Date.now()}`,
      });
    }
  }

  return questions;
}
