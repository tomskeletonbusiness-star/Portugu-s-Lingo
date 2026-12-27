import {
  AppProgressDatabase,
  AudioSettings,
  BackupEnvelope,
  CustomCollection,
  EvaluationAttempt,
  FailedQuestionEntry,
  MasterySettings,
  StudyHistoryEvent,
  UserLibraryState,
  WordLearningRecord,
} from '../types/learning';

export const CURRENT_SCHEMA_VERSION = 2;
export const CURRENT_APP_VERSION = '2.1.0';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  rate: 0.95,
  volume: 1,
  preferredVoiceURI: '',
  autoSpeakOnAnswer: true,
  smartRepeatMode: true,
};

export const DEFAULT_MASTERY_SETTINGS: MasterySettings = {
  passThresholdPercent: 70,
  masteryCorrectStreak: 2,
  accentToleranceInManual: true,
};

export const DEFAULT_USER_LIBRARY: UserLibraryState = {
  words: [],
  expressions: [],
  verbs: [],
  rules: [],
  pendingCategories: [],
  pendingWords: [],
  reducedMotion: false,
  audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
  masterySettings: { ...DEFAULT_MASTERY_SETTINGS },
};

function asUniqueStrings(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(new Set(val.filter((x): x is string => typeof x === 'string' && x.length > 0)));
}

export function sanitizeUserLibrary(raw: unknown): UserLibraryState {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_USER_LIBRARY,
      audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
      masterySettings: { ...DEFAULT_MASTERY_SETTINGS },
    };
  }

  const obj = raw as Record<string, unknown>;
  const audioRaw = (obj.audioSettings && typeof obj.audioSettings === 'object'
    ? obj.audioSettings
    : {}) as Record<string, unknown>;
  const masteryRaw = (obj.masterySettings && typeof obj.masterySettings === 'object'
    ? obj.masterySettings
    : {}) as Record<string, unknown>;

  const rate =
    typeof audioRaw.rate === 'number' && Number.isFinite(audioRaw.rate)
      ? Math.min(1.5, Math.max(0.5, audioRaw.rate))
      : DEFAULT_AUDIO_SETTINGS.rate;
  const volume =
    typeof audioRaw.volume === 'number' && Number.isFinite(audioRaw.volume)
      ? Math.min(1, Math.max(0, audioRaw.volume))
      : DEFAULT_AUDIO_SETTINGS.volume;
  const preferredVoiceURI =
    typeof audioRaw.preferredVoiceURI === 'string' ? audioRaw.preferredVoiceURI : '';
  const autoSpeakOnAnswer =
    typeof audioRaw.autoSpeakOnAnswer === 'boolean'
      ? audioRaw.autoSpeakOnAnswer
      : DEFAULT_AUDIO_SETTINGS.autoSpeakOnAnswer;
  const smartRepeatMode =
    typeof audioRaw.smartRepeatMode === 'boolean'
      ? audioRaw.smartRepeatMode
      : DEFAULT_AUDIO_SETTINGS.smartRepeatMode;

  const passThresholdPercent =
    typeof masteryRaw.passThresholdPercent === 'number' &&
    Number.isFinite(masteryRaw.passThresholdPercent)
      ? Math.min(100, Math.max(50, Math.round(masteryRaw.passThresholdPercent)))
      : DEFAULT_MASTERY_SETTINGS.passThresholdPercent;

  const masteryCorrectStreak =
    typeof masteryRaw.masteryCorrectStreak === 'number' &&
    Number.isFinite(masteryRaw.masteryCorrectStreak)
      ? Math.min(5, Math.max(1, Math.round(masteryRaw.masteryCorrectStreak)))
      : DEFAULT_MASTERY_SETTINGS.masteryCorrectStreak;

  const accentToleranceInManual =
    typeof masteryRaw.accentToleranceInManual === 'boolean'
      ? masteryRaw.accentToleranceInManual
      : DEFAULT_MASTERY_SETTINGS.accentToleranceInManual;

  return {
    words: asUniqueStrings(obj.words),
    expressions: asUniqueStrings(obj.expressions),
    verbs: asUniqueStrings(obj.verbs),
    rules: asUniqueStrings(obj.rules),
    pendingCategories: asUniqueStrings(obj.pendingCategories),
    pendingWords: asUniqueStrings(obj.pendingWords),
    reducedMotion: typeof obj.reducedMotion === 'boolean' ? obj.reducedMotion : false,
    audioSettings: {
      rate,
      volume,
      preferredVoiceURI,
      autoSpeakOnAnswer,
      smartRepeatMode,
    },
    masterySettings: {
      passThresholdPercent,
      masteryCorrectStreak,
      accentToleranceInManual,
    },
  };
}

