import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES, getCategoryById } from '../data/categories';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { getSpiralContextsForWord } from '../data/spiralContexts';
import {
  AppProgressDatabase,
  CefrLevel,
  EvaluationQuestion,
  SpiralStageTag,
  ThematicCategory,
  VocabItem,
} from '../types/learning';
import { createSeededRng, trueShuffle } from './random';

/**
 * Computes which CEFR level a thematic category unit belongs to based on its
 * position inside the A1 → C1 progression.
 */
export function getCategoryCefrLevel(categoryId: string): CefrLevel {
  const a1 = new Set(['saludos', 'cocina', 'cuerpo', 'alimentos', 'bebidas', 'restaurante', 'casa', 'dormitorio']);
  const a2 = new Set([
    'rutina',
    'adjetivos',
    'bano',
    'ropa',
    'familia',
    'relaciones',
    'actividades',
    'colores',
    'numeros',
    'supermercado',
    'direcciones',
  ]);
  const b1 = new Set([
    'transporte',
    'ciudad',
    'viajes',
    'compras',
    'tiempo',
    'naturaleza',
    'animales',
    'social_whatsapp',
    'farmacia',
  ]);
  if (a1.has(categoryId)) return 'A1';
  if (a2.has(categoryId)) return 'A2';
  if (b1.has(categoryId)) return 'B1';
  if (categoryId.startsWith('c1-')) return 'C1';
  return 'B2';
}

export interface SpiralSelectionPlan {
  /** Words introduced in the immediately preceding 1–3 units for richer sentence recycling. */
  nearbyContextWords: VocabItem[];
  /** Words from 6–10 units back (or previously seen/due/weak) for spaced spiral recall. */
  distantRecallWords: VocabItem[];
}

/**
 * Deterministic Duolingo-style spiral curriculum selector:
 * - Pulls words from +1..+3 units earlier to re-expose them inside richer contexts
 *   (e.g., "abacaxi" → "Eu gosto do suco de abacaxi" → "O abacaxi é muito saudável").
 * - Pulls words from +6..+10 units earlier (plus previously missed or due words)
 *   as long-gap recall checks ("Repaso en espiral — ¿Recuerdas qué significa...?").
 */
