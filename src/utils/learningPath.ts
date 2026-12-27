import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES, getCategoryById } from '../data/categories';
import { COMPARISON_RULES } from '../data/rules';
import { MINI_STORIES, getMiniStoryForCategory } from '../data/stories';
import { VERBS_DATA } from '../data/verbs';
import {
  AppProgressDatabase,
  CefrLevel,
  EvaluationQuestion,
  ThematicCategory,
  VocabItem,
} from '../types/learning';
import { DynamicActivityProgress, getTodayDateKey } from './dynamicProgress';
import { generateEvaluationQuestions } from './evaluationEngine';
import { computeCategoryProgress, getWordMasteryStatus } from './progress';
import { createSeededRng, trueShuffle } from './random';
import { buildSpiralUnitLesson, getCategoryCefrLevel } from './spiralCurriculum';

export type PathNodeKind =
  | 'vocab'
  | 'practice'
  | 'review'
  | 'rules'
  | 'verbs'
  | 'sentences'
  | 'story'
  | 'listening'
  | 'speaking'
  | 'match_madness'
  | 'checkpoint';

export type PathNodeStatus = 'completed' | 'active' | 'available';

export type PathAccentTheme =
  | 'purple'
  | 'fuchsia'
  | 'sky'
  | 'amethyst'
  | 'sapphire'
  | 'amber';

export interface NodePreviewWord {
  id: string;
  pt: string;
  es: string;
}

export interface UnitGuideWord {
  id: string;
  pt: string;
  es: string;
  article?: string;
  examplePt: string;
  exampleEs: string;
}

export interface LearningPathNode {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  kind: PathNodeKind;
  status: PathNodeStatus;
  /** Offset step in [-1.5, 1.5] producing a smooth winding curve. */
  curveOffset: number;
  itemIds: string[];
  previewWords?: NodePreviewWord[];
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  /** True when node is part of the rolling Daily Refresh endgame loop. */
  isDailyRefresh?: boolean;
  /** Launch metadata for starting a short bite-sized session. */
  launch:
    | {
        type: 'word_lesson';
        categoryId: string;
        wordIds: string[];
        title: string;
      }
    | {
        type: 'category_checkpoint';
        categoryId: string;
        title: string;
      }
    | {
        type: 'section_eval';
        scopeId: 'reglas' | 'verbos' | 'gramatica';
        title: string;
      }
    | {
        type: 'sentences';
        categoryId: string;
        title: string;
      }
    | {
        type: 'story';
        storyId: string;
        title: string;
      }
    | {
        type: 'listening';
        categoryId?: string;
        title: string;
      }
    | {
        type: 'speaking';
        categoryId: string;
        title: string;
      }
    | {
        type: 'match_madness';
        categoryId?: string;
        title: string;
      };
}

export interface LearningPathUnit {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  categoryId?: string;
  sectionId?: string;
  sectionNumber?: number;
  sectionTitle?: string;
  unitNumber?: number;
  cefrLevel?: CefrLevel;
  accentTheme?: PathAccentTheme;
  companionPose?: 'reading' | 'listening';
  guideWords?: UnitGuideWord[];
  guideTip?: string;
  isCompleted?: boolean;
  isDailyRefresh?: boolean;
  progressPercent: number;
  completedNodes: number;
  totalNodes: number;
  nodes: LearningPathNode[];
}

export interface LearningPathSection {
  id: string;
  number: number;
  cefrLevel?: CefrLevel;
  title: string;
  subtitle: string;
  accentTheme: PathAccentTheme;
  units: LearningPathUnit[];
  isCompleted?: boolean;
  isDailyRefresh?: boolean;
  progressPercent: number;
  completedUnits: number;
  totalUnits: number;
}

export type OrbitRow =
  | { type: 'center'; node: LearningPathNode }
  | { type: 'pair'; left: LearningPathNode; right?: LearningPathNode }
  | { type: 'companion'; pose: 'reading' | 'listening'; variantIndex: number };

const WINDING_OFFSETS = [0, 1, 1.5, 1, 0, -1, -1.5, -1] as const;

const UNIT_ACCENT_SEQUENCE: PathAccentTheme[] = [
  'purple',
  'fuchsia',
  'sky',
  'amethyst',
  'sapphire',
];

interface CourseSectionBlueprint {
  id: string;
  number: number;
  cefrLevel: CefrLevel;
  title: string;
  subtitle: string;
  accentTheme: PathAccentTheme;
  categoryIds: string[];
}

const COURSE_SECTION_BLUEPRINTS: CourseSectionBlueprint[] = [
  {
    id: 'sec-1',
    number: 1,
    cefrLevel: 'A1',
    title: 'A1 · Primeros pasos',
    subtitle: 'Base del Sudeste (SP–RJ–MG), saludos, vocabulario esencial y estructura de oraciones',
    accentTheme: 'purple',
    categoryIds: ['saludos', 'cocina', 'alimentos', 'bebidas', 'restaurante', 'cuerpo', 'casa', 'dormitorio'],
  },
  {
    id: 'sec-2',
    number: 2,
    cefrLevel: 'A2',
    title: 'A2 · Vida cotidiana',
    subtitle: 'Días, rutina, compras diarias, direcciones, familia, ropa y pasado reciente',
    accentTheme: 'fuchsia',
    categoryIds: ['rutina', 'adjetivos', 'bano', 'ropa', 'familia', 'relaciones', 'actividades', 'supermercado', 'direcciones', 'colores', 'numeros'],
  },
  {
    id: 'sec-3',
    number: 3,
    cefrLevel: 'B1',
    title: 'B1 · Ciudad y autonomía',
    subtitle: 'Transporte, viajes, compras, farmacia, mensajes sociales y entorno',
    accentTheme: 'sky',
    categoryIds: ['transporte', 'ciudad', 'viajes', 'compras', 'farmacia', 'social_whatsapp', 'tiempo', 'naturaleza', 'animales'],
  },
  {
    id: 'sec-4',
    number: 4,
    cefrLevel: 'B2',
    title: 'B2 · Expresión y cultura',
    subtitle: 'Estudio, trabajo, opiniones, conectores, Brasil real y cultura brasileña',
    accentTheme: 'amethyst',
    categoryIds: [
      'escuela',
      'trabajo',
      'tecnologia',
      'salud',
      'deportes',
      'emociones',
      'opiniones_planes',
      'conectores',
      'cultura',
      'brasil_real',
    ],
  },
];

export function getWindingOffset(index: number): number {
  return WINDING_OFFSETS[index % WINDING_OFFSETS.length];
}

/**
 * Returns the horizontal curve coordinate (normalized in [-1, 1]) and
 * recommended caption side for a pure top-to-bottom vertical winding path.
 * Keeps every step in strict sequential reading order (1 -> 2 -> 3 -> ...).
 */
const VERTICAL_CURVE_PATTERN = [0, 0.72, 1, 0.72, 0, -0.72, -1, -0.72] as const;

export function getVerticalPathStepLayout(
  stepIndex: number,
  amplitudePx = 72
): {
  normalizedX: number;
  offsetX: number;
  labelSide: 'left' | 'right';
} {
  const normalizedX = VERTICAL_CURVE_PATTERN[stepIndex % VERTICAL_CURVE_PATTERN.length];
  const offsetX = Math.round(normalizedX * amplitudePx);
  // Keep captions on the open side opposite the curve; center steps place text cleanly to the right
  const labelSide: 'left' | 'right' = normalizedX > 0.15 ? 'left' : 'right';
  return { normalizedX, offsetX, labelSide };
}

