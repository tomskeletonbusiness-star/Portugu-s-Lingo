import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  FolderPlus,
  Play,
  Plus,
  RotateCcw,
  StickyNote,
  Trash2,
} from 'lucide-react';
import { ALL_VOCAB_ITEMS, getCategoryById, getVocabItemById } from '../../data/categories';
import { EVERYDAY_EXPRESSIONS } from '../../data/expressions';
import { COMPARISON_RULES } from '../../data/rules';
import { VERBS_DATA } from '../../data/verbs';
import {
  AppProgressDatabase,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  EvaluationQuestion,
  LibraryBucket,
  SectionId,
  VocabItem,
} from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import { QuestionOutcomeInput } from '../../utils/evaluationEngine';
import {
  LibraryFlashcard,
  LibraryLessonMode,
  LibraryLessonScope,
  buildLibraryFlashcards,
  generateLibraryLessonQuestions,
  resolveLibraryScopeItems,
} from '../../utils/libraryLessonEngine';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import { normalizeSearchText } from '../../utils/search';
import { playTapHaptic } from '../../utils/soundHaptics';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { EvaluationRunner } from '../EvaluationRunner';
import { GlassCard, SpeakButton } from '../GlassCard';
import {
  SavedExpressionCard,
  SavedRuleCard,
  SavedVerbCard,
} from '../LibrarySavedCards';
import { VisualIllustration } from '../VisualIllustration';