export function selectSpiralWordsForUnit(params: {
  categoryId: string;
  db: AppProgressDatabase;
  orderedCategoryIds?: string[];
  nearbyCount?: number;
  recallCount?: number;
  seed?: number;
}): SpiralSelectionPlan {
  const {
    categoryId,
    db,
    orderedCategoryIds = THEMATIC_CATEGORIES.map((c) => c.id),
    nearbyCount = 2,
    recallCount = 2,
    seed,
  } = params;
  const rng = seed !== undefined ? createSeededRng(seed) : undefined;
  const idx = orderedCategoryIds.indexOf(categoryId);

  const wordsFromCat = (cid: string): VocabItem[] =>
    getCategoryById(cid)?.subsections.flatMap((s) => s.items) ?? [];

  // 1. Nearby reinforcement window: 1..3 units prior (always prefer "abacaxi" / handcrafted items when eligible)
  const nearbyPool: VocabItem[] = [];
  if (idx > 0) {
    for (let d = 1; d <= 3; d += 1) {
      if (idx - d >= 0) {
        nearbyPool.push(...wordsFromCat(orderedCategoryIds[idx - d]));
      }
    }
  } else {
    // Unit 1: draw 2 closely related everyday companion items from alimentos/bebidas so context still feels alive
    nearbyPool.push(...wordsFromCat('alimentos').slice(0, 6));
  }

  // Prioritize words the learner has already seen or missed at least once
  const prioritizedNearby = [...nearbyPool].sort((a, b) => {
    const progA = db.wordProgress[a.id];
    const progB = db.wordProgress[b.id];
    const scoreA = (progA?.incorrectCount ?? 0) * 3 + (progA?.seen ? 2 : 0) + (a.pt.toLowerCase() === 'abacaxi' ? 2 : 0);
    const scoreB = (progB?.incorrectCount ?? 0) * 3 + (progB?.seen ? 2 : 0) + (b.pt.toLowerCase() === 'abacaxi' ? 2 : 0);
    return scoreB - scoreA;
  });

  const topNearbySlice = prioritizedNearby.slice(0, Math.max(nearbyCount * 3, 6));
  const nearbyContextWords = trueShuffle(topNearbySlice, rng).slice(0, nearbyCount);

  // 2. Distant spiral recall window: 6..10 units earlier (or previously studied/weak across the app)
  const distantPool: VocabItem[] = [];
  if (idx >= 6) {
    const start = Math.max(0, idx - 10);
    const end = idx - 6;
    for (let i = start; i <= end; i += 1) {
      distantPool.push(...wordsFromCat(orderedCategoryIds[i]));
    }
  } else if (idx >= 3) {
    for (let i = 0; i <= idx - 3; i += 1) {
      distantPool.push(...wordsFromCat(orderedCategoryIds[i]));
    }
  } else {
    // Early units: pull from actually-studied words in other categories, or failed questions
    const seenIds = Object.values(db.wordProgress)
      .filter((r) => r.categoryId !== categoryId && (r.seen || r.incorrectCount > 0))
      .map((r) => r.wordId);
    for (const wid of seenIds) {
      const found = ALL_VOCAB_ITEMS.find((w) => w.id === wid);
      if (found) distantPool.push(found);
    }
  }

  const nearbyIdSet = new Set(nearbyContextWords.map((w) => w.id));
  const dedupDistant = distantPool.filter((w) => !nearbyIdSet.has(w.id));
  const distantSorted = [...dedupDistant].sort((a, b) => {
    const progA = db.wordProgress[a.id];
    const progB = db.wordProgress[b.id];
    const missA = progA?.incorrectCount ?? 0;
    const missB = progB?.incorrectCount ?? 0;
    if (missA !== missB) return missB - missA;
    const lastA = progA?.lastReviewedAt ? Date.parse(progA.lastReviewedAt) : 0;
    const lastB = progB?.lastReviewedAt ? Date.parse(progB.lastReviewedAt) : 0;
    return lastA - lastB; // oldest reviewed first for spaced recall
  });

  const distantRecallWords = trueShuffle(
    distantSorted.slice(0, Math.max(recallCount * 3, 6)),
    rng
  ).slice(0, recallCount);

  return { nearbyContextWords, distantRecallWords };
}

function buildMcOptions(
  correct: string,
  pool: string[],
  rng?: () => number
): string[] {
  const unique = Array.from(new Set(pool.filter((x) => x.trim().toLowerCase() !== correct.trim().toLowerCase())));
  const distractors = trueShuffle(unique, rng).slice(0, 3);
  return trueShuffle([correct, ...distractors], rng);
}

/**
 * Generates a rich, structured, multi-stage question from a spiral context tier
 * (multiple choice fill-in-the-blank, sentence translation, or audio recognition).
 */
