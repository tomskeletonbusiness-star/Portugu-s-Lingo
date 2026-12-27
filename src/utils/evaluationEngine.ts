import { ALL_VOCAB_ITEMS, getCategoryById } from '../data/categories';
import { GRAMMAR_TOPICS } from '../data/grammar';
import { COMPARISON_RULES } from '../data/rules';
import { VERBS_DATA } from '../data/verbs';
import {
  AppProgressDatabase,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  EvaluationQuestion,
  FailedQuestionEntry,
  VocabItem,
  WordLearningRecord,
} from '../types/learning';
import { getGrammarVisualKey, getRuleVisualKey, getVerbVisualKey } from './practiceVisuals';
import { selectCognitiveDistractors } from './distractorEngine';
import {
  RandomSource,
  createSeededRng,
  getRuntimeRandom,
  shuffleDeranged,
  trueShuffle,
} from './random';
import {
  CategorySentenceDrill,
  buildCategorySentenceSession,
} from './categorySentenceEngine';
import { createInitialDatabase } from '../storage/migrations';

export interface ModalityMeta {
  id: EvaluationModality;
  code: string;
  name: string;
  description: string;
}

export const EVALUATION_MODALITIES: ModalityMeta[] = [
  {
    id: 'A_manual',
    code: 'A',
    name: 'Manual (escritura)',
    description: 'Escribe manualmente la traducción o palabra portuguesa con tolerancia inteligente.',
  },
  {
    id: 'B_multiple_choice',
    code: 'B',
    name: 'Selección múltiple',
    description: 'Elige la opción correcta entre alternativas mezcladas dinámicamente.',
  },
  {
    id: 'C_fill_blank',
    code: 'C',
    name: 'Completar oraciones',
    description: 'Completa el espacio vacío dentro de una frase cotidiana brasileña.',
  },
  {
    id: 'D_drag_drop',
    code: 'D',
    name: 'Arrastrar y soltar',
    description: 'Arrastra o toca fichas portuguesas para colocarlas en su significado español.',
  },
  {
    id: 'E_matching',
    code: 'E',
    name: 'Emparejamiento',
    description: 'Relaciona cada palabra portuguesa con su traducción equivalente.',
  },
  {
    id: 'F_visual',
    code: 'F',
    name: 'Identificación visual',
    description: 'Observa la ilustración y reconoce su nombre en portugués brasileño.',
  },
  {
    id: 'G_audio',
    code: 'G',
    name: 'Escuchar y responder',
    description: 'Escucha la pronunciación pt-BR y escribe o identifica la palabra.',
  },
  {
    id: 'H_sentence_order',
    code: 'H',
    name: 'Construcción de oraciones',
    description: 'Ordena las palabras mezcladas para formar una oración gramaticalmente correcta.',
  },
  {
    id: 'I_translation',
    code: 'I',
    name: 'Traducción asistida',
    description: 'Construye traducciones en ambos sentidos ordenando y moviendo palabras asistidas.',
  },
  {
    id: 'K_speaking',
    code: 'K',
    name: 'Hablar y pronunciar',
    description: 'Evalúa tu pronunciación palabra por palabra en portugués brasileño (Sudeste).',
  },
  {
    id: 'J_comprehensive',
    code: 'J',
    name: 'Evaluación completa',
    description: 'Examen integral que combina lectura, escucha, construcción y habla.',
  },
];

function getDistractors(
  target: VocabItem,
  pool: VocabItem[],
  field: 'es' | 'pt',
  rng: RandomSource
): string[] {
  return selectCognitiveDistractors(target, pool, field, rng);
}

function makeManualQuestion(item: VocabItem, idx: number, rng: RandomSource): EvaluationQuestion {
  const askEsToPt = rng() < 0.5;
  if (askEsToPt) {
    return {
      id: `q_man_${item.id}_${idx}`,
      modality: 'A_manual',
      difficulty: 'intermedio',
      prompt: `Escribe en portugués: "${item.es}"`,
      subPrompt: item.article ? `Pista gramatical: ${item.partOfSpeech} (${item.article} ___)` : item.partOfSpeech,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: false,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: item.article ? `${item.article} ${item.pt}` : item.pt,
      correctAnswer: item.pt,
      acceptedAnswers: item.article ? [`${item.article} ${item.pt}`] : undefined,
      explanation: `"${item.es}" en portugués brasileño es "${item.article ? `${item.article} ` : ''}${item.pt}". Ejemplo: ${item.examplePt}`,
    };
  }
  return {
    id: `q_man_${item.id}_${idx}`,
    modality: 'A_manual',
    difficulty: 'basico',
    prompt: `¿Qué significa "${item.pt}" en español?`,
    subPrompt: `Categoría: ${item.subsection} · Pronunciación: ${item.pronunciationTip}`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: true,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: item.article ? `${item.article} ${item.pt}` : item.pt,
    correctAnswer: item.es,
    explanation: `"${item.pt}" significa "${item.es}". Ejemplo: "${item.examplePt}" (${item.exampleEs}).`,
  };
}