export function chunkItemsIntoSteps<T>(items: T[], targetSize = 6): T[][] {
  if (items.length === 0) return [];
  const safeTarget = Math.max(3, Math.min(8, Math.round(targetSize)));
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += safeTarget) {
    chunks.push(items.slice(i, i + safeTarget));
  }
  if (chunks.length >= 2 && chunks[chunks.length - 1].length <= 2) {
    const tail = chunks.pop()!;
    chunks[chunks.length - 1].push(...tail);
  }
  return chunks;
}

/**
 * Organizes a unit's stepping stones into a Duolingo-style orbit wrapping
 * AROUND a centered companion mascot.
 */
export function groupUnitNodesIntoOrbitRows(
  nodes: LearningPathNode[],
  companionPose: 'reading' | 'listening' = 'reading'
): OrbitRow[] {
  if (nodes.length === 0) return [];
  if (nodes.length <= 2) {
    return nodes.map((node) => ({ type: 'center', node }));
  }

  const rows: OrbitRow[] = [];
  let cursor = 0;

  rows.push({ type: 'center', node: nodes[cursor] });
  cursor += 1;

  const middleEnd = nodes.length - 1;
  const middleCount = middleEnd - cursor;
  let clusterIndex = 0;

  while (cursor < middleEnd) {
    const remaining = middleEnd - cursor;

    if (remaining >= 4) {
      rows.push({ type: 'pair', left: nodes[cursor], right: nodes[cursor + 1] });
      rows.push({
        type: 'companion',
        pose:
          clusterIndex % 2 === 0
            ? companionPose
            : companionPose === 'reading'
              ? 'listening'
              : 'reading',
        variantIndex: clusterIndex,
      });
      rows.push({ type: 'pair', left: nodes[cursor + 2], right: nodes[cursor + 3] });
      cursor += 4;
      clusterIndex += 1;
      if (middleEnd - cursor >= 3) {
        rows.push({ type: 'center', node: nodes[cursor] });
        cursor += 1;
      }
      continue;
    }

    if (remaining === 3) {
      rows.push({ type: 'pair', left: nodes[cursor], right: nodes[cursor + 1] });
      rows.push({
        type: 'companion',
        pose: companionPose,
        variantIndex: clusterIndex,
      });
      rows.push({ type: 'center', node: nodes[cursor + 2] });
      cursor += 3;
      clusterIndex += 1;
      continue;
    }

    if (remaining === 2) {
      rows.push({ type: 'pair', left: nodes[cursor], right: nodes[cursor + 1] });
      if (middleCount === 2) {
        rows.push({
          type: 'companion',
          pose: companionPose,
          variantIndex: clusterIndex,
        });
      }
      cursor += 2;
      clusterIndex += 1;
      continue;
    }

    rows.push({ type: 'center', node: nodes[cursor] });
    cursor += 1;
  }

  rows.push({ type: 'center', node: nodes[middleEnd] });
  return rows;
}

function summarizeChunkProgress(
  items: VocabItem[],
  db: AppProgressDatabase
): { completedCount: number; totalCount: number; progressPercent: number } {
  const totalCount = items.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, progressPercent: 0 };
  }
  let completedCount = 0;
  for (const item of items) {
    const status = getWordMasteryStatus(db.wordProgress[item.id]);
    if (status === 'studied' || status === 'mastered') {
      completedCount += 1;
    }
  }
  return {
    completedCount,
    totalCount,
    progressPercent: Math.round((completedCount / totalCount) * 100),
  };
}

function markStatuses(rawNodes: Omit<LearningPathNode, 'status'>[]): LearningPathNode[] {
  let assignedActive = false;
  return rawNodes.map((node) => {
    const isCompleted = node.totalCount > 0 && node.progressPercent >= 100;
    if (isCompleted) {
      return { ...node, status: 'completed' };
    }
    if (!assignedActive) {
      assignedActive = true;
      return { ...node, status: 'active' };
    }
    return { ...node, status: 'available' };
  });
}

