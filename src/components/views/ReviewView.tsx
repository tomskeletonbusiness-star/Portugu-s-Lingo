import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Play, RefreshCw, RotateCcw } from 'lucide-react';
import { THEMATIC_CATEGORIES } from '../../data/categories';
import {
  AppProgressDatabase,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  EvaluationQuestion,
  SectionId,
  VocabItem,
} from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import { QuestionOutcomeInput } from '../../utils/evaluationEngine';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import {
  ReviewContentType,
  ReviewDateFilter,
  ReviewFilters,
  ReviewMasteryFilter,
  ReviewSessionMode,
  buildSmartReviewPool,
  generateReviewEvaluationQuestions,
} from '../../utils/reviewEngine';
import { getReviewItemVisualKey } from '../../utils/practiceVisuals';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { EvaluationRunner } from '../EvaluationRunner';
import { GlassCard, SpeakButton } from '../GlassCard';
import { VisualIllustration } from '../VisualIllustration';

interface ReviewViewProps {
  db: AppProgressDatabase;
  audioState: AudioStatusSnapshot;
  isPhoneMode?: boolean;
  isCenteredDesktopPhoneFrame?: boolean;
  onLessonActiveChange?: (active: boolean) => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  onRecordAttempt: (params: {
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    scopeTitle: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    durationSeconds: number;
    outcomes: QuestionOutcomeInput[];
  }) => EvaluationAttempt;
  onInspectWord: (word: VocabItem) => void;
  onNavigateSection: (section: SectionId) => void;
}

const SESSION_MODE_OPTIONS: { id: ReviewSessionMode; label: string }[] = [
  { id: 'flashcards', label: 'Tarjetas interactivas' },
  { id: 'multiple_choice', label: 'Opción múltiple' },
  { id: 'manual', label: 'Escritura manual' },
  { id: 'audio', label: 'Solo audio (pt-BR)' },
  { id: 'drag_drop', label: 'Arrastrar y soltar' },
  { id: 'translation', label: 'Traducción' },
  { id: 'mixed', label: 'Práctica mixta' },
];

