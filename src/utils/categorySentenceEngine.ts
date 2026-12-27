import { THEMATIC_CATEGORIES, getCategoryById } from '../data/categories';
import {
  CURATED_CATEGORY_SENTENCES,
  CuratedCategorySentence,
  SentenceLevel,
} from '../data/categorySentences';
import { AppProgressDatabase, VisualIconKey, VocabItem } from '../types/learning';
import { RandomSource, getRuntimeRandom, trueShuffle } from './random';
import {
  WorkedSentenceDrill,
  buildWorkedSentenceDrills,
  collectWorkedWordIds,
} from './workedSentences';

export type SentenceSessionLevel = 'basico' | 'intermedio' | 'mixto';

export interface CategorySentenceDrill extends WorkedSentenceDrill {
  level: SentenceLevel;
  sourceCategoryId: string;
  targetWordId?: string;
  newWordLabels: string[];
  origin: 'curated' | 'vocab' | 'generated';
}

export interface CategorySentenceSessionResult {
  categoryId: string;
  categoryName: string;
  workedCount: number;
  workedInCategoryCount: number;
  totalPoolSize: number;
  level: SentenceSessionLevel;
  drills: CategorySentenceDrill[];
}

function tokenizeClean(sentence: string): string[] {
  return sentence
    .replace(/[¿?¡!.,;:()"""''—–]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeSentenceKey(sentence: string): string {
  return tokenizeClean(sentence).join(' ').toLowerCase();
}

function normalizeWordKey(word: string): string {
  return word
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"""''—–]/g, '')
    .trim();
}

function isValidSentencePair(pt: string, es: string): boolean {
  const tokens = tokenizeClean(pt);
  const esTokens = tokenizeClean(es);
  return tokens.length >= 3 && tokens.length <= 10 && esTokens.length >= 2;
}

function buildWorkedLexemeSet(workedIds: Set<string>): Set<string> {
  const lexemes = new Set<string>();
  for (const cat of THEMATIC_CATEGORIES) {
    for (const sub of cat.subsections) {
      for (const item of sub.items) {
        if (!workedIds.has(item.id)) continue;
        for (const piece of item.pt.split(/[/,]/)) {
          for (const tok of tokenizeClean(piece)) {
            if (tok.length >= 2) lexemes.add(normalizeWordKey(tok));
          }
        }
      }
    }
  }
  return lexemes;
}

function detectNewWords(
  explicitNewWords: string[] | undefined,
  workedLexemes: Set<string>,
  targetWordWorked: boolean
): string[] {
  if (!explicitNewWords || explicitNewWords.length === 0) {
    return [];
  }
  const result: string[] = [];
  const seen = new Set<string>();
  for (const raw of explicitNewWords) {
    const key = normalizeWordKey(raw);
    if (!key || seen.has(key)) continue;
    if (workedLexemes.has(key)) continue;
    // If explicit newWord is the primary vocab word and it was already worked, skip it
    if (targetWordWorked && workedLexemes.has(key)) continue;
    seen.add(key);
    result.push(raw.trim());
    if (result.length >= 4) break;
  }
  return result;
}

// =====================================================================
// Exact-agreement Brazilian Portuguese generator for Animales
// =====================================================================

interface AnimalSpec {
  id: string;
  ptSg: string;
  ptPl: string;
  esSg: string;
  esPl: string;
  gender: 'm' | 'f';
  visualKey: VisualIconKey;
  habitatPt: string;
  habitatEs: string;
  isWild?: boolean;
  isPet?: boolean;
  isWater?: boolean;
  isFlying?: boolean;
}