function buildCategoryRawNodes(
  category: ThematicCategory,
  db: AppProgressDatabase,
  chunkSize: number,
  options?: {
    unitId?: string;
    includeRuleEveryIndex?: number;
    includeVerbEveryIndex?: number;
    includeStoryIndex?: number;
    includeMatchMadness?: boolean;
    includeListening?: boolean;
    includeSpeaking?: boolean;
    interleaveActivities?: boolean;
    dynamicProgress?: DynamicActivityProgress;
    ruleHintTitle?: string;
    verbHintTitle?: string;
  }
): Omit<LearningPathNode, 'status'>[] {
  const unitId = options?.unitId ?? category.id;
  const dyn = options?.dynamicProgress;
  const vocabNodes: Omit<LearningPathNode, 'status'>[] = [];
  const activityNodes: Omit<LearningPathNode, 'status'>[] = [];
  let tempOrder = 0;

  for (const sub of category.subsections) {
    const chunks = chunkItemsIntoSteps(sub.items, chunkSize);
    chunks.forEach((chunk, chunkIdx) => {
      const stats = summarizeChunkProgress(chunk, db);
      const stepLabel =
        chunks.length > 1 ? `${sub.title} · Parte ${chunkIdx + 1}` : sub.title;
      vocabNodes.push({
        id: `${category.id}-sub-${sub.code}-step-${chunkIdx + 1}`,
        unitId,
        order: tempOrder,
        title: stepLabel,
        subtitle: `${chunk.length} palabras · 3–4 min`,
        kind: tempOrder === 0 ? 'vocab' : 'practice',
        curveOffset: getWindingOffset(tempOrder),
        itemIds: chunk.map((w) => w.id),
        previewWords: chunk.slice(0, 4).map((w) => ({
          id: w.id,
          pt: `${w.article ? `${w.article} ` : ''}${w.pt}`,
          es: w.es,
        })),
        ...stats,
        launch: {
          type: 'word_lesson',
          categoryId: category.id,
          wordIds: chunk.map((w) => w.id),
          title: `${category.name} · ${stepLabel}`,
        },
      });
      tempOrder += 1;
    });
  }

  // Dedicated speaking/pronunciation island inside the unit
  if (options?.includeSpeaking) {
    const done = db.evaluationHistory.some(
      (ev) =>
        ev.scopeType === 'category' &&
        ev.scopeId === category.id &&
        ev.modality === 'K_speaking' &&
        ev.passed
    );
    activityNodes.push({
      id: `${category.id}-speaking`,
      unitId,
      order: 0,
      title: 'Habla · Pronunciación',
      subtitle: 'Práctica vocal palabra por palabra',
      kind: 'speaking',
      curveOffset: 0,
      itemIds: [],
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'speaking',
        categoryId: category.id,
        title: `Habla · ${category.name}`,
      },
    });
  }

  // Interleave an interactive mini-story / dialogue node
  if (options?.includeStoryIndex !== undefined) {
    const story = getMiniStoryForCategory(category.id, options.includeStoryIndex);
    const done = Boolean(dyn?.completedStoryIds.includes(story.id));
    activityNodes.push({
      id: `${category.id}-story-${story.id}`,
      unitId,
      order: 0,
      title: `Historia: ${story.title}`,
      subtitle: `${story.ptTitle} · ${story.estimatedMinutes}`,
      kind: 'story',
      curveOffset: 0,
      itemIds: [story.id],
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'story',
        storyId: story.id,
        title: story.title,
      },
    });
  }

  // Interleave a short audio-only listening challenge
  if (options?.includeListening) {
    const done = db.evaluationHistory.some(
      (ev) =>
        ev.scopeType === 'category' &&
        ev.scopeId === category.id &&
        ev.modality === 'G_audio' &&
        ev.passed
    );
    activityNodes.push({
      id: `${category.id}-listening`,
      unitId,
      order: 0,
      title: 'Radio · Escucha real',
      subtitle: 'Entrena el oído brasileño',
      kind: 'listening',
      curveOffset: 0,
      itemIds: [],
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'listening',
        categoryId: category.id,
        title: `Escucha · ${category.name}`,
      },
    });
  }

  // Interleave a short rule node inside the unit when requested in the full course
  if (options?.includeRuleEveryIndex !== undefined) {
    const rule = COMPARISON_RULES[options.includeRuleEveryIndex % COMPARISON_RULES.length];
    const done = db.completedRuleIds.includes(rule.id);
    activityNodes.push({
      id: `${category.id}-rule-${rule.id}`,
      unitId,
      order: 0,
      title: options.ruleHintTitle ?? 'Regla ES → PT',
      subtitle: rule.title,
      kind: 'rules',
      curveOffset: 0,
      itemIds: [rule.id],
      previewWords: rule.examples?.slice(0, 2).map((ex, i) => ({
        id: `${rule.id}-ex-${i}`,
        pt: ex.pt,
        es: ex.es,
      })),
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'section_eval',
        scopeId: 'reglas',
        title: `Regla ES → PT · ${rule.title}`,
      },
    });
  }

  // Interleave a short verb conjugation node inside the unit when requested in the full course
  if (options?.includeVerbEveryIndex !== undefined) {
    const verb = VERBS_DATA[options.includeVerbEveryIndex % VERBS_DATA.length];
    const done = db.practicedVerbIds.includes(verb.id);
    activityNodes.push({
      id: `${category.id}-verb-${verb.id}`,
      unitId,
      order: 0,
      title: options.verbHintTitle ?? `Verbo: ${verb.infinitive}`,
      subtitle: `${verb.es} · conjugación`,
      kind: 'verbs',
      curveOffset: 0,
      itemIds: [verb.id],
      previewWords: [
        {
          id: `${verb.id}-base`,
          pt: verb.infinitive,
          es: verb.es,
        },
      ],
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'section_eval',
        scopeId: 'verbos',
        title: `Verbos · ${verb.infinitive} (${verb.es})`,
      },
    });
  }

  // Interleave a fast-paced timed Match Madness node
  if (options?.includeMatchMadness) {
    const nodeId = `${category.id}-match-madness`;
    const done = Boolean(dyn?.completedMatchNodeIds.includes(nodeId));
    activityNodes.push({
      id: nodeId,
      unitId,
      order: 0,
      title: 'Parejas rápidas',
      subtitle: 'Reto contrarreloj · 60 s',
      kind: 'match_madness',
      curveOffset: 0,
      itemIds: [],
      completedCount: done ? 1 : 0,
      totalCount: 1,
      progressPercent: done ? 100 : 0,
      launch: {
        type: 'match_madness',
        categoryId: category.id,
        title: `Parejas rápidas · ${category.name}`,
      },
    });
  }

  // Add a sentence construction milestone for this category
  const allCatWords = category.subsections.flatMap((s) => s.items);
  const catProg = computeCategoryProgress(category, db);
  const sentencesThreshold = Math.min(18, Math.ceil(allCatWords.length * 0.5));
  const sentencesNode: Omit<LearningPathNode, 'status'> = {
    id: `${category.id}-sentences`,
    unitId,
    order: 0,
    title: 'Frases en contexto',
    subtitle: 'Ordena oraciones reales',
    kind: 'sentences',
    curveOffset: 0,
    itemIds: [],
    completedCount: catProg.studiedCount >= sentencesThreshold ? 1 : 0,
    totalCount: 1,
    progressPercent: catProg.studiedCount >= sentencesThreshold ? 100 : 0,
    launch: {
      type: 'sentences',
      categoryId: category.id,
      title: `Oraciones · ${category.name}`,
    },
  };

  // Final unit checkpoint chest
  const passedCheckpoint = db.evaluationHistory.some(
    (ev) => ev.scopeType === 'category' && ev.scopeId === category.id && ev.passed
  );
  const checkpointNode: Omit<LearningPathNode, 'status'> = {
    id: `${category.id}-checkpoint`,
    unitId,
    order: 0,
    title: `Cofre de ${category.name}`,
    subtitle: 'Desafío mixto de 14 retos',
    kind: 'checkpoint',
    curveOffset: 0,
    itemIds: allCatWords.map((w) => w.id),
    completedCount: passedCheckpoint ? 1 : 0,
    totalCount: 1,
    progressPercent: passedCheckpoint ? 100 : 0,
    launch: {
      type: 'category_checkpoint',
      categoryId: category.id,
      title: `Cofre final · ${category.name}`,
    },
  };

  // Interleave vocab islands and activity islands Duolingo-style from top to bottom!
  const assembled: Omit<LearningPathNode, 'status'>[] = [];
  if (options?.interleaveActivities && vocabNodes.length > 0 && activityNodes.length > 0) {
    // Always open Unit with the first vocab stepping stone
    assembled.push(vocabNodes[0]);
    let vIdx = 1;
    let aIdx = 0;
    while (vIdx < vocabNodes.length || aIdx < activityNodes.length) {
      if (vIdx < vocabNodes.length) {
        assembled.push(vocabNodes[vIdx]);
        vIdx += 1;
      }
      if (aIdx < activityNodes.length) {
        assembled.push(activityNodes[aIdx]);
        aIdx += 1;
      }
    }
  } else {
    assembled.push(...vocabNodes, ...activityNodes);
  }
  assembled.push(sentencesNode, checkpointNode);

  return assembled.map((node, idx) => ({
    ...node,
    order: idx,
    curveOffset: getWindingOffset(idx),
  }));
}

/**
 * Splits a single category (e.g. Cocina with 41 words) into short, bite-sized
 * stepping-stone lessons of ~5–7 words each, plus a mini sentence node and a
 * final unit checkpoint. Never creates duplicate words across sibling vocab nodes.
 */
export function buildCategoryLearningPath(
  category: ThematicCategory,
  db: AppProgressDatabase,
  chunkSize = 6
): LearningPathUnit {
  const allCatWords = category.subsections.flatMap((s) => s.items);
  const catProg = computeCategoryProgress(category, db);
  const rawNodes = buildCategoryRawNodes(category, db, chunkSize);
  const nodes = markStatuses(rawNodes);
  const completedNodes = nodes.filter((n) => n.status === 'completed').length;

  return {
    id: category.id,
    eyebrow: `Unidad · ${category.ptName}`,
    title: category.name,
    subtitle: `${allCatWords.length} palabras divididas en ${nodes.length} pasos cortos`,
    categoryId: category.id,
    accentTheme: 'purple',
    companionPose: 'reading',
    isCompleted: catProg.percent >= 100,
    guideWords: allCatWords.slice(0, 8).map((w) => ({
      id: w.id,
      pt: w.pt,
      es: w.es,
      article: w.article,
      examplePt: w.examplePt,
      exampleEs: w.exampleEs,
    })),
    progressPercent: catProg.percent,
    completedNodes,
    totalNodes: nodes.length,
    nodes,
  };
}