export function buildSpiralContextQuestion(params: {
  word: VocabItem;
  tierIndex: number; // 0 = A1 basic, 1 = A2 preference, 2 = B1 description, 3 = B2/C1 advanced
  spiralTag: SpiralStageTag;
  contextNote: string;
  idPrefix: string;
  allPool?: VocabItem[];
  rng?: () => number;
}): EvaluationQuestion {
  const { word, tierIndex, spiralTag, contextNote, idPrefix, allPool = ALL_VOCAB_ITEMS, rng } = params;
  const tiers = getSpiralContextsForWord(word);
  const chosenTier = tiers[Math.min(Math.max(0, tierIndex), tiers.length - 1)];

  const useCloze = spiralTag === 'contexto' || tierIndex >= 1;
  if (useCloze && chosenTier.blankPt.includes('____')) {
    const distractors = allPool
      .filter((w) => w.id !== word.id && w.partOfSpeech === word.partOfSpeech)
      .map((w) => w.pt.toLowerCase());
    const options = buildMcOptions(chosenTier.answer, distractors, rng);
    return {
      id: `${idPrefix}_spiral_${word.id}_t${chosenTier.tier}`,
      modality: 'C_fill_blank',
      difficulty: chosenTier.cefrLevel === 'A1' ? 'basico' : 'intermedio',
      prompt: `Completa en contexto (${chosenTier.label})`,
      subPrompt: chosenTier.es,
      blankSentencePt: chosenTier.blankPt,
      audioText: chosenTier.pt,
      options,
      correctAnswer: chosenTier.answer,
      acceptedAnswers: [chosenTier.answer, word.pt],
      explanation: `"${chosenTier.pt}" (${chosenTier.es}). ${chosenTier.grammarNote}`,
      targetWordId: word.id,
      categoryId: word.categoryId,
      subsection: word.subsection,
      visualKey: word.visualKey,
      spiralTag,
      cefrLevel: chosenTier.cefrLevel,
      contextNote,
    };
  }

  // Long-gap recall check (e.g., unit +6..+10 later: "¿Recuerdas qué significa...?")
  const distractors = allPool
    .filter((w) => w.id !== word.id && w.es !== word.es)
    .map((w) => w.es);
  const options = buildMcOptions(word.es, distractors, rng);
  return {
    id: `${idPrefix}_recall_${word.id}`,
    modality: 'B_multiple_choice',
    difficulty: 'intermedio',
    prompt: `¿Recuerdas qué significa "${word.article ? `${word.article} ` : ''}${word.pt}"?`,
    subPrompt: `Repaso en espiral · ${chosenTier.pt}`,
    audioText: chosenTier.pt,
    options,
    correctAnswer: word.es,
    acceptedAnswers: [word.es],
    explanation: `"${word.article ? `${word.article} ` : ''}${word.pt}" = "${word.es}". En contexto: ${chosenTier.pt} (${chosenTier.es}). ${chosenTier.grammarNote}`,
    targetWordId: word.id,
    categoryId: word.categoryId,
    subsection: word.subsection,
    visualKey: word.visualKey,
    spiralTag,
    cefrLevel: chosenTier.cefrLevel,
    contextNote,
  };
}

/**
 * Creates a Brazilian Portuguese (Sudeste) speaking/pronunciation exercise
 * evaluated word-by-word via our phonetic alignment matcher.
 */
export function buildSpeakingQuestion(params: {
  word: VocabItem;
  idPrefix: string;
  cefrLevel: CefrLevel;
  spiralTag: SpiralStageTag;
  sentencePt?: string;
  sentenceEs?: string;
  contextNote: string;
}): EvaluationQuestion {
  const { word, idPrefix, cefrLevel, spiralTag, sentencePt, sentenceEs, contextNote } = params;
  const targetPt = (sentencePt || word.examplePt || `${word.article ? `${word.article} ` : ''}${word.pt}`).trim();
  const targetEs = (sentenceEs || word.exampleEs || word.es).trim();

  const lower = targetPt.toLowerCase();
  const tips: string[] = [];
  if (lower.includes('ão') || lower.includes('õe') || lower.includes('ãe')) {
    tips.push('nasaliza "ão / õe / ãe"');
  }
  if (lower.includes('lh')) tips.push('"lh" ≈ "li" suave');
  if (lower.includes('nh')) tips.push('"nh" ≈ "ñ"');
  if (/\b\w*(ti|di)/.test(lower) || /\b\w*(te|de)\b/.test(lower)) {
    tips.push('en el Sudeste "ti/te" suena "chi" y "di/de" suena "dji"');
  }
  if (/\b\w+l\b/.test(lower)) tips.push('"l" final suena como "u"');

  return {
    id: `${idPrefix}_speak_${word.id}`,
    modality: 'K_speaking',
    difficulty: cefrLevel === 'A1' ? 'basico' : 'intermedio',
    prompt: 'Pronuncia esta oración en portugués',
    subPrompt: targetEs,
    audioText: targetPt,
    correctAnswer: targetPt,
    acceptedAnswers: [targetPt],
    explanation: `Frase objetivo: "${targetPt}" (${targetEs}). ${word.pronunciationTip ? `Guía: ${word.pronunciationTip}` : ''}`.trim(),
    targetWordId: word.id,
    categoryId: word.categoryId,
    subsection: word.subsection,
    visualKey: word.visualKey,
    spiralTag,
    cefrLevel,
    contextNote,
    phoneticHint:
      tips.length > 0
        ? `Pronunciación Sudeste: ${tips.join(' · ')}.`
        : word.pronunciationTip || 'Habla con ritmo natural y escucha primero en lento si lo necesitas.',
  };
}

