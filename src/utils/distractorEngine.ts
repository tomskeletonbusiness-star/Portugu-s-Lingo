import { ALL_VOCAB_ITEMS } from '../data/categories';
import { VocabItem } from '../types/learning';
import { RandomSource, getRuntimeRandom, trueShuffle } from './random';

const RELATED_CATEGORIES: Record<string, string[]> = {
  cocina: ['alimentos', 'bebidas', 'casa', 'compras'],
  cuerpo: ['salud', 'emociones', 'ropa', 'deportes'],
  alimentos: ['cocina', 'bebidas', 'compras', 'naturaleza'],
  bebidas: ['alimentos', 'cocina', 'compras'],
  casa: ['dormitorio', 'bano', 'cocina', 'ciudad'],
  dormitorio: ['casa', 'bano', 'ropa', 'tiempo'],
  bano: ['casa', 'dormitorio', 'salud', 'cuerpo'],
  ropa: ['colores', 'compras', 'cuerpo', 'tiempo'],
  familia: ['relaciones', 'emociones', 'casa'],
  relaciones: ['familia', 'emociones', 'actividades', 'cultura'],
  transporte: ['ciudad', 'viajes', 'actividades'],
  ciudad: ['transporte', 'viajes', 'compras', 'trabajo'],
  naturaleza: ['tiempo', 'animales', 'viajes', 'colores'],
  animales: ['naturaleza', 'alimentos', 'colores'],
  tecnologia: ['trabajo', 'escuela', 'compras'],
  escuela: ['trabajo', 'tecnologia', 'conectores', 'cultura'],
  trabajo: ['escuela', 'tecnologia', 'ciudad', 'compras'],
  salud: ['cuerpo', 'bano', 'emociones'],
  deportes: ['cuerpo', 'actividades', 'cultura'],
  tiempo: ['naturaleza', 'viajes', 'actividades'],
  colores: ['ropa', 'naturaleza', 'cultura'],
  numeros: ['compras', 'tiempo'],
  emociones: ['relaciones', 'familia', 'salud'],
  actividades: ['deportes', 'cultura', 'trabajo', 'tiempo'],
  viajes: ['transporte', 'ciudad', 'naturaleza', 'tiempo'],
  compras: ['numeros', 'ropa', 'alimentos', 'ciudad'],
  conectores: ['escuela', 'actividades', 'tiempo'],
  cultura: ['actividades', 'deportes', 'escuela', 'relaciones'],
};

const SEMANTIC_CONCEPT_GROUPS: string[][] = [
  ['sol', 'lua', 'estrela', 'céu', 'nuvem', 'chuva', 'vento', 'trovão', 'calor', 'frio', 'neblina', 'arco-íris', 'tempestade'],
  ['mar', 'praia', 'rio', 'lago', 'montanha', 'floresta', 'árvore', 'flor', 'grama', 'terra', 'pedra', 'areia'],
  ['faca', 'garfo', 'colher', 'prato', 'copo', 'xícara', 'tigela', 'panela', 'frigideira', 'tampa'],
  ['geladeira', 'fogão', 'forno', 'micro-ondas', 'liquidificador', 'cafeteira', 'torradeira', 'pia'],
  ['água', 'suco', 'café', 'chá', 'leite', 'refrigerante', 'cerveja', 'vinho', 'vitamina'],
  ['pão', 'queijo', 'manteiga', 'arroz', 'feijão', 'ovo', 'carne', 'frango', 'peixe', 'salada'],
  ['cabeça', 'rosto', 'olho', 'orelha', 'nariz', 'boca', 'dente', 'pescoço', 'cabelo'],
  ['mão', 'braço', 'perna', 'pé', 'dedo', 'ombro', 'joelho', 'costas', 'peito'],
  ['cama', 'travesseiro', 'cobertor', 'lençol', 'colchão', 'guarda-roupa', 'despertador', 'abajur'],
  ['sabonete', 'xampu', 'toalha', 'escova de dentes', 'pasta de dente', 'chuveiro', 'espelho', 'torneira'],
  ['camisa', 'camiseta', 'calça', 'saia', 'vestido', 'casaco', 'tênis', 'sapato', 'meia', 'boné'],
  ['pai', 'mãe', 'filho', 'filha', 'irmão', 'irmã', 'avô', 'avó', 'tio', 'primo'],
  ['carro', 'ônibus', 'metrô', 'trem', 'avião', 'bicicleta', 'moto', 'táxi', 'barco'],
  ['hoje', 'ontem', 'amanhã', 'agora', 'cedo', 'tarde', 'noite', 'manhã', 'semana', 'mês'],
  ['feliz', 'triste', 'cansado', 'ansioso', 'nervoso', 'calmo', 'animado', 'preocupado', 'orgulhoso'],
  ['vermelho', 'azul', 'verde', 'amarelo', 'preto', 'branco', 'cinza', 'marrom', 'roxo', 'laranja'],
  ['ferver', 'fritar', 'assar', 'cozinhar', 'cortar', 'picar', 'misturar', 'mexer', 'lavar'],
];

const wordToGroupIds = new Map<string, number[]>();
SEMANTIC_CONCEPT_GROUPS.forEach((group, groupIdx) => {
  for (const term of group) {
    const key = term.toLowerCase();
    const list = wordToGroupIds.get(key) ?? [];
    list.push(groupIdx);
    wordToGroupIds.set(key, list);
  }
});