export function createInitialDatabase(nowIso = new Date().toISOString()): AppProgressDatabase {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    createdAt: nowIso,
    updatedAt: nowIso,
    library: sanitizeUserLibrary(null),
    wordProgress: {},
    completedGrammarIds: [],
    completedRuleIds: [],
    practicedVerbIds: [],
    evaluationHistory: [],
    failedQuestions: [],
    collections: [],
    notes: {},
    studyHistory: [],
  };
}

function sanitizeWordProgress(raw: unknown): Record<string, WordLearningRecord> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, WordLearningRecord> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const r = val as Record<string, unknown>;
    const wordId = typeof r.wordId === 'string' ? r.wordId : key;
    if (!wordId) continue;
    result[wordId] = {
      wordId,
      categoryId: typeof r.categoryId === 'string' ? r.categoryId : '',
      subsection: typeof r.subsection === 'string' ? r.subsection : '',
      seen: Boolean(r.seen || r.studied || r.mastered),
      studied: Boolean(r.studied || r.mastered),
      mastered: Boolean(r.mastered),
      correctCount: typeof r.correctCount === 'number' ? Math.max(0, r.correctCount) : 0,
      incorrectCount: typeof r.incorrectCount === 'number' ? Math.max(0, r.incorrectCount) : 0,
      partialCount: typeof r.partialCount === 'number' ? Math.max(0, r.partialCount) : 0,
      correctStreak: typeof r.correctStreak === 'number' ? Math.max(0, r.correctStreak) : 0,
      lastReviewedAt: typeof r.lastReviewedAt === 'string' ? r.lastReviewedAt : undefined,
      nextReviewAt: typeof r.nextReviewAt === 'string' ? r.nextReviewAt : undefined,
      firstStudiedAt: typeof r.firstStudiedAt === 'string' ? r.firstStudiedAt : undefined,
    };
  }
  return result;
}

function sanitizeEvaluationHistory(raw: unknown): EvaluationAttempt[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      id: typeof item.id === 'string' ? item.id : `eval_${Math.random().toString(36).slice(2)}`,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      scopeType:
        item.scopeType === 'subcategory' ||
        item.scopeType === 'section' ||
        item.scopeType === 'review'
          ? item.scopeType
          : 'category',
      scopeId: typeof item.scopeId === 'string' ? item.scopeId : 'cocina',
      scopeTitle: typeof item.scopeTitle === 'string' ? item.scopeTitle : 'Evaluación',
      modality:
        typeof item.modality === 'string'
          ? (item.modality as EvaluationAttempt['modality'])
          : 'B_multiple_choice',
      difficulty:
        item.difficulty === 'basico' || item.difficulty === 'intermedio'
          ? item.difficulty
          : 'mixto',
      totalQuestions: typeof item.totalQuestions === 'number' ? item.totalQuestions : 0,
      correctCount: typeof item.correctCount === 'number' ? item.correctCount : 0,
      partialCount: typeof item.partialCount === 'number' ? item.partialCount : 0,
      incorrectCount: typeof item.incorrectCount === 'number' ? item.incorrectCount : 0,
      scorePercent: typeof item.scorePercent === 'number' ? item.scorePercent : 0,
      passed: Boolean(item.passed),
      durationSeconds: typeof item.durationSeconds === 'number' ? item.durationSeconds : 0,
      masteredWordIds: asUniqueStrings(item.masteredWordIds),
      reinforceWordIds: asUniqueStrings(item.reinforceWordIds),
    }));
}