function hashDateKey(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Duolingo-style rotating "Refresco Diario" endgame loop:
 * Always offers 6 varied fresh dynamics (Listening Radio, Story, Match Madness,
 * Roleplay Sentences, Personalized Smart Review, and Legendary Checkpoint).
 */
export function buildDailyRefreshSection(
  db: AppProgressDatabase,
  options?: { dynamicProgress?: DynamicActivityProgress; dateKey?: string }
): LearningPathSection {
  const dateKey = options?.dateKey ?? getTodayDateKey();
  const dyn = options?.dynamicProgress;
  const seed = hashDateKey(dateKey);
  const rng = createSeededRng(seed);

  const story = MINI_STORIES[seed % MINI_STORIES.length];
  const pickCat = THEMATIC_CATEGORIES[Math.floor(rng() * THEMATIC_CATEGORIES.length)];
  const secondCat = THEMATIC_CATEGORIES[Math.floor(rng() * THEMATIC_CATEGORIES.length)];
  const weakOrRandomCat =
    THEMATIC_CATEGORIES.find((cat) => computeCategoryProgress(cat, db).percent < 100) ?? pickCat;

  const doneSet = new Set(dyn?.completedRefreshNodeIds ?? []);

  const rawNodes: Omit<LearningPathNode, 'status'>[] = [
    {
      id: `refresh-${dateKey}-listening`,
      unitId: 'daily-refresh',
      order: 0,
      title: 'Radio del día',
      subtitle: 'Escucha y responde sin texto',
      kind: 'listening',
      curveOffset: getWindingOffset(0),
      itemIds: [],
      isDailyRefresh: true,
      completedCount: doneSet.has(`refresh-${dateKey}-listening`) ? 1 : 0,
      totalCount: 1,
      progressPercent: doneSet.has(`refresh-${dateKey}-listening`) ? 100 : 0,
      launch: {
        type: 'listening',
        categoryId: pickCat.id,
        title: `Radio diaria · ${pickCat.name}`,
      },
    },
    {
      id: `refresh-${dateKey}-story`,
      unitId: 'daily-refresh',
      order: 1,
      title: story.title,
      subtitle: `Historia · ${story.ptTitle}`,
      kind: 'story',
      curveOffset: getWindingOffset(1),
      itemIds: [story.id],
      isDailyRefresh: true,
      completedCount:
        doneSet.has(`refresh-${dateKey}-story`) || dyn?.completedStoryIds.includes(story.id)
          ? 1
          : 0,
      totalCount: 1,
      progressPercent:
        doneSet.has(`refresh-${dateKey}-story`) || dyn?.completedStoryIds.includes(story.id)
          ? 100
          : 0,
      launch: {
        type: 'story',
        storyId: story.id,
        title: story.title,
      },
    },
    {
      id: `refresh-${dateKey}-match`,
      unitId: 'daily-refresh',
      order: 2,
      title: 'Parejas rápidas',
      subtitle: `Reto mixto · 60 segundos`,
      kind: 'match_madness',
      curveOffset: getWindingOffset(2),
      itemIds: [],
      isDailyRefresh: true,
      completedCount: doneSet.has(`refresh-${dateKey}-match`) ? 1 : 0,
      totalCount: 1,
      progressPercent: doneSet.has(`refresh-${dateKey}-match`) ? 100 : 0,
      launch: {
        type: 'match_madness',
        title: 'Parejas rápidas del día',
      },
    },
    {
      id: `refresh-${dateKey}-sentences`,
      unitId: 'daily-refresh',
      order: 3,
      title: `Roleplay · ${secondCat.name}`,
      subtitle: 'Construye frases reales',
      kind: 'sentences',
      curveOffset: getWindingOffset(3),
      itemIds: [],
      isDailyRefresh: true,
      completedCount: doneSet.has(`refresh-${dateKey}-sentences`) ? 1 : 0,
      totalCount: 1,
      progressPercent: doneSet.has(`refresh-${dateKey}-sentences`) ? 100 : 0,
      launch: {
        type: 'sentences',
        categoryId: secondCat.id,
        title: `Roleplay · ${secondCat.name}`,
      },
    },
    {
      id: `refresh-${dateKey}-rules`,
      unitId: 'daily-refresh',
      order: 4,
      title: 'Práctica personalizada',
      subtitle: 'Reglas ES→PT y verbos',
      kind: 'rules',
      curveOffset: getWindingOffset(4),
      itemIds: [],
      isDailyRefresh: true,
      completedCount: doneSet.has(`refresh-${dateKey}-rules`) ? 1 : 0,
      totalCount: 1,
      progressPercent: doneSet.has(`refresh-${dateKey}-rules`) ? 100 : 0,
      launch: {
        type: 'section_eval',
        scopeId: seed % 2 === 0 ? 'reglas' : 'verbos',
        title: seed % 2 === 0 ? 'Práctica diaria · Reglas ES→PT' : 'Práctica diaria · Verbos',
      },
    },
    {
      id: `refresh-${dateKey}-legendary`,
      unitId: 'daily-refresh',
      order: 5,
      title: 'Desafío legendario',
      subtitle: `Mezcla avanzada · ${weakOrRandomCat.name}`,
      kind: 'checkpoint',
      curveOffset: getWindingOffset(5),
      itemIds: [],
      isDailyRefresh: true,
      completedCount: doneSet.has(`refresh-${dateKey}-legendary`) ? 1 : 0,
      totalCount: 1,
      progressPercent: doneSet.has(`refresh-${dateKey}-legendary`) ? 100 : 0,
      launch: {
        type: 'category_checkpoint',
        categoryId: weakOrRandomCat.id,
        title: `Desafío legendario · ${weakOrRandomCat.name}`,
      },
    },
  ];

  const nodes = markStatuses(rawNodes);
  const completedNodes = nodes.filter((n) => n.status === 'completed').length;
  const pct = Math.round((completedNodes / Math.max(1, nodes.length)) * 100);

  const unit: LearningPathUnit = {
    id: 'daily-refresh',
    eyebrow: 'Sesión continua · Refresco diario',
    title: 'Dinámicas del día',
    subtitle: 'Nuevos retos cada día · escucha, historias y velocidad',
    sectionId: 'sec-refresh',
    sectionNumber: 6,
    sectionTitle: 'Refresco diario',
    unitNumber: THEMATIC_CATEGORIES.length + 3,
    accentTheme: 'amber',
    companionPose: 'listening',
    isCompleted: pct >= 100,
    isDailyRefresh: true,
    progressPercent: pct,
    completedNodes,
    totalNodes: nodes.length,
    nodes,
  };

  return {
    id: 'sec-refresh',
    number: 6,
    title: 'Refresco diario',
    subtitle: 'Ciclo continuo con historias, escucha, parejas rápidas y retos mixtos',
    accentTheme: 'amber',
    isDailyRefresh: true,
    isCompleted: pct >= 100,
    units: [unit],
    progressPercent: pct,
    completedUnits: pct >= 100 ? 1 : 0,
    totalUnits: 1,
  };
}

/**
 * Builds Section 5 (CEFR C1 · Dominio avanzado) grounded in Celpe-Bras and
 * documented Brazilian Portuguese vs. Spanish contrast pedagogy: subjunctive,
 * personal infinitive, crase, regência, cleft sentences, and formal vs. spoken registers.
 */
function buildC1MasterySection(
  db: AppProgressDatabase,
  dynamicProgress: DynamicActivityProgress | undefined,
  startUnitNumber: number
): LearningPathSection {
  const storyDone = new Set(dynamicProgress?.completedStoryIds ?? []);
  const matchDone = new Set(dynamicProgress?.completedMatchNodeIds ?? []);

  const unit1NodesRaw: Omit<LearningPathNode, 'status'>[] = [
    {
      id: 'c1-u1-gram-subj',
      unitId: 'c1-subjuntivo-regencia',
      order: 0,
      title: 'Infinitivo personal y subjuntivo',
      subtitle: 'Estructuras exclusivas del portugués',
      kind: 'rules',
      curveOffset: getWindingOffset(0),
      itemIds: [],
      completedCount: db.completedGrammarIds.includes('infinitivo_pessoal') ? 1 : 0,
      totalCount: 1,
      progressPercent: db.completedGrammarIds.includes('infinitivo_pessoal') ? 100 : 0,
      launch: { type: 'section_eval', scopeId: 'gramatica', title: 'C1 · Infinitivo personal y subjuntivo' },
    },
    {
      id: 'c1-u1-crase-reg',
      unitId: 'c1-subjuntivo-regencia',
      order: 1,
      title: 'Crase y regencia verbal',
      subtitle: 'Diferencias críticas ES → PT',
      kind: 'vocab',
      curveOffset: getWindingOffset(1),
      itemIds: [],
      completedCount: db.completedGrammarIds.includes('crase') ? 1 : 0,
      totalCount: 1,
      progressPercent: db.completedGrammarIds.includes('crase') ? 100 : 0,
      launch: { type: 'section_eval', scopeId: 'reglas', title: 'C1 · Crase y regencia verbal' },
    },
    {
      id: 'c1-u1-story',
      unitId: 'c1-subjuntivo-regencia',
      order: 2,
      title: 'Reunión en São Paulo',
      subtitle: 'Roleplay · 4 personas (B2–C1)',
      kind: 'story',
      curveOffset: getWindingOffset(2),
      itemIds: [],
      completedCount: storyDone.has('story-reuniao-sp') ? 1 : 0,
      totalCount: 1,
      progressPercent: storyDone.has('story-reuniao-sp') ? 100 : 0,
      launch: { type: 'story', storyId: 'story-reuniao-sp', title: 'Roleplay · Reunión de trabajo en São Paulo' },
    },
    {
      id: 'c1-u1-listen',
      unitId: 'c1-subjuntivo-regencia',
      order: 3,
      title: 'Radio avanzada · Trabajo',
      subtitle: 'Escucha sin texto de apoyo',
      kind: 'listening',
      curveOffset: getWindingOffset(3),
      itemIds: [],
      completedCount: 0,
      totalCount: 1,
      progressPercent: 0,
      launch: { type: 'listening', categoryId: 'trabajo', title: 'Radio C1 · Trabajo y negocios' },
    },
    {
      id: 'c1-u1-match',
      unitId: 'c1-subjuntivo-regencia',
      order: 4,
      title: 'Parejas avanzadas',
      subtitle: 'Repaso veloz mezclado',
      kind: 'match_madness',
      curveOffset: getWindingOffset(4),
      itemIds: [],
      completedCount: matchDone.has('c1-u1-match') ? 1 : 0,
      totalCount: 1,
      progressPercent: matchDone.has('c1-u1-match') ? 100 : 0,
      launch: { type: 'match_madness', categoryId: 'conectores', title: 'Parejas C1 · Conectores y precisión' },
    },
  ];

  const unit2NodesRaw: Omit<LearningPathNode, 'status'>[] = [
    {
      id: 'c1-u2-conectores',
      unitId: 'c1-discurso-culto',
      order: 0,
      title: 'Conectores y clivagem',
      subtitle: 'Cohesión argumentativa Celpe-Bras',
      kind: 'rules',
      curveOffset: getWindingOffset(0),
      itemIds: [],
      completedCount: db.completedGrammarIds.includes('conectores_argumentativos') ? 1 : 0,
      totalCount: 1,
      progressPercent: db.completedGrammarIds.includes('conectores_argumentativos') ? 100 : 0,
      launch: { type: 'section_eval', scopeId: 'gramatica', title: 'C1 · Conectores y énfasis (clivagem)' },
    },
    {
      id: 'c1-u2-story',
      unitId: 'c1-discurso-culto',
      order: 1,
      title: 'Debate cultural y registros',
      subtitle: 'Roleplay · 4 personas (C1)',
      kind: 'story',
      curveOffset: getWindingOffset(1),
      itemIds: [],
      completedCount: storyDone.has('story-debate-cultural') ? 1 : 0,
      totalCount: 1,
      progressPercent: storyDone.has('story-debate-cultural') ? 100 : 0,
      launch: { type: 'story', storyId: 'story-debate-cultural', title: 'Debate cultural: música y ciudad' },
    },
    {
      id: 'c1-u2-verbs',
      unitId: 'c1-discurso-culto',
      order: 2,
      title: 'Verbos irregulares avanzados',
      subtitle: 'Modos, tiempos y excepciones',
      kind: 'verbs',
      curveOffset: getWindingOffset(2),
      itemIds: [],
      completedCount: db.practicedVerbIds.length >= 20 ? 1 : 0,
      totalCount: 1,
      progressPercent: Math.min(100, Math.round((db.practicedVerbIds.length / 20) * 100)),
      launch: { type: 'section_eval', scopeId: 'verbos', title: 'C1 · Verbos y tiempos compuestos' },
    },
    {
      id: 'c1-u2-sentences',
      unitId: 'c1-discurso-culto',
      order: 3,
      title: 'Construcción avanzada',
      subtitle: 'Conectores y argumentación',
      kind: 'sentences',
      curveOffset: getWindingOffset(3),
      itemIds: [],
      completedCount: 0,
      totalCount: 1,
      progressPercent: 0,
      launch: { type: 'sentences', categoryId: 'conectores', title: 'Oraciones C1 · Conectores' },
    },
    {
      id: 'c1-u2-checkpoint',
      unitId: 'c1-discurso-culto',
      order: 4,
      title: 'Cofre maestro C1',
      subtitle: 'Evaluación integral avanzada',
      kind: 'checkpoint',
      curveOffset: getWindingOffset(4),
      itemIds: [],
      completedCount: 0,
      totalCount: 1,
      progressPercent: 0,
      launch: { type: 'category_checkpoint', categoryId: 'cultura', title: 'Cofre maestro C1 · Cultura y discurso' },
    },
  ];

  const u1Nodes = unit1NodesRaw.map((n) => ({
    ...n,
    status: (n.progressPercent >= 100 ? 'completed' : 'available') as 'completed' | 'available',
  }));
  const u2Nodes = unit2NodesRaw.map((n) => ({
    ...n,
    status: (n.progressPercent >= 100 ? 'completed' : 'available') as 'completed' | 'available',
  }));

  const u1Done = u1Nodes.filter((n) => n.status === 'completed').length;
  const u2Done = u2Nodes.filter((n) => n.status === 'completed').length;

  const u1: LearningPathUnit = {
    id: 'c1-subjuntivo-regencia',
    eyebrow: `Sección 5 · Unidad ${startUnitNumber} · C1`,
    title: 'Subjuntivo, infinitivo y regencia',
    subtitle: 'Precisión morfosintáctica · estilo Celpe-Bras',
    sectionId: 'sec-5-c1',
    sectionNumber: 5,
    sectionTitle: 'C1 · Dominio avanzado',
    cefrLevel: 'C1',
    unitNumber: startUnitNumber,
    accentTheme: 'amber',
    companionPose: 'reading',
    guideTip: 'Domina el futuro do subjuntivo (quando você chegar), el infinitivo pessoal (para nós fazermos), la crase (à/às) y la regencia verbal distinta del español.',
    isCompleted: u1Done === u1Nodes.length,
    progressPercent: Math.round((u1Done / u1Nodes.length) * 100),
    completedNodes: u1Done,
    totalNodes: u1Nodes.length,
    nodes: u1Nodes,
  };

  const u2: LearningPathUnit = {
    id: 'c1-discurso-culto',
    eyebrow: `Sección 5 · Unidad ${startUnitNumber + 1} · C1`,
    title: 'Discurso culto, énfasis y registros',
    subtitle: 'Conectores avanzados, clivagem y habla vs. escritura',
    sectionId: 'sec-5-c1',
    sectionNumber: 5,
    sectionTitle: 'C1 · Dominio avanzado',
    cefrLevel: 'C1',
    unitNumber: startUnitNumber + 1,
    accentTheme: 'amber',
    companionPose: 'listening',
    guideTip: 'Alterna con fluidez entre el habla brasileña natural ("a gente vai", "tem") y el registro formal profesional ("nós iremos", "há") usando embora, no entanto y frases clivadas ("o que... é que").',
    isCompleted: u2Done === u2Nodes.length,
    progressPercent: Math.round((u2Done / u2Nodes.length) * 100),
    completedNodes: u2Done,
    totalNodes: u2Nodes.length,
    nodes: u2Nodes,
  };

  const completedUnits = [u1, u2].filter((u) => Boolean(u.isCompleted)).length;
  const totalPct = Math.round(((u1Done + u2Done) / (u1Nodes.length + u2Nodes.length)) * 100);

  return {
    id: 'sec-5-c1',
    number: 5,
    cefrLevel: 'C1',
    title: 'C1 · Dominio avanzado',
    subtitle: 'Subjuntivo, infinitivo personal, crase, regencia y registro culto',
    accentTheme: 'amber',
    units: [u1, u2],
    isCompleted: completedUnits === 2,
    progressPercent: totalPct,
    completedUnits,
    totalUnits: 2,
  };
}

/**
 * Builds the EXTENSIVE, continuous, multi-section Duolingo-style course path
 * covering ALL 28 categories interleaved with Stories, Listening Radio, Match
 * Madness, Rules, Verbs, Sentences, and Chests.
 * Exactly one node across the whole course is marked `'active'`.
 */
export function buildFullCoursePath(
  db: AppProgressDatabase,
  dynamicProgress?: DynamicActivityProgress
): LearningPathSection[] {
  const assignedCatIds = new Set<string>();
  const resolvedBlueprints: { bp: CourseSectionBlueprint; categories: ThematicCategory[] }[] = [];

  for (const bp of COURSE_SECTION_BLUEPRINTS) {
    const categories: ThematicCategory[] = [];
    for (const id of bp.categoryIds) {
      const cat = getCategoryById(id);
      if (cat) {
        categories.push(cat);
        assignedCatIds.add(cat.id);
      }
    }
    if (categories.length > 0) {
      resolvedBlueprints.push({ bp, categories });
    }
  }

  const extras = THEMATIC_CATEGORIES.filter((c) => !assignedCatIds.has(c.id));
  if (extras.length > 0 && resolvedBlueprints.length > 0) {
    resolvedBlueprints[resolvedBlueprints.length - 1].categories.push(...extras);
  }

  let globalUnitNumber = 1;
  let globalActiveAssigned = false;
  let ruleCounter = 0;
  let verbCounter = 0;
  let storyCounter = 0;

  const mainSections = resolvedBlueprints.map(({ bp, categories }) => {
    const units: LearningPathUnit[] = categories.map((cat) => {
      const unitNumber = globalUnitNumber;
      globalUnitNumber += 1;

      const accentTheme = UNIT_ACCENT_SEQUENCE[(unitNumber - 1) % UNIT_ACCENT_SEQUENCE.length];
      const includeRule = ruleCounter++;
      const includeVerb = verbCounter++;
      const includeStory = storyCounter++;
      const includeMatch = true;
      const includeListening = true;
      const includeSpeaking = true;

      const allCatWords = cat.subsections.flatMap((s) => s.items);
      const catProg = computeCategoryProgress(cat, db);
      const rawNodes = buildCategoryRawNodes(cat, db, 4, {
        unitId: cat.id,
        includeRuleEveryIndex: includeRule,
        includeVerbEveryIndex: includeVerb,
        includeStoryIndex: includeStory,
        includeMatchMadness: includeMatch,
        includeListening,
        includeSpeaking,
        interleaveActivities: true,
        dynamicProgress,
      });

      const unitIsCompleted = catProg.percent >= 100;

      const nodes: LearningPathNode[] = rawNodes.map((node) => {
        const isCompleted = node.totalCount > 0 && node.progressPercent >= 100;
        if (isCompleted) {
          return { ...node, status: 'completed' };
        }
        // Don't assign the global active pointer to a node inside an already-100% category
        if (!unitIsCompleted && !globalActiveAssigned) {
          globalActiveAssigned = true;
          return { ...node, status: 'active' };
        }
        return { ...node, status: 'available' };
      });

      const completedNodes = nodes.filter((n) => n.status === 'completed').length;
      const ruleRef =
        includeRule !== undefined
          ? COMPARISON_RULES[includeRule % COMPARISON_RULES.length]
          : undefined;

      return {
        id: cat.id,
        eyebrow: `${bp.cefrLevel} · Sección ${bp.number} · Unidad ${unitNumber}`,
        title: cat.name,
        subtitle: `${cat.ptName} · ${allCatWords.length} palabras`,
        categoryId: cat.id,
        sectionId: bp.id,
        sectionNumber: bp.number,
        sectionTitle: bp.title,
        cefrLevel: getCategoryCefrLevel(cat.id),
        unitNumber,
        accentTheme,
        companionPose: unitNumber % 2 === 1 ? 'reading' : 'listening',
        isCompleted: unitIsCompleted,
        guideWords: allCatWords.slice(0, 8).map((w) => ({
          id: w.id,
          pt: w.pt,
          es: w.es,
          article: w.article,
          examplePt: w.examplePt,
          exampleEs: w.exampleEs,
        })),
        guideTip:
          unitNumber === 1
            ? 'Base del Sudeste brasileño (São Paulo · eje SP–RJ–MG), la región más poblada y el estándar más escuchado en todo Brasil. Estructura básica de oraciones: Sujeto + verbo + complemento ("Eu uso a faca"), usa "você" y "a gente" con verbo en 3.ª singular ("a gente faz"), "tem" significa "hay", y contrae siempre de/em + artículo (do, da, no, na).'
            : ruleRef
              ? `${ruleRef.title}: ${ruleRef.explanation}`
              : undefined,
        progressPercent: catProg.percent,
        completedNodes,
        totalNodes: nodes.length,
        nodes,
      };
    });

    const completedUnits = units.filter((u) => Boolean(u.isCompleted)).length;
    const totalNodesInSection = units.reduce((acc, u) => acc + u.totalNodes, 0);
    const doneNodesInSection = units.reduce((acc, u) => acc + u.completedNodes, 0);

    return {
      id: bp.id,
      number: bp.number,
      cefrLevel: bp.cefrLevel,
      title: bp.title,
      subtitle: bp.subtitle,
      accentTheme: bp.accentTheme,
      isCompleted: completedUnits === units.length && units.length > 0,
      units,
      progressPercent: Math.round((doneNodesInSection / Math.max(1, totalNodesInSection)) * 100),
      completedUnits,
      totalUnits: units.length,
    };
  });

  const c1Section = buildC1MasterySection(db, dynamicProgress, globalUnitNumber);
  return [...mainSections, c1Section];
}

/**
 * Separates NEW / incomplete units from ALREADY COMPLETED units so the primary
 * learning feed only surfaces fresh content by default (Duolingo-style focus).
 * Always appends the Daily Refresh section (or promotes it to #1 when all units are done!).
 */
export function filterActivePathSections(
  sections: LearningPathSection[],
  dailyRefreshSection: LearningPathSection,
  showCompleted = false
): {
  visibleSections: LearningPathSection[];
  completedUnits: LearningPathUnit[];
  allCourseUnitsCompleted: boolean;
} {
  const completedUnits = sections.flatMap((s) => s.units.filter((u) => Boolean(u.isCompleted)));
  const incompleteSections = sections
    .map((sec) => {
      const activeUnits = showCompleted ? sec.units : sec.units.filter((u) => !u.isCompleted);
      return { ...sec, units: activeUnits };
    })
    .filter((sec) => sec.units.length > 0);

  const allCourseUnitsCompleted =
    sections.flatMap((s) => s.units).every((u) => Boolean(u.isCompleted));

  if (allCourseUnitsCompleted && !showCompleted) {
    return {
      visibleSections: [dailyRefreshSection],
      completedUnits,
      allCourseUnitsCompleted: true,
    };
  }

  return {
    visibleSections: [...incompleteSections, dailyRefreshSection],
    completedUnits,
    allCourseUnitsCompleted,
  };
}

/**
 * Finds the next node right after `currentNodeId` in the continuous course so
 * learners can jump straight from lesson completion to the next stepping stone.
 */
export function getNextNodeInCourse(
  sections: LearningPathSection[],
  currentNodeId: string | null
): LearningPathNode | null {
  const flatNodes = sections.flatMap((s) => s.units.flatMap((u) => u.nodes));
  if (flatNodes.length === 0) return null;
  if (!currentNodeId) {
    return flatNodes.find((n) => n.status === 'active') ?? flatNodes[0];
  }
  const idx = flatNodes.findIndex((n) => n.id === currentNodeId);
  if (idx === -1) {
    return flatNodes.find((n) => n.status === 'active') ?? flatNodes[0];
  }
  return flatNodes[idx + 1] ?? null;
}

/**
 * Generates an audio-first listening comprehension lesson using the existing
 * G_audio modality so learners train ear recognition without reading spoilers.
 */
export function generateListeningLessonQuestions(params: {
  categoryId?: string;
  db: AppProgressDatabase;
  seed?: number;
}): { title: string; questions: EvaluationQuestion[] } {
  const category = params.categoryId
    ? getCategoryById(params.categoryId) ?? THEMATIC_CATEGORIES[0]
    : THEMATIC_CATEGORIES[0];

  const res = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: category.id,
    modality: 'G_audio',
    difficulty: 'mixto',
    questionCount: 6,
    wordProgress: params.db.wordProgress,
    seed: params.seed,
  });

  return {
    title: `Radio · Escucha (${category.name})`,
    questions: res.questions,
  };
}