const ANIMAL_SPECS: AnimalSpec[] = [
  {
    id: 'cachorro',
    ptSg: 'cachorro',
    ptPl: 'cachorros',
    esSg: 'perro',
    esPl: 'perros',
    gender: 'm',
    visualKey: 'dog',
    habitatPt: 'no parque',
    habitatEs: 'en el parque',
    isPet: true,
  },
  {
    id: 'gato',
    ptSg: 'gato',
    ptPl: 'gatos',
    esSg: 'gato',
    esPl: 'gatos',
    gender: 'm',
    visualKey: 'cat',
    habitatPt: 'no quintal',
    habitatEs: 'en el patio',
    isPet: true,
  },
  {
    id: 'coelho',
    ptSg: 'coelho',
    ptPl: 'coelhos',
    esSg: 'conejo',
    esPl: 'conejos',
    gender: 'm',
    visualKey: 'rabbit',
    habitatPt: 'no jardim',
    habitatEs: 'en el jardín',
    isPet: true,
  },
  {
    id: 'cavalo',
    ptSg: 'cavalo',
    ptPl: 'cavalos',
    esSg: 'caballo',
    esPl: 'caballos',
    gender: 'm',
    visualKey: 'horse',
    habitatPt: 'na fazenda',
    habitatEs: 'en la granja',
  },
  {
    id: 'macaco',
    ptSg: 'macaco',
    ptPl: 'macacos',
    esSg: 'mono',
    esPl: 'monos',
    gender: 'm',
    visualKey: 'monkey',
    habitatPt: 'no zoológico',
    habitatEs: 'en el zoológico',
    isWild: true,
  },
  {
    id: 'urso',
    ptSg: 'urso',
    ptPl: 'ursos',
    esSg: 'oso',
    esPl: 'osos',
    gender: 'm',
    visualKey: 'park',
    habitatPt: 'na floresta',
    habitatEs: 'en el bosque',
    isWild: true,
  },
  {
    id: 'leao',
    ptSg: 'leão',
    ptPl: 'leões',
    esSg: 'león',
    esPl: 'leones',
    gender: 'm',
    visualKey: 'lion',
    habitatPt: 'no zoológico',
    habitatEs: 'en el zoológico',
    isWild: true,
  },
  {
    id: 'pato',
    ptSg: 'pato',
    ptPl: 'patos',
    esSg: 'pato',
    esPl: 'patos',
    gender: 'm',
    visualKey: 'bird',
    habitatPt: 'perto do rio',
    habitatEs: 'cerca del río',
    isWater: true,
  },
  {
    id: 'sapo',
    ptSg: 'sapo',
    ptPl: 'sapos',
    esSg: 'rana',
    esPl: 'ranas',
    gender: 'm',
    visualKey: 'river',
    habitatPt: 'perto do rio',
    habitatEs: 'cerca del río',
    isWater: true,
  },
  {
    id: 'peixe',
    ptSg: 'peixe',
    ptPl: 'peixes',
    esSg: 'pez',
    esPl: 'peces',
    gender: 'm',
    visualKey: 'fish',
    habitatPt: 'no rio',
    habitatEs: 'en el río',
    isWater: true,
  },
  {
    id: 'golfinho',
    ptSg: 'golfinho',
    ptPl: 'golfinhos',
    esSg: 'delfín',
    esPl: 'delfines',
    gender: 'm',
    visualKey: 'fish',
    habitatPt: 'no mar',
    habitatEs: 'en el mar',
    isWater: true,
  },
  {
    id: 'passarinho',
    ptSg: 'passarinho',
    ptPl: 'passarinhos',
    esSg: 'pajarito',
    esPl: 'pajaritos',
    gender: 'm',
    visualKey: 'bird',
    habitatPt: 'na árvore',
    habitatEs: 'en el árbol',
    isFlying: true,
  },
  {
    id: 'esquilo',
    ptSg: 'esquilo',
    ptPl: 'esquilos',
    esSg: 'ardilla',
    esPl: 'ardillas',
    gender: 'm',
    visualKey: 'tree',
    habitatPt: 'na árvore',
    habitatEs: 'en el árbol',
    isWild: true,
  },
  {
    id: 'tartaruga',
    ptSg: 'tartaruga',
    ptPl: 'tartarugas',
    esSg: 'tortuga',
    esPl: 'tortugas',
    gender: 'f',
    visualKey: 'turtle',
    habitatPt: 'na praia',
    habitatEs: 'en la playa',
    isWater: true,
  },
  {
    id: 'vaca',
    ptSg: 'vaca',
    ptPl: 'vacas',
    esSg: 'vaca',
    esPl: 'vacas',
    gender: 'f',
    visualKey: 'cow',
    habitatPt: 'na fazenda',
    habitatEs: 'en la granja',
  },
  {
    id: 'girafa',
    ptSg: 'girafa',
    ptPl: 'girafas',
    esSg: 'jirafa',
    esPl: 'jirafas',
    gender: 'f',
    visualKey: 'tree',
    habitatPt: 'no zoológico',
    habitatEs: 'en el zoológico',
    isWild: true,
  },
  {
    id: 'borboleta',
    ptSg: 'borboleta',
    ptPl: 'borboletas',
    esSg: 'mariposa',
    esPl: 'mariposas',
    gender: 'f',
    visualKey: 'butterfly',
    habitatPt: 'no jardim',
    habitatEs: 'en el jardín',
    isFlying: true,
  },
  {
    id: 'coruja',
    ptSg: 'coruja',
    ptPl: 'corujas',
    esSg: 'lechuza',
    esPl: 'lechuzas',
    gender: 'f',
    visualKey: 'bird',
    habitatPt: 'na árvore',
    habitatEs: 'en el árbol',
    isFlying: true,
    isWild: true,
  },
  {
    id: 'raposa',
    ptSg: 'raposa',
    ptPl: 'raposas',
    esSg: 'zorro',
    esPl: 'zorros',
    gender: 'f',
    visualKey: 'park',
    habitatPt: 'na floresta',
    habitatEs: 'en el bosque',
    isWild: true,
  },
  {
    id: 'abelha',
    ptSg: 'abelha',
    ptPl: 'abelhas',
    esSg: 'abeja',
    esPl: 'abejas',
    gender: 'f',
    visualKey: 'bee',
    habitatPt: 'no jardim',
    habitatEs: 'en el jardín',
    isFlying: true,
  },
];