function sanitizeFailedQuestions(raw: unknown): FailedQuestionEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      id: typeof item.id === 'string' ? item.id : `fail_${Math.random().toString(36).slice(2)}`,
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      lastFailedAt:
        typeof item.lastFailedAt === 'string' ? item.lastFailedAt : new Date().toISOString(),
      failCount: typeof item.failCount === 'number' ? Math.max(1, item.failCount) : 1,
      resolved: Boolean(item.resolved),
      categoryId: typeof item.categoryId === 'string' ? item.categoryId : 'cocina',
      targetWordId: typeof item.targetWordId === 'string' ? item.targetWordId : undefined,
      modality:
        typeof item.modality === 'string'
          ? (item.modality as FailedQuestionEntry['modality'])
          : 'A_manual',
      prompt: typeof item.prompt === 'string' ? item.prompt : '',
      userAnswer: typeof item.userAnswer === 'string' ? item.userAnswer : '',
      correctAnswer: typeof item.correctAnswer === 'string' ? item.correctAnswer : '',
      explanation: typeof item.explanation === 'string' ? item.explanation : '',
    }))
    .filter((f) => f.prompt.length > 0 && f.correctAnswer.length > 0);
}

function sanitizeCollections(raw: unknown): CustomCollection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
    .map((c) => ({
      id: typeof c.id === 'string' ? c.id : `col_${Math.random().toString(36).slice(2)}`,
      name: typeof c.name === 'string' ? c.name : 'Colección sin título',
      description: typeof c.description === 'string' ? c.description : '',
      createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
      wordIds: asUniqueStrings(c.wordIds),
    }));
}

function sanitizeNotes(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {};
  const notes: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v === 'string' && v.trim().length > 0) {
      notes[k] = v;
    }
  }
  return notes;
}

function sanitizeStudyHistory(raw: unknown): StudyHistoryEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
    .slice(0, 300)
    .map((e) => ({
      id: typeof e.id === 'string' ? e.id : `hist_${Math.random().toString(36).slice(2)}`,
      timestamp: typeof e.timestamp === 'string' ? e.timestamp : new Date().toISOString(),
      type:
        typeof e.type === 'string'
          ? (e.type as StudyHistoryEvent['type'])
          : 'word_studied',
      title: typeof e.title === 'string' ? e.title : 'Actividad de estudio',
      detail: typeof e.detail === 'string' ? e.detail : '',
      categoryId: typeof e.categoryId === 'string' ? e.categoryId : undefined,
    }));
}

/**
 * Migrates any previous database schema (including v1 localStorage library)
 * to the latest schema without wiping or overwriting student progress.
 */
export function migrateDatabase(
  rawDb: unknown,
  legacyLibrary?: unknown
): AppProgressDatabase {
  const nowIso = new Date().toISOString();
  const base = createInitialDatabase(nowIso);

  // Case 1: Only legacy v1 localStorage exists
  if (!rawDb || typeof rawDb !== 'object') {
    if (legacyLibrary && typeof legacyLibrary === 'object') {
      base.library = sanitizeUserLibrary(legacyLibrary);
      // Preserve saved words as seen so the user doesn't lose visibility
      for (const wordId of base.library.words) {
        base.wordProgress[wordId] = {
          wordId,
          categoryId: wordId.split('_')[0] || '',
          subsection: '',
          seen: true,
          studied: false,
          mastered: false,
          correctCount: 0,
          incorrectCount: 0,
          partialCount: 0,
          correctStreak: 0,
        };
      }
    }
    return base;
  }

  const obj = rawDb as Record<string, unknown>;
  const prevSchema = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1;

  // Merge non-destructively from existing DB
  const migratedLibrary = sanitizeUserLibrary(obj.library ?? legacyLibrary);

  // If upgrading from v1 -> v2, keep all saved favorites/settings and map legacy food/home IDs if needed
  const wordProgress = sanitizeWordProgress(obj.wordProgress);
  if (prevSchema < 2 && legacyLibrary && typeof legacyLibrary === 'object') {
    const legacyWords = asUniqueStrings((legacyLibrary as Record<string, unknown>).words);
    for (const w of legacyWords) {
      if (!migratedLibrary.words.includes(w)) {
        migratedLibrary.words.push(w);
      }
    }
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : base.createdAt,
    updatedAt: nowIso,
    library: migratedLibrary,
    wordProgress,
    completedGrammarIds: asUniqueStrings(obj.completedGrammarIds),
    completedRuleIds: asUniqueStrings(obj.completedRuleIds),
    practicedVerbIds: asUniqueStrings(obj.practicedVerbIds),
    evaluationHistory: sanitizeEvaluationHistory(obj.evaluationHistory),
    failedQuestions: sanitizeFailedQuestions(obj.failedQuestions),
    collections: sanitizeCollections(obj.collections),
    notes: sanitizeNotes(obj.notes),
    studyHistory: sanitizeStudyHistory(obj.studyHistory),
  };
}