function makeMultipleChoiceQuestion(
  item: VocabItem,
  pool: VocabItem[],
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const askPtToEs = rng() < 0.5;
  if (askPtToEs) {
    const distractors = getDistractors(item, pool, 'es', rng);
    const options = trueShuffle([item.es, ...distractors], rng);
    return {
      id: `q_mc_${item.id}_${idx}`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `Selecciona el significado correcto de "${item.article ? `${item.article} ` : ''}${item.pt}":`,
      subPrompt: `${item.partOfSpeech} · ${item.subsection}`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: true,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: item.article ? `${item.article} ${item.pt}` : item.pt,
      options,
      correctAnswer: item.es,
      explanation: `"${item.pt}" equivale a "${item.es}". Ejemplo: ${item.examplePt}`,
    };
  }

  const distractors = getDistractors(item, pool, 'pt', rng);
  const options = trueShuffle([item.pt, ...distractors], rng);
  return {
    id: `q_mc_${item.id}_${idx}`,
    modality: 'B_multiple_choice',
    difficulty: 'intermedio',
    prompt: `¿Cómo se dice "${item.es}" en portugués brasileño?`,
    subPrompt: item.subsection,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: false,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: item.article ? `${item.article} ${item.pt}` : item.pt,
    options,
    correctAnswer: item.pt,
    explanation: `La forma correcta es "${item.article ? `${item.article} ` : ''}${item.pt}" (${item.pronunciationTip}).`,
  };
}

function makeFillBlankQuestion(item: VocabItem, idx: number): EvaluationQuestion {
  const baseToken = item.pt.split('/')[0].trim().split(' ')[0];
  const escaped = baseToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'i');

  const hasMatch = regex.test(item.examplePt);
  const blankSentence = hasMatch
    ? item.examplePt.replace(regex, '______')
    : `Eu preciso de ______ (${item.es}).`;
  const expectedWord = baseToken;

  return {
    id: `q_fb_${item.id}_${idx}`,
    modality: 'C_fill_blank',
    difficulty: 'intermedio',
    prompt: 'Completa el espacio vacío con la palabra correcta en portugués:',
    subPrompt: `Traducción de referencia: "${item.exampleEs}"`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: false,
    blankSentencePt: blankSentence,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: hasMatch ? item.examplePt : `Eu preciso de ${baseToken}`,
    correctAnswer: expectedWord,
    acceptedAnswers: [item.pt],
    explanation: `La oración completa es: "${item.examplePt}" (${item.exampleEs}).`,
  };
}

function makeDragOrMatchQuestion(
  modality: 'D_drag_drop' | 'E_matching',
  anchorItem: VocabItem,
  pool: VocabItem[],
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const candidates = trueShuffle(
    pool.length >= 4 ? pool : [...pool, ...ALL_VOCAB_ITEMS],
    rng
  );
  const picked: VocabItem[] = [anchorItem];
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
    id: `q_${modality}_${anchorItem.id}_${idx}`,
    modality,
    difficulty: 'basico',
    prompt:
      modality === 'D_drag_drop'
        ? 'Arrastra (o toca y coloca) cada palabra portuguesa en su significado español:'
        : 'Empareja cada palabra en portugués con su traducción al español:',
    subPrompt: `${anchorItem.subsection} · ${pairs.length} pares`,
    categoryId: anchorItem.categoryId,
    subsection: anchorItem.subsection,
    targetWordId: anchorItem.id,
    pairs,
    correctAnswer: pairs.map((p) => `${p.pt} = ${p.es}`).join(' · '),
    explanation: `Equivalencias: ${pairs.map((p) => `${p.pt} → ${p.es}`).join(' | ')}`,
  };
}

function makeVisualQuestion(
  item: VocabItem,
  pool: VocabItem[],
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const distractors = getDistractors(item, pool, 'pt', rng);
  const options = trueShuffle([item.pt, ...distractors], rng);
  return {
    id: `q_vis_${item.id}_${idx}`,
    modality: 'F_visual',
    difficulty: 'basico',
    prompt: 'Observa la ilustración e identifica la palabra correcta en portugués:',
    subPrompt: `Pista en español: ${item.es}`,
    visualKey: item.visualKey ?? 'generic',
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: item.article ? `${item.article} ${item.pt}` : item.pt,
    options,
    correctAnswer: item.pt,
    explanation: `La imagen representa "${item.article ? `${item.article} ` : ''}${item.pt}" (${item.es}).`,
  };
}