/**
 * Builds a complete, deeper Duolingo-length thematic lesson (14–18 items):
 * - Core thematic words from the clicked unit (up to 8–10 items)
 * - Contextual recycling sentences from this unit or +1..+3 units earlier (2–3 items)
 * - Distant spaced-recall checks from +6..+10 units earlier (2 items)
 * - Real PT-BR speaking/pronunciation exercises woven inline (2–3 items)
 * - Documented grammar / ES→PT contrast item aligned with unit CEFR level (1 item)
 */
export function buildSpiralUnitLesson(params: {
  category: ThematicCategory;
  coreWordIds: string[];
  coreQuestions: EvaluationQuestion[];
  db: AppProgressDatabase;
  seed?: number;
  targetLength?: number;
}): EvaluationQuestion[] {
  const {
    category,
    coreWordIds,
    coreQuestions,
    db,
    seed,
    targetLength = 16,
  } = params;
  const rng = seed !== undefined ? createSeededRng(seed) : undefined;
  const cefr = getCategoryCefrLevel(category.id);

  // Tag core thematic questions cleanly
  const taggedCore: EvaluationQuestion[] = coreQuestions.map((q) => ({
    ...q,
    spiralTag: q.spiralTag ?? 'nueva',
    cefrLevel: q.cefrLevel ?? cefr,
  }));

  const spiralPlan = selectSpiralWordsForUnit({
    categoryId: category.id,
    db,
    nearbyCount: 2,
    recallCount: 2,
    seed,
  });

  // Also promote 1 core word into a richer contextual sentence (tier 2) when available
  const coreWords = category.subsections
    .flatMap((s) => s.items)
    .filter((w) => coreWordIds.includes(w.id));

  const extraQuestions: EvaluationQuestion[] = [];

  if (coreWords.length > 0) {
    const featuredCore = coreWords.find((w) => w.pt.toLowerCase() === 'abacaxi') ?? coreWords[0];
    extraQuestions.push(
      buildSpiralContextQuestion({
        word: featuredCore,
        tierIndex: 1, // A2 preference/usage sentence
        spiralTag: 'contexto',
        contextNote: `Refuerza "${featuredCore.pt}" en una oración más completa.`,
        idPrefix: `feat_${category.id}`,
        allPool: ALL_VOCAB_ITEMS,
        rng,
      })
    );
  }

  for (const w of spiralPlan.nearbyContextWords) {
    const tierIdx = cefr === 'A1' ? 1 : cefr === 'A2' ? 2 : 3;
    extraQuestions.push(
      buildSpiralContextQuestion({
        word: w,
        tierIndex: tierIdx,
        spiralTag: 'contexto',
        contextNote: `Vuelta progresiva de "${w.pt}" (${getCategoryById(w.categoryId)?.name ?? 'unidad previa'}) en una frase más rica.`,
        idPrefix: `near_${category.id}`,
        allPool: ALL_VOCAB_ITEMS,
        rng,
      })
    );
  }

  for (const w of spiralPlan.distantRecallWords) {
    extraQuestions.push(
      buildSpiralContextQuestion({
        word: w,
        tierIndex: 2,
        spiralTag: 'espiral',
        contextNote: `Repaso en espiral de una unidad anterior (${getCategoryById(w.categoryId)?.name ?? 'curso'}) para fijarla a largo plazo.`,
        idPrefix: `dist_${category.id}`,
        allPool: ALL_VOCAB_ITEMS,
        rng,
      })
    );
  }

  // Add 1 documented grammar/contrast item aligned with this unit's CEFR level
  const matchedGrammar = GRAMMAR_TOPICS.filter((g) => (g.cefrLevel ?? 'B1') === cefr && g.exercise);
  const grammarPick =
    matchedGrammar.length > 0
      ? matchedGrammar[Math.floor((rng ? rng() : 0.3) * matchedGrammar.length)]
      : GRAMMAR_TOPICS.find((g) => g.exercise);

  if (grammarPick?.exercise) {
    extraQuestions.push({
      id: `gram_spiral_${category.id}_${grammarPick.id}`,
      modality: 'B_multiple_choice',
      difficulty: cefr === 'A1' ? 'basico' : 'intermedio',
      prompt: grammarPick.exercise.prompt,
      subPrompt: `Gramática ${cefr} · ${grammarPick.title}`,
      options: trueShuffle(grammarPick.exercise.options, rng),
      correctAnswer: grammarPick.exercise.options[grammarPick.exercise.correctIndex],
      acceptedAnswers: [grammarPick.exercise.options[grammarPick.exercise.correctIndex]],
      explanation: `${grammarPick.exercise.explanation} ${grammarPick.contrastEs ? `Contraste ES→PT: ${grammarPick.contrastEs}` : ''}`,
      categoryId: category.id,
      spiralTag: cefr === 'C1' || cefr === 'B2' ? 'avanzado' : 'contexto',
      cefrLevel: cefr,
      contextNote: `Estructura clave de nivel ${cefr} integrada en tu lección.`,
    });
  }

  // Weave 2–3 real PT-BR speaking exercises right inside normal lessons
  const speakCandidates = [
    ...coreWords.slice(0, 2),
    ...spiralPlan.nearbyContextWords.slice(0, 1),
  ];
  const seenSpeakIds = new Set<string>();
  for (const sw of speakCandidates) {
    if (seenSpeakIds.has(sw.id)) continue;
    seenSpeakIds.add(sw.id);
    const tierList = getSpiralContextsForWord(sw);
    const chosenTier =
      tierList[Math.min(cefr === 'A1' ? 0 : cefr === 'A2' ? 1 : 2, tierList.length - 1)];
    extraQuestions.push(
      buildSpeakingQuestion({
        word: sw,
        idPrefix: `unit_${category.id}`,
        cefrLevel: cefr,
        spiralTag: coreWordIds.includes(sw.id) ? 'nueva' : 'contexto',
        sentencePt: chosenTier?.pt || sw.examplePt,
        sentenceEs: chosenTier?.es || sw.exampleEs,
        contextNote: 'Practica hablando en voz alta con evaluación palabra por palabra.',
      })
    );
  }

  // Assemble carefully so learner opens with NEW words, then weaves in context, speaking + spiral recall
  const uniqueIds = new Set<string>();
  const finalList: EvaluationQuestion[] = [];
  const pushUnique = (q: EvaluationQuestion) => {
    if (uniqueIds.has(q.id)) return;
    uniqueIds.add(q.id);
    finalList.push(q);
  };

  // Put first 2–3 new words up front for approachable Duolingo pacing
  for (const q of taggedCore.slice(0, 3)) pushUnique(q);
  // Weave remaining core + spiral context/recall/speaking items alternating smoothly
  const restCore = taggedCore.slice(3);
  const maxLoop = Math.max(restCore.length, extraQuestions.length);
  for (let i = 0; i < maxLoop; i += 1) {
    if (restCore[i]) pushUnique(restCore[i]);
    if (extraQuestions[i]) pushUnique(extraQuestions[i]);
  }

  return finalList.slice(0, Math.min(Math.max(targetLength, 10), 18));
}