export function createBackupEnvelope(db: AppProgressDatabase): BackupEnvelope {
  return {
    format: 'portugues-autodidata-backup',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: migrateDatabase(db),
  };
}

export function parseAndMigrateBackup(
  jsonText: string
): { ok: true; database: AppProgressDatabase; previousVersion: number } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'El archivo no contiene un objeto JSON válido.' };
    }

    if (parsed.format === 'portugues-autodidata-backup' && parsed.data) {
      const prevVersion =
        typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;
      return {
        ok: true,
        database: migrateDatabase(parsed.data),
        previousVersion: prevVersion,
      };
    }

    // Support direct AppProgressDatabase JSON or legacy v1 library export
    if ('library' in parsed || 'wordProgress' in parsed || 'evaluationHistory' in parsed) {
      const prevVersion =
        typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;
      return {
        ok: true,
        database: migrateDatabase(parsed),
        previousVersion: prevVersion,
      };
    }

    if ('words' in parsed && 'audioSettings' in parsed) {
      return {
        ok: true,
        database: migrateDatabase(null, parsed),
        previousVersion: 1,
      };
    }

    return {
      ok: false,
      error: 'El archivo no corresponde a una copia de seguridad de Português Autodidata.',
    };
  } catch {
    return {
      ok: false,
      error: 'No se pudo leer el archivo JSON. Verifica que no esté dañado.',
    };
  }
}