function normalizeSimple(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function getConceptGroupsForItem(item: VocabItem): number[] {
  const keys = [
    item.pt.toLowerCase(),
    item.pt.split('/')[0].trim().toLowerCase(),
  ];
  const found = new Set<number>();
  for (const k of keys) {
    const groups = wordToGroupIds.get(k);
    if (groups) {
      for (const g of groups) found.add(g);
    }
  }
  return Array.from(found);
}

function countTokens(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sharedPrefixLength(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let count = 0;
  for (let i = 0; i < len; i++) {
    if (a[i] === b[i]) count += 1;
    else break;
  }
  return count;
}

export function scoreCognitiveProximity(
  target: VocabItem,
  candidate: VocabItem,
  field: 'es' | 'pt'
): number {
  let score = 0;

  const targetGroups = getConceptGroupsForItem(target);
  if (targetGroups.length > 0) {
    const candGroups = getConceptGroupsForItem(candidate);
    if (candGroups.some((g) => targetGroups.includes(g))) {
      score += 130;
    }
  }

  if (candidate.categoryId === target.categoryId) {
    score += 55;
    if (candidate.subsection === target.subsection) {
      score += 75;
    }
  } else {
    const related = RELATED_CATEGORIES[target.categoryId] ?? [];
    const relIdx = related.indexOf(candidate.categoryId);
    if (relIdx >= 0) {
      score += Math.max(18, 36 - relIdx * 6);
    }
  }

  if (candidate.partOfSpeech === target.partOfSpeech) {
    score += 65;
  } else {
    const isTargetPhrase =
      target.partOfSpeech === 'oración' || target.partOfSpeech === 'expresión';
    const isCandPhrase =
      candidate.partOfSpeech === 'oración' || candidate.partOfSpeech === 'expresión';
    if (isTargetPhrase && isCandPhrase) {
      score += 35;
    } else if (isTargetPhrase !== isCandPhrase) {
      score -= 100;
    } else {
      score -= 35;
    }
  }

  const targetToks = countTokens(target[field]);
  const candToks = countTokens(candidate[field]);
  const tokDiff = Math.abs(targetToks - candToks);
  if (tokDiff === 0) {
    score += 28;
  } else if (tokDiff === 1 && targetToks > 1 && candToks > 1) {
    score += 8;
  } else if ((targetToks >= 2 && candToks === 1) || (targetToks === 1 && candToks >= 2)) {
    score -= 60;
  } else {
    score -= tokDiff * 24;
  }

  const lenDiff = Math.abs(target[field].length - candidate[field].length);
  if (lenDiff <= 3) score += 12;
  else if (lenDiff > 16) score -= 18;

  const normTarget = normalizeSimple(target[field]);
  const normCand = normalizeSimple(candidate[field]);
  const prefix = sharedPrefixLength(normTarget, normCand);
  if (prefix >= 2) {
    score += Math.min(24, prefix * 6);
  }

  return score;
}

/**
 * Selects 3 cognitively plausible distractors from close semantic/syntactic domains
 * (e.g. "Sol" -> "Nube", "Cielo", "Lluvia"; never unrelated filler like "camión" or "veinte"),
 * randomized among the top cohort so distractors stay fresh without becoming impossible.
 */
export function selectCognitiveDistractors(
  target: VocabItem,
  pool: VocabItem[],
  field: 'es' | 'pt',
  rng: RandomSource = getRuntimeRandom
): string[] {
  const seenIds = new Set<string>();
  const allCandidates: VocabItem[] = [];
  for (const item of [...pool, ...ALL_VOCAB_ITEMS]) {
    if (item.id === target.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    allCandidates.push(item);
  }

  const targetNormEs = normalizeSimple(target.es);
  const targetNormPt = normalizeSimple(target.pt);

  const scored = allCandidates
    .filter((cand) => {
      const candNormEs = normalizeSimple(cand.es);
      const candNormPt = normalizeSimple(cand.pt);
      return candNormEs !== targetNormEs && candNormPt !== targetNormPt;
    })
    .map((cand) => ({
      item: cand,
      score: scoreCognitiveProximity(target, cand, field),
    }))
    .sort((a, b) => b.score - a.score);

  const topCohort = scored.slice(0, Math.min(10, scored.length)).map((s) => s.item);
  const pickedValues: string[] = [];
  const usedNormValues = new Set<string>([normalizeSimple(target[field])]);

  for (const cand of trueShuffle(topCohort, rng)) {
    const val = cand[field];
    const normVal = normalizeSimple(val);
    if (!usedNormValues.has(normVal)) {
      usedNormValues.add(normVal);
      pickedValues.push(val);
      if (pickedValues.length >= 3) return pickedValues;
    }
  }

  // Fallback walk down remaining scored items in descending proximity
  for (const entry of scored.slice(10)) {
    const val = entry.item[field];
    const normVal = normalizeSimple(val);
    if (!usedNormValues.has(normVal)) {
      usedNormValues.add(normVal);
      pickedValues.push(val);
      if (pickedValues.length >= 3) break;
    }
  }

  return pickedValues;
}