interface LibraryViewProps {
  audioState: AudioStatusSnapshot;
  db: AppProgressDatabase;
  isPhoneMode?: boolean;
  isCenteredDesktopPhoneFrame?: boolean;
  onLessonActiveChange?: (active: boolean) => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  onRecordAttempt?: (params: {
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    scopeTitle: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    durationSeconds: number;
    outcomes: QuestionOutcomeInput[];
  }) => EvaluationAttempt;
  onToggleStudiedWord?: (word: VocabItem) => void;
  onToggleRuleCompleted?: (ruleId: string, forceComplete?: boolean) => void;
  onRemoveItem: (bucket: LibraryBucket, id: string) => void;
  onCreateCollection: (name: string, description: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onToggleWordInCollection: (collectionId: string, wordId: string) => void;
  onSaveNote: (key: string, text: string) => void;
  onInspectWord: (word: VocabItem) => void;
  onOpenCategory: (categoryId: string) => void;
  onOpenVerb: (verbId: string) => void;
  onOpenRule: (ruleId: string) => void;
  onNavigateSection: (section: SectionId) => void;
}

type LibraryTab =
  | 'all'
  | 'words'
  | 'pending'
  | 'mastered'
  | 'collections'
  | 'notes'
  | 'expressions'
  | 'verbs'
  | 'rules'
  | 'history';

export function LibraryView({
  audioState,
  db,
  isPhoneMode = false,
  isCenteredDesktopPhoneFrame = false,
  onLessonActiveChange,
  onAudioCoachEvent,
  onRecordAttempt,
  onToggleStudiedWord,
  onToggleRuleCompleted,
  onRemoveItem,
  onCreateCollection,
  onDeleteCollection,
  onToggleWordInCollection,
  onSaveNote,
  onInspectWord,
  onOpenCategory,
  onOpenVerb: _onOpenVerb,
  onOpenRule: _onOpenRule,
  onNavigateSection,
}: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [assignWordByCol, setAssignWordByCol] = useState<Record<string, string>>({});

  // Focused Library Lesson state
  const [selectedScopeValue, setSelectedScopeValue] = useState<string>('all');
  const [lessonMode, setLessonMode] = useState<LibraryLessonMode>('lesson');
  const [lessonQuestionCount, setLessonQuestionCount] = useState<number>(12);
  const [activeLesson, setActiveLesson] = useState<{
    key: number;
    title: string;
    scopeKey: string;
    scope: LibraryLessonScope;
    questions: EvaluationQuestion[];
  } | null>(null);
  const [activeDeck, setActiveDeck] = useState<{
    title: string;
    scope: LibraryLessonScope;
    cards: LibraryFlashcard[];
  } | null>(null);
  const [deckIndex, setDeckIndex] = useState(0);
  const [deckFlipped, setDeckFlipped] = useState(false);
  const libraryScrollYRef = useRef(0);

  const { library } = db;
  const cleanSearch = normalizeSearchText(searchQuery);

  const savedWords = useMemo(
    () =>
      library.words
        .map((id) => getVocabItemById(id))
        .filter((w): w is VocabItem => Boolean(w))
        .filter((w) =>
          !cleanSearch ? true : normalizeSearchText(`${w.pt} ${w.es}`).includes(cleanSearch)
        ),
    [library.words, cleanSearch]
  );

  const pendingWords = useMemo(
    () =>
      library.pendingWords
        .map((id) => getVocabItemById(id))
        .filter((w): w is VocabItem => Boolean(w)),
    [library.pendingWords]
  );

  const masteredWords = useMemo(
    () =>
      Object.values(db.wordProgress)
        .filter((rec) => rec.mastered)
        .map((rec) => getVocabItemById(rec.wordId))
        .filter((w): w is VocabItem => Boolean(w))
        .filter((w) =>
          !cleanSearch ? true : normalizeSearchText(`${w.pt} ${w.es}`).includes(cleanSearch)
        ),
    [db.wordProgress, cleanSearch]
  );

  const savedExpressions = library.expressions
    .map((id) => EVERYDAY_EXPRESSIONS.find((e) => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .filter((e) =>
      !cleanSearch ? true : normalizeSearchText(`${e.pt} ${e.es} ${e.situation}`).includes(cleanSearch)
    );

  const savedVerbs = library.verbs
    .map((id) => VERBS_DATA.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
    .filter((v) =>
      !cleanSearch ? true : normalizeSearchText(`${v.infinitive} ${v.es} ${v.group}`).includes(cleanSearch)
    );

  const savedRules = library.rules
    .map((id) => COMPARISON_RULES.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .filter((r) =>
      !cleanSearch
        ? true
        : normalizeSearchText(`${r.title} ${r.pattern} ${r.groupTitle} ${r.explanation}`).includes(
            cleanSearch
          )
    );

  const pendingCats = library.pendingCategories
    .map((id) => getCategoryById(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const noteEntries = Object.entries(db.notes).filter(([, text]) => text.trim().length > 0);

  const totalCount =
    savedWords.length +
    savedExpressions.length +
    savedVerbs.length +
    savedRules.length +
    pendingCats.length +
    pendingWords.length;

  const tabs: { id: LibraryTab; label: string; count: number }[] = [
    { id: 'all', label: 'Todo', count: totalCount },
    { id: 'words', label: 'Favoritas', count: savedWords.length },
    { id: 'pending', label: 'Pendientes', count: pendingWords.length + pendingCats.length },
    { id: 'mastered', label: 'Dominadas', count: masteredWords.length },
    { id: 'collections', label: 'Colecciones', count: db.collections.length },
    { id: 'notes', label: 'Notas', count: noteEntries.length },
    { id: 'expressions', label: 'Expresiones', count: savedExpressions.length },
    { id: 'verbs', label: 'Verbos', count: savedVerbs.length },
    { id: 'rules', label: 'Reglas', count: savedRules.length },
    { id: 'history', label: 'Historial', count: db.studyHistory.length },
  ];

  const showSection = (tab: LibraryTab) => activeTab === 'all' || activeTab === tab;

  const parseScopeValue = (value: string): LibraryLessonScope => {
    if (value.startsWith('col::')) {
      return { kind: 'collection', collectionId: value.slice(5) };
    }
    if (
      value === 'favorites' ||
      value === 'pending' ||
      value === 'expressions' ||
      value === 'verbs' ||
      value === 'rules'
    ) {
      return { kind: value };
    }
    return { kind: 'all' };
  };

  const allScopeSummary = useMemo(() => resolveLibraryScopeItems(db, { kind: 'all' }), [db]);
  const selectedScope = useMemo(() => parseScopeValue(selectedScopeValue), [selectedScopeValue]);
  const selectedScopeSummary = useMemo(
    () => resolveLibraryScopeItems(db, selectedScope),
    [db, selectedScope]
  );

  const scopeOptions = useMemo(() => {
    const opts: { value: string; label: string; count: number }[] = [
      { value: 'all', label: 'Todo lo guardado', count: allScopeSummary.totalCount },
      {
        value: 'favorites',
        label: 'Palabras favoritas',
        count: resolveLibraryScopeItems(db, { kind: 'favorites' }).totalCount,
      },
      {
        value: 'pending',
        label: 'Pendientes',
        count: resolveLibraryScopeItems(db, { kind: 'pending' }).totalCount,
      },
      {
        value: 'verbs',
        label: 'Verbos guardados',
        count: resolveLibraryScopeItems(db, { kind: 'verbs' }).totalCount,
      },
      {
        value: 'expressions',
        label: 'Expresiones guardadas',
        count: resolveLibraryScopeItems(db, { kind: 'expressions' }).totalCount,
      },
      {
        value: 'rules',
        label: 'Reglas importantes',
        count: resolveLibraryScopeItems(db, { kind: 'rules' }).totalCount,
      },
      ...db.collections.map((col) => ({
        value: `col::${col.id}`,
        label: `Colección: ${col.name}`,
        count: resolveLibraryScopeItems(db, { kind: 'collection', collectionId: col.id }).totalCount,
      })),
    ];
    return opts.filter((o, idx) => idx === 0 || o.count > 0);
  }, [db, allScopeSummary.totalCount]);

  useEffect(() => {
    if (!scopeOptions.some((o) => o.value === selectedScopeValue)) {
      setSelectedScopeValue('all');
    }
  }, [scopeOptions, selectedScopeValue]);

  const restoreLibraryScroll = () => {
    const targetY = libraryScrollYRef.current;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' });
      });
    });
  };

  const launchLibraryLesson = (
    scope: LibraryLessonScope,
    modeOverride: LibraryLessonMode = lessonMode
  ) => {
    const summary = resolveLibraryScopeItems(db, scope);
    if (summary.totalCount === 0) return;
    playTapHaptic();
    libraryScrollYRef.current = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (modeOverride === 'flashcards') {
      const cards = buildLibraryFlashcards(db, scope);
      setDeckIndex(0);
      setDeckFlipped(false);
      setActiveDeck({ title: summary.title, scope, cards });
      setActiveLesson(null);
      return;
    }

    const generated = generateLibraryLessonQuestions({
      db,
      scope,
      questionCount: lessonQuestionCount,
    });
    if (generated.questions.length === 0) return;
    setActiveDeck(null);
    setActiveLesson({
      key: Date.now(),
      title: generated.title,
      scopeKey: generated.scopeKey,
      scope,
      questions: generated.questions,
    });
  };

  const isLibraryLessonActive = Boolean(activeLesson);
  useEffect(() => {
    onLessonActiveChange?.(isLibraryLessonActive);
    return () => {
      onLessonActiveChange?.(false);
    };
  }, [isLibraryLessonActive, onLessonActiveChange]);

  useEffect(() => {
    if (!activeDeck || activeDeck.cards.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!getContinueKeyKind(e) || isModalDialogOpen()) return;
      const activeEl = document.activeElement ?? e.target;
      if (
        shouldIgnoreGlobalEnterTarget(activeEl, {
          allowSelectors: ['[data-enter-continue="true"]'],
          allowDisabled: true,
        })
      ) {
        return;
      }
      e.preventDefault();
      if (!deckFlipped) {
        setDeckFlipped(true);
      } else {
        setDeckIndex((i) => (i + 1) % activeDeck.cards.length);
        setDeckFlipped(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDeck, deckFlipped]);

  if (activeLesson) {
    return (
      <EvaluationRunner
        key={activeLesson.key}
        title={activeLesson.title}
        scopeType="review"
        scopeId={activeLesson.scopeKey}
        modality="J_comprehensive"
        difficulty="mixto"
        questions={activeLesson.questions}
        audioState={audioState}
        audioSettings={db.library.audioSettings}
        wordProgress={db.wordProgress}
        failedQuestions={db.failedQuestions}
        masterySettings={db.library.masterySettings}
        isPhoneMode={isPhoneMode}
        isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
        exitLabel="Volver a Mi biblioteca"
        onAudioCoachEvent={onAudioCoachEvent}
        onFinishAttempt={(params) => {
          if (onRecordAttempt) return onRecordAttempt(params);
          return {
            id: `local_${Date.now()}`,
            createdAt: new Date().toISOString(),
            ...params,
            totalQuestions: params.outcomes.length,
            correctCount: params.outcomes.filter((o) => o.verdict === 'correct').length,
            partialCount: params.outcomes.filter((o) => o.verdict === 'partial').length,
            incorrectCount: params.outcomes.filter((o) => o.verdict === 'incorrect').length,
            scorePercent: 0,
            passed: false,
            masteredWordIds: [],
            reinforceWordIds: [],
          };
        }}
        onExit={() => {
          setActiveLesson(null);
          restoreLibraryScroll();
        }}
        onRestart={() => launchLibraryLesson(activeLesson.scope, 'lesson')}
      />
    );
  }

  if (activeDeck && activeDeck.cards.length > 0) {
    const card = activeDeck.cards[deckIndex % activeDeck.cards.length];
    const linkedWord = card.vocabItem;
    const isStudied = linkedWord ? Boolean(db.wordProgress[linkedWord.id]?.studied) : false;

    return (
      <div className="space-y-6 animate-section-enter" data-testid="library-flashcard-deck">
        <div className="flex items-center justify-between gap-3 sm:-mx-6 lg:-mx-8 sm:px-5">
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              setActiveDeck(null);
              restoreLibraryScroll();
            }}
            aria-label="Volver a Mi biblioteca"
            title="Volver a Mi biblioteca"
            data-testid="flashcard-exit-arrow-btn"
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white/6 hover:bg-white/14 border border-purple-300/20 text-purple-100 transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-xs sm:text-sm text-purple-200">
              Tarjeta {(deckIndex % activeDeck.cards.length) + 1} / {activeDeck.cards.length}
            </span>
            <button
              type="button"
              onClick={() => launchLibraryLesson(activeDeck.scope, 'lesson')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs sm:text-sm font-semibold"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Hacer lección</span>
            </button>
          </div>
        </div>

        <GlassCard className="p-6 sm:p-11 max-w-3xl mx-auto text-center space-y-6">
          <div className="flex items-center justify-between text-xs text-purple-300 gap-2">
            <span className="truncate">{card.badge}</span>
            <span className="px-2.5 py-1 rounded-lg bg-white/6 border border-purple-300/18 text-purple-100 shrink-0">
              {card.masteryLabel}
            </span>
          </div>

          <div className="py-3">
            <VisualIllustration
              visualKey={card.visualKey}
              label={card.titlePt}
              className="w-20 h-20 mx-auto mb-3"
            />
            <p className="font-display text-2xl sm:text-4xl font-semibold text-purple-50 break-words">
              {card.titlePt}
            </p>
            <div className="mt-4 flex justify-center">
              <SpeakButton
                text={card.titlePt}
                id={`lib_flash_${card.id}`}
                audioState={audioState}
                label="Escuchar en pt-BR"
              />
            </div>
          </div>

          {!deckFlipped ? (
            <button
              type="button"
              data-enter-continue="true"
              onClick={() => {
                playTapHaptic();
                setDeckFlipped(true);
              }}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Mostrar significado y ejemplo</span>
            </button>
          ) : (
            <div className="space-y-4 text-left pt-4 border-t border-purple-300/15">
              <div>
                <p className="text-xs text-purple-300">
                  {card.kind === 'rule'
                    ? 'Estructura / patrón'
                    : card.kind === 'verb'
                      ? 'Significado y formas clave'
                      : 'Significado en español'}
                </p>
                <p
                  className={`text-xl font-semibold text-purple-50 mt-0.5 ${
                    card.kind === 'rule' ? 'font-mono-tabular' : ''
                  }`}
                >
                  {card.subtitleEs}
                </p>
                {card.kind === 'verb' && card.structurePattern && (
                  <p className="text-xs text-purple-200 mt-1">{card.structurePattern}</p>
                )}
                {card.pronunciationTip && (
                  <p className="text-xs text-purple-300 mt-1">
                    Pronunciación: {card.pronunciationTip}
                  </p>
                )}
              </div>

              {card.note && <p className="text-sm text-purple-100/92 leading-relaxed">{card.note}</p>}

              {card.examplesList && card.examplesList.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-purple-300">
                    {card.kind === 'verb' ? 'Presente (conjugaciones)' : 'Ejemplos clave'}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {card.examplesList.map((item, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-white/4 border border-purple-300/14 text-xs"
                      >
                        <span className="text-purple-200">{item.label}</span>
                        <span className="text-purple-300 mx-1.5">→</span>
                        <span className="font-semibold text-purple-50">{item.value}</span>
                        {item.note && (
                          <p className="text-[11px] text-purple-300/85 mt-0.5">{item.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {card.examplePt && (
                <div className="p-3.5 rounded-xl bg-white/5 border border-purple-300/14 space-y-1">
                  <p className="text-sm font-medium text-purple-50">{card.examplePt}</p>
                  {card.exampleEs && <p className="text-xs text-purple-200/85">{card.exampleEs}</p>}
                </div>
              )}

              {card.exceptions && card.exceptions.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-300/22 space-y-1">
                  <p className="text-xs font-semibold text-amber-200">Excepciones y matices</p>
                  {card.exceptions.map((exc, i) => (
                    <p key={i} className="text-xs sm:text-sm text-amber-50/90 leading-relaxed">
                      {exc}
                    </p>
                  ))}
                </div>
              )}

              {card.personalNote && (
                <div className="p-3 rounded-xl bg-purple-500/14 border border-purple-300/25">
                  <p className="text-xs text-purple-200 font-medium">Tu nota personal:</p>
                  <p className="text-sm text-purple-50 mt-0.5">{card.personalNote}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {linkedWord && onToggleStudiedWord ? (
                  <button
                    type="button"
                    onClick={() => {
                      playTapHaptic();
                      onToggleStudiedWord(linkedWord);
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl border text-xs font-medium transition-colors ${
                      isStudied
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-100'
                        : 'bg-white/6 border-purple-300/20 text-purple-100 hover:bg-white/12'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{isStudied ? 'Estudiada' : 'Marcar estudiada'}</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      playTapHaptic();
                      setDeckIndex(
                        (i) => (i - 1 + activeDeck.cards.length) % activeDeck.cards.length
                      );
                      setDeckFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/18 text-xs font-medium text-purple-100"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Anterior</span>
                  </button>
                  <button
                    type="button"
                    data-enter-continue="true"
                    onClick={() => {
                      playTapHaptic();
                      setDeckIndex((i) => (i + 1) % activeDeck.cards.length);
                      setDeckFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs sm:text-sm font-semibold"
                  >
                    <span>Siguiente</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-section-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-purple-300 font-medium">
            Base de datos local IndexedDB · Protegida entre actualizaciones
          </p>
          <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">Mi biblioteca</h1>
          <p className="text-sm text-purple-200/85 mt-1 max-w-2xl">
            Organiza tus favoritas, temas pendientes, palabras dominadas, colecciones personalizadas, notas personales e historial de estudio.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor="lib-search-input" className="sr-only">
            Buscar en Mi biblioteca
          </label>
          <input
            id="lib-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar palabras guardadas..."
            className="w-full h-11 px-4 rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 placeholder:text-purple-300/60 focus:outline-none focus:border-purple-300/50"
          />
        </div>
      </div>

      {/* Focused Library Lesson Launcher */}
      {allScopeSummary.totalCount > 0 && (
        <GlassCard
          className="p-4 sm:p-6 border-purple-300/30 bg-purple-500/8 space-y-4"
          data-testid="library-lesson-launcher"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs text-purple-300 font-medium">
                Estudio enfocado · Como una lección normal
              </p>
              <h2 className="font-display text-lg sm:text-2xl font-semibold text-purple-50 mt-0.5">
                Practica lo que guardaste ({allScopeSummary.totalCount})
              </h2>
              {!isPhoneMode && (
                <p className="text-xs sm:text-sm text-purple-200/85 mt-0.5">
                  {selectedScopeValue === 'rules'
                    ? `Aislado solo con tus ${selectedScopeSummary.totalCount} reglas guardadas: estructura, explicación, ejemplos, excepciones y oraciones mezclados al azar.`
                    : selectedScopeValue === 'verbs'
                      ? `Aislado solo con tus ${selectedScopeSummary.totalCount} verbos guardados: conjugaciones en todos los tiempos, gerundio, participio y oraciones al azar.`
                      : 'Convierte tus favoritas, pendientes, colecciones, verbos, expresiones y reglas en una lección interactiva aleatoria y aislada a lo guardado.'}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto_auto] gap-2.5 items-end">
            <div className="min-w-0">
              <label htmlFor="lib-lesson-scope" className="block text-xs text-purple-300 mb-1">
                Qué estudiar
              </label>
              <select
                id="lib-lesson-scope"
                data-testid="library-lesson-scope-select"
                value={selectedScopeValue}
                onChange={(e) => setSelectedScopeValue(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {scopeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({opt.count})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="lib-lesson-mode" className="block text-xs text-purple-300 mb-1">
                Modo
              </label>
              <select
                id="lib-lesson-mode"
                data-testid="library-lesson-mode-select"
                value={lessonMode}
                onChange={(e) => setLessonMode(e.target.value as LibraryLessonMode)}
                className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                <option value="lesson">Lección interactiva</option>
                <option value="flashcards">Tarjetas guiadas</option>
              </select>
            </div>

            {lessonMode === 'lesson' && (
              <div className="min-w-0">
                <label htmlFor="lib-lesson-count" className="block text-xs text-purple-300 mb-1">
                  Extensión
                </label>
                <select
                  id="lib-lesson-count"
                  data-testid="library-lesson-count-select"
                  value={lessonQuestionCount}
                  onChange={(e) => setLessonQuestionCount(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
                >
                  {selectedScopeSummary.totalCount > 0 &&
                    selectedScopeSummary.totalCount !== 8 &&
                    selectedScopeSummary.totalCount !== 12 &&
                    selectedScopeSummary.totalCount !== 20 && (
                      <option value={selectedScopeSummary.totalCount}>
                        {selectedScopeSummary.totalCount} ejercicios (1× todas)
                      </option>
                    )}
                  <option value={8}>8 ejercicios</option>
                  <option value={12}>12 ejercicios</option>
                  <option value={20}>20 ejercicios</option>
                </select>
              </div>
            )}

            <button
              type="button"
              data-testid="library-start-lesson-btn"
              disabled={selectedScopeSummary.totalCount === 0}
              onClick={() => launchLibraryLesson(selectedScope, lessonMode)}
              className="duo-tactile-btn h-11 px-5 rounded-xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{lessonMode === 'flashcards' ? 'Abrir tarjetas' : 'Iniciar lección'}</span>
            </button>
          </div>
        </GlassCard>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl glass-surface">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
                : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Custom Collections Creator / Viewer */}
      {showSection('collections') && (
        <section aria-labelledby="lib-collections-heading" className="space-y-4">
          <h2 id="lib-collections-heading" className="font-display text-xl font-semibold text-purple-50">
            Colecciones personalizadas ({db.collections.length})
          </h2>

          <GlassCard className="p-5">
            <div className="grid sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-4">
                <label htmlFor="new-col-name" className="block text-xs text-purple-300 mb-1.5">
                  Nombre de la colección
                </label>
                <input
                  id="new-col-name"
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Ej. Viaje a São Paulo"
                  className="w-full h-10 px-3 rounded-xl bg-white/6 border border-purple-300/20 text-sm text-purple-50"
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="new-col-desc" className="block text-xs text-purple-300 mb-1.5">
                  Descripción opcional
                </label>
                <input
                  id="new-col-desc"
                  type="text"
                  value={newColDesc}
                  onChange={(e) => setNewColDesc(e.target.value)}
                  placeholder="Palabras clave para restaurante y transporte..."
                  className="w-full h-10 px-3 rounded-xl bg-white/6 border border-purple-300/20 text-sm text-purple-50"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="button"
                  disabled={!newColName.trim()}
                  onClick={() => {
                    onCreateCollection(newColName.trim(), newColDesc.trim());
                    setNewColName('');
                    setNewColDesc('');
                  }}
                  className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-45 text-white text-sm font-semibold"
                >
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Crear colección</span>
                </button>
              </div>
            </div>
          </GlassCard>

          {db.collections.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {db.collections.map((col) => {
                const candidatePool = ALL_VOCAB_ITEMS.filter((w) => !col.wordIds.includes(w.id));
                const selectedToAdd = assignWordByCol[col.id] || candidatePool[0]?.id || '';
                return (
                  <GlassCard key={col.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-purple-50">{col.name}</h3>
                        {col.description && (
                          <p className="text-xs text-purple-200/80 mt-0.5">{col.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {col.wordIds.length > 0 && (
                          <button
                            type="button"
                            data-testid={`study-collection-${col.id}`}
                            onClick={() =>
                              launchLibraryLesson({ kind: 'collection', collectionId: col.id }, 'lesson')
                            }
                            className="h-9 px-3 rounded-lg bg-purple-500 hover:bg-purple-400 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>Estudiar</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteCollection(col.id)}
                          aria-label={`Eliminar colección ${col.name}`}
                          className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <select
                        aria-label={`Agregar palabra a ${col.name}`}
                        value={selectedToAdd}
                        onChange={(e) =>
                          setAssignWordByCol((prev) => ({ ...prev, [col.id]: e.target.value }))
                        }
                        className="flex-1 h-9 px-3 rounded-lg bg-[#180F30] border border-purple-300/20 text-xs text-purple-50"
                      >
                        {candidatePool.slice(0, 60).map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.pt} — {w.es}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!selectedToAdd}
                        onClick={() => onToggleWordInCollection(col.id, selectedToAdd)}
                        className="h-9 px-3 rounded-lg bg-purple-500/25 hover:bg-purple-500/35 border border-purple-300/35 text-xs font-medium text-purple-50 inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {col.wordIds.length === 0 ? (
                      <p className="text-xs text-purple-300/75">
                        Aún no hay palabras en esta colección.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {col.wordIds.map((wId) => {
                          const w = getVocabItemById(wId);
                          if (!w) return null;
                          return (
                            <span
                              key={wId}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/6 border border-purple-300/18 text-xs text-purple-100"
                            >
                              <button
                                type="button"
                                onClick={() => onInspectWord(w)}
                                className="hover:underline"
                              >
                                {w.pt}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleWordInCollection(col.id, wId)}
                                aria-label={`Quitar ${w.pt} de ${col.name}`}
                                className="text-purple-300 hover:text-rose-200"
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Personal Notes */}
      {showSection('notes') && noteEntries.length > 0 && (
        <section aria-labelledby="lib-notes-heading" className="space-y-3">
          <h2 id="lib-notes-heading" className="font-display text-xl font-semibold text-purple-50">
            Notas personales ({noteEntries.length})
          </h2>
          <div className="grid md:grid-cols-2 gap-3.5">
            {noteEntries.map(([key, text]) => {
              const vocab = getVocabItemById(key);
              return (
                <GlassCard key={key} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-50">
                      <StickyNote className="w-4 h-4 text-purple-300" aria-hidden="true" />
                      {vocab ? `${vocab.pt} (${vocab.es})` : key}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSaveNote(key, '')}
                      aria-label={`Borrar nota de ${vocab?.pt ?? key}`}
                      className="text-xs text-purple-300 hover:text-rose-200"
                    >
                      Borrar
                    </button>
                  </div>
                  <p className="text-sm text-purple-100/90">{text}</p>
                </GlassCard>
              );
            })}
          </div>
        </section>
      )}

      {/* Mastered Words */}
      {showSection('mastered') && masteredWords.length > 0 && (
        <section aria-labelledby="lib-mastered-heading">
          <h2 id="lib-mastered-heading" className="font-display text-xl font-semibold text-purple-50 mb-3">
            Palabras dominadas ({masteredWords.length})
          </h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {masteredWords.map((word) => (
              <GlassCard key={word.id} interactive className="p-4 flex items-center justify-between gap-3 border-blue-400/30">
                <button type="button" onClick={() => onInspectWord(word)} className="text-left min-w-0">
                  <p className="text-xs text-blue-200">Dominada</p>
                  <p className="text-lg font-semibold text-purple-50">{word.pt}</p>
                  <p className="text-sm text-purple-200">{word.es}</p>
                </button>
                <SpeakButton
                  text={word.pt}
                  id={`lib_mast_${word.id}`}
                  audioState={audioState}
                  compact
                />
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* Pending Words & Categories */}
      {showSection('pending') && (pendingWords.length > 0 || pendingCats.length > 0) && (
        <section aria-labelledby="lib-pending-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="lib-pending-heading" className="font-display text-xl font-semibold text-purple-50">
              Temas y palabras pendientes ({pendingWords.length + pendingCats.length})
            </h2>
            <button
              type="button"
              onClick={() => launchLibraryLesson({ kind: 'pending' }, 'lesson')}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-purple-500/24 hover:bg-purple-500/36 border border-purple-300/35 text-xs font-semibold text-purple-50 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Estudiar pendientes</span>
            </button>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {pendingCats.map((cat) => (
              <GlassCard key={cat.id} className="p-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="text-left min-w-0 flex-1"
                >
                  <p className="text-xs text-purple-300">Categoría pendiente · {cat.ptName}</p>
                  <p className="text-lg font-semibold text-purple-50">{cat.name}</p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenCategory(cat.id)}
                    aria-label={`Abrir categoría ${cat.name}`}
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-purple-500/20 border border-purple-300/30 text-purple-100"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem('pendingCategories', cat.id)}
                    aria-label={`Quitar categoría ${cat.name} de pendientes`}
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </GlassCard>
            ))}

            {pendingWords.map((word) => (
              <GlassCard key={word.id} className="p-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onInspectWord(word)}
                  className="text-left min-w-0 flex-1"
                >
                  <p className="text-xs text-amber-200">Palabra pendiente</p>
                  <p className="text-lg font-semibold text-purple-50">{word.pt}</p>
                  <p className="text-sm text-purple-200">{word.es}</p>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveItem('pendingWords', word.id)}
                  aria-label={`Quitar ${word.pt} de pendientes`}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* Saved Favorite Words */}
      {showSection('words') && savedWords.length > 0 && (
        <section aria-labelledby="lib-words-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 id="lib-words-heading" className="font-display text-xl font-semibold text-purple-50">
              Palabras favoritas ({savedWords.length})
            </h2>
            <button
              type="button"
              onClick={() => launchLibraryLesson({ kind: 'favorites' }, 'lesson')}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl bg-purple-500/24 hover:bg-purple-500/36 border border-purple-300/35 text-xs font-semibold text-purple-50 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Estudiar favoritas</span>
            </button>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {savedWords.map((word) => (
              <GlassCard key={word.id} interactive className="p-4 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => onInspectWord(word)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-purple-400 rounded-lg"
                >
                  <p className="text-xs text-purple-300/80">
                    {word.partOfSpeech}
                    {word.gender !== 'N/A' ? ` · ${word.gender}` : ''}
                  </p>
                  <p className="text-lg font-semibold text-purple-50 mt-0.5">
                    {word.article ? `${word.article} ` : ''}
                    {word.pt}
                  </p>
                  <p className="text-sm text-purple-200">{word.es}</p>
                </button>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-purple-300/10">
                  <SpeakButton
                    text={word.pt}
                    id={`lib_word_${word.id}`}
                    audioState={audioState}
                    label="Escuchar"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveItem('words', word.id)}
                    aria-label={`Quitar ${word.pt} de Mi biblioteca`}
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200 hover:border-rose-300/40"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* Saved Expressions — Rich isolated cards */}
      {showSection('expressions') && savedExpressions.length > 0 && (
        <section aria-labelledby="lib-exp-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="lib-exp-heading" className="font-display text-xl font-semibold text-purple-50">
                Expresiones guardadas ({savedExpressions.length})
              </h2>
              <p className="text-xs text-purple-300/90 mt-0.5">
                Solo las que guardaste, con nota de uso y ejemplo en contexto.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => launchLibraryLesson({ kind: 'expressions' }, 'flashcards')}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/20 text-xs font-medium text-purple-100 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                onClick={() => launchLibraryLesson({ kind: 'expressions' }, 'lesson')}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Iniciar lección ({savedExpressions.length})</span>
              </button>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {savedExpressions.map((exp) => (
              <SavedExpressionCard
                key={exp.id}
                exp={exp}
                audioState={audioState}
                personalNote={db.notes[exp.id]}
                onRemove={(id) => onRemoveItem('expressions', id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Saved Verbs — Rich isolated conjugation cards */}
      {showSection('verbs') && savedVerbs.length > 0 && (
        <section aria-labelledby="lib-verbs-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="lib-verbs-heading" className="font-display text-xl font-semibold text-purple-50">
                Verbos guardados ({savedVerbs.length})
              </h2>
              <p className="text-xs text-purple-300/90 mt-0.5">
                Aislados aquí con sus 5 tiempos verbales, gerundio, participio y ejemplos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => launchLibraryLesson({ kind: 'verbs' }, 'flashcards')}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/20 text-xs font-medium text-purple-100 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                data-testid="lib-practice-verbs-btn"
                onClick={() => launchLibraryLesson({ kind: 'verbs' }, 'lesson')}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Iniciar lección ({savedVerbs.length})</span>
              </button>
            </div>
          </div>
          <div className="space-y-4">
            {savedVerbs.map((verb) => (
              <SavedVerbCard
                key={`${verb.id}-${activeTab}`}
                verb={verb}
                audioState={audioState}
                defaultExpanded={activeTab === 'verbs'}
                personalNote={db.notes[verb.id]}
                onRemove={(id) => onRemoveItem('verbs', id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Saved Rules — Full isolated fundamentals view (never bounces to all 20) */}
      {showSection('rules') && savedRules.length > 0 && (
        <section
          aria-labelledby="lib-rules-heading"
          data-testid="library-isolated-rules-section"
          className="space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 id="lib-rules-heading" className="font-display text-xl sm:text-2xl font-semibold text-purple-50">
                Reglas importantes ({savedRules.length})
              </h2>
              <p className="text-xs sm:text-sm text-purple-300/90 mt-0.5">
                Solo tus {savedRules.length}{' '}
                {savedRules.length === 1 ? 'regla guardada' : 'reglas guardadas'}, con estructura, explicación, ejemplos, excepciones y práctica aleatoria aislada.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="lib-rules-flashcards-btn"
                onClick={() => launchLibraryLesson({ kind: 'rules' }, 'flashcards')}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/20 text-xs font-medium text-purple-100 whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                data-testid="lib-practice-rules-btn"
                onClick={() => launchLibraryLesson({ kind: 'rules' }, 'lesson')}
                className="duo-tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Iniciar lección ({savedRules.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('reglas')}
                className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-xl bg-white/4 hover:bg-white/10 border border-purple-300/14 text-xs text-purple-300 hover:text-purple-100 whitespace-nowrap"
              >
                <span>Ver las {COMPARISON_RULES.length}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {savedRules.map((rule) => (
              <SavedRuleCard
                key={`${rule.id}-${activeTab}`}
                rule={rule}
                audioState={audioState}
                isCompleted={db.completedRuleIds.includes(rule.id)}
                defaultExpanded={activeTab === 'rules' || savedRules.length <= 6}
                personalNote={db.notes[rule.id]}
                onToggleCompleted={onToggleRuleCompleted}
                onRemove={(id) => onRemoveItem('rules', id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Study History */}
      {showSection('history') && db.studyHistory.length > 0 && (
        <section aria-labelledby="lib-history-heading">
          <h2 id="lib-history-heading" className="font-display text-xl font-semibold text-purple-50 mb-3">
            Historial reciente de estudio ({db.studyHistory.length})
          </h2>
          <GlassCard className="divide-y divide-purple-300/10">
            {db.studyHistory.slice(0, 15).map((ev) => (
              <div key={ev.id} className="p-3.5 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-purple-50 truncate">{ev.title}</p>
                  <p className="text-xs text-purple-300/85 truncate">{ev.detail}</p>
                </div>
                <span className="font-mono-tabular text-xs text-purple-300 shrink-0">
                  {new Date(ev.timestamp).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </GlassCard>
        </section>
      )}

      {activeTab === 'all' &&
        totalCount === 0 &&
        masteredWords.length === 0 &&
        db.collections.length === 0 &&
        noteEntries.length === 0 && (
          <GlassCard className="p-8 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-purple-50">
              Tu biblioteca está lista para empezar
            </h2>
            <p className="text-sm text-purple-200/85 max-w-lg mx-auto">
              Guarda favoritas, marca palabras pendientes o estudiadas, redacta notas personales o crea colecciones por tema.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenCategory('cocina')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-medium"
              >
                Explorar Cocina
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('verbos')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white/7 hover:bg-white/12 border border-purple-300/20 text-purple-100 text-sm font-medium"
              >
                Ver verbos esenciales
              </button>
            </div>
          </GlassCard>
        )}
    </div>
  );
}
