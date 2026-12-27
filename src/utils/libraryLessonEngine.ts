import { ALL_VOCAB_ITEMS, getCategoryById, getVocabItemById } from '../data/categories';
import { EVERYDAY_EXPRESSIONS } from '../data/expressions';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import {
  AppProgressDatabase,
  ComparisonRule,
  EvaluationModality,
  EvaluationQuestion,
  ExpressionItem,
  VerbEntry,
  VisualIconKey,
  VocabItem,
} from '../types/learning';
import { selectCognitiveDistractors } from './distractorEngine';
import { getRuleVisualKey, getVerbVisualKey } from './practiceVisuals';
import { RandomSource, getRuntimeRandom, shuffleDeranged, trueShuffle } from './random';

export type LibraryLessonScope =
  | { kind: 'all' }
  | { kind: 'favorites' }
  | { kind: 'pending' }
  | { kind: 'expressions' }
  | { kind: 'verbs' }
  | { kind: 'rules' }
  | { kind: 'collection'; collectionId: string };

export interface LibraryScopeItems {
  title: string;
  subtitle: string;
  scopeKey: string;
  vocabItems: VocabItem[];
  verbs: VerbEntry[];
  expressions: ExpressionItem[];
  rules: ComparisonRule[];
  totalCount: number;
}

export interface LibraryFlashcard {
  id: string;
  kind: 'vocab' | 'verb' | 'expression' | 'rule';
  badge: string;
  titlePt: string;
  subtitleEs: string;
  structurePattern?: string;
  pronunciationTip?: string;
  examplePt?: string;
  exampleEs?: string;
  examplesList?: { label: string; value: string; note?: string }[];
  exceptions?: string[];
  note?: string;
  personalNote?: string;
  visualKey: VisualIconKey;
  vocabItem?: VocabItem;
  masteryLabel: 'Nueva' | 'Por reforzar' | 'Estudiada' | 'Dominada';
}

export type LibraryLessonMode = 'lesson' | 'flashcards';

function uniqueById<T extends { id: string }>(arr: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of arr) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function resolveLibraryScopeItems(
  db: AppProgressDatabase,
  scope: LibraryLessonScope
): LibraryScopeItems {
  const { library } = db;

  const favVocab = library.words
    .map((id) => getVocabItemById(id))
    .filter((w): w is VocabItem => Boolean(w));

  const pendingWordVocab = library.pendingWords
    .map((id) => getVocabItemById(id))
    .filter((w): w is VocabItem => Boolean(w));

  const pendingCatVocab = library.pendingCategories.flatMap((catId) => {
    const cat = getCategoryById(catId);
    return cat ? cat.subsections.flatMap((s) => s.items) : [];
  });

  const collectionVocab = db.collections.flatMap((col) =>
    col.wordIds.map((id) => getVocabItemById(id)).filter((w): w is VocabItem => Boolean(w))
  );

  const savedVerbs = library.verbs
    .map((id) => VERBS_DATA.find((v) => v.id === id))
    .filter((v): v is VerbEntry => Boolean(v));

  const savedExpressions = library.expressions
    .map((id) => EVERYDAY_EXPRESSIONS.find((e) => e.id === id))
    .filter((e): e is ExpressionItem => Boolean(e));

  const savedRules = library.rules
    .map((id) => COMPARISON_RULES.find((r) => r.id === id))
    .filter((r): r is ComparisonRule => Boolean(r));

  if (scope.kind === 'favorites') {
    const vocabItems = uniqueById(favVocab);
    return {
      title: 'Lección de Palabras favoritas',
      subtitle: `${vocabItems.length} ${vocabItems.length === 1 ? 'palabra guardada' : 'palabras guardadas'}`,
      scopeKey: 'library_favorites',
      vocabItems,
      verbs: [],
      expressions: [],
      rules: [],
      totalCount: vocabItems.length,
    };
  }

  if (scope.kind === 'pending') {
    const vocabItems = uniqueById([...pendingWordVocab, ...pendingCatVocab]);
    return {
      title: 'Lección de Temas pendientes',
      subtitle: `${vocabItems.length} ${vocabItems.length === 1 ? 'elemento pendiente' : 'elementos pendientes'}`,
      scopeKey: 'library_pending',
      vocabItems,
      verbs: [],
      expressions: [],
      rules: [],
      totalCount: vocabItems.length,
    };
  }

  if (scope.kind === 'verbs') {
    const verbs = uniqueById(savedVerbs);
    return {
      title: 'Lección de Verbos guardados',
      subtitle: `${verbs.length} ${verbs.length === 1 ? 'verbo guardado' : 'verbos guardados'}`,
      scopeKey: 'library_verbs',
      vocabItems: [],
      verbs,
      expressions: [],
      rules: [],
      totalCount: verbs.length,
    };
  }

  if (scope.kind === 'expressions') {
    const expressions = uniqueById(savedExpressions);
    return {
      title: 'Lección de Expresiones guardadas',
      subtitle: `${expressions.length} ${expressions.length === 1 ? 'expresión guardada' : 'expresiones guardadas'}`,
      scopeKey: 'library_expressions',
      vocabItems: [],
      verbs: [],
      expressions,
      rules: [],
      totalCount: expressions.length,
    };
  }

  if (scope.kind === 'rules') {
    const rules = uniqueById(savedRules);
    return {
      title: 'Lección de Reglas guardadas',
      subtitle: `${rules.length} ${rules.length === 1 ? 'regla guardada' : 'reglas guardadas'}`,
      scopeKey: 'library_rules',
      vocabItems: [],
      verbs: [],
      expressions: [],
      rules,
      totalCount: rules.length,
    };
  }

  if (scope.kind === 'collection') {
    const col = db.collections.find((c) => c.id === scope.collectionId);
    const vocabItems = uniqueById(
      (col?.wordIds ?? [])
        .map((id) => getVocabItemById(id))
        .filter((w): w is VocabItem => Boolean(w))
    );
    return {
      title: col ? `Lección: ${col.name}` : 'Lección de colección',
      subtitle: `${vocabItems.length} ${vocabItems.length === 1 ? 'palabra en la colección' : 'palabras en la colección'}`,
      scopeKey: `library_col_${scope.collectionId}`,
      vocabItems,
      verbs: [],
      expressions: [],
      rules: [],
      totalCount: vocabItems.length,
    };
  }

  // Default: 'all' — everything saved across the library
  const vocabItems = uniqueById([...favVocab, ...pendingWordVocab, ...pendingCatVocab, ...collectionVocab]);
  const verbs = uniqueById(savedVerbs);
  const expressions = uniqueById(savedExpressions);
  const rules = uniqueById(savedRules);
  const totalCount = vocabItems.length + verbs.length + expressions.length + rules.length;

  return {
    title: 'Lección de Mi biblioteca',
    subtitle: `${totalCount} ${totalCount === 1 ? 'elemento guardado' : 'elementos guardados'}`,
    scopeKey: 'library_all',
    vocabItems,
    verbs,
    expressions,
    rules,
    totalCount,
  };
}

