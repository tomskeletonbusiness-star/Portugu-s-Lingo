import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_TOPICS } from '../../data/grammar';
import { AudioSettings } from '../../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import {
  getShortcutDigitLabel,
  resolveBankIndexFromDigitKey,
} from '../../utils/sentenceOrderState';
import { getGrammarVisualKey } from '../../utils/practiceVisuals';
import { computeSmartRepeatPlan } from '../../utils/smartAudio';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { GlassCard, SpeakButton } from '../GlassCard';
import { ProgressBar } from '../ProgressBar';
import { VisualIllustration } from '../VisualIllustration';

interface GrammarViewProps {
  audioState: AudioStatusSnapshot;
  audioSettings: AudioSettings;
  completedGrammarIds: string[];
  onToggleGrammarCompleted: (topicId: string, forceComplete?: boolean) => void;
  onStartEvaluation: () => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  initialTopicId?: string | null;
}

export function GrammarView({
  audioState,
  audioSettings,
  completedGrammarIds,
  onToggleGrammarCompleted,
  onStartEvaluation,
  onAudioCoachEvent,
  initialTopicId,
}: GrammarViewProps) {
  const [selectedId, setSelectedId] = useState<string>(initialTopicId || GRAMMAR_TOPICS[0].id);
  const [expandedAllIds, setExpandedAllIds] = useState<string[]>([
    initialTopicId || GRAMMAR_TOPICS[0].id,
  ]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const exerciseFailsRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (initialTopicId) {
      setSelectedId(initialTopicId);
      setExpandedAllIds((prev) =>
        prev.includes(initialTopicId) ? prev : [...prev, initialTopicId]
      );
    }
  }, [initialTopicId]);

  const selectedTopic = GRAMMAR_TOPICS.find((t) => t.id === selectedId) ?? GRAMMAR_TOPICS[0];
  const isCompleted = completedGrammarIds.includes(selectedTopic.id);
  const sectionPercent =
    GRAMMAR_TOPICS.length > 0
      ? Math.round((completedGrammarIds.length / GRAMMAR_TOPICS.length) * 100)
      : 0;

  const selectedIndex = GRAMMAR_TOPICS.findIndex((t) => t.id === selectedTopic.id);
  const nextTopic =
    selectedIndex >= 0 && selectedIndex + 1 < GRAMMAR_TOPICS.length
      ? GRAMMAR_TOPICS[selectedIndex + 1]
      : null;
  const isExerciseAnswered =
    Boolean(selectedTopic.exercise) && answers[selectedTopic.exercise!.id] !== undefined;

  const enterHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      enterHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleAdvanceNextTopic = () => {
    if (!nextTopic) return;
    audioEngine.stop();
    setSelectedId(nextTopic.id);
    setExpandedAllIds((prev) => (prev.includes(nextTopic.id) ? prev : [...prev, nextTopic.id]));
  };

  const handleSelectGrammarOption = (idx: number) => {
    const ex = selectedTopic.exercise;
    if (!ex) return;
    const isOk = idx === ex.correctIndex;
    setAnswers((prev) => ({
      ...prev,
      [ex.id]: idx,
    }));
    if (isOk) {
      onToggleGrammarCompleted(selectedTopic.id, true);
    }
    const spokenPt = selectedTopic.examples[0]?.pt;
    if (spokenPt) {
      const priorFails = exerciseFailsRef.current[ex.id] ?? 0;
      const plan = computeSmartRepeatPlan({
        verdict: isOk ? 'correct' : 'incorrect',
        autoSpeakEnabled: audioSettings.autoSpeakOnAnswer,
        smartModeEnabled: audioSettings.smartRepeatMode,
        priorHistoricalFailures: 0,
        priorSessionFailures: priorFails,
      });
      if (!isOk) {
        exerciseFailsRef.current[ex.id] = priorFails + 1;
      }
      onAudioCoachEvent?.({
        text: spokenPt,
        repeatCount: plan.shouldSpeak ? plan.repeatCount : 1,
        totalFailures: plan.totalFailures,
        badgeLabel: plan.badgeLabel,
      });
      if (plan.shouldSpeak) {
        void audioEngine.speakRepeated(spokenPt, {
          repeatCount: plan.repeatCount,
          id: `gram_ex_${ex.id}`,
          silentMissingVoice: true,
        });
      }
    }
  };

  enterHandlerRef.current = (e: KeyboardEvent) => {
    if (isModalDialogOpen()) return;
    const activeEl = document.activeElement ?? e.target;

    // Number-key selection for grammar application exercise
    if (
      selectedTopic.exercise &&
      !e.defaultPrevented &&
      !e.isComposing &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const inEditable =
        activeEl instanceof Element &&
        Boolean(
          activeEl.closest(
            'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable="true"]'
          )
        );
      if (!inEditable) {
        const optIdx = resolveBankIndexFromDigitKey(
          e.key,
          selectedTopic.exercise.options.length
        );
        if (optIdx !== null) {
          e.preventDefault();
          handleSelectGrammarOption(optIdx);
          return;
        }
      }
    }

    if (!isExerciseAnswered || !nextTopic || !getContinueKeyKind(e)) return;
    const isIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
      allowSelectors: ['[data-enter-continue="true"]', '[data-grammar-option="true"]'],
      allowDisabled: true,
    });
    if (isIgnored) return;
    e.preventDefault();
    handleAdvanceNextTopic();
  };

  const toggleExpanded = (id: string) => {
    setSelectedId(id);
    setExpandedAllIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6 animate-section-enter">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-purple-300 font-medium">
            Gramática progresiva · {GRAMMAR_TOPICS.length} temas fundamentales
          </p>
          <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
            Gramática del portugués brasileño
          </h1>
          <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
            Explicaciones claras en español, contrastes reales respecto al uso brasileño y autoevaluación con registro de avance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <ProgressBar
              percent={sectionPercent}
              size="sm"
              label="Progreso en Gramática"
              detail={`${completedGrammarIds.length}/${GRAMMAR_TOPICS.length}`}
            />
          </div>
          <button
            type="button"
            onClick={onStartEvaluation}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Evaluar Gramática</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Topic Index */}
        <GlassCard className="lg:col-span-4 p-3 max-h-[75vh] overflow-y-auto">
          <p className="text-xs text-purple-300 font-medium px-3 py-2">Índice de temas</p>
          <div className="space-y-1">
            {GRAMMAR_TOPICS.map((topic) => {
              const active = topic.id === selectedTopic.id;
              const done = completedGrammarIds.includes(topic.id);
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => toggleExpanded(topic.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-purple-500/24 text-purple-50 border border-purple-300/35'
                      : 'text-purple-200/85 hover:text-purple-50 hover:bg-white/6 border border-transparent'
                  }`}
                >
                  <span className="truncate flex items-center gap-1.5">
                    {done && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-blue-300 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-mono-tabular text-xs text-purple-300 mr-1">
                      {String(topic.order).padStart(2, '0')}.
                    </span>
                    <span className="truncate">{topic.title}</span>
                  </span>
                  {expandedAllIds.includes(topic.id) ? (
                    <ChevronUp className="w-4 h-4 shrink-0 text-purple-300" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 text-purple-300/70" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Active Grammar Lesson */}
        <div className="lg:col-span-8 space-y-5">
          <GlassCard className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-purple-300 font-medium">
                  Tema {selectedTopic.order} de {GRAMMAR_TOPICS.length} · {selectedTopic.ptTitle}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-purple-50 mt-1">
                  {selectedTopic.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onToggleGrammarCompleted(selectedTopic.id)}
                aria-pressed={isCompleted}
                className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                    : 'bg-white/6 border-purple-300/20 text-purple-100 hover:bg-white/12'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{isCompleted ? 'Tema completado' : 'Marcar como completado'}</span>
              </button>
            </div>

            <p className="text-sm text-purple-200 mt-2">{selectedTopic.summary}</p>

            <div className="mt-5 pt-5 border-t border-purple-300/14 space-y-4">
              <p className="text-base text-purple-50/95 leading-relaxed">
                {selectedTopic.explanation}
              </p>

              {selectedTopic.contrastEs && (
                <div className="p-4 rounded-xl bg-amber-400/10 border border-amber-300/25">
                  <p className="text-xs font-semibold text-amber-200">Contraste con el español</p>
                  <p className="text-sm text-amber-50/95 mt-1">{selectedTopic.contrastEs}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-purple-200 mb-2">Puntos clave</h3>
                <ul className="space-y-2">
                  {selectedTopic.keyPoints.map((pt, i) => (
                    <li
                      key={i}
                      className="text-sm text-purple-100/90 pl-3.5 border-l border-purple-300/30"
                    >
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Examples with audio */}
            <div className="mt-6 pt-5 border-t border-purple-300/14 space-y-3">
              <h3 className="text-sm font-semibold text-purple-200">Ejemplos naturales</h3>
              {selectedTopic.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-white/5 border border-purple-300/14 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-base font-medium text-purple-50">{ex.pt}</p>
                    <p className="text-sm text-purple-200/85 mt-0.5">{ex.es}</p>
                    {ex.note && <p className="text-xs text-purple-300 mt-1">{ex.note}</p>}
                  </div>
                  <SpeakButton
                    text={ex.pt}
                    id={`gram_${selectedTopic.id}_${i}`}
                    audioState={audioState}
                    compact
                  />
                </div>
              ))}
            </div>

            {/* Interactive Exercise with Blue / Red Feedback */}
            {selectedTopic.exercise && (
              <div
                className={`mt-6 p-5 rounded-2xl border transition-colors ${
                  answers[selectedTopic.exercise.id] === undefined
                    ? 'bg-white/3 border-purple-300/16'
                    : answers[selectedTopic.exercise.id] === selectedTopic.exercise.correctIndex
                      ? 'feedback-correct'
                      : 'feedback-incorrect'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-purple-300 font-medium">
                      Ejercicio de aplicación · Teclas 1–{selectedTopic.exercise.options.length} para elegir
                    </p>
                    <p className="text-base font-medium text-purple-50 mt-1">
                      {selectedTopic.exercise.prompt}
                    </p>
                  </div>
                  <div
                    className="p-1.5 rounded-xl bg-white/5 border border-purple-300/18 shrink-0"
                    data-testid="grammar-exercise-visual"
                  >
                    <VisualIllustration
                      visualKey={getGrammarVisualKey(selectedTopic.id)}
                      label={selectedTopic.title}
                      className="w-12 h-12 sm:w-14 sm:h-14"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
                  {selectedTopic.exercise.options.map((opt, idx) => {
                    const chosen = answers[selectedTopic.exercise!.id];
                    const isAnswered = chosen !== undefined;
                    const isChosen = chosen === idx;
                    const isCorrect = idx === selectedTopic.exercise!.correctIndex;
                    const shortcut = getShortcutDigitLabel(idx);

                    let btnStyle =
                      'bg-white/5 border-purple-300/18 text-purple-100 hover:bg-white/10';
                    if (isAnswered && isCorrect) {
                      btnStyle = 'bg-blue-500/25 border-blue-400/65 text-blue-50';
                    } else if (isAnswered && isChosen && !isCorrect) {
                      btnStyle = 'bg-red-500/25 border-red-400/65 text-red-100';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        data-grammar-option="true"
                        onClick={(e) => {
                          if (e.detail > 0) e.currentTarget.blur();
                          handleSelectGrammarOption(idx);
                        }}
                        className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-medium text-left transition-colors flex items-center gap-2 ${btnStyle}`}
                      >
                        {shortcut && (
                          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-black/30 text-[11px] font-mono-tabular text-purple-200 border border-purple-300/20 shrink-0">
                            {shortcut}
                          </span>
                        )}
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {answers[selectedTopic.exercise.id] !== undefined && (
                  <div className="mt-3 space-y-3">
                    <div className="p-3.5 rounded-xl bg-black/25 border border-purple-300/18 flex items-start gap-2.5">
                      {answers[selectedTopic.exercise.id] === selectedTopic.exercise.correctIndex ? (
                        <CheckCircle2
                          className="w-4 h-4 text-blue-300 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 text-red-300 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <p className="text-sm text-purple-100">
                        <span className="font-semibold">
                          {answers[selectedTopic.exercise.id] === selectedTopic.exercise.correctIndex
                            ? 'Correcto: '
                            : 'Incorrecto: '}
                        </span>
                        {selectedTopic.exercise.explanation}
                      </p>
                    </div>
                    {nextTopic && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          data-enter-continue="true"
                          onClick={handleAdvanceNextTopic}
                          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold transition-colors"
                        >
                          <span>Continuar: {nextTopic.title}</span>
                          <span className="text-[11px] opacity-80 font-mono-tabular hidden sm:inline">
                            (Enter / Espacio)
                          </span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