export function ReviewView({
  db,
  audioState,
  isPhoneMode = false,
  isCenteredDesktopPhoneFrame = false,
  onLessonActiveChange,
  onAudioCoachEvent,
  onRecordAttempt,
  onInspectWord,
  onNavigateSection,
}: ReviewViewProps) {
  const [filters, setFilters] = useState<ReviewFilters>({
    dateRange: 'all',
    categoryId: 'ALL',
    upToCategoryId: 'ALL',
    mastery: 'all',
    contentType: 'all',
  });
  const [sessionMode, setSessionMode] = useState<ReviewSessionMode>('flashcards');

  // Flashcards deck state
  const [flashcardActive, setFlashcardActive] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Evaluation-mode review session state
  const [evalSession, setEvalSession] = useState<{
    key: number;
    questions: EvaluationQuestion[];
    modality: EvaluationModality;
  } | null>(null);
  const reviewScrollYRef = useRef<number>(0);

  const pool = useMemo(() => buildSmartReviewPool(db, filters), [db, filters]);

  useEffect(() => {
    if (!flashcardActive || pool.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!getContinueKeyKind(e) || isModalDialogOpen()) return;
      const activeEl = document.activeElement ?? e.target;
      const isIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
        allowSelectors: ['[data-enter-continue="true"]'],
        allowDisabled: true,
      });
      if (isIgnored) return;
      e.preventDefault();
      if (!cardFlipped) {
        setCardFlipped(true);
      } else {
        setCardIndex((i) => (i + 1) % pool.length);
        setCardFlipped(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flashcardActive, cardFlipped, pool.length]);

  const restoreReviewScroll = () => {
    const targetY = reviewScrollYRef.current;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' });
      });
    });
  };

  const startSession = () => {
    if (pool.length === 0) return;
    reviewScrollYRef.current = window.scrollY;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (sessionMode === 'flashcards') {
      setCardIndex(0);
      setCardFlipped(false);
      setFlashcardActive(true);
      return;
    }

    const questions = generateReviewEvaluationQuestions(pool, sessionMode, 8);
    const modMap: Record<Exclude<ReviewSessionMode, 'flashcards'>, EvaluationModality> = {
      multiple_choice: 'B_multiple_choice',
      manual: 'A_manual',
      audio: 'G_audio',
      drag_drop: 'D_drag_drop',
      translation: 'I_translation',
      mixed: 'J_comprehensive',
    };
    setEvalSession({
      key: Date.now(),
      questions,
      modality: modMap[sessionMode],
    });
  };

  const isReviewLessonActive = Boolean(evalSession);
  useEffect(() => {
    onLessonActiveChange?.(isReviewLessonActive);
    return () => {
      onLessonActiveChange?.(false);
    };
  }, [isReviewLessonActive, onLessonActiveChange]);

  if (evalSession) {
    return (
      <EvaluationRunner
        key={evalSession.key}
        title="Repaso inteligente de lo estudiado"
        scopeType="review"
        scopeId={`review_${filters.categoryId}`}
        modality={evalSession.modality}
        difficulty="mixto"
        questions={evalSession.questions}
        audioState={audioState}
        audioSettings={db.library.audioSettings}
        wordProgress={db.wordProgress}
        failedQuestions={db.failedQuestions}
        masterySettings={db.library.masterySettings}
        isPhoneMode={isPhoneMode}
        isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
        exitLabel="Volver a Repaso de lo estudiado"
        onAudioCoachEvent={onAudioCoachEvent}
        onFinishAttempt={onRecordAttempt}
        onExit={() => {
          setEvalSession(null);
          restoreReviewScroll();
        }}
        onRestart={() => {
          if (sessionMode !== 'flashcards') {
            setEvalSession({
              key: Date.now(),
              questions: generateReviewEvaluationQuestions(pool, sessionMode, 8),
              modality: evalSession.modality,
            });
          }
        }}
      />
    );
  }

  if (flashcardActive && pool.length > 0) {
    const activeCard = pool[cardIndex % pool.length];
    return (
      <div className="space-y-6 animate-section-enter">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setFlashcardActive(false);
              restoreReviewScroll();
            }}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/10 border border-purple-300/18 text-sm font-medium text-purple-100"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver a filtros de repaso</span>
          </button>

          <span className="font-mono-tabular text-xs text-purple-200">
            Tarjeta {(cardIndex % pool.length) + 1} / {pool.length}
          </span>
        </div>

        <GlassCard className="p-7 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
          <div className="flex items-center justify-between text-xs text-purple-300">
            <span>{activeCard.contentType}</span>
            <span className="px-2.5 py-1 rounded-lg bg-white/6 border border-purple-300/18 text-purple-100">
              {activeCard.masteryBadge}
            </span>
          </div>

          <div className="py-4">
            <VisualIllustration
              visualKey={getReviewItemVisualKey(activeCard)}
              label={activeCard.titlePt}
              className="w-20 h-20 mx-auto mb-3"
            />
            <p className="font-display text-3xl sm:text-4xl font-semibold text-purple-50">
              {activeCard.titlePt}
            </p>
            <div className="mt-4 flex justify-center">
              <SpeakButton
                text={activeCard.titlePt}
                id={`flash_${activeCard.id}`}
                audioState={audioState}
                label="Escuchar en pt-BR"
              />
            </div>
          </div>

          {cardFlipped ? (
            <div className="p-5 rounded-2xl bg-purple-500/12 border border-purple-300/25 space-y-2 text-left">
              <p className="text-xs text-purple-300 font-medium">Significado y detalle</p>
              <p className="text-xl font-semibold text-purple-50">{activeCard.subtitleEs}</p>
              <p className="text-sm text-purple-200/90">{activeCard.detail}</p>
            </div>
          ) : (
            <button
              type="button"
              data-enter-continue="true"
              onClick={() => setCardFlipped(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/25 text-sm font-medium text-purple-50"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Mostrar significado y ejemplo</span>
              <span className="text-[11px] opacity-75 font-mono-tabular hidden sm:inline">
                (Enter / Espacio)
              </span>
            </button>
          )}

          <div className="pt-4 border-t border-purple-300/12 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + pool.length) % pool.length);
                setCardFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/6 hover:bg-white/12 text-sm text-purple-100"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              data-enter-continue="true"
              onClick={() => {
                setCardIndex((i) => (i + 1) % pool.length);
                setCardFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-sm font-semibold text-white"
            >
              <span>Siguiente tarjeta</span>
              <span className="text-[11px] opacity-80 font-mono-tabular hidden sm:inline">
                (Enter / Espacio)
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Repetición espaciada inteligente · Prioriza tus errores y consolida lo estudiado
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
          Repaso de lo estudiado
        </h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
          Reúne automáticamente palabras estudiadas, favoritas, errores de evaluaciones, gramática, reglas y verbos trabajados. Las palabras falladas aparecen primero.
        </p>
      </div>

      {/* Filters Panel */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="rev-date" className="block text-xs text-purple-300 mb-1.5">
              Por fecha
            </label>
            <select
              id="rev-date"
              value={filters.dateRange}
              onChange={(e) =>
                setFilters((f) => ({ ...f, dateRange: e.target.value as ReviewDateFilter }))
              }
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="all">Todo el historial</option>
              <option value="today">Hoy</option>
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
            </select>
          </div>

          <div>
            <label htmlFor="rev-cat" className="block text-xs text-purple-300 mb-1.5">
              Categoría específica
            </label>
            <select
              id="rev-cat"
              value={filters.categoryId}
              onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value }))}
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="ALL">Todas las categorías</option>
              {THEMATIC_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rev-cutoff" className="block text-xs text-purple-300 mb-1.5">
              Hasta qué unidad
            </label>
            <select
              id="rev-cutoff"
              value={filters.upToCategoryId}
              onChange={(e) => setFilters((f) => ({ ...f, upToCategoryId: e.target.value }))}
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="ALL">Sin límite de unidad</option>
              {THEMATIC_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  Hasta: {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rev-mastery" className="block text-xs text-purple-300 mb-1.5">
              Nivel de dominio
            </label>
            <select
              id="rev-mastery"
              value={filters.mastery}
              onChange={(e) =>
                setFilters((f) => ({ ...f, mastery: e.target.value as ReviewMasteryFilter }))
              }
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="all">Todo nivel</option>
              <option value="failed">Solo con errores</option>
              <option value="learning">En refuerzo / aprendizaje</option>
              <option value="mastered">Dominadas</option>
            </select>
          </div>

          <div>
            <label htmlFor="rev-type" className="block text-xs text-purple-300 mb-1.5">
              Tipo de contenido
            </label>
            <select
              id="rev-type"
              value={filters.contentType}
              onChange={(e) =>
                setFilters((f) => ({ ...f, contentType: e.target.value as ReviewContentType }))
              }
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="all">Todo el contenido</option>
              <option value="vocabulario">Vocabulario</option>
              <option value="errores">Errores de evaluación</option>
              <option value="verbos">Verbos</option>
              <option value="gramatica">Gramática</option>
              <option value="reglas">Reglas</option>
              <option value="expresiones">Expresiones</option>
            </select>
          </div>
        </div>

        {/* Session Mode & Start */}
        <div className="pt-4 border-t border-purple-300/12 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {SESSION_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSessionMode(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  sessionMode === opt.id
                    ? 'bg-purple-500/32 border-purple-300/45 text-purple-50'
                    : 'bg-white/5 border-purple-300/15 text-purple-200 hover:bg-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={pool.length === 0}
            onClick={startSession}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Iniciar repaso ({pool.length})</span>
          </button>
        </div>
      </GlassCard>

      {/* Review Queue Preview */}
      {pool.length === 0 ? (
        <GlassCard className="p-8 text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-purple-300 mx-auto" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-purple-50">
            No hay elementos para repasar con estos filtros
          </h2>
          <p className="text-sm text-purple-200/85 max-w-lg mx-auto">
            Marca palabras como estudiadas, guarda favoritas o realiza una evaluación para alimentar tu cola inteligente de repaso.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                setFilters({
                  dateRange: 'all',
                  categoryId: 'ALL',
                  upToCategoryId: 'ALL',
                  mastery: 'all',
                  contentType: 'all',
                })
              }
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/20 text-sm text-purple-100"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Limpiar filtros</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('categorias')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-sm font-medium text-white"
            >
              Explorar categorías
            </button>
          </div>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {pool.map((item) => {
            const badgeColor =
              item.masteryBadge === 'Fallada'
                ? 'bg-red-500/20 border-red-400/45 text-red-100'
                : item.masteryBadge === 'En refuerzo'
                  ? 'bg-orange-500/20 border-orange-400/45 text-orange-100'
                  : item.masteryBadge === 'Dominada'
                    ? 'bg-blue-500/20 border-blue-400/45 text-blue-100'
                    : 'bg-purple-500/20 border-purple-300/40 text-purple-100';

            return (
              <GlassCard key={item.id} interactive className="p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-purple-300/85 capitalize">
                      {item.contentType}
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-md border ${badgeColor}`}>
                      {item.masteryBadge}
                    </span>
                  </div>

                  {item.vocabItem ? (
                    <button
                      type="button"
                      onClick={() => onInspectWord(item.vocabItem!)}
                      className="text-left mt-2 flex items-start justify-between gap-3 w-full focus-visible:outline-2 focus-visible:outline-purple-400 rounded-lg"
                    >
                      <span className="min-w-0 flex-1 block">
                        <span className="text-lg font-semibold text-purple-50 block">{item.titlePt}</span>
                        <span className="text-sm text-purple-200 block">{item.subtitleEs}</span>
                      </span>
                      <VisualIllustration
                        visualKey={getReviewItemVisualKey(item)}
                        label={item.titlePt}
                        className="w-12 h-12 shrink-0"
                      />
                    </button>
                  ) : (
                    <div className="mt-2 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-semibold text-purple-50">{item.titlePt}</p>
                        <p className="text-sm text-purple-200">{item.subtitleEs}</p>
                      </div>
                      <VisualIllustration
                        visualKey={getReviewItemVisualKey(item)}
                        label={item.titlePt}
                        className="w-12 h-12 shrink-0"
                      />
                    </div>
                  )}
                  <p className="text-xs text-purple-300/85 mt-2 line-clamp-2">{item.detail}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-purple-300/10 flex items-center justify-between gap-2">
                  <SpeakButton
                    text={item.titlePt}
                    id={`rev_spk_${item.id}`}
                    audioState={audioState}
                    label="Escuchar"
                  />
                  <span className="font-mono-tabular text-xs text-purple-300/75">
                    Prioridad {item.priorityScore}
                  </span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