function makeAudioQuestion(
  item: VocabItem,
  pool: VocabItem[],
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const distractors = getDistractors(item, pool, 'es', rng);
  const options = trueShuffle([item.es, ...distractors], rng);
  return {
    id: `q_aud_${item.id}_${idx}`,
    modality: 'G_audio',
    difficulty: 'intermedio',
    prompt: 'Escucha el audio en portugués brasileño e indica qué significa:',
    subPrompt: `Referencia escrita por si tu dispositivo no tiene voz pt-BR: "${item.pt}" (${item.pronunciationTip})`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: true,
    audioText: item.pt,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    options,
    correctAnswer: item.es,
    explanation: `"${item.pt}" se pronuncia ${item.pronunciationTip} y significa "${item.es}".`,
  };
}

function makeSentenceOrderQuestion(
  item: VocabItem,
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const cleanSentence = item.examplePt.replace(/[¿?¡!.,;:]/g, '').trim();
  const words = cleanSentence.split(/\s+/).filter(Boolean);
  const scrambled = shuffleDeranged(words, (w) => w, rng);
  return {
    id: `q_ord_${item.id}_${idx}`,
    modality: 'H_sentence_order',
    difficulty: 'intermedio',
    prompt: 'Ordena las palabras para construir la oración correcta en portugués:',
    subPrompt: `Significado: "${item.exampleEs}"`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: false,
    scrambledWords: scrambled,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: item.examplePt,
    correctAnswer: item.examplePt,
    explanation: `Orden natural brasileño: "${item.examplePt}" (${item.exampleEs}).`,
  };
}

function makeTranslationQuestion(
  item: VocabItem,
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const esToPt = rng() < 0.5;
  if (esToPt) {
    const cleanSentence = item.examplePt.replace(/[¿?¡!.,;:]/g, '').trim();
    const words = cleanSentence.split(/\s+/).filter(Boolean);
    const scrambled = shuffleDeranged(words, (w) => w, rng);
    return {
      id: `q_tr_${item.id}_${idx}`,
      modality: 'I_translation',
      difficulty: 'intermedio',
      prompt: `Construye en portugués brasileño: "${item.exampleEs}"`,
      subPrompt: `Categoría: ${item.subsection}`,
      visualKey: item.visualKey,
      visualRevealAfterAnswer: false,
      scrambledWords: scrambled,
      categoryId: item.categoryId,
      subsection: item.subsection,
      targetWordId: item.id,
      audioText: item.examplePt,
      correctAnswer: item.examplePt,
      explanation: `Traducción natural: "${item.examplePt}".`,
    };
  }
  const cleanEsSentence = item.exampleEs.replace(/[¿?¡!.,;:]/g, '').trim();
  const esWords = cleanEsSentence.split(/\s+/).filter(Boolean);
  const scrambledEs = shuffleDeranged(esWords, (w) => w, rng);
  return {
    id: `q_tr_${item.id}_${idx}`,
    modality: 'I_translation',
    difficulty: 'basico',
    prompt: `Construye su significado en español: "${item.examplePt}"`,
    subPrompt: `Categoría: ${item.subsection}`,
    visualKey: item.visualKey,
    visualRevealAfterAnswer: true,
    scrambledWords: scrambledEs,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: item.examplePt,
    correctAnswer: item.exampleEs,
    explanation: `"${item.examplePt}" significa "${item.exampleEs}".`,
  };
}

function makeSpeakingQuestion(item: VocabItem, idx: number): EvaluationQuestion {
  const spokenPhrase = item.examplePt?.trim() || item.pt;
  const meaningEs = item.examplePt?.trim() ? item.exampleEs : item.es;
  return {
    id: `q_spk_${item.id}_${idx}`,
    modality: 'K_speaking',
    difficulty: 'intermedio',
    prompt: 'Pronuncia esta frase en portugués brasileño:',
    subPrompt: meaningEs,
    visualKey: item.visualKey,
    categoryId: item.categoryId,
    subsection: item.subsection,
    targetWordId: item.id,
    audioText: spokenPhrase,
    phoneticHint: item.pronunciationTip,
    correctAnswer: spokenPhrase,
    explanation: `Se dice "${spokenPhrase}" (${meaningEs}). Guía rápida: ${item.pronunciationTip}.`,
  };
}

