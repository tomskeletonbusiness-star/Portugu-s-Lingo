import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES } from '../data/categories';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import {
  AppProgressDatabase,
  MasteryStatus,
  ThematicCategory,
  WordLearningRecord,
} from '../types/learning';

export interface SubsectionProgressSummary {
  code: string;
  title: string;
  totalItems: number;
  seenCount: number;
  studiedCount: number;
  masteredCount: number;
  pendingCount: number;
  percent: number;
}

export interface CategoryProgressSummary {
  categoryId: string;
  name: string;
  ptName: string;
  totalItems: number;
  seenCount: number;
  studiedCount: number;
  masteredCount: number;
  pendingCount: number;
  percent: number;
  passedEvaluationsCount: number;
  masteryLabel: 'Sin iniciar' | 'En progreso' | 'Avanzado' | 'Dominada';
  subsections: SubsectionProgressSummary[];
}

export interface SectionProgressSummary {
  overallPercent: number;
  categoriesPercent: number;
  grammarPercent: number;
  rulesPercent: number;
  verbsPercent: number;
  totalWords: number;
  seenWords: number;
  studiedWords: number;
  masteredWords: number;
  completedEvaluations: number;
  passedEvaluations: number;
  averageEvalScore: number;
}

export function getWordMasteryStatus(record?: WordLearningRecord): MasteryStatus {
  if (!record) return 'unseen';
  if (record.mastered) return 'mastered';
  if (record.studied) return 'studied';
  if (record.seen) return 'seen';
  return 'unseen';
}

function calculateItemWeightedPercent(
  items: { id: string }[],
  wordProgress: Record<string, WordLearningRecord>
): {
  seenCount: number;
  studiedCount: number;
  masteredCount: number;
  pendingCount: number;
  percent: number;
} {
  if (items.length === 0) {
    return { seenCount: 0, studiedCount: 0, masteredCount: 0, pendingCount: 0, percent: 0 };
  }
  let seenCount = 0;
  let studiedCount = 0;
  let masteredCount = 0;
  let scoreSum = 0;

  for (const item of items) {
    const rec = wordProgress[item.id];
    const status = getWordMasteryStatus(rec);
    if (status !== 'unseen') seenCount += 1;
    if (status === 'studied' || status === 'mastered') studiedCount += 1;
    if (status === 'mastered') {
      masteredCount += 1;
      scoreSum += 1;
    } else if (status === 'studied') {
      scoreSum += 0.6;
    }
    // Note: merely "seen" gives 0% so passive browsing never inflates progress!
  }

  const pendingCount = Math.max(0, items.length - studiedCount);
  const percent = Math.round((scoreSum / items.length) * 100);
  return { seenCount, studiedCount, masteredCount, pendingCount, percent };
}

export function computeCategoryProgress(
  category: ThematicCategory,
  db: AppProgressDatabase
): CategoryProgressSummary {
  const subsections: SubsectionProgressSummary[] = category.subsections.map((sub) => {
    const metrics = calculateItemWeightedPercent(sub.items, db.wordProgress);
    return {
      code: sub.code,
      title: sub.title,
      totalItems: sub.items.length,
      ...metrics,
    };
  });

  const allItems = category.subsections.flatMap((s) => s.items);
  const totals = calculateItemWeightedPercent(allItems, db.wordProgress);

  const passedEvaluationsCount = db.evaluationHistory.filter(
    (ev) =>
      ev.passed &&
      (ev.scopeId === category.id || ev.scopeId.startsWith(`${category.id}::`))
  ).length;

  let masteryLabel: CategoryProgressSummary['masteryLabel'] = 'Sin iniciar';
  if (totals.masteredCount === allItems.length && allItems.length > 0 && passedEvaluationsCount > 0) {
    masteryLabel = 'Dominada';
  } else if (totals.percent >= 65) {
    masteryLabel = 'Avanzado';
  } else if (totals.studiedCount > 0 || totals.seenCount > 0) {
    masteryLabel = 'En progreso';
  }

  return {
    categoryId: category.id,
    name: category.name,
    ptName: category.ptName,
    totalItems: allItems.length,
    ...totals,
    passedEvaluationsCount,
    masteryLabel,
    subsections,
  };
}