function parseIsoMs(iso?: string): number {
  if (!iso) return 0;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function pickLaterIso(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return parseIsoMs(a) >= parseIsoMs(b) ? a : b;
}

function pickEarlierIso(a?: string, b?: string): string | undefined {
  if (!a) return b;
  if (!b) return a;
  return parseIsoMs(a) <= parseIsoMs(b) ? a : b;
}

export function hasAnyRecordedProgress(db: AppProgressDatabase): boolean {
  return (
    Object.keys(db.wordProgress).length > 0 ||
    db.evaluationHistory.length > 0 ||
    db.completedGrammarIds.length > 0 ||
    db.completedRuleIds.length > 0 ||
    db.practicedVerbIds.length > 0 ||
    db.collections.length > 0 ||
    Object.keys(db.notes).length > 0 ||
    db.studyHistory.length > 0 ||
    db.library.words.length > 0 ||
    db.library.expressions.length > 0 ||
    db.library.verbs.length > 0 ||
    db.library.rules.length > 0
  );
}

/**
 * Combines a locally stored DB with an embedded progress snapshot from a downloaded
 * standalone HTML file. If the local DB is already strictly newer than the embedded
 * snapshot and contains recorded progress, preserves the local DB as-is (so user
 * deletions/edits made inside the offline file aren't undone). Otherwise merges
 * progress non-destructively so no studied words, evaluations, or notes are lost.
 */
export function mergeOrPickLatestDatabase(
  localDb: AppProgressDatabase,
  embeddedDb: AppProgressDatabase
): AppProgressDatabase {
  const cleanLocal = migrateDatabase(localDb);
  const cleanEmbedded = migrateDatabase(embeddedDb);

  const localHasProgress = hasAnyRecordedProgress(cleanLocal);
  const embeddedHasProgress = hasAnyRecordedProgress(cleanEmbedded);

  if (!localHasProgress) {
    return cleanEmbedded;
  }
  if (!embeddedHasProgress) {
    return cleanLocal;
  }

  const localTime = parseIsoMs(localDb.updatedAt);
  const embeddedTime = parseIsoMs(embeddedDb.updatedAt);

  if (localTime > embeddedTime) {
    return {
      ...cleanLocal,
      updatedAt: localDb.updatedAt || cleanLocal.updatedAt,
    };
  }

  // Embedded snapshot is newer or equal: merge progress non-destructively, preferring embedded for preferences/notes
  const wordProgress: Record<string, WordLearningRecord> = {};
  const allWordIds = new Set([
    ...Object.keys(cleanLocal.wordProgress),
    ...Object.keys(cleanEmbedded.wordProgress),
  ]);
  for (const id of allWordIds) {
    const a = cleanLocal.wordProgress[id];
    const b = cleanEmbedded.wordProgress[id];
    if (!a && b) {
      wordProgress[id] = b;
    } else if (a && !b) {
      wordProgress[id] = a;
    } else if (a && b) {
      const aLast = parseIsoMs(a.lastReviewedAt);
      const bLast = parseIsoMs(b.lastReviewedAt);
      wordProgress[id] = {
        wordId: id,
        categoryId: b.categoryId || a.categoryId,
        subsection: b.subsection || a.subsection,
        seen: Boolean(a.seen || b.seen),
        studied: Boolean(a.studied || b.studied),
        mastered: Boolean(a.mastered || b.mastered),
        correctCount: Math.max(a.correctCount, b.correctCount),
        incorrectCount: Math.max(a.incorrectCount, b.incorrectCount),
        partialCount: Math.max(a.partialCount, b.partialCount),
        correctStreak: Math.max(a.correctStreak, b.correctStreak),
        lastReviewedAt: pickLaterIso(a.lastReviewedAt, b.lastReviewedAt),
        nextReviewAt: bLast >= aLast ? b.nextReviewAt ?? a.nextReviewAt : a.nextReviewAt ?? b.nextReviewAt,
        firstStudiedAt: pickEarlierIso(a.firstStudiedAt, b.firstStudiedAt),
      };
    }
  }

  const evalMap = new Map<string, EvaluationAttempt>();
  for (const ev of [...cleanLocal.evaluationHistory, ...cleanEmbedded.evaluationHistory]) {
    evalMap.set(ev.id, ev);
  }
  const evaluationHistory = Array.from(evalMap.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const failMap = new Map<string, FailedQuestionEntry>();
  for (const fq of [...cleanLocal.failedQuestions, ...cleanEmbedded.failedQuestions]) {
    const prev = failMap.get(fq.id);
    if (!prev) {
      failMap.set(fq.id, fq);
    } else {
      failMap.set(fq.id, {
        ...fq,
        resolved: prev.resolved || fq.resolved,
        failCount: Math.max(prev.failCount, fq.failCount),
        lastFailedAt: pickLaterIso(prev.lastFailedAt, fq.lastFailedAt) ?? fq.lastFailedAt,
      });
    }
  }
  const failedQuestions = Array.from(failMap.values()).sort((a, b) =>
    b.lastFailedAt.localeCompare(a.lastFailedAt)
  );

  const colMap = new Map<string, CustomCollection>();
  for (const col of [...cleanLocal.collections, ...cleanEmbedded.collections]) {
    const prev = colMap.get(col.id);
    if (!prev) {
      colMap.set(col.id, col);
    } else {
      colMap.set(col.id, {
        ...col,
        wordIds: Array.from(new Set([...prev.wordIds, ...col.wordIds])),
      });
    }
  }

  const histMap = new Map<string, StudyHistoryEvent>();
  for (const item of [...cleanLocal.studyHistory, ...cleanEmbedded.studyHistory]) {
    histMap.set(item.id, item);
  }
  const studyHistory = Array.from(histMap.values())
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 300);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    createdAt: pickEarlierIso(cleanLocal.createdAt, cleanEmbedded.createdAt) ?? cleanEmbedded.createdAt,
    updatedAt: cleanEmbedded.updatedAt,
    library: {
      words: Array.from(new Set([...cleanLocal.library.words, ...cleanEmbedded.library.words])),
      expressions: Array.from(
        new Set([...cleanLocal.library.expressions, ...cleanEmbedded.library.expressions])
      ),
      verbs: Array.from(new Set([...cleanLocal.library.verbs, ...cleanEmbedded.library.verbs])),
      rules: Array.from(new Set([...cleanLocal.library.rules, ...cleanEmbedded.library.rules])),
      pendingCategories: Array.from(
        new Set([
          ...cleanLocal.library.pendingCategories,
          ...cleanEmbedded.library.pendingCategories,
        ])
      ),
      pendingWords: Array.from(
        new Set([...cleanLocal.library.pendingWords, ...cleanEmbedded.library.pendingWords])
      ),
      reducedMotion: cleanEmbedded.library.reducedMotion,
      audioSettings: cleanEmbedded.library.audioSettings,
      masterySettings: cleanEmbedded.library.masterySettings,
    },
    wordProgress,
    completedGrammarIds: Array.from(
      new Set([...cleanLocal.completedGrammarIds, ...cleanEmbedded.completedGrammarIds])
    ),
    completedRuleIds: Array.from(
      new Set([...cleanLocal.completedRuleIds, ...cleanEmbedded.completedRuleIds])
    ),
    practicedVerbIds: Array.from(
      new Set([...cleanLocal.practicedVerbIds, ...cleanEmbedded.practicedVerbIds])
    ),
    evaluationHistory,
    failedQuestions,
    collections: Array.from(colMap.values()),
    notes: { ...cleanLocal.notes, ...cleanEmbedded.notes },
    studyHistory,
  };
}