function makeCategorySentenceEvalQuestion(
  modality: 'H_sentence_order' | 'I_translation',
  drill: CategorySentenceDrill,
  idx: number,
  rng: RandomSource
): EvaluationQuestion {
  const cleanPt = drill.ptTarget.replace(/[¿?¡!.,;:]/g, '').trim();
  const ptWords = cleanPt.split(/\s+/).filter(Boolean);
  const cleanEs = drill.esPrompt.replace(/[¿?¡!.,;:]/g, '').trim();
  const esWords = cleanEs.split(/\s+/).filter(Boolean);

  if (modality === 'H_sentence_order') {
    const scrambled = shuffleDeranged(ptWords, (w) => w, rng);
    return {
      id: `q_cat_ord_${drill.id}_${idx}`,
      modality: 'H_sentence_order',
      difficulty: drill.level,
      prompt: 'Ordena las palabras para construir la oración correcta en portugués:',
      subPrompt: `Significado: "${drill.esPrompt}"`,
      visualKey: drill.visualKey,
      visualRevealAfterAnswer: false,
      scrambledWords: scrambled,
      categoryId: drill.sourceCategoryId,
      subsection: drill.sourceCategoryName,
      targetWordId: drill.targetWordId,
      audioText: drill.ptTarget,
      correctAnswer: drill.ptTarget,
      explanation: `${drill.grammarTip} Orden natural: "${drill.ptTarget}" (${drill.esPrompt}).`,
    };
  }

  const esToPt = rng() < 0.65;
  if (esToPt) {
    return {
      id: `q_cat_tr_${drill.id}_${idx}`,
      modality: 'I_translation',
      difficulty: drill.level,
      prompt: `Construye en portugués brasileño: "${drill.esPrompt}"`,
      subPrompt:
        drill.newWordLabels.length > 0
          ? `${drill.sourceCategoryName ? `${drill.sourceCategoryName} · ` : ''}Incluye ${drill.newWordLabels.length} ${drill.newWordLabels.length === 1 ? 'palabra nueva' : 'palabras nuevas'}`
          : drill.sourceCategoryName
            ? `Categoría: ${drill.sourceCategoryName}`
            : undefined,
      visualKey: drill.visualKey,
      visualRevealAfterAnswer: false,
      scrambledWords: shuffleDeranged(ptWords, (w) => w, rng),
      categoryId: drill.sourceCategoryId,
      subsection: drill.sourceCategoryName,
      targetWordId: drill.targetWordId,
      audioText: drill.ptTarget,
      correctAnswer: drill.ptTarget,
      explanation: `${drill.grammarTip} Traducción natural: "${drill.ptTarget}".`,
    };
  }

  return {
    id: `q_cat_tr_${drill.id}_${idx}`,
    modality: 'I_translation',
    difficulty: drill.level,
    prompt: `Construye su significado en español: "${drill.ptTarget}"`,
    subPrompt: drill.sourceCategoryName ? `Categoría: ${drill.sourceCategoryName}` : undefined,
    visualKey: drill.visualKey,
    visualRevealAfterAnswer: true,
    scrambledWords: shuffleDeranged(esWords, (w) => w, rng),
    categoryId: drill.sourceCategoryId,
    subsection: drill.sourceCategoryName,
    targetWordId: drill.targetWordId,
    audioText: drill.ptTarget,
    correctAnswer: drill.esPrompt,
    explanation: `"${drill.ptTarget}" significa "${drill.esPrompt}". ${drill.grammarTip}`,
  };
}

export interface GenerateEvaluationParams {
  scopeType: 'category' | 'subcategory' | 'section';
  scopeId: string; // categoryId, "categoryId::subsectionCode", or "gramatica" | "reglas" | "verbos"
  modality: EvaluationModality;
  difficulty?: EvaluationDifficulty;
  questionCount?: number;
  seed?: number;
  wordProgress?: Record<string, WordLearningRecord>;
}