function getWordMasteryLabel(
  db: AppProgressDatabase,
  wordId: string
): LibraryFlashcard['masteryLabel'] {
  const rec = db.wordProgress[wordId];
  if (!rec) return 'Nueva';
  if (rec.incorrectCount > 0 && !rec.mastered) return 'Por reforzar';
  if (rec.mastered) return 'Dominada';
  if (rec.studied) return 'Estudiada';
  return 'Nueva';
}

export function prioritizeLibraryVocab(
  items: VocabItem[],
  db: AppProgressDatabase,
  rng: RandomSource = getRuntimeRandom
): VocabItem[] {
  const shuffled = trueShuffle(items, rng);
  return shuffled.sort((a, b) => {
    const recA = db.wordProgress[a.id];
    const recB = db.wordProgress[b.id];
    // Order: reinforce (errors & not mastered) -> unseen/learning -> mastered
    const rank = (rec: typeof recA) => {
      if (rec && (rec.incorrectCount > 0 || rec.partialCount > 0) && !rec.mastered) return 0;
      if (!rec?.mastered) return 1;
      return 2;
    };
    const rDiff = rank(recA) - rank(recB);
    if (rDiff !== 0) return rDiff;
    return (recA?.correctStreak ?? 0) - (recB?.correctStreak ?? 0);
  });
}

export function buildLibraryFlashcards(
  db: AppProgressDatabase,
  scope: LibraryLessonScope,
  rng: RandomSource = getRuntimeRandom
): LibraryFlashcard[] {
  const resolved = resolveLibraryScopeItems(db, scope);
  const cards: LibraryFlashcard[] = [];

  for (const w of prioritizeLibraryVocab(resolved.vocabItems, db, rng)) {
    const cat = getCategoryById(w.categoryId);
    cards.push({
      id: `lib_card_w_${w.id}`,
      kind: 'vocab',
      badge: cat?.name ?? w.subsection,
      titlePt: `${w.article ? `${w.article} ` : ''}${w.pt}`,
      subtitleEs: w.es,
      pronunciationTip: w.pronunciationTip,
      examplePt: w.examplePt,
      exampleEs: w.exampleEs,
      note: w.note,
      personalNote: db.notes[w.id],
      visualKey: w.visualKey ?? 'book',
      vocabItem: w,
      masteryLabel: getWordMasteryLabel(db, w.id),
    });
  }

  for (const v of trueShuffle(resolved.verbs, rng)) {
    const ex = v.examples[0];
    const presList = v.conjugations.presente.map((r) => ({
      label: r.pronoun,
      value: r.form,
    }));
    cards.push({
      id: `lib_card_v_${v.id}`,
      kind: 'verb',
      badge: `Verbo (${v.group} · ${v.regularity})`,
      titlePt: v.infinitive,
      subtitleEs: v.es,
      structurePattern: `Gerundio: ${v.gerund} · Participio: ${v.pastParticiple}`,
      pronunciationTip: v.pronunciationTip,
      examplePt: ex?.pt,
      exampleEs: ex?.es,
      examplesList: presList.slice(0, 6),
      note: v.meaningNote,
      personalNote: db.notes[v.id],
      visualKey: getVerbVisualKey(v.id),
      masteryLabel: db.practicedVerbIds.includes(v.id) ? 'Estudiada' : 'Nueva',
    });
  }

  for (const e of trueShuffle(resolved.expressions, rng)) {
    cards.push({
      id: `lib_card_e_${e.id}`,
      kind: 'expression',
      badge: `Expresión · ${e.situation} · ${e.register}`,
      titlePt: e.pt,
      subtitleEs: e.es,
      examplePt: e.examplePt,
      exampleEs: e.exampleEs,
      note: [e.usageNote, e.regionNote].filter(Boolean).join(' '),
      personalNote: db.notes[e.id],
      visualKey: 'message',
      masteryLabel: 'Estudiada',
    });
  }

  for (const r of trueShuffle(resolved.rules, rng)) {
    const ex = r.sentences[0];
    cards.push({
      id: `lib_card_r_${r.id}`,
      kind: 'rule',
      badge: `Regla · ${r.groupTitle} · ${r.reliabilityLabel}`,
      titlePt: r.title,
      subtitleEs: r.pattern,
      structurePattern: r.pattern,
      examplePt: ex?.pt,
      exampleEs: ex?.es,
      examplesList: r.examples.slice(0, 5).map((item) => ({
        label: item.es,
        value: item.pt,
        note: item.note,
      })),
      exceptions: r.exceptions,
      note: r.explanation,
      personalNote: db.notes[r.id],
      visualKey: getRuleVisualKey(r.id),
      masteryLabel: db.completedRuleIds.includes(r.id) ? 'Estudiada' : 'Nueva',
    });
  }

  return cards;
}