/**
 * Generates a dedicated speaking/pronunciation lesson inside the path using
 * K_speaking word-by-word Sudeste Brazilian Portuguese phonetic matching.
 */
export function generateSpeakingLessonQuestions(params: {
  categoryId?: string;
  db: AppProgressDatabase;
  seed?: number;
}): { title: string; questions: EvaluationQuestion[] } {
  const category = params.categoryId
    ? getCategoryById(params.categoryId) ?? THEMATIC_CATEGORIES[0]
    : THEMATIC_CATEGORIES[0];

  const res = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: category.id,
    modality: 'K_speaking',
    difficulty: 'mixto',
    questionCount: 10,
    wordProgress: params.db.wordProgress,
    seed: params.seed,
  });

  return {
    title: `Habla · Pronunciación (${category.name})`,
    questions: res.questions,
  };
}

/**
 * Builds a single compact Home unit summary (retained for backward compatibility
 * with focused tests/helpers).
 */
export function buildHomeLearningPath(db: AppProgressDatabase): LearningPathUnit {
  const activeCat =
    THEMATIC_CATEGORIES.find((cat) => computeCategoryProgress(cat, db).percent < 100) ??
    THEMATIC_CATEGORIES[0];

  const activeCatUnit = buildCategoryLearningPath(activeCat, db, 6);
  const rawNodes: Omit<LearningPathNode, 'status'>[] = [];
  let order = 0;

  const frontSteps = activeCatUnit.nodes
    .filter((n) => n.kind === 'vocab' || n.kind === 'practice')
    .slice(0, 4);

  for (const step of frontSteps) {
    rawNodes.push({
      id: step.id,
      unitId: 'home-daily-path',
      order,
      title: step.title,
      subtitle: step.subtitle,
      kind: step.kind,
      curveOffset: getWindingOffset(order),
      itemIds: step.itemIds,
      previewWords: step.previewWords,
      completedCount: step.completedCount,
      totalCount: step.totalCount,
      progressPercent: step.progressPercent,
      launch: step.launch,
    });
    order += 1;
  }

  const completedRules = db.completedRuleIds.length;
  rawNodes.push({
    id: 'home-step-rules',
    unitId: 'home-daily-path',
    order,
    title: 'Reglas ES → PT',
    subtitle: `${Math.min(completedRules, COMPARISON_RULES.length)}/${COMPARISON_RULES.length} practicadas`,
    kind: 'rules',
    curveOffset: getWindingOffset(order),
    itemIds: [],
    completedCount: Math.min(completedRules, 5),
    totalCount: 5,
    progressPercent: Math.min(100, Math.round((completedRules / 5) * 100)),
    launch: {
      type: 'section_eval',
      scopeId: 'reglas',
      title: 'Paso corto · Reglas ES → PT',
    },
  });
  order += 1;

  const sentencesNode = activeCatUnit.nodes.find((n) => n.kind === 'sentences');
  if (sentencesNode) {
    rawNodes.push({
      id: 'home-step-sentences',
      unitId: 'home-daily-path',
      order,
      title: `Oraciones · ${activeCat.name}`,
      subtitle: 'Construcción guiada',
      kind: 'sentences',
      curveOffset: getWindingOffset(order),
      itemIds: [],
      completedCount: sentencesNode.completedCount,
      totalCount: sentencesNode.totalCount,
      progressPercent: sentencesNode.progressPercent,
      launch: sentencesNode.launch,
    });
    order += 1;
  }

  const practicedVerbs = db.practicedVerbIds.length;
  rawNodes.push({
    id: 'home-step-verbs',
    unitId: 'home-daily-path',
    order,
    title: 'Verbos esenciales',
    subtitle: `${Math.min(practicedVerbs, VERBS_DATA.length)}/${VERBS_DATA.length} practicados`,
    kind: 'verbs',
    curveOffset: getWindingOffset(order),
    itemIds: [],
    completedCount: Math.min(practicedVerbs, 5),
    totalCount: 5,
    progressPercent: Math.min(100, Math.round((practicedVerbs / 5) * 100)),
    launch: {
      type: 'section_eval',
      scopeId: 'verbos',
      title: 'Paso corto · Verbos esenciales',
    },
  });
  order += 1;

  const checkpointNode = activeCatUnit.nodes.find((n) => n.kind === 'checkpoint');
  if (checkpointNode) {
    rawNodes.push({
      id: 'home-step-checkpoint',
      unitId: 'home-daily-path',
      order,
      title: `Cofre · ${activeCat.name}`,
      subtitle: 'Prueba rápida de 6 frases',
      kind: 'checkpoint',
      curveOffset: getWindingOffset(order),
      itemIds: checkpointNode.itemIds,
      completedCount: checkpointNode.completedCount,
      totalCount: checkpointNode.totalCount,
      progressPercent: checkpointNode.progressPercent,
      launch: checkpointNode.launch,
    });
  }

  const nodes = markStatuses(rawNodes);
  const completedNodes = nodes.filter((n) => n.status === 'completed').length;
  const activeProg = computeCategoryProgress(activeCat, db);

  return {
    id: `home-${activeCat.id}`,
    eyebrow: `Ruta activa · ${activeCat.ptName}`,
    title: activeCat.name,
    subtitle: `Lecciones cortas paso a paso · ${activeProg.studiedCount}/${activeProg.totalItems} palabras vistas`,
    categoryId: activeCat.id,
    accentTheme: 'purple',
    companionPose: 'reading',
    progressPercent: Math.round((completedNodes / Math.max(1, nodes.length)) * 100),
    completedNodes,
    totalNodes: nodes.length,
    nodes,
  };
}