interface AdjSpec {
  ptM: string;
  ptF: string;
  ptMP: string;
  ptFP: string;
  esM: string;
  esF: string;
  esMP: string;
  esFP: string;
  level: SentenceLevel;
  tip: string;
  isColor?: boolean;
}

const ANIMAL_ADJECTIVES: AdjSpec[] = [
  {
    ptM: 'laranja', ptF: 'laranja', ptMP: 'laranja', ptFP: 'laranja',
    esM: 'naranja', esF: 'naranja', esMP: 'naranjas', esFP: 'naranjas',
    level: 'basico', tip: '"Laranja" como color es invariable en portugués.', isColor: true,
  },
  {
    ptM: 'branco', ptF: 'branca', ptMP: 'brancos', ptFP: 'brancas',
    esM: 'blanco', esF: 'blanca', esMP: 'blancos', esFP: 'blancas',
    level: 'basico', tip: 'Color con concordancia regular: branco/branca/brancos/brancas.', isColor: true,
  },
  {
    ptM: 'preto', ptF: 'preta', ptMP: 'pretos', ptFP: 'pretas',
    esM: 'negro', esF: 'negra', esMP: 'negros', esFP: 'negras',
    level: 'basico', tip: '"Preto/preta" es la forma cotidiana para el color negro en Brasil.', isColor: true,
  },
  {
    ptM: 'marrom', ptF: 'marrom', ptMP: 'marrons', ptFP: 'marrons',
    esM: 'marrón', esF: 'marrón', esMP: 'marrones', esFP: 'marrones',
    level: 'basico', tip: 'El plural de "marrom" cambia la "-m" final por "-ns" ("marrons").', isColor: true,
  },
  {
    ptM: 'cinza', ptF: 'cinza', ptMP: 'cinza', ptFP: 'cinza',
    esM: 'gris', esF: 'gris', esMP: 'grises', esFP: 'grises',
    level: 'basico', tip: '"Cinza" como color no cambia ni en femenino ni en plural.', isColor: true,
  },
  {
    ptM: 'amarelo', ptF: 'amarela', ptMP: 'amarelos', ptFP: 'amarelas',
    esM: 'amarillo', esF: 'amarilla', esMP: 'amarillos', esFP: 'amarillas',
    level: 'basico', tip: 'Concordancia directa: amarelo/amarela/amarelos/amarelas.', isColor: true,
  },
  {
    ptM: 'pequeno', ptF: 'pequena', ptMP: 'pequenos', ptFP: 'pequenas',
    esM: 'pequeño', esF: 'pequeña', esMP: 'pequeños', esFP: 'pequeñas',
    level: 'basico', tip: 'Adjetivo regular que concuerda en género y número.',
  },
  {
    ptM: 'calmo', ptF: 'calma', ptMP: 'calmos', ptFP: 'calmas',
    esM: 'tranquilo', esF: 'tranquila', esMP: 'tranquilos', esFP: 'tranquilas',
    level: 'basico', tip: '"Calmo/calma" describe carácter tranquilo o manso.',
  },
  {
    ptM: 'feliz', ptF: 'feliz', ptMP: 'felizes', ptFP: 'felizes',
    esM: 'feliz', esF: 'feliz', esMP: 'felices', esFP: 'felices',
    level: 'basico', tip: 'El plural de "feliz" es "felizes" (mantiene la z).',
  },
  {
    ptM: 'manso', ptF: 'mansa', ptMP: 'mansos', ptFP: 'mansas',
    esM: 'manso', esF: 'mansa', esMP: 'mansos', esFP: 'mansas',
    level: 'intermedio', tip: '"Manso/mansa" significa dócil o tranquilo.',
  },
  {
    ptM: 'brincalhão', ptF: 'brincalhona', ptMP: 'brincalhões', ptFP: 'brincalhonas',
    esM: 'juguetón', esF: 'juguetona', esMP: 'juguetones', esFP: 'juguetonas',
    level: 'intermedio', tip: 'Atención al plural de "-ão": "brincalhão" → "brincalhões".',
  },
  {
    ptM: 'esperto', ptF: 'esperta', ptMP: 'espertos', ptFP: 'espertas',
    esM: 'listo', esF: 'lista', esMP: 'listos', esFP: 'listas',
    level: 'intermedio', tip: '"Esperto/esperta" significa listo, vivo o astuto.',
  },
  {
    ptM: 'rápido', ptF: 'rápida', ptMP: 'rápidos', ptFP: 'rápidas',
    esM: 'rápido', esF: 'rápida', esMP: 'rápidos', esFP: 'rápidas',
    level: 'intermedio', tip: 'Lleva tilde aguda en la primera "á" en todas sus formas.',
  },
  {
    ptM: 'colorido', ptF: 'colorida', ptMP: 'coloridos', ptFP: 'coloridas',
    esM: 'colorido', esF: 'colorida', esMP: 'coloridos', esFP: 'coloridas',
    level: 'intermedio', tip: 'Concordancia regular con sustantivos masculinos o femeninos.',
  },
];

