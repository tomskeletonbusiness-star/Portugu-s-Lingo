import { ALL_VOCAB_ITEMS, getCategoryById } from '../data/categories';
import { AppProgressDatabase, VisualIconKey, VocabItem } from '../types/learning';
import { getSentenceDrillVisualKey } from './practiceVisuals';
import { RandomSource, getRuntimeRandom, trueShuffle } from './random';

export interface WorkedSentenceDrill {
  id: string;
  esPrompt: string;
  ptTarget: string;
  grammarTip: string;
  visualKey: VisualIconKey;
  isFromWorkedWord: boolean;
  sourceWordLabel?: string;
  sourceCategoryName?: string;
  priorityBucket: 'reinforce' | 'studied' | 'mastered' | 'starter';
}

export interface WorkedSentenceResult {
  workedCount: number;
  drills: WorkedSentenceDrill[];
}

const STARTER_DRILLS: WorkedSentenceDrill[] = [
  {
    id: 'starter_1',
    esPrompt: 'Necesito un cuchillo afilado para cortar la cebolla.',
    ptTarget: 'Preciso de uma faca afiada para cortar a cebola.',
    grammarTip: '"Faca" es femenino en portugués ("uma faca") y "precisar" siempre pide "de".',
    visualKey: 'knife',
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
  {
    id: 'starter_2',
    esPrompt: 'Nosotros vamos a comprar pan en la panadería.',
    ptTarget: 'Nós vamos comprar pão na padaria.',
    grammarTip: 'En brasileño el futuro inmediato usa "ir" + infinitivo sin "a" ("vamos comprar").',
    visualKey: getSentenceDrillVisualKey('sd_2'),
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
  {
    id: 'starter_3',
    esPrompt: '¿Tú hiciste el café en la cocina?',
    ptTarget: 'Você fez o café na cozinha?',
    grammarTip: '"Você" usa conjugación de 3.ª persona ("fez"), y "em + a" se contrae en "na".',
    visualKey: getSentenceDrillVisualKey('sd_3'),
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
  {
    id: 'starter_4',
    esPrompt: 'Hay leche fría en el refrigerador.',
    ptTarget: 'Tem leite gelado na geladeira.',
    grammarTip: 'En Brasil se usa "tem" como "hay", y "leite" es masculino ("leite gelado").',
    visualKey: getSentenceDrillVisualKey('sd_9'),
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
  {
    id: 'starter_5',
    esPrompt: 'Necesito un vaso de agua y una cuchara.',
    ptTarget: 'Eu preciso de um copo de água e uma colher.',
    grammarTip: '"Copo" significa vaso y "colher" es femenino ("uma colher").',
    visualKey: getSentenceDrillVisualKey('sd_11'),
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
  {
    id: 'starter_6',
    esPrompt: 'Yo no trabajo hoy en la oficina.',
    ptTarget: 'Eu não trabalho hoje no escritório.',
    grammarTip: 'La negación "não" siempre va antes del verbo ("não trabalho"), y "em + o" = "no".',
    visualKey: getSentenceDrillVisualKey('sd_1'),
    isFromWorkedWord: false,
    priorityBucket: 'starter',
  },
];

function isValidSentenceItem(item: VocabItem): boolean {
  const tokens = item.examplePt.replace(/[¿?¡!.,;:]/g, '').trim().split(/\s+/).filter(Boolean);
  return tokens.length >= 3 && tokens.length <= 10 && Boolean(item.exampleEs.trim());
}

/**
 * Collects all vocabulary word IDs the user has actively worked on
 * (seen, studied, mastered, failed/reinforced, evaluated, or saved in library).
 */
export function collectWorkedWordIds(db: AppProgressDatabase): Set<string> {
  const worked = new Set<string>();

  for (const [wordId, rec] of Object.entries(db.wordProgress)) {
    if (
      rec.seen ||
      rec.studied ||
      rec.mastered ||
      rec.correctCount > 0 ||
      rec.incorrectCount > 0 ||
      rec.partialCount > 0
    ) {
      worked.add(wordId);
    }
  }

  for (const wordId of db.library.words) worked.add(wordId);
  for (const wordId of db.library.pendingWords) worked.add(wordId);

  for (const failed of db.failedQuestions) {
    if (failed.targetWordId) worked.add(failed.targetWordId);
  }

  for (const attempt of db.evaluationHistory) {
    for (const id of attempt.masteredWordIds) worked.add(id);
    for (const id of attempt.reinforceWordIds) worked.add(id);
  }

  return worked;
}

/**
 * Builds sentence-construction drills grounded in the words the user has actually worked.
 * Reinforce/unmastered worked words appear first, followed by studied and mastered words,
 * with a clean starter set fallback when the user has not worked any words yet.
 */
export function buildWorkedSentenceDrills(
  db: AppProgressDatabase,
  rng: RandomSource = getRuntimeRandom
): WorkedSentenceResult {
  const workedIds = collectWorkedWordIds(db);

  if (workedIds.size === 0) {
    return {
      workedCount: 0,
      drills: trueShuffle(STARTER_DRILLS, rng),
    };
  }

  const reinforceList: WorkedSentenceDrill[] = [];
  const studiedList: WorkedSentenceDrill[] = [];
  const masteredList: WorkedSentenceDrill[] = [];
  const seenSentences = new Set<string>();

  for (const item of ALL_VOCAB_ITEMS) {
    if (!workedIds.has(item.id) || !isValidSentenceItem(item)) continue;
    const normPt = item.examplePt.trim().toLowerCase();
    if (seenSentences.has(normPt)) continue;
    seenSentences.add(normPt);

    const rec = db.wordProgress[item.id];
    const cat = getCategoryById(item.categoryId);
    const tipParts = [
      item.note,
      `"${item.article ? `${item.article} ` : ''}${item.pt}" = "${item.es}" (${item.pronunciationTip}).`,
    ].filter((x): x is string => Boolean(x && x.trim()));

    let bucket: WorkedSentenceDrill['priorityBucket'] = 'studied';
    if (rec && (rec.incorrectCount > 0 || rec.partialCount > 0) && !rec.mastered) {
      bucket = 'reinforce';
    } else if (rec?.mastered) {
      bucket = 'mastered';
    }

    const drill: WorkedSentenceDrill = {
      id: `worked_${item.id}`,
      esPrompt: item.exampleEs,
      ptTarget: item.examplePt,
      grammarTip: tipParts.join(' '),
      visualKey: item.visualKey ?? 'book',
      isFromWorkedWord: true,
      sourceWordLabel: `${item.article ? `${item.article} ` : ''}${item.pt} (${item.es})`,
      sourceCategoryName: cat?.name ?? item.subsection,
      priorityBucket: bucket,
    };

    if (bucket === 'reinforce') reinforceList.push(drill);
    else if (bucket === 'studied') studiedList.push(drill);
    else masteredList.push(drill);
  }

  const combined = [
    ...trueShuffle(reinforceList, rng),
    ...trueShuffle(studiedList, rng),
    ...trueShuffle(masteredList, rng),
  ];

  if (combined.length === 0) {
    return {
      workedCount: workedIds.size,
      drills: trueShuffle(STARTER_DRILLS, rng),
    };
  }

  return {
    workedCount: workedIds.size,
    drills: combined,
  };
}