/**
 * Generates a short, focused 5–6 question lesson strictly from the words inside
 * a clicked stepping-stone node (never leaking unrelated category words).
 */
export function generateNodeMiniLessonQuestions(params: {
  node: LearningPathNode;
  db: AppProgressDatabase;
  seed?: number;
}): { title: string; questions: EvaluationQuestion[] } {
  const { node, db, seed } = params;

  if (node.launch.type === 'listening') {
    return generateListeningLessonQuestions({
      categoryId: node.launch.categoryId,
      db,
      seed,
    });
  }

  if (node.launch.type === 'speaking') {
    return generateSpeakingLessonQuestions({
      categoryId: node.launch.categoryId,
      db,
      seed,
    });
  }

  if (node.launch.type === 'section_eval') {
    const res = generateEvaluationQuestions({
      scopeType: 'section',
      scopeId: node.launch.scopeId,
      modality: 'J_comprehensive',
      difficulty: 'mixto',
      questionCount: 14,
      wordProgress: db.wordProgress,
      seed,
    });
    return { title: node.launch.title, questions: res.questions };
  }

  if (node.launch.type === 'category_checkpoint') {
    const res = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId: node.launch.categoryId,
      modality: 'J_comprehensive',
      difficulty: 'mixto',
      questionCount: 14,
      wordProgress: db.wordProgress,
      seed,
    });
    return { title: node.launch.title, questions: res.questions };
  }

  const wordIds = node.launch.type === 'word_lesson' ? node.launch.wordIds : node.itemIds;
  const idSet = new Set(wordIds);
  const category =
    node.launch.type === 'word_lesson' ? getCategoryById(node.launch.categoryId) : undefined;
  const pool = (
    category ? category.subsections.flatMap((s) => s.items) : ALL_VOCAB_ITEMS
  ).filter((item) => idSet.has(item.id));

  if (pool.length === 0) {
    const fallback = generateEvaluationQuestions({
      scopeType: 'category',
      scopeId:
        node.launch.type === 'word_lesson' ? node.launch.categoryId : THEMATIC_CATEGORIES[0].id,
      modality: 'J_comprehensive',
      difficulty: 'mixto',
      questionCount: 6,
      wordProgress: db.wordProgress,
      seed,
    });
    return { title: node.title, questions: fallback.questions };
  }

  const rng = seed !== undefined ? createSeededRng(seed) : undefined;
  const categoryId = category?.id ?? pool[0].categoryId;

  const broader = generateEvaluationQuestions({
    scopeType: 'category',
    scopeId: categoryId,
    modality: 'J_comprehensive',
    difficulty: 'mixto',
    questionCount: Math.max(20, pool.length * 4),
    wordProgress: db.wordProgress,
    seed,
  });

  const matched = broader.questions.filter((q) => {
    if (q.targetWordId && idSet.has(q.targetWordId)) return true;
    const ans = q.correctAnswer.trim().toLowerCase();
    return pool.some((w) => w.pt.toLowerCase() === ans || w.es.toLowerCase() === ans);
  });

  const coveredIds = new Set(
    matched.map((q) => q.targetWordId).filter((id): id is string => Boolean(id))
  );
  const allCategoryWords = category
    ? category.subsections.flatMap((s) => s.items)
    : ALL_VOCAB_ITEMS;

  const synthetic: EvaluationQuestion[] = [];
  for (const w of pool) {
    if (coveredIds.has(w.id)) continue;
    const distractors = allCategoryWords
      .filter((other) => other.id !== w.id && other.es !== w.es)
      .map((other) => other.es);
    const uniqueDistractors = Array.from(new Set(distractors));
    const chosenDistractors = trueShuffle(uniqueDistractors, rng).slice(0, 3);
    const options = trueShuffle([w.es, ...chosenDistractors], rng);
    synthetic.push({
      id: `node_${node.id}_${w.id}_mc`,
      modality: 'B_multiple_choice',
      difficulty: 'basico',
      prompt: `¿Qué significa "${w.article ? `${w.article} ` : ''}${w.pt}"?`,
      subPrompt: `${w.subsection} · ${category?.name ?? ''}`,
      options,
      correctAnswer: w.es,
      acceptedAnswers: [w.es],
      explanation: `"${w.article ? `${w.article} ` : ''}${w.pt}" significa "${w.es}". Ejemplo: ${w.examplePt} (${w.exampleEs})`,
      targetWordId: w.id,
      categoryId: w.categoryId,
      subsection: w.subsection,
      visualKey: w.visualKey,
    });
  }

  const combined = trueShuffle([...matched, ...synthetic], rng);
  const coreSelected = combined.slice(
    0,
    Math.min(10, Math.max(pool.length, Math.min(10, combined.length)))
  );

  // Weave into a rich 14–18 item Duolingo-length spiral lesson (new + context + speaking + recall + grammar)
  const finalQuestions = category
    ? buildSpiralUnitLesson({
        category,
        coreWordIds: pool.map((w) => w.id),
        coreQuestions: coreSelected,
        db,
        seed,
        targetLength: 16,
      })
    : coreSelected;

  return {
    title: node.launch.title,
    questions: finalQuestions,
  };
}