/**
 * Combines progress from two independent devices (e.g. PC offline + Phone offline)
 * unconditionally via union/max merging so neither device ever overwrites the other's
 * newly studied words, mastered counts, evaluations, notes, or custom collections.
 */
export function mergeSyncedDatabases(
  localDb: AppProgressDatabase,
  cloudDb: AppProgressDatabase
): AppProgressDatabase {
  const cleanLocal = migrateDatabase(localDb);
  const cleanCloud = migrateDatabase(cloudDb);

  const localHasProgress = hasAnyRecordedProgress(cleanLocal);
  const cloudHasProgress = hasAnyRecordedProgress(cleanCloud);

  if (!localHasProgress && cloudHasProgress) {
    return {
      ...cleanCloud,
      createdAt: cleanCloud.createdAt,
      updatedAt: cloudDb.updatedAt || cleanCloud.updatedAt,
    };
  }
  if (!cloudHasProgress && localHasProgress) {
    return {
      ...cleanLocal,
      createdAt: cleanLocal.createdAt,
      updatedAt: localDb.updatedAt || cleanLocal.updatedAt,
    };
  }

  const localTime = parseIsoMs(localDb.updatedAt);
  const cloudTime = parseIsoMs(cloudDb.updatedAt);
  const cloudIsNewer = cloudTime > localTime;
  const newerDb = cloudIsNewer ? cleanCloud : cleanLocal;
  const olderDb = cloudIsNewer ? cleanLocal : cleanCloud;

  const wordProgress: Record<string, WordLearningRecord> = {};
  const allWordIds = new Set([
    ...Object.keys(cleanLocal.wordProgress),
    ...Object.keys(cleanCloud.wordProgress),
  ]);
  for (const id of allWordIds) {
    const a = cleanLocal.wordProgress[id];
    const b = cleanCloud.wordProgress[id];
    if (!a && b) {
      wordProgress[id] = b;
    } else if (a && !b) {
      wordProgress[id] = a;
    } else if (a && b) {
      const aLast = parseIsoMs(a.lastReviewedAt);
      const bLast = parseIsoMs(b.lastReviewedAt);
      wordProgress[id] = {
        wordId: id,
        categoryId: b.categoryId || a.categoryId,
        subsection: b.subsection || a.subsection,
        seen: Boolean(a.seen || b.seen),
        studied: Boolean(a.studied || b.studied),
        mastered: Boolean(a.mastered || b.mastered),
        correctCount: Math.max(a.correctCount, b.correctCount),
        incorrectCount: Math.max(a.incorrectCount, b.incorrectCount),
        partialCount: Math.max(a.partialCount, b.partialCount),
        correctStreak: Math.max(a.correctStreak, b.correctStreak),
        lastReviewedAt: pickLaterIso(a.lastReviewedAt, b.lastReviewedAt),
        nextReviewAt: bLast >= aLast ? b.nextReviewAt ?? a.nextReviewAt : a.nextReviewAt ?? b.nextReviewAt,
        firstStudiedAt: pickEarlierIso(a.firstStudiedAt, b.firstStudiedAt),
      };
    }
  }

  const evalMap = new Map<string, EvaluationAttempt>();
  for (const ev of [...olderDb.evaluationHistory, ...newerDb.evaluationHistory]) {
    evalMap.set(ev.id, ev);
  }
  const evaluationHistory = Array.from(evalMap.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 300);

  const failMap = new Map<string, FailedQuestionEntry>();
  for (const fq of [...olderDb.failedQuestions, ...newerDb.failedQuestions]) {
    const prev = failMap.get(fq.id);
    if (!prev) {
      failMap.set(fq.id, fq);
    } else {
      failMap.set(fq.id, {
        ...fq,
        resolved: prev.resolved || fq.resolved,
        failCount: Math.max(prev.failCount, fq.failCount),
        lastFailedAt: pickLaterIso(prev.lastFailedAt, fq.lastFailedAt) ?? fq.lastFailedAt,
      });
    }
  }
  const failedQuestions = Array.from(failMap.values())
    .sort((a, b) => b.lastFailedAt.localeCompare(a.lastFailedAt))
    .slice(0, 300);

  const colMap = new Map<string, CustomCollection>();
  for (const col of [...olderDb.collections, ...newerDb.collections]) {
    const prev = colMap.get(col.id);
    if (!prev) {
      colMap.set(col.id, col);
    } else {
      colMap.set(col.id, {
        ...col,
        wordIds: Array.from(new Set([...prev.wordIds, ...col.wordIds])),
      });
    }
  }

  const histMap = new Map<string, StudyHistoryEvent>();
  for (const item of [...olderDb.studyHistory, ...newerDb.studyHistory]) {
    histMap.set(item.id, item);
  }
  const studyHistory = Array.from(histMap.values())
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 300);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    createdAt: pickEarlierIso(cleanLocal.createdAt, cleanCloud.createdAt) ?? newerDb.createdAt,
    updatedAt: pickLaterIso(localDb.updatedAt, cloudDb.updatedAt) ?? newerDb.updatedAt,
    library: {
      words: Array.from(new Set([...olderDb.library.words, ...newerDb.library.words])),
      expressions: Array.from(
        new Set([...olderDb.library.expressions, ...newerDb.library.expressions])
      ),
      verbs: Array.from(new Set([...olderDb.library.verbs, ...newerDb.library.verbs])),
      rules: Array.from(new Set([...olderDb.library.rules, ...newerDb.library.rules])),
      pendingCategories: Array.from(
        new Set([...olderDb.library.pendingCategories, ...newerDb.library.pendingCategories])
      ),
      pendingWords: Array.from(
        new Set([...olderDb.library.pendingWords, ...newerDb.library.pendingWords])
      ),
      reducedMotion: newerDb.library.reducedMotion,
      audioSettings: newerDb.library.audioSettings,
      masterySettings: newerDb.library.masterySettings,
    },
    wordProgress,
    completedGrammarIds: Array.from(
      new Set([...olderDb.completedGrammarIds, ...newerDb.completedGrammarIds])
    ),
    completedRuleIds: Array.from(
      new Set([...olderDb.completedRuleIds, ...newerDb.completedRuleIds])
    ),
    practicedVerbIds: Array.from(
      new Set([...olderDb.practicedVerbIds, ...newerDb.practicedVerbIds])
    ),
    evaluationHistory,
    failedQuestions,
    collections: Array.from(colMap.values()).slice(0, 200),
    notes: { ...olderDb.notes, ...newerDb.notes },
    studyHistory,
  };
}