interface OwnerSpec {
  pt: string;
  es: string;
  level: SentenceLevel;
  newWord: string;
}

const ANIMAL_OWNERS: OwnerSpec[] = [
  { pt: 'Meu amigo', es: 'Mi amigo', level: 'basico', newWord: 'amigo' },
  { pt: 'Minha amiga', es: 'Mi amiga', level: 'basico', newWord: 'amiga' },
  { pt: 'Minha irmã', es: 'Mi hermana', level: 'basico', newWord: 'irmã' },
  { pt: 'Meu irmão', es: 'Mi hermano', level: 'basico', newWord: 'irmão' },
  { pt: 'Meu tio', es: 'Mi tío', level: 'basico', newWord: 'tio' },
  { pt: 'Minha tia', es: 'Mi tía', level: 'basico', newWord: 'tia' },
  { pt: 'Meu vizinho', es: 'Mi vecino', level: 'intermedio', newWord: 'vizinho' },
  { pt: 'Minha avó', es: 'Mi abuela', level: 'intermedio', newWord: 'avó' },
  { pt: 'Meu avô', es: 'Mi abuelo', level: 'intermedio', newWord: 'avô' },
];

export function generateAnimalesComboDrills(
  rng: RandomSource = getRuntimeRandom
): CuratedCategorySentence[] {
  const results: CuratedCategorySentence[] = [];
  const shuffledAnimals = trueShuffle(ANIMAL_SPECS, rng);
  const shuffledAdjs = trueShuffle(ANIMAL_ADJECTIVES, rng);
  const shuffledOwners = trueShuffle(ANIMAL_OWNERS, rng);

  // Pattern 1: Owner + tem + um/uma + pet + adj (e.g., "Meu amigo tem um cachorro branco.")
  const petAnimals = shuffledAnimals.filter((a) => a.isPet);
  for (let i = 0; i < petAnimals.length; i++) {
    const animal = petAnimals[i];
    const owner = shuffledOwners[i % shuffledOwners.length];
    const adj = shuffledAdjs[i % shuffledAdjs.length];
    const artPt = animal.gender === 'm' ? 'um' : 'uma';
    const artEs = animal.gender === 'm' ? 'un' : 'una';
    const adjPt = animal.gender === 'm' ? adj.ptM : adj.ptF;
    const adjEs = animal.gender === 'm' ? adj.esM : adj.esF;

    results.push({
      id: `gen_an_pet_${animal.id}_${i}`,
      categoryId: 'animales',
      level: owner.level === 'intermedio' || adj.level === 'intermedio' ? 'intermedio' : 'basico',
      ptTarget: `${owner.pt} tem ${artPt} ${animal.ptSg} ${adjPt}.`,
      esPrompt: `${owner.es} tiene ${artEs} ${animal.esSg} ${adjEs}.`,
      grammarTip: `${adj.tip} Posición natural del adjetivo en portugués: después del animal.`,
      visualKey: animal.visualKey,
      newWords: [owner.newWord, adjPt],
    });
  }

  // Pattern 2: Os/As + animals + habitat_de + são muito + adjPlural
  // e.g., "Os macacos do zoológico são muito brincalhões."
  const pluralCandidates = shuffledAnimals.slice(0, 12);
  const habitatDeMap: Record<string, { pt: string; es: string }> = {
    'no zoológico': { pt: 'do zoológico', es: 'del zoológico' },
    'na floresta': { pt: 'da floresta', es: 'del bosque' },
    'na fazenda': { pt: 'da fazenda', es: 'de la granja' },
    'no jardim': { pt: 'do jardim', es: 'del jardín' },
    'no parque': { pt: 'do parque', es: 'del parque' },
    'no quintal': { pt: 'do quintal', es: 'del patio' },
    'no rio': { pt: 'do rio', es: 'del río' },
    'no mar': { pt: 'do mar', es: 'del mar' },
    'na praia': { pt: 'da praia', es: 'de la playa' },
    'na árvore': { pt: 'da árvore', es: 'del árbol' },
    'perto do rio': { pt: 'do rio', es: 'del río' },
  };

  for (let i = 0; i < pluralCandidates.length; i++) {
    const animal = pluralCandidates[i];
    const adj = shuffledAdjs[(i + 3) % shuffledAdjs.length];
    const artPt = animal.gender === 'm' ? 'Os' : 'As';
    const artEs = animal.gender === 'm' ? 'Los' : 'Las';
    const adjPt = animal.gender === 'm' ? adj.ptMP : adj.ptFP;
    const adjEs = animal.gender === 'm' ? adj.esMP : adj.esFP;
    const dePlace = habitatDeMap[animal.habitatPt] ?? { pt: 'do parque', es: 'del parque' };

    results.push({
      id: `gen_an_pl_${animal.id}_${i}`,
      categoryId: 'animales',
      level: 'intermedio',
      ptTarget: `${artPt} ${animal.ptPl} ${dePlace.pt} são muito ${adjPt}.`,
      esPrompt: `${artEs} ${animal.esPl} ${dePlace.es} son muy ${adjEs}.`,
      grammarTip: `${adj.tip} Contracción "${dePlace.pt.split(' ')[0]}" = de + artículo.`,
      visualKey: animal.visualKey,
      newWords: [animal.ptPl, adjPt],
    });
  }

  // Pattern 3: O/A + animal + adj + vive/está + habitat (basic everyday observation)
  for (let i = 0; i < shuffledAnimals.length; i++) {
    const animal = shuffledAnimals[i];
    const adj = shuffledAdjs[(i + 6) % shuffledAdjs.length];
    const artPt = animal.gender === 'm' ? 'O' : 'A';
    const artEs = animal.gender === 'm' ? 'El' : 'La';
    const adjPt = animal.gender === 'm' ? adj.ptM : adj.ptF;
    const adjEs = animal.gender === 'm' ? adj.esM : adj.esF;
    const useVive = i % 2 === 0;

    results.push({
      id: `gen_an_hab_${animal.id}_${i}`,
      categoryId: 'animales',
      level: adj.level === 'intermedio' ? 'intermedio' : 'basico',
      ptTarget: `${artPt} ${animal.ptSg} ${adjPt} ${useVive ? 'vive' : 'está'} ${animal.habitatPt}.`,
      esPrompt: `${artEs} ${animal.esSg} ${adjEs} ${useVive ? 'vive' : 'está'} ${animal.habitatEs}.`,
      grammarTip: `"${useVive ? 'Vive' : 'Está'}" en 3.ª persona singular. ${adj.tip}`,
      visualKey: animal.visualKey,
      newWords: [animal.ptSg, adjPt],
    });
  }

  return results;
}