export function generateEvaluationQuestions(
  params: GenerateEvaluationParams
): { title: string; questions: EvaluationQuestion[] } {
  const rng: RandomSource =
    typeof params.seed === 'number' ? createSeededRng(params.seed) : getRuntimeRandom;
  const count = params.questionCount ?? (params.modality === 'J_comprehensive' ? 12 : 6);

  // Section-wide evaluations (Gramática, Reglas, Verbos)
  if (params.scopeType === 'section') {
    if (params.scopeId === 'gramatica') {
      const topics = trueShuffle(
        GRAMMAR_TOPICS.filter((t) => Boolean(t.exercise)),
        rng
      ).slice(0, count);
      const questions: EvaluationQuestion[] = topics.map((t, idx) => ({
        id: `q_gram_${t.id}_${idx}`,
        modality: 'B_multiple_choice',
        difficulty: idx % 2 === 0 ? 'basico' : 'intermedio',
        prompt: t.exercise!.prompt,
        subPrompt: `Gramática · ${t.title}`,
        visualKey: getGrammarVisualKey(t.id),
        visualRevealAfterAnswer: false,
        categoryId: 'gramatica',
        audioText: t.examples[0]?.pt,
        options: trueShuffle(t.exercise!.options, rng),
        correctAnswer: t.exercise!.options[t.exercise!.correctIndex],
        explanation: t.exercise!.explanation,
      }));
      return { title: 'Evaluación de Gramática', questions };
    }

    if (params.scopeId === 'reglas') {
      const rules = trueShuffle(
        COMPARISON_RULES.filter((r) => Boolean(r.exercise)),
        rng
      ).slice(0, count);
      const questions: EvaluationQuestion[] = rules.map((r, idx) => ({
        id: `q_rule_${r.id}_${idx}`,
        modality: 'B_multiple_choice',
        difficulty: 'intermedio',
        prompt: r.exercise!.prompt,
        subPrompt: `Regla · ${r.title}`,
        visualKey: getRuleVisualKey(r.id),
        visualRevealAfterAnswer: false,
        categoryId: 'reglas',
        audioText: r.sentences[0]?.pt ?? r.examples[0]?.pt,
        options: trueShuffle(r.exercise!.options, rng),
        correctAnswer: r.exercise!.options[r.exercise!.correctIndex],
        explanation: r.exercise!.explanation,
      }));
      return { title: 'Evaluación de Reglas Español ↔ Portugués', questions };
    }

    if (params.scopeId === 'verbos') {
      const verbs = trueShuffle(VERBS_DATA, rng).slice(0, count);
      const questions: EvaluationQuestion[] = verbs.map((v, idx) => {
        const useManual =
          params.modality === 'A_manual' || (params.modality === 'J_comprehensive' && rng() < 0.5);
        const row = v.conjugations.presente[Math.floor(rng() * v.conjugations.presente.length)];
        const spokenPhrase = `${row.pronoun.split('/')[0].trim()} ${row.form}`;
        if (useManual) {
          return {
            id: `q_verb_man_${v.id}_${idx}`,
            modality: 'A_manual',
            difficulty: 'intermedio',
            prompt: `Conjuga el verbo "${v.infinitive}" (${v.es}) en Presente para "${row.pronoun}":`,
            subPrompt: `Grupo ${v.group} · ${v.regularity}`,
            visualKey: getVerbVisualKey(v.id),
            visualRevealAfterAnswer: false,
            categoryId: 'verbos',
            audioText: spokenPhrase,
            correctAnswer: row.form,
            acceptedAnswers: [spokenPhrase],
            explanation: `En presente, "${row.pronoun}" + "${v.infinitive}" es "${row.form}". Ejemplo: ${v.examples[0]?.pt ?? ''}`,
          };
        }
        const uniqueSameTenseForms = [
          ...new Set(v.conjugations.presente.map((r) => r.form).filter((f) => f !== row.form)),
        ];
        const otherForms = trueShuffle(uniqueSameTenseForms, rng).slice(0, 3);
        return {
          id: `q_verb_mc_${v.id}_${idx}`,
          modality: 'B_multiple_choice',
          difficulty: 'basico',
          prompt: `Elige la conjugación correcta en Presente de "${v.infinitive}" (${v.es}) para "${row.pronoun}":`,
          subPrompt: `Grupo ${v.group}`,
          visualKey: getVerbVisualKey(v.id),
          visualRevealAfterAnswer: false,
          categoryId: 'verbos',
          audioText: spokenPhrase,
          options: trueShuffle([row.form, ...otherForms], rng),
          correctAnswer: row.form,
          explanation: `"${row.pronoun} ${row.form}" es la forma válida de ${v.infinitive}.`,
        };
      });
      return { title: 'Evaluación de Verbos y Conjugaciones', questions };
    }
  }

  // Category or Subcategory evaluation
  let pool: VocabItem[] = [];
  let title = 'Evaluación general';

  if (params.scopeType === 'subcategory' && params.scopeId.includes('::')) {
    const [catId, subCode] = params.scopeId.split('::');
    const cat = getCategoryById(catId);
    const sub = cat?.subsections.find((s) => s.code === subCode);
    if (cat && sub) {
      pool = sub.items;
      title = `${cat.name} · ${sub.code}. ${sub.title}`;
    }
  } else {
    const cat = getCategoryById(params.scopeId);
    if (cat) {
      pool = cat.subsections.flatMap((s) => s.items);
      title = `Categoría: ${cat.name}`;
    }
  }

  if (pool.length === 0) {
    pool = ALL_VOCAB_ITEMS.slice(0, 12);
  }

  // Dedicated rich sentence sessions (20+ relevant, randomized, level-aware)
  // for category-level H_sentence_order and I_translation evaluations.
  if (
    params.scopeType === 'category' &&
    (params.modality === 'H_sentence_order' || params.modality === 'I_translation')
  ) {
    const tempDb = createInitialDatabase();
    if (params.wordProgress) {
      tempDb.wordProgress = params.wordProgress;
    }
    const session = buildCategorySentenceSession({
      db: tempDb,
      categoryId: params.scopeId,
      level: params.difficulty ?? 'mixto',
      count: Math.min(Math.max(count, 4), 30),
      rng,
    });

    if (session.drills.length > 0) {
      const catQuestions = session.drills.map((drill, idx) =>
        makeCategorySentenceEvalQuestion(params.modality as 'H_sentence_order' | 'I_translation', drill, idx, rng)
      );
      return { title, questions: catQuestions };
    }
  }

  // Visual prioritization for Modalidad F, and unmastered-first ordering when wordProgress is provided
  const shuffledPool = trueShuffle(pool, rng);
  const prioritizedPool = params.wordProgress
    ? [...shuffledPool].sort((a, b) => {
        const recA = params.wordProgress![a.id];
        const recB = params.wordProgress![b.id];
        const mA = recA?.mastered ? 1 : 0;
        const mB = recB?.mastered ? 1 : 0;
        if (mA !== mB) return mA - mB;
        return (recA?.correctStreak ?? 0) - (recB?.correctStreak ?? 0);
      })
    : shuffledPool;

  const orderedPool =
    params.modality === 'F_visual'
      ? [
          ...prioritizedPool.filter((i) => Boolean(i.visualKey)),
          ...prioritizedPool.filter((i) => !i.visualKey),
        ]
      : prioritizedPool;

  // Cycle through pool items if requested count exceeds pool size
  const selectedItems: VocabItem[] = [];
  const targetCount =
    params.modality === 'J_comprehensive'
      ? Math.max(count, Math.min(pool.length, 14))
      : Math.min(count, Math.max(pool.length, 4));

  for (let i = 0; i < targetCount; i++) {
    selectedItems.push(orderedPool[i % orderedPool.length]);
  }

  const comprehensiveCycle: Exclude<EvaluationModality, 'J_comprehensive'>[] = [
    'B_multiple_choice',
    'A_manual',
    'C_fill_blank',
    'F_visual',
    'D_drag_drop',
    'G_audio',
    'E_matching',
    'H_sentence_order',
    'I_translation',
  ];

  // In J_comprehensive, swap a visual item into any F_visual slot without dropping any selected word
  if (params.modality === 'J_comprehensive') {
    for (let i = 0; i < selectedItems.length; i++) {
      if (comprehensiveCycle[i % comprehensiveCycle.length] === 'F_visual' && !selectedItems[i].visualKey) {
        const swapIdx = selectedItems.findIndex(
          (candidate, j) =>
            j !== i &&
            Boolean(candidate.visualKey) &&
            comprehensiveCycle[j % comprehensiveCycle.length] !== 'F_visual'
        );
        if (swapIdx >= 0) {
          [selectedItems[i], selectedItems[swapIdx]] = [selectedItems[swapIdx], selectedItems[i]];
        }
      }
    }
  }

  const questions: EvaluationQuestion[] = selectedItems.map((item, idx) => {
    const mod: Exclude<EvaluationModality, 'J_comprehensive'> =
      params.modality === 'J_comprehensive'
        ? comprehensiveCycle[idx % comprehensiveCycle.length]
        : params.modality;

    switch (mod) {
      case 'A_manual':
        return makeManualQuestion(item, idx, rng);
      case 'B_multiple_choice':
        return makeMultipleChoiceQuestion(item, pool, idx, rng);
      case 'C_fill_blank':
        return makeFillBlankQuestion(item, idx);
      case 'D_drag_drop':
        return makeDragOrMatchQuestion('D_drag_drop', item, pool, idx, rng);
      case 'E_matching':
        return makeDragOrMatchQuestion('E_matching', item, pool, idx, rng);
      case 'F_visual':
        return makeVisualQuestion(item, pool, idx, rng);
      case 'G_audio':
        return makeAudioQuestion(item, pool, idx, rng);
      case 'H_sentence_order':
        return makeSentenceOrderQuestion(item, idx, rng);
      case 'I_translation':
        return makeTranslationQuestion(item, idx, rng);
      case 'K_speaking':
        return makeSpeakingQuestion(item, idx);
    }
  });

  return { title, questions };
}