/**
 * Produces a stable content digest ignoring timestamps/appVersion so unchanged
 * reloads or redundant snapshots skip unnecessary Firestore writes.
 */
export function computeDatabaseSyncDigest(db: AppProgressDatabase): string {
  const sortedWords = Object.keys(db.wordProgress)
    .sort()
    .map((id) => {
      const r = db.wordProgress[id];
      return `${id}:${r.seen ? 1 : 0}${r.studied ? 1 : 0}${r.mastered ? 1 : 0}:${r.correctCount}:${r.incorrectCount}:${r.partialCount}:${r.correctStreak}`;
    });

  const sortedNotes = Object.keys(db.notes)
    .sort()
    .map((k) => `${k}=${db.notes[k]}`);

  return JSON.stringify({
    words: [...db.library.words].sort(),
    expressions: [...db.library.expressions].sort(),
    verbs: [...db.library.verbs].sort(),
    rules: [...db.library.rules].sort(),
    pendingCategories: [...db.library.pendingCategories].sort(),
    pendingWords: [...db.library.pendingWords].sort(),
    reducedMotion: db.library.reducedMotion,
    audioSettings: db.library.audioSettings,
    masterySettings: db.library.masterySettings,
    wp: sortedWords,
    g: [...db.completedGrammarIds].sort(),
    r: [...db.completedRuleIds].sort(),
    v: [...db.practicedVerbIds].sort(),
    ev: db.evaluationHistory.map((e) => e.id).sort(),
    fq: db.failedQuestions.map((f) => `${f.id}:${f.resolved ? 1 : 0}:${f.failCount}`).sort(),
    col: db.collections.map((c) => `${c.id}:${[...c.wordIds].sort().join(',')}`).sort(),
    notes: sortedNotes,
    histLen: db.studyHistory.length,
  });
}