// =====================================================================
// Unified Category Pool & Session Builder
// =====================================================================

function vocabItemToDrill(
  item: VocabItem,
  workedIds: Set<string>,
  workedLexemes: Set<string>,
  db: AppProgressDatabase
): CategorySentenceDrill | null {
  if (!isValidSentencePair(item.examplePt, item.exampleEs)) return null;
  const isWorked = workedIds.has(item.id);
  const rec = db.wordProgress[item.id];
  const cat = getCategoryById(item.categoryId);

  let priorityBucket: WorkedSentenceDrill['priorityBucket'] = 'starter';
  if (isWorked) {
    if (rec && (rec.incorrectCount > 0 || rec.partialCount > 0) && !rec.mastered) {
      priorityBucket = 'reinforce';
    } else if (rec?.mastered) {
      priorityBucket = 'mastered';
    } else {
      priorityBucket = 'studied';
    }
  }

  const tokenCount = tokenizeClean(item.examplePt).length;
  const level: SentenceLevel = tokenCount >= 7 || item.note ? 'intermedio' : 'basico';

  const tipParts = [
    item.note,
    `"${item.article ? `${item.article} ` : ''}${item.pt}" = "${item.es}" (${item.pronunciationTip}).`,
  ].filter((x): x is string => Boolean(x && x.trim()));

  const baseToken = normalizeWordKey(item.pt.split('/')[0]);
  const newWordLabels =
    !isWorked && baseToken && !workedLexemes.has(baseToken) ? [item.pt.split('/')[0].trim()] : [];

  return {
    id: `catvoc_${item.id}`,
    sourceCategoryId: item.categoryId,
    targetWordId: item.id,
    level,
    esPrompt: item.exampleEs,
    ptTarget: item.examplePt,
    grammarTip: tipParts.join(' '),
    visualKey: item.visualKey ?? 'book',
    isFromWorkedWord: isWorked,
    sourceWordLabel: `${item.article ? `${item.article} ` : ''}${item.pt} (${item.es})`,
    sourceCategoryName: cat?.name ?? item.subsection,
    priorityBucket,
    newWordLabels,
    origin: 'vocab',
  };
}