/**
 * Generates a dedicated "Repaso en espiral" lesson focused strictly on previously
 * seen, missed, or spaced-interval words recycled into higher-tier contextual
 * sentences across all CEFR levels (A1 → C1).
 */
export function generateSpiralReviewLesson(params: {
  db: AppProgressDatabase;
  seed?: number;
  questionCount?: number;
}): { title: string; questions: EvaluationQuestion[] } {
  const { db, seed, questionCount = 10 } = params;
  const rng = seed !== undefined ? createSeededRng(seed) : undefined;

  const progressRecords = Object.values(db.wordProgress).sort((a, b) => {
    const scoreA = a.incorrectCount * 4 + (a.mastered ? 0 : 2) + (a.seen ? 1 : 0);
    const scoreB = b.incorrectCount * 4 + (b.mastered ? 0 : 2) + (b.seen ? 1 : 0);
    return scoreB - scoreA;
  });

  const candidateWords: VocabItem[] = [];
  const seenIds = new Set<string>();
  for (const rec of progressRecords) {
    const item = ALL_VOCAB_ITEMS.find((w) => w.id === rec.wordId);
    if (item && !seenIds.has(item.id)) {
      seenIds.add(item.id);
      candidateWords.push(item);
    }
  }

  // Always seed with rich handcrafted spiral examples if the learner is just starting
  const priorityWords = ['abacaxi', 'faca', 'copo', 'café', 'pão', 'suco', 'cebola', 'maçã', 'metrô', 'água', 'saúde', 'feliz'];
  if (candidateWords.length < questionCount) {
    for (const ptKey of priorityWords) {
      const found = ALL_VOCAB_ITEMS.find((w) => w.pt.toLowerCase() === ptKey);
      if (found && !seenIds.has(found.id)) {
        seenIds.add(found.id);
        candidateWords.push(found);
      }
    }
  }

  const chosen = candidateWords.slice(0, Math.max(questionCount - 2, 6));
  const questions: EvaluationQuestion[] = chosen.map((w, i) => {
    const rec = db.wordProgress[w.id];
    const tierIdx = rec?.mastered ? 3 : rec?.correctCount >= 2 ? 2 : 1;
    return buildSpiralContextQuestion({
      word: w,
      tierIndex: tierIdx,
      spiralTag: i % 2 === 0 ? 'espiral' : 'contexto',
      contextNote: rec?.incorrectCount
        ? 'Reforzamos esta palabra porque tuviste un error antes.'
        : 'Vuelve en un contexto más natural para consolidarla a largo plazo.',
      idPrefix: 'spiral_hub',
      allPool: ALL_VOCAB_ITEMS,
      rng,
    });
  });

  // Mix in 2 ES→PT comparison rule exercises
  const rulePool = trueShuffle(COMPARISON_RULES.filter((r) => r.exercise), rng).slice(0, 2);
  for (const rule of rulePool) {
    if (!rule.exercise) continue;
    questions.push({
      id: `spiral_rule_${rule.id}`,
      modality: 'B_multiple_choice',
      difficulty: 'intermedio',
      prompt: rule.exercise.prompt,
      subPrompt: `Regla ES → PT · ${rule.title}`,
      options: trueShuffle(rule.exercise.options, rng),
      correctAnswer: rule.exercise.options[rule.exercise.correctIndex],
      acceptedAnswers: [rule.exercise.options[rule.exercise.correctIndex]],
      explanation: `${rule.exercise.explanation} Patrón: ${rule.pattern}`,
      categoryId: 'conectores',
      spiralTag: 'espiral',
      cefrLevel: 'B1',
      contextNote: 'Refuerzo periódico de contraste entre español y portugués.',
    });
  }

  return {
    title: 'Repaso en espiral · Contextos A1–C1',
    questions: trueShuffle(questions, rng).slice(0, questionCount),
  };
}