export interface QuestionOutcomeInput {
  question: EvaluationQuestion;
  verdict: 'correct' | 'partial' | 'incorrect';
  userAnswer: string;
}

export function applyEvaluationAttemptToDatabase(
  db: AppProgressDatabase,
  params: {
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    scopeTitle: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    durationSeconds: number;
    outcomes: QuestionOutcomeInput[];
  }
): { updatedDb: AppProgressDatabase; attempt: EvaluationAttempt } {
  const nowIso = new Date().toISOString();
  const masteryStreakReq = db.library.masterySettings.masteryCorrectStreak;
  const passPercentReq = db.library.masterySettings.passThresholdPercent;

  const totalQuestions = params.outcomes.length;
  let correctCount = 0;
  let partialCount = 0;
  let incorrectCount = 0;

  const nextWordProgress = { ...db.wordProgress };
  let nextFailedQuestions = [...db.failedQuestions];
  const masteredWordIds: string[] = [];
  const reinforceWordIds: string[] = [];

  const applyWordVerdict = (
    wordId: string,
    question: EvaluationQuestion,
    verdict: 'correct' | 'partial' | 'incorrect'
  ) => {
    const prev = nextWordProgress[wordId] ?? {
      wordId,
      categoryId: question.categoryId,
      subsection: question.subsection ?? '',
      seen: true,
      studied: true,
      mastered: false,
      correctCount: 0,
      incorrectCount: 0,
      partialCount: 0,
      correctStreak: 0,
    };

    const nextStreak = verdict === 'correct' ? prev.correctStreak + 1 : 0;
    const isMastered = prev.mastered || nextStreak >= masteryStreakReq;

    // Smart spaced interval: failed words due immediately, mastered words spaced out
    const daysUntilReview = verdict === 'correct' ? (isMastered ? 7 : 2) : 0;
    const nextReviewDate = new Date(Date.now() + daysUntilReview * 86400000).toISOString();

    nextWordProgress[wordId] = {
      ...prev,
      seen: true,
      studied: true,
      mastered: verdict === 'incorrect' ? false : isMastered,
      correctCount: prev.correctCount + (verdict === 'correct' ? 1 : 0),
      partialCount: prev.partialCount + (verdict === 'partial' ? 1 : 0),
      incorrectCount: prev.incorrectCount + (verdict === 'incorrect' ? 1 : 0),
      correctStreak: nextStreak,
      firstStudiedAt: prev.firstStudiedAt ?? nowIso,
      lastReviewedAt: nowIso,
      nextReviewAt: nextReviewDate,
    };

    if (verdict === 'correct' && isMastered) {
      if (!masteredWordIds.includes(wordId)) {
        masteredWordIds.push(wordId);
      }
    } else if (verdict !== 'correct') {
      if (!reinforceWordIds.includes(wordId)) {
        reinforceWordIds.push(wordId);
      }
    }
  };

  for (const { question, verdict, userAnswer } of params.outcomes) {
    if (verdict === 'correct') correctCount += 1;
    else if (verdict === 'partial') partialCount += 1;
    else incorrectCount += 1;

    if (
      verdict === 'correct' &&
      (question.modality === 'D_drag_drop' || question.modality === 'E_matching') &&
      question.pairs &&
      question.pairs.length > 0
    ) {
      const uniquePairIds = Array.from(
        new Set(
          [question.targetWordId, ...question.pairs.map((p) => p.id)].filter(
            (id): id is string => Boolean(id)
          )
        )
      );
      for (const wordId of uniquePairIds) {
        applyWordVerdict(wordId, question, 'correct');
      }
    } else if (question.targetWordId) {
      applyWordVerdict(question.targetWordId, question, verdict);
    }

    if (verdict === 'incorrect') {
      const existingIdx = nextFailedQuestions.findIndex(
        (f) =>
          f.targetWordId &&
          f.targetWordId === question.targetWordId &&
          f.modality === question.modality
      );
      if (existingIdx >= 0) {
        nextFailedQuestions[existingIdx] = {
          ...nextFailedQuestions[existingIdx],
          lastFailedAt: nowIso,
          failCount: nextFailedQuestions[existingIdx].failCount + 1,
          resolved: false,
          userAnswer,
        };
      } else {
        const entry: FailedQuestionEntry = {
          id: `fail_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          createdAt: nowIso,
          lastFailedAt: nowIso,
          failCount: 1,
          resolved: false,
          categoryId: question.categoryId,
          targetWordId: question.targetWordId,
          modality: question.modality,
          prompt: question.prompt,
          userAnswer,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
        };
        nextFailedQuestions = [entry, ...nextFailedQuestions];
      }
    } else if (verdict === 'correct' && question.targetWordId) {
      nextFailedQuestions = nextFailedQuestions.map((f) =>
        f.targetWordId === question.targetWordId ? { ...f, resolved: true } : f
      );
    }
  }

  const weightedCorrect = correctCount + partialCount * 0.5;
  const scorePercent =
    totalQuestions > 0 ? Math.round((weightedCorrect / totalQuestions) * 100) : 0;
  const passed = scorePercent >= passPercentReq;

  const attempt: EvaluationAttempt = {
    id: `eval_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    createdAt: nowIso,
    scopeType: params.scopeType,
    scopeId: params.scopeId,
    scopeTitle: params.scopeTitle,
    modality: params.modality,
    difficulty: params.difficulty,
    totalQuestions,
    correctCount,
    partialCount,
    incorrectCount,
    scorePercent,
    passed,
    durationSeconds: Math.max(1, Math.round(params.durationSeconds)),
    masteredWordIds,
    reinforceWordIds,
  };

  // Guarantee 100% category/subcategory mastery when completed cleanly (0 errors, 0 partial retries) masteryCorrectStreak times
  if (
    (params.scopeType === 'category' || params.scopeType === 'subcategory') &&
    attempt.passed &&
    attempt.incorrectCount === 0 &&
    attempt.partialCount === 0
  ) {
    const cleanPerfectScopePasses = [attempt, ...db.evaluationHistory].filter(
      (ev) =>
        ev.scopeType === params.scopeType &&
        ev.scopeId === params.scopeId &&
        ev.passed &&
        ev.incorrectCount === 0 &&
        ev.partialCount === 0
    ).length;

    if (cleanPerfectScopePasses >= masteryStreakReq) {
      let scopeItems: VocabItem[] = [];
      if (params.scopeType === 'subcategory' && params.scopeId.includes('::')) {
        const [catId, subCode] = params.scopeId.split('::');
        const cat = getCategoryById(catId);
        scopeItems = cat?.subsections.find((s) => s.code === subCode)?.items ?? [];
      } else {
        const cat = getCategoryById(params.scopeId);
        scopeItems = cat?.subsections.flatMap((s) => s.items) ?? [];
      }

      for (const item of scopeItems) {
        const prev = nextWordProgress[item.id] ?? {
          wordId: item.id,
          categoryId: item.categoryId,
          subsection: item.subsection,
          seen: true,
          studied: true,
          mastered: false,
          correctCount: 0,
          incorrectCount: 0,
          partialCount: 0,
          correctStreak: 0,
        };
        nextWordProgress[item.id] = {
          ...prev,
          seen: true,
          studied: true,
          mastered: true,
          correctStreak: Math.max(prev.correctStreak, masteryStreakReq),
          firstStudiedAt: prev.firstStudiedAt ?? nowIso,
          lastReviewedAt: nowIso,
          nextReviewAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        };
        if (!masteredWordIds.includes(item.id)) {
          masteredWordIds.push(item.id);
        }
      }

      const scopeItemIds = new Set(scopeItems.map((i) => i.id));
      nextFailedQuestions = nextFailedQuestions.map((f) =>
        f.targetWordId && scopeItemIds.has(f.targetWordId) ? { ...f, resolved: true } : f
      );
    }
  }

  let nextLibrary = db.library;
  if (params.scopeType === 'category' && attempt.passed) {
    const cat = getCategoryById(params.scopeId);
    if (cat) {
      const allCatItems = cat.subsections.flatMap((s) => s.items);
      const allMastered =
        allCatItems.length > 0 &&
        allCatItems.every((item) => nextWordProgress[item.id]?.mastered);
      if (allMastered && db.library.pendingCategories.includes(params.scopeId)) {
        nextLibrary = {
          ...db.library,
          pendingCategories: db.library.pendingCategories.filter(
            (id) => id !== params.scopeId
          ),
        };
      }
    }
  }

  const historyEvent = {
    id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowIso,
    type: 'evaluation_completed' as const,
    title: `${params.scopeTitle} (${scorePercent}%)`,
    detail: `${correctCount}/${totalQuestions} correctas · Modalidad ${params.modality.split('_')[0]}`,
    categoryId: params.scopeId.split('::')[0],
  };

  return {
    attempt,
    updatedDb: {
      ...db,
      library: nextLibrary,
      wordProgress: nextWordProgress,
      evaluationHistory: [attempt, ...db.evaluationHistory],
      failedQuestions: nextFailedQuestions.slice(0, 300),
      studyHistory: [historyEvent, ...db.studyHistory].slice(0, 300),
    },
  };
}