function curatedToDrill(
  entry: CuratedCategorySentence,
  origin: 'curated' | 'generated',
  workedLexemes: Set<string>,
  categoryItems: VocabItem[],
  workedIds: Set<string>,
  categoryName: string
): CategorySentenceDrill {
  const normPt = normalizeSentenceKey(entry.ptTarget);
  const matchedItem = categoryItems.find((item) => {
    const base = normalizeWordKey(item.pt.split('/')[0]);
    return base.length >= 3 && normPt.split(' ').includes(base);
  });

  const isMatchedWorked = matchedItem ? workedIds.has(matchedItem.id) : false;
  const newWordLabels = detectNewWords(entry.newWords, workedLexemes, isMatchedWorked);

  return {
    id: entry.id,
    sourceCategoryId: entry.categoryId,
    targetWordId: matchedItem?.id,
    level: entry.level,
    esPrompt: entry.esPrompt,
    ptTarget: entry.ptTarget,
    grammarTip: entry.grammarTip,
    visualKey: entry.visualKey,
    isFromWorkedWord: isMatchedWorked,
    sourceWordLabel: matchedItem
      ? `${matchedItem.article ? `${matchedItem.article} ` : ''}${matchedItem.pt} (${matchedItem.es})`
      : undefined,
    sourceCategoryName: categoryName,
    priorityBucket: isMatchedWorked ? 'studied' : 'starter',
    newWordLabels,
    origin,
  };
}

export function buildCategorySentencePool(
  categoryId: string,
  db: AppProgressDatabase,
  rng: RandomSource = getRuntimeRandom
): CategorySentenceDrill[] {
  const cat = getCategoryById(categoryId);
  if (!cat) return [];

  const workedIds = collectWorkedWordIds(db);
  const workedLexemes = buildWorkedLexemeSet(workedIds);
  const catItems = cat.subsections.flatMap((s) => s.items);

  const seen = new Set<string>();
  const pool: CategorySentenceDrill[] = [];

  const pushUnique = (drill: CategorySentenceDrill | null) => {
    if (!drill) return;
    if (!isValidSentencePair(drill.ptTarget, drill.esPrompt)) return;
    const key = normalizeSentenceKey(drill.ptTarget);
    if (seen.has(key)) return;
    seen.add(key);
    pool.push(drill);
  };

  // 1. Handcrafted curated sentences for this category
  for (const entry of CURATED_CATEGORY_SENTENCES) {
    if (entry.categoryId !== categoryId) continue;
    pushUnique(curatedToDrill(entry, 'curated', workedLexemes, catItems, workedIds, cat.name));
  }

  // 2. Real example sentences from every vocabulary item inside this category
  for (const item of catItems) {
    pushUnique(vocabItemToDrill(item, workedIds, workedLexemes, db));
  }

  // 3. Grammar-verified combinatorial generator for animales (dozens of extra random combos)
  if (categoryId === 'animales') {
    for (const gen of generateAnimalesComboDrills(rng)) {
      pushUnique(curatedToDrill(gen, 'generated', workedLexemes, catItems, workedIds, cat.name));
    }
  }

  return pool;
}