// =====================================================================
// Focused Multi-Modality Question Builders (Zero Pre-Answer Spoilers)
// =====================================================================

function buildVocabQuestion(
  item: VocabItem,
  modality: Exclude<EvaluationModality, 'J_comprehensive'>,
  distractorPool: VocabItem[],
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const fullPool = distractorPool.length >= 6 ? distractorPool : ALL_VOCAB_ITEMS;
  const withArticle = item.article ? `${item.article} ${item.pt}` : item.pt;

  if (modality === 'A_manual') {
    const esToPt = rng() < 0.5;
    if (esToPt) {
      return {
        id: `lib_q_man_${item.id}_${idx}`,
        modality: 'A_manual',
        difficulty: 'intermedio',
        prompt: `Escribe en portugués: "${item.es}"`,
        subPrompt: item.article
          ? `Pista: ${item.partOfSpeech} (${item.article} ___)`
          : item.partOfSpeech,
        visualKey: item.visualKey,
        visualRevealAfterAnswer: false,
        categoryId: item.categoryId,
        subsection: item.subsection,
        targetWordId: item.id,
        audioText: withArticle,
        correctAnswer: item.pt,
        acceptedAnswers: item.article ? [withArticle] : undefined,
        explanation: `"${item.es}" en portugués brasileño es "${withArticle}". Ejemplo: ${item.examplePt}`,
      };
    }
    return {
      id: `lib_q_man_${item.id}_${idx}`,
      modality: 'A_manual',
      difficulty: 'basico',
      prompt: `¿Qué significa "${item.pt}" en español?`,
      subPrompt: `Mi biblioteca · ${item.subsection}`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: true,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: withArticle,
      correctAnswer: item.es,
      explanation: `"${item.pt}" significa "${item.es}". Ejemplo: "${item.examplePt}" (${item.exampleEs}).`,
    };
  }

  if (modality === 'C_fill_blank') {
    const baseToken = item.pt.split('/')[0].trim().split(' ')[0];
    const escaped = baseToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    const hasMatch = regex.test(item.examplePt);
    return {
      id: `lib_q_fb_${item.id}_${idx}`,
      modality: 'C_fill_blank',
      difficulty: 'intermedio',
      prompt: 'Completa el espacio vacío con la palabra guardada correcta:',
      subPrompt: `Traducción de referencia: "${item.exampleEs}"`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: false,
      blankSentencePt: hasMatch
        ? item.examplePt.replace(regex, '______')
        : `Eu preciso de ______ (${item.es}).`,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: hasMatch ? item.examplePt : `Eu preciso de ${baseToken}`,
      correctAnswer: baseToken,
      acceptedAnswers: [item.pt],
      explanation: `La oración completa es: "${item.examplePt}" (${item.exampleEs}).`,
    };
  }

  if (modality === 'F_visual' && item.visualKey) {
    const distractors = selectCognitiveDistractors(item, fullPool, 'pt', rng);
    return {
      id: `lib_q_vis_${item.id}_${idx}`,
      modality: 'F_visual',
      difficulty: 'basico',
      prompt: 'Observa la ilustración e identifica la palabra correcta en portugués:',
      subPrompt: `Pista en español: ${item.es}`,
      visualKey: item.visualKey,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: withArticle,
      options: trueShuffle([item.pt, ...distractors], rng),
      correctAnswer: item.pt,
      explanation: `La imagen representa "${withArticle}" (${item.es}).`,
    };
  }

  if (modality === 'G_audio') {
    const distractors = selectCognitiveDistractors(item, fullPool, 'es', rng);
    return {
      id: `lib_q_aud_${item.id}_${idx}`,
      modality: 'G_audio',
      difficulty: 'intermedio',
      prompt: 'Escucha el audio en portugués brasileño e indica qué significa:',
      subPrompt: `Mi biblioteca · ${item.subsection}`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: true,
      audioText: item.pt,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      options: trueShuffle([item.es, ...distractors], rng),
      correctAnswer: item.es,
      explanation: `"${item.pt}" (${item.pronunciationTip}) significa "${item.es}".`,
    };
  }

  if (modality === 'D_drag_drop' || modality === 'E_matching') {
    const candidates = trueShuffle(
      distractorPool.length >= 4 ? distractorPool : [...distractorPool, ...ALL_VOCAB_ITEMS],
      rng
    );
    const picked: VocabItem[] = [item];
    for (const c of candidates) {
      if (!picked.some((p) => p.id === c.id || p.pt === c.pt || p.es === c.es)) {
        picked.push(c);
        if (picked.length >= 4) break;
      }
    }
    const pairs = trueShuffle(picked, rng).map((p) => ({
      id: p.id,
      pt: p.pt,
      es: p.es,
      visualKey: p.visualKey,
    }));
    return {
      id: `lib_q_${modality}_${item.id}_${idx}`,
      modality,
      difficulty: 'basico',
      prompt:
        modality === 'D_drag_drop'
          ? 'Arrastra (o toca y coloca) cada palabra de tu biblioteca en su significado:'
          : 'Empareja cada palabra guardada con su traducción al español:',
      subPrompt: `Mi biblioteca · ${pairs.length} pares`,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      pairs,
      correctAnswer: pairs.map((p) => `${p.pt} = ${p.es}`).join(' · '),
      explanation: `Equivalencias: ${pairs.map((p) => `${p.pt} → ${p.es}`).join(' | ')}`,
    };
  }

  if (modality === 'H_sentence_order' || modality === 'I_translation') {
    const cleanPt = item.examplePt.replace(/[¿?¡!.,;:]/g, '').trim();
    const words = cleanPt.split(/\s+/).filter(Boolean);
    if (words.length >= 3 && words.length <= 10) {
      return {
        id: `lib_q_${modality}_${item.id}_${idx}`,
        modality,
        difficulty: 'intermedio',
        prompt:
          modality === 'H_sentence_order'
            ? 'Ordena las palabras para construir la oración de tu biblioteca:'
            : `Construye en portugués brasileño: "${item.exampleEs}"`,
        subPrompt:
          modality === 'H_sentence_order'
            ? `Significado: "${item.exampleEs}"`
            : `Mi biblioteca · ${item.subsection}`,
        visualKey: item.visualKey,
        visualRevealAfterAnswer: false,
        scrambledWords: shuffleDeranged(words, (w) => w, rng),
        categoryId: item.categoryId,
        subsection: item.subsection,
        targetWordId: item.id,
        audioText: item.examplePt,
        correctAnswer: item.examplePt,
        explanation: `Orden natural: "${item.examplePt}" (${item.exampleEs}).`,
      };
    }
  }

  // Default: cognitive B_multiple_choice
  const askPtToEs = rng() < 0.5;
  if (askPtToEs) {
    const distractors = selectCognitiveDistractors(item, fullPool, 'es', rng);
    return {
      id: `lib_q_mc_${item.id}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `Selecciona el significado correcto de "${withArticle}":`,
      subPrompt: `Mi biblioteca · ${item.subsection}`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: true,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: withArticle,
      options: trueShuffle([item.es, ...distractors], rng),
      correctAnswer: item.es,
      explanation: `"${item.pt}" equivale a "${item.es}". Ejemplo: ${item.examplePt}`,
    };
  }
  const distractors = selectCognitiveDistractors(item, fullPool, 'pt', rng);
  return {
    id: `lib_q_mc_${item.id}_${idx}`,
    modality: 'B_multiple_choice',
    difficulty: 'intermedio',
    prompt: `¿Cómo se dice "${item.es}" en portugués brasileño?`,
    subPrompt: `Mi biblioteca · ${item.subsection}`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: false,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: withArticle,
    options: trueShuffle([item.pt, ...distractors], rng),
    correctAnswer: item.pt,
    explanation: `La forma correcta es "${withArticle}" (${item.pronunciationTip}).`,
  };
}

const VERB_TENSE_LABELS: Record<keyof VerbEntry['conjugations'], string> = {
  presente: 'Presente',
  preteritoPerfeito: 'Pretérito perfeito (pasado simple)',
  preteritoImperfeito: 'Pretérito imperfeito',
  futuro: 'Futuro',
  imperativo: 'Imperativo',
};

function buildVerbQuestion(
  verb: VerbEntry,
  idx: number,
  rng: RandomSource,
  savedVerbsPool: VerbEntry[]
): EvaluationQuestion {
  const tenseKeys = (Object.keys(verb.conjugations) as (keyof VerbEntry['conjugations'])[]).filter(
    (k) => verb.conjugations[k].length > 0
  );
  const chosenTense = tenseKeys[Math.floor(rng() * tenseKeys.length)] ?? 'presente';
  const tenseLabel = VERB_TENSE_LABELS[chosenTense];
  const tenseRows = verb.conjugations[chosenTense];
  const row = tenseRows[Math.floor(rng() * tenseRows.length)];
  const spoken = `${row.pronoun} ${row.form}`;

  type VerbAngle = 'conjugation_mc' | 'conjugation_manual' | 'nonfinite' | 'meaning' | 'sentence';
  const angles: VerbAngle[] = ['conjugation_mc', 'conjugation_manual', 'nonfinite', 'meaning'];
  const validSentence = verb.examples.find((ex) => {
    const words = ex.pt.replace(/[¿?¡!.,;:]/g, '').trim().split(/\s+/).filter(Boolean);
    return words.length >= 3 && words.length <= 10;
  });
  if (validSentence) angles.push('sentence');
  const angle = angles[(idx + Math.floor(rng() * angles.length)) % angles.length];

  if (angle === 'sentence' && validSentence) {
    const words = validSentence.pt.replace(/[¿?¡!.,;:]/g, '').trim().split(/\s+/).filter(Boolean);
    return {
      id: `lib_q_vord_${verb.id}_${idx}`,
      modality: 'H_sentence_order',
      difficulty: 'intermedio',
      prompt: `Ordena la oración usando "${verb.infinitive}" (${verb.es}):`,
      subPrompt: `Significado: "${validSentence.es}" · ${validSentence.tense}`,
      visualKey: getVerbVisualKey(verb.id),
      visualRevealAfterAnswer: false,
      scrambledWords: shuffleDeranged(words, (w) => w, rng),
      categoryId: 'verbos',
      subsection: `${verb.group} · ${verb.regularity}`,
      audioText: validSentence.pt,
      correctAnswer: validSentence.pt,
      explanation: `Oración correcta: "${validSentence.pt}" (${validSentence.tense}). ${verb.meaningNote}`,
    };
  }

  if (angle === 'nonfinite') {
    const askGerund = rng() < 0.5;
    const targetForm = askGerund ? verb.gerund : verb.pastParticiple;
    const otherVerbs = savedVerbsPool.length >= 4 ? savedVerbsPool : VERBS_DATA;
    const distractors = trueShuffle(
      otherVerbs
        .filter((v) => v.id !== verb.id)
        .map((v) => (askGerund ? v.gerund : v.pastParticiple))
        .filter((f) => f && f !== targetForm),
      rng
    ).slice(0, 3);
    return {
      id: `lib_q_vnf_${verb.id}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'intermedio',
      prompt: askGerund
        ? `¿Cuál es el gerundio en portugués de "${verb.infinitive}" (${verb.es})?`
        : `¿Cuál es el participio pasado en portugués de "${verb.infinitive}" (${verb.es})?`,
      subPrompt: `Mi biblioteca · Verbo ${verb.group} (${verb.regularity})`,
      visualKey: getVerbVisualKey(verb.id),
      visualRevealAfterAnswer: false,
      categoryId: 'verbos',
      audioText: targetForm,
      options: trueShuffle([targetForm, ...distractors], rng),
      correctAnswer: targetForm,
      explanation: `"${verb.infinitive}" tiene gerundio "${verb.gerund}" y participio "${verb.pastParticiple}". ${verb.meaningNote}`,
    };
  }

  if (angle === 'meaning') {
    const pool = savedVerbsPool.length >= 4 ? savedVerbsPool : VERBS_DATA;
    const distractors = trueShuffle(
      pool.filter((v) => v.id !== verb.id && v.es !== verb.es).map((v) => v.es),
      rng
    ).slice(0, 3);
    return {
      id: `lib_q_vmean_${verb.id}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `¿Qué significa el verbo guardado "${verb.infinitive}"?`,
      subPrompt: `Grupo ${verb.group} · ${verb.regularity}`,
      visualKey: getVerbVisualKey(verb.id),
      visualRevealAfterAnswer: false,
      categoryId: 'verbos',
      audioText: verb.infinitive,
      options: trueShuffle([verb.es, ...distractors], rng),
      correctAnswer: verb.es,
      explanation: `"${verb.infinitive}" significa "${verb.es}". ${verb.meaningNote} Gerundio: ${verb.gerund}.`,
    };
  }

  if (angle === 'conjugation_manual') {
    return {
      id: `lib_q_vman_${verb.id}_${idx}`,
      modality: 'A_manual',
      difficulty: 'intermedio',
      prompt: `Conjuga "${verb.infinitive}" (${verb.es}) en ${tenseLabel} para "${row.pronoun}":`,
      subPrompt: `Mi biblioteca · Verbo ${verb.group} (${verb.regularity})`,
      visualKey: getVerbVisualKey(verb.id),
      visualRevealAfterAnswer: false,
      categoryId: 'verbos',
      audioText: spoken,
      correctAnswer: row.form,
      acceptedAnswers: [spoken],
      explanation: `En ${tenseLabel}, "${row.pronoun} ${row.form}" es la forma correcta de "${verb.infinitive}". ${verb.meaningNote}`,
    };
  }

  const sameVerbForms = tenseRows.map((r) => r.form).filter((f) => f !== row.form);
  const crossTenseForms = tenseKeys
    .filter((k) => k !== chosenTense)
    .flatMap((k) => verb.conjugations[k].map((r) => r.form))
    .filter((f) => f !== row.form && !sameVerbForms.includes(f));
  const others = trueShuffle([...new Set([...sameVerbForms, ...crossTenseForms])], rng).slice(0, 3);
  return {
    id: `lib_q_vmc_${verb.id}_${idx}`,
    modality: 'B_multiple_choice',
    difficulty: 'basico',
    prompt: `Elige la conjugación correcta en ${tenseLabel} de "${verb.infinitive}" (${verb.es}) para "${row.pronoun}":`,
    subPrompt: `Mi biblioteca · Verbo ${verb.group} (${verb.regularity})`,
    visualKey: getVerbVisualKey(verb.id),
    visualRevealAfterAnswer: false,
    categoryId: 'verbos',
    audioText: spoken,
    options: trueShuffle([row.form, ...others], rng),
    correctAnswer: row.form,
    explanation: `"${row.pronoun} ${row.form}" (${tenseLabel}) es la forma correcta de "${verb.infinitive}". ${verb.meaningNote}`,
  };
}

function buildExpressionQuestion(
  exp: ExpressionItem,
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const cleanWords = exp.pt.replace(/[¿?¡!.,;:]/g, '').trim().split(/\s+/).filter(Boolean);
  if (idx % 2 === 1 && cleanWords.length >= 3 && cleanWords.length <= 10) {
    return {
      id: `lib_q_eord_${exp.id}_${idx}`,
      modality: 'H_sentence_order',
      difficulty: 'intermedio',
      prompt: 'Ordena las palabras para construir la expresión guardada:',
      subPrompt: `Significado: "${exp.es}"`,
      visualKey: 'message',
      visualRevealAfterAnswer: false,
      scrambledWords: shuffleDeranged(cleanWords, (w) => w, rng),
      categoryId: 'expresiones',
      subsection: exp.situation,
      audioText: exp.pt,
      correctAnswer: exp.pt,
      explanation: `${exp.usageNote} Expresión: "${exp.pt}".`,
    };
  }

  const sameSituation = EVERYDAY_EXPRESSIONS.filter(
    (other) => other.id !== exp.id && other.es !== exp.es
  );
  const distractors = trueShuffle(sameSituation, rng)
    .slice(0, 3)
    .map((o) => o.es);

  return {
    id: `lib_q_emc_${exp.id}_${idx}`,
    modality: 'B_multiple_choice',
    difficulty: 'basico',
    prompt: `¿Qué significa la expresión guardada "${exp.pt}"?`,
    subPrompt: `Situación: ${exp.situation} · ${exp.register}`,
    visualKey: 'message',
    visualRevealAfterAnswer: true,
    categoryId: 'expresiones',
    subsection: exp.situation,
    audioText: exp.pt,
    options: trueShuffle([exp.es, ...distractors], rng),
    correctAnswer: exp.es,
    explanation: `"${exp.pt}" significa "${exp.es}". ${exp.usageNote}`,
  };
}

function formatRuleFeedbackSummary(rule: ComparisonRule, lead?: string): string {
  const parts: string[] = [];
  if (lead) parts.push(lead);
  parts.push(`Estructura (${rule.title}): ${rule.pattern}.`);
  parts.push(rule.explanation);
  if (rule.exceptions.length > 0) {
    parts.push(`Excepción clave: ${rule.exceptions[0]}`);
  }
  return parts.join(' ');
}

function getRuleDistractorPool(rule: ComparisonRule, savedRulesPool: ComparisonRule[]): ComparisonRule[] {
  const otherSaved = savedRulesPool.filter((r) => r.id !== rule.id);
  if (otherSaved.length >= 3) return otherSaved;
  const fallback = COMPARISON_RULES.filter(
    (r) => r.id !== rule.id && !otherSaved.some((s) => s.id === r.id)
  );
  return [...otherSaved, ...fallback];
}

function pickUniqueStrings(candidates: string[], exclude: string, count: number, rng: RandomSource): string[] {
  const seen = new Set<string>([exclude.trim().toLowerCase()]);
  const out: string[] = [];
  for (const raw of trueShuffle(candidates, rng)) {
    const clean = raw.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= count) break;
  }
  return out;
}

function buildRuleQuestion(
  rule: ComparisonRule,
  idx: number,
  roundIndex: number,
  rng: RandomSource,
  savedRulesPool: ComparisonRule[]
): EvaluationQuestion {
  const distractorRules = getRuleDistractorPool(rule, savedRulesPool);

  type RuleAngle =
    | 'exercise'
    | 'pattern_match'
    | 'example_transform_mc'
    | 'example_transform_manual'
    | 'exception_check'
    | 'sentence_order'
    | 'sentence_cloze'
    | 'identify_rule';

  const availableAngles: RuleAngle[] = ['pattern_match', 'identify_rule'];
  if (rule.exercise && rule.exercise.options.length >= 2) {
    availableAngles.push('exercise');
  }
  const simpleExamples = rule.examples.filter(
    (ex) => ex.es.trim().length > 0 && ex.pt.trim().length > 0
  );
  if (simpleExamples.length > 0) {
    availableAngles.push('example_transform_mc');
    // Only use manual transformation when the target is a single concise Portuguese term
    if (simpleExamples.some((ex) => !ex.pt.includes('/') && ex.pt.trim().split(/\s+/).length <= 3)) {
      availableAngles.push('example_transform_manual');
    }
  }
  if (rule.exceptions.length > 0) {
    availableAngles.push('exception_check');
  }
  const orderableSentence = rule.sentences.find((sen) => {
    const words = sen.pt.replace(/[¿?¡!.,;:]/g, '').trim().split(/\s+/).filter(Boolean);
    return words.length >= 3 && words.length <= 10;
  });
  if (orderableSentence) {
    availableAngles.push('sentence_order');
  }
  const clozeCandidate = rule.sentences.find((sen) => {
    if (!sen.highlight) return false;
    const token = sen.highlight.split('/')[0].trim();
    if (!token || token.includes(' ')) return false;
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(sen.pt);
  });
  if (clozeCandidate) {
    availableAngles.push('sentence_cloze');
  }

  // Rotate angles across rounds so repeated practice hits different dimensions of each saved rule
  const angle = availableAngles[(roundIndex + idx + Math.floor(rng() * availableAngles.length)) % availableAngles.length];

  if (angle === 'exercise' && rule.exercise) {
    const correctOption = rule.exercise.options[rule.exercise.correctIndex];
    return {
      id: `lib_q_rex_${rule.id}_${roundIndex}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'intermedio',
      prompt: rule.exercise.prompt,
      subPrompt: `Mi biblioteca · ${rule.groupTitle}`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      options: trueShuffle([...rule.exercise.options], rng),
      correctAnswer: correctOption,
      explanation: formatRuleFeedbackSummary(rule, rule.exercise.explanation),
    };
  }

  if (angle === 'exception_check' && rule.exceptions.length > 0) {
    const correctExc = rule.exceptions[Math.floor(rng() * rule.exceptions.length)];
    const otherExcs = distractorRules.flatMap((r) => r.exceptions);
    const distractors = pickUniqueStrings(otherExcs, correctExc, 3, rng);
    if (distractors.length >= 2) {
      return {
        id: `lib_q_rexc_${rule.id}_${roundIndex}_${idx}`,
        modality: 'B_multiple_choice',
        difficulty: 'intermedio',
        prompt: `¿Qué excepción o matiz real corresponde a la regla "${rule.title}"?`,
        subPrompt: `Estructura: ${rule.pattern}`,
        visualKey: getRuleVisualKey(rule.id),
        visualRevealAfterAnswer: false,
        categoryId: 'reglas',
        subsection: rule.groupTitle,
        options: trueShuffle([correctExc, ...distractors], rng),
        correctAnswer: correctExc,
        explanation: formatRuleFeedbackSummary(rule, `Exacto: esa excepción pertenece a "${rule.title}".`),
      };
    }
  }

  if (angle === 'sentence_order' && orderableSentence) {
    const words = orderableSentence.pt
      .replace(/[¿?¡!.,;:]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    return {
      id: `lib_q_rsord_${rule.id}_${roundIndex}_${idx}`,
      modality: 'H_sentence_order',
      difficulty: 'intermedio',
      prompt: `Construye en portugués la oración de ejemplo (${rule.title}):`,
      subPrompt: `Significado: "${orderableSentence.es}"`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      scrambledWords: shuffleDeranged(words, (w) => w, rng),
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      audioText: orderableSentence.pt,
      correctAnswer: orderableSentence.pt,
      explanation: formatRuleFeedbackSummary(
        rule,
        `Oración correcta: "${orderableSentence.pt}" (${orderableSentence.es}).`
      ),
    };
  }

  if (angle === 'sentence_cloze' && clozeCandidate && clozeCandidate.highlight) {
    const targetToken = clozeCandidate.highlight.split('/')[0].trim();
    const escaped = targetToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const blanked = clozeCandidate.pt.replace(new RegExp(`\\b${escaped}\\b`, 'i'), '______');
    return {
      id: `lib_q_rcloze_${rule.id}_${roundIndex}_${idx}`,
      modality: 'C_fill_blank',
      difficulty: 'intermedio',
      prompt: `Completa la oración aplicando la regla "${rule.title}":`,
      subPrompt: `Traducción: "${clozeCandidate.es}"`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      blankSentencePt: blanked,
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      audioText: clozeCandidate.pt,
      correctAnswer: targetToken,
      explanation: formatRuleFeedbackSummary(
        rule,
        `La oración completa es "${clozeCandidate.pt}".`
      ),
    };
  }

  if (angle === 'example_transform_manual' && simpleExamples.length > 0) {
    const singleWordExamples = simpleExamples.filter(
      (ex) => !ex.pt.includes('/') && ex.pt.trim().split(/\s+/).length <= 3
    );
    const chosen = singleWordExamples[Math.floor(rng() * singleWordExamples.length)] ?? simpleExamples[0];
    return {
      id: `lib_q_rman_${rule.id}_${roundIndex}_${idx}`,
      modality: 'A_manual',
      difficulty: 'intermedio',
      prompt: `Aplicando "${rule.title}", ¿cómo se dice "${chosen.es}" en portugués brasileño?`,
      subPrompt: `Mi biblioteca · ${rule.groupTitle} · ${rule.reliabilityLabel}`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      audioText: chosen.pt,
      correctAnswer: chosen.pt,
      explanation: formatRuleFeedbackSummary(
        rule,
        `"${chosen.es}" → "${chosen.pt}"${chosen.note ? ` (${chosen.note})` : ''}.`
      ),
    };
  }

  if (angle === 'example_transform_mc' && simpleExamples.length > 0) {
    const chosen = simpleExamples[Math.floor(rng() * simpleExamples.length)];
    const otherPts = distractorRules.flatMap((r) => r.examples.map((e) => e.pt));
    const distractors = pickUniqueStrings(otherPts, chosen.pt, 3, rng);
    return {
      id: `lib_q_rexmc_${rule.id}_${roundIndex}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `Según la regla "${rule.title}", ¿cómo se transforma "${chosen.es}" al portugués?`,
      subPrompt: `Mi biblioteca · ${rule.groupTitle}`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      audioText: chosen.pt,
      options: trueShuffle([chosen.pt, ...distractors], rng),
      correctAnswer: chosen.pt,
      explanation: formatRuleFeedbackSummary(
        rule,
        `"${chosen.es}" → "${chosen.pt}"${chosen.note ? ` (${chosen.note})` : ''}.`
      ),
    };
  }

  if (angle === 'pattern_match') {
    const otherPatterns = pickUniqueStrings(
      distractorRules.map((r) => r.pattern),
      rule.pattern,
      3,
      rng
    );
    const sampleNote = simpleExamples[0] ? ` Ejemplo: "${simpleExamples[0].es} → ${simpleExamples[0].pt}".` : '';
    return {
      id: `lib_q_rpat_${rule.id}_${roundIndex}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `¿Qué estructura corresponde a la regla "${rule.title}"?`,
      subPrompt: `Fundamento: ${rule.groupTitle} · ${rule.reliabilityLabel}`,
      visualKey: getRuleVisualKey(rule.id),
      visualRevealAfterAnswer: false,
      categoryId: 'reglas',
      subsection: rule.groupTitle,
      options: trueShuffle([rule.pattern, ...otherPatterns], rng),
      correctAnswer: rule.pattern,
      explanation: formatRuleFeedbackSummary(rule, `La estructura correcta es "${rule.pattern}".${sampleNote}`),
    };
  }

  // Default: identify_rule from an example or explanation clue
  const ex = rule.examples[Math.floor(rng() * Math.max(rule.examples.length, 1))];
  const otherTitles = pickUniqueStrings(
    distractorRules.map((r) => r.title),
    rule.title,
    3,
    rng
  );

  return {
    id: `lib_q_rmc_${rule.id}_${roundIndex}_${idx}`,
    modality: 'B_multiple_choice',
    difficulty: 'basico',
    prompt: ex
      ? `¿Qué regla guardada explica "${ex.es} → ${ex.pt}"?`
      : `¿A qué regla pertenece la estructura "${rule.pattern}"?`,
    subPrompt: `Mi biblioteca · ${rule.groupTitle}`,
    visualKey: getRuleVisualKey(rule.id),
    visualRevealAfterAnswer: false,
    categoryId: 'reglas',
    subsection: rule.groupTitle,
    options: trueShuffle([rule.title, ...otherTitles], rng),
    correctAnswer: rule.title,
    explanation: formatRuleFeedbackSummary(rule),
  };
}

export function generateLibraryLessonQuestions(params: {
  db: AppProgressDatabase;
  scope: LibraryLessonScope;
  questionCount?: number;
  rng?: RandomSource;
}): { title: string; scopeKey: string; questions: EvaluationQuestion[]; totalSaved: number } {
  const rng = params.rng ?? getRuntimeRandom;
  const resolved = resolveLibraryScopeItems(params.db, params.scope);

  if (resolved.totalCount === 0) {
    return {
      title: resolved.title,
      scopeKey: resolved.scopeKey,
      questions: [],
      totalSaved: 0,
    };
  }

  const desiredCount = Math.max(1, Math.min(params.questionCount ?? 12, 30));
  const isRuleOrVerbFocus = params.scope.kind === 'rules' || params.scope.kind === 'verbs';
  const maxMultiplier = isRuleOrVerbFocus ? 3 : 2;
  // Aim to cover every saved item at least once; repeat with freshly shuffled order and varied angles
  const targetCount =
    resolved.totalCount < desiredCount
      ? Math.min(desiredCount, Math.max(resolved.totalCount * maxMultiplier, resolved.totalCount))
      : desiredCount;

  const prioritizedVocab = prioritizeLibraryVocab(resolved.vocabItems, params.db, rng);
  const shuffledVerbs = trueShuffle(resolved.verbs, rng);
  const shuffledExpressions = trueShuffle(resolved.expressions, rng);
  const shuffledRules = trueShuffle(resolved.rules, rng);

  // Interleave all saved types into a balanced, varied lesson queue
  type QueueEntry =
    | { kind: 'vocab'; item: VocabItem }
    | { kind: 'verb'; item: VerbEntry }
    | { kind: 'expression'; item: ExpressionItem }
    | { kind: 'rule'; item: ComparisonRule };

  const baseEntries: QueueEntry[] = [];
  const maxLen = Math.max(
    prioritizedVocab.length,
    shuffledVerbs.length,
    shuffledExpressions.length,
    shuffledRules.length
  );

  for (let i = 0; i < maxLen; i++) {
    if (i < prioritizedVocab.length) baseEntries.push({ kind: 'vocab', item: prioritizedVocab[i] });
    if (i < shuffledVerbs.length) baseEntries.push({ kind: 'verb', item: shuffledVerbs[i] });
    if (i < shuffledExpressions.length) {
      baseEntries.push({ kind: 'expression', item: shuffledExpressions[i] });
    }
    if (i < shuffledRules.length) baseEntries.push({ kind: 'rule', item: shuffledRules[i] });
  }

  const vocabModalityCycle: Exclude<EvaluationModality, 'J_comprehensive'>[] = [
    'B_multiple_choice',
    'A_manual',
    'F_visual',
    'C_fill_blank',
    'G_audio',
    'H_sentence_order',
    'D_drag_drop',
    'I_translation',
    'E_matching',
  ];

  // For distractor richness, use saved vocab + same-category fallback
  const distractorPool =
    prioritizedVocab.length >= 6
      ? prioritizedVocab
      : ALL_VOCAB_ITEMS;

  // Build randomized rounds so every saved item appears once per round before repeating
  // For 'all' mixed scope, interleave freshly shuffled per-type queues so verbs, expressions,
  // and rules are guaranteed representation even when a pending category holds many words.
  const questions: EvaluationQuestion[] = [];
  let roundIndex = 0;
  let currentRound: QueueEntry[] = [];
  while (questions.length < targetCount) {
    if (currentRound.length === 0) {
      if (
        params.scope.kind === 'favorites' ||
        params.scope.kind === 'pending' ||
        params.scope.kind === 'collection'
      ) {
        currentRound = prioritizeLibraryVocab(resolved.vocabItems, params.db, rng).map((item) => ({
          kind: 'vocab' as const,
          item,
        }));
      } else if (params.scope.kind === 'all') {
        const rv = prioritizeLibraryVocab(resolved.vocabItems, params.db, rng);
        const rVerbs = trueShuffle(resolved.verbs, rng);
        const rExps = trueShuffle(resolved.expressions, rng);
        const rRules = trueShuffle(resolved.rules, rng);
        const roundMax = Math.max(rv.length, rVerbs.length, rExps.length, rRules.length);
        const interleaved: QueueEntry[] = [];
        for (let i = 0; i < roundMax; i++) {
          if (i < rv.length) interleaved.push({ kind: 'vocab', item: rv[i] });
          if (i < rVerbs.length) interleaved.push({ kind: 'verb', item: rVerbs[i] });
          if (i < rExps.length) interleaved.push({ kind: 'expression', item: rExps[i] });
          if (i < rRules.length) interleaved.push({ kind: 'rule', item: rRules[i] });
        }
        currentRound = interleaved;
      } else {
        currentRound = trueShuffle(baseEntries, rng);
      }
      if (questions.length > 0) roundIndex += 1;
    }
    const entry = currentRound.shift()!;
    const qIdx = questions.length;
    if (entry.kind === 'vocab') {
      const mod = vocabModalityCycle[(qIdx + roundIndex) % vocabModalityCycle.length];
      questions.push(buildVocabQuestion(entry.item, mod, distractorPool, qIdx, rng));
    } else if (entry.kind === 'verb') {
      questions.push(buildVerbQuestion(entry.item, qIdx, rng, resolved.verbs));
    } else if (entry.kind === 'expression') {
      questions.push(buildExpressionQuestion(entry.item, qIdx, rng));
    } else {
      questions.push(buildRuleQuestion(entry.item, qIdx, roundIndex, rng, resolved.rules));
    }
  }

  return {
    title: resolved.title,
    scopeKey: resolved.scopeKey,
    questions,
    totalSaved: resolved.totalCount,
  };
}