export function computeGlobalProgress(db: AppProgressDatabase): SectionProgressSummary {
  const catMetrics = calculateItemWeightedPercent(ALL_VOCAB_ITEMS, db.wordProgress);
  const grammarPercent =
    GRAMMAR_TOPICS.length > 0
      ? Math.round((db.completedGrammarIds.length / GRAMMAR_TOPICS.length) * 100)
      : 0;
  const rulesPercent =
    COMPARISON_RULES.length > 0
      ? Math.round((db.completedRuleIds.length / COMPARISON_RULES.length) * 100)
      : 0;
  const verbsPercent =
    VERBS_DATA.length > 0
      ? Math.round((db.practicedVerbIds.length / VERBS_DATA.length) * 100)
      : 0;

  const overallPercent = Math.round(
    catMetrics.percent * 0.55 +
      grammarPercent * 0.15 +
      rulesPercent * 0.15 +
      verbsPercent * 0.15
  );

  const completedEvaluations = db.evaluationHistory.length;
  const passedEvaluations = db.evaluationHistory.filter((e) => e.passed).length;
  const averageEvalScore =
    completedEvaluations > 0
      ? Math.round(
          db.evaluationHistory.reduce((acc, e) => acc + e.scorePercent, 0) /
            completedEvaluations
        )
      : 0;

  return {
    overallPercent,
    categoriesPercent: catMetrics.percent,
    grammarPercent,
    rulesPercent,
    verbsPercent,
    totalWords: ALL_VOCAB_ITEMS.length,
    seenWords: catMetrics.seenCount,
    studiedWords: catMetrics.studiedCount,
    masteredWords: catMetrics.masteredCount,
    completedEvaluations,
    passedEvaluations,
    averageEvalScore,
  };
}

export function getAllCategoriesProgress(db: AppProgressDatabase): CategoryProgressSummary[] {
  return THEMATIC_CATEGORIES.map((cat) => computeCategoryProgress(cat, db));
}

export function applyWordStudyStatus(
  db: AppProgressDatabase,
  params: {
    wordId: string;
    categoryId: string;
    subsection: string;
    wordPt?: string;
    mode: 'seen' | 'toggle_studied';
  }
): AppProgressDatabase {
  const nowIso = new Date().toISOString();
  const prev = db.wordProgress[params.wordId];
  const base: WordLearningRecord = prev ?? {
    wordId: params.wordId,
    categoryId: params.categoryId,
    subsection: params.subsection,
    seen: true,
    studied: false,
    mastered: false,
    correctCount: 0,
    incorrectCount: 0,
    partialCount: 0,
    correctStreak: 0,
  };

  if (params.mode === 'seen') {
    if (prev?.seen) return db;
    return {
      ...db,
      wordProgress: {
        ...db.wordProgress,
        [params.wordId]: {
          ...base,
          seen: true,
          lastReviewedAt: nowIso,
        },
      },
    };
  }

  const nextStudied = !base.studied;
  const nextRecord: WordLearningRecord = {
    ...base,
    seen: true,
    studied: nextStudied,
    mastered: nextStudied ? base.mastered : false,
    firstStudiedAt: base.firstStudiedAt ?? (nextStudied ? nowIso : undefined),
    lastReviewedAt: nowIso,
  };

  const nextHistory = nextStudied
    ? [
        {
          id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: nowIso,
          type: 'word_studied' as const,
          title: `Palabra estudiada: ${params.wordPt ?? params.wordId}`,
          detail: `${params.categoryId} · ${params.subsection}`,
          categoryId: params.categoryId,
        },
        ...db.studyHistory,
      ].slice(0, 300)
    : db.studyHistory;

  return {
    ...db,
    wordProgress: {
      ...db.wordProgress,
      [params.wordId]: nextRecord,
    },
    studyHistory: nextHistory,
  };
}