export interface BuildCategorySessionParams {
  db: AppProgressDatabase;
  categoryId: string; // 'ALL_WORKED' or any of the 28 category IDs
  level?: SentenceSessionLevel;
  count?: number;
  rng?: RandomSource;
}

export function buildCategorySentenceSession({
  db,
  categoryId,
  level = 'mixto',
  count = 20,
  rng = getRuntimeRandom,
}: BuildCategorySessionParams): CategorySentenceSessionResult {
  const workedIds = collectWorkedWordIds(db);

  if (categoryId === 'ALL_WORKED') {
    const workedRes = buildWorkedSentenceDrills(db, rng);
    const workedLexemes = buildWorkedLexemeSet(workedIds);

    const mapped: CategorySentenceDrill[] = workedRes.drills.map((d) => {
      const tokenCount = tokenizeClean(d.ptTarget).length;
      const inferredLevel: SentenceLevel = tokenCount >= 7 ? 'intermedio' : 'basico';
      return {
        ...d,
        level: inferredLevel,
        sourceCategoryId: 'ALL_WORKED',
        newWordLabels: d.isFromWorkedWord
          ? []
          : tokenizeClean(d.ptTarget)
              .filter((w) => w.length >= 5 && !workedLexemes.has(normalizeWordKey(w)))
              .slice(0, 2),
        origin: 'vocab',
      };
    });

    const preferred =
      level === 'mixto' ? mapped : mapped.filter((d) => d.level === level);
    const remainder =
      level === 'mixto' ? [] : mapped.filter((d) => d.level !== level);

    const ordered = [...trueShuffle(preferred, rng), ...trueShuffle(remainder, rng)].slice(
      0,
      Math.max(1, count)
    );

    return {
      categoryId: 'ALL_WORKED',
      categoryName: 'Palabras trabajadas',
      workedCount: workedRes.workedCount,
      workedInCategoryCount: workedRes.workedCount,
      totalPoolSize: mapped.length,
      level,
      drills: ordered,
    };
  }

  const cat = getCategoryById(categoryId);
  const fullPool = buildCategorySentencePool(categoryId, db, rng);
  const catItems = cat ? cat.subsections.flatMap((s) => s.items) : [];
  const workedInCategoryCount = catItems.filter((item) => workedIds.has(item.id)).length;

  // Split by preferred level first, keeping fallback ready so 20+ sessions always fill up cleanly
  const primaryPool =
    level === 'mixto' ? fullPool : fullPool.filter((d) => d.level === level);
  const fallbackPool =
    level === 'mixto' ? [] : fullPool.filter((d) => d.level !== level);

  // Within primary pool: gently mix worked/reinforce sentences (~65%) and new/curated sentences (~35%)
  // then shuffle the resulting session so the learner never predicts positions or order!
  const mixAndShuffle = (items: CategorySentenceDrill[]) => {
    const reinforce = trueShuffle(
      items.filter((i) => i.priorityBucket === 'reinforce'),
      rng
    );
    const worked = trueShuffle(
      items.filter((i) => i.isFromWorkedWord && i.priorityBucket !== 'reinforce'),
      rng
    );
    const fresh = trueShuffle(
      items.filter((i) => !i.isFromWorkedWord),
      rng
    );
    return trueShuffle([...reinforce, ...worked, ...fresh], rng);
  };

  const targetSize = Math.max(1, Math.min(count, fullPool.length));
  const combined = [...mixAndShuffle(primaryPool), ...mixAndShuffle(fallbackPool)];
  const selected = combined.slice(0, targetSize);

  return {
    categoryId,
    categoryName: cat?.name ?? categoryId,
    workedCount: workedIds.size,
    workedInCategoryCount,
    totalPoolSize: fullPool.length,
    level,
    drills: selected,
  };
}
