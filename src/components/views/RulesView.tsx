import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, XCircle } from 'lucide-react';
import { COMPARISON_RULES } from '../../data/rules';
import { ComparisonRule, UserLibraryState } from '../../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import { computeSmartRepeatPlan } from '../../utils/smartAudio';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import {
  getShortcutDigitLabel,
  resolveBankIndexFromDigitKey,
} from '../../utils/sentenceOrderState';
import { getRuleVisualKey } from '../../utils/practiceVisuals';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { FavoriteButton, GlassCard, SpeakButton } from '../GlassCard';
import { ProgressBar } from '../ProgressBar';
import { VisualIllustration } from '../VisualIllustration';

interface RulesViewProps {
  audioState: AudioStatusSnapshot;
  library: UserLibraryState;
  completedRuleIds: string[];
  onToggleSaveRule: (ruleId: string) => void;
  onToggleRuleCompleted: (ruleId: string, forceComplete?: boolean) => void;
  onStartEvaluation: () => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  initialRuleId?: string | null;
}

const GROUP_TABS: { id: ComparisonRule['group'] | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'terminaciones', label: 'Terminaciones' },
  { id: 'cambios_frecuentes', label: 'Cambios frecuentes' },
  { id: 'contracciones', label: 'Contracciones' },
  { id: 'diferencias_genero', label: 'Diferencias de género' },
  { id: 'falsos_amigos', label: 'Falsos amigos' },
  { id: 'diferencias_verbales', label: 'Diferencias verbales' },
];

export function RulesView({
  audioState,
  library,
  completedRuleIds,
  onToggleSaveRule,
  onToggleRuleCompleted,
  onStartEvaluation,
  onAudioCoachEvent,
  initialRuleId,
}: RulesViewProps) {
  const [groupFilter, setGroupFilter] = useState<ComparisonRule['group'] | 'ALL'>('ALL');
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [activeRuleId, setActiveRuleId] = useState<string | null>(
    initialRuleId ?? COMPARISON_RULES[0]?.id ?? null
  );
  const exerciseFailsRef = useRef<Record<string, number>>({});
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keyHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (initialRuleId) {
      setGroupFilter('ALL');
      setCollapsedIds((prev) => prev.filter((id) => id !== initialRuleId));
      setActiveRuleId(initialRuleId);
    }
  }, [initialRuleId]);

  const visibleRules =
    groupFilter === 'ALL'
      ? COMPARISON_RULES
      : COMPARISON_RULES.filter((r) => r.group === groupFilter);

  const expandedRulesWithExercise = visibleRules.filter(
    (r) => !(collapsedIds.includes(r.id) && r.id !== initialRuleId) && Boolean(r.exercise)
  );
  const activeRule =
    expandedRulesWithExercise.find((r) => r.id === activeRuleId) ??
    expandedRulesWithExercise[0] ??
    null;

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setActiveRuleId(id);
  };

  const handleSelectRuleOption = (rule: ComparisonRule, idx: number) => {
    const ex = rule.exercise;
    if (!ex) return;
    setActiveRuleId(rule.id);
    const isOk = idx === ex.correctIndex;
    setAnswers((prev) => ({
      ...prev,
      [ex.id]: idx,
    }));
    if (isOk) {
      onToggleRuleCompleted(rule.id, true);
    }
    const spokenPt = rule.sentences[0]?.pt ?? rule.examples[0]?.pt;
    if (spokenPt) {
      const priorFails = exerciseFailsRef.current[ex.id] ?? 0;
      const plan = computeSmartRepeatPlan({
        verdict: isOk ? 'correct' : 'incorrect',
        autoSpeakEnabled: library.audioSettings.autoSpeakOnAnswer,
        smartModeEnabled: library.audioSettings.smartRepeatMode,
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
          id: `rule_ex_${ex.id}`,
          silentMissingVoice: true,
        });
      }
    }
  };

  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (!activeRule?.exercise || isModalDialogOpen()) return;
    const activeEl = document.activeElement ?? e.target;

    if (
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
        const optIdx = resolveBankIndexFromDigitKey(e.key, activeRule.exercise.options.length);
        if (optIdx !== null) {
          e.preventDefault();
          handleSelectRuleOption(activeRule, optIdx);
          return;
        }
      }
    }

    const isAnswered = answers[activeRule.exercise.id] !== undefined;
    if (isAnswered && getContinueKeyKind(e)) {
      const isIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
        allowSelectors: ['[data-rule-option="true"]', '[data-enter-continue="true"]'],
        allowDisabled: true,
      });
      if (isIgnored) return;
      const curIdx = expandedRulesWithExercise.findIndex((r) => r.id === activeRule.id);
      const nextRule =
        curIdx >= 0 && curIdx + 1 < expandedRulesWithExercise.length
          ? expandedRulesWithExercise[curIdx + 1]
          : null;
      if (nextRule) {
        e.preventDefault();
        setActiveRuleId(nextRule.id);
        document
          .querySelector(`[data-rule-card="${nextRule.id}"]`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const progressPercent =
    COMPARISON_RULES.length > 0
      ? Math.round((completedRuleIds.length / COMPARISON_RULES.length) * 100)
      : 0;

  return (
    <div className="space-y-6 animate-section-enter">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-purple-300 font-medium">
            Lingüística comparada · Español ↔ Português (BR)
          </p>
          <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
            Reglas español-portugués
          </h1>
          <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
            Comprende qué patrones son reglas productivas, práctica cada transformación con ejercicios rápidos y evalúa el bloque completo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <ProgressBar
              percent={progressPercent}
              size="sm"
              label="Reglas practicadas"
              detail={`${completedRuleIds.length}/${COMPARISON_RULES.length}`}
            />
          </div>
          <button
            type="button"
            onClick={onStartEvaluation}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Evaluar Reglas</span>
          </button>
        </div>
      </div>

      {/* Group Segmented Filter */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl glass-surface">
        {GROUP_TABS.map((tab) => {
          const active = groupFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGroupFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
                  : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visibleRules.map((rule) => {
          const isCollapsed = collapsedIds.includes(rule.id) && rule.id !== initialRuleId;
          const isSaved = library.rules.includes(rule.id);
          const isCompleted = completedRuleIds.includes(rule.id);
          const chosenIdx = rule.exercise ? answers[rule.exercise.id] : undefined;
          const isRight =
            rule.exercise && chosenIdx !== undefined && chosenIdx === rule.exercise.correctIndex;

          return (
            <GlassCard key={rule.id} data-rule-card={rule.id} className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-purple-300 font-medium">
                    {rule.groupTitle} · {rule.reliabilityLabel}
                    {isCompleted ? ' · Practicada' : ''}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-purple-50 mt-1">
                    {rule.title}
                  </h2>
                  <p className="font-mono-tabular text-sm text-purple-200 mt-1.5">{rule.pattern}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleRuleCompleted(rule.id)}
                    aria-pressed={isCompleted}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      isCompleted
                        ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                        : 'bg-white/5 border-purple-300/16 text-purple-200 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isCompleted ? 'Dominada' : 'Marcar practicada'}</span>
                  </button>
                  <FavoriteButton
                    saved={isSaved}
                    onToggle={() => onToggleSaveRule(rule.id)}
                    itemLabel={rule.title}
                  />
                  <button
                    type="button"
                    onClick={() => toggleCollapse(rule.id)}
                    aria-expanded={!isCollapsed}
                    aria-label={isCollapsed ? `Expandir ${rule.title}` : `Contraer ${rule.title}`}
                    className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-200 hover:bg-white/10"
                  >
                    {isCollapsed ? (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {!isCollapsed && (
                <div className="mt-5 pt-5 border-t border-purple-300/14 space-y-5">
                  <p className="text-sm sm:text-base text-purple-100/95 leading-relaxed">
                    {rule.explanation}
                  </p>

                  {/* Vocabulary transformation grid */}
                  <div>
                    <h3 className="text-xs font-semibold text-purple-300 mb-2.5">
                      Ejemplos de vocabulario
                    </h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {rule.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-white/4 border border-purple-300/14 flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-purple-200">
                              {ex.es} → <span className="text-purple-50 font-semibold">{ex.pt}</span>
                            </p>
                            {ex.note && (
                              <p className="text-xs text-purple-300/85 mt-1 leading-snug">
                                {ex.note}
                              </p>
                            )}
                          </div>
                          <SpeakButton
                            text={ex.pt}
                            id={`rule_ex_${rule.id}_${i}`}
                            audioState={audioState}
                            compact
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sentence examples */}
                  <div>
                    <h3 className="text-xs font-semibold text-purple-300 mb-2.5">
                      Oraciones en contexto
                    </h3>
                    <div className="grid md:grid-cols-2 gap-3">
                      {rule.sentences.map((sen, i) => (
                        <div
                          key={i}
                          className="p-4 rounded-xl bg-purple-500/10 border border-purple-300/20 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm sm:text-base font-medium text-purple-50">
                              {sen.pt}
                            </p>
                            <p className="text-xs sm:text-sm text-purple-200/85 mt-0.5">{sen.es}</p>
                          </div>
                          <SpeakButton
                            text={sen.pt}
                            id={`rule_sen_${rule.id}_${i}`}
                            audioState={audioState}
                            compact
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Exceptions */}
                  {rule.exceptions.length > 0 && (
                    <div className="p-4 rounded-xl bg-amber-400/10 border border-amber-300/22">
                      <h3 className="text-xs font-semibold text-amber-200 mb-1.5">
                        Excepciones y matices reales
                      </h3>
                      <ul className="space-y-1">
                        {rule.exceptions.map((exc, i) => (
                          <li key={i} className="text-sm text-amber-50/90 leading-relaxed">
                            {exc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Interactive Pattern Application Exercise */}
                  {rule.exercise && (
                    <div
                      className={`p-4 rounded-2xl border transition-colors ${
                        chosenIdx === undefined
                          ? 'bg-white/4 border-purple-300/16'
                          : isRight
                            ? 'feedback-correct'
                            : 'feedback-incorrect'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-purple-300 font-medium">
                            Practica esta regla · Teclas 1–{rule.exercise.options.length}
                            {activeRule?.id === rule.id ? ' (activa)' : ''}
                          </p>
                          <p className="text-sm sm:text-base font-medium text-purple-50 mt-1">
                            {rule.exercise.prompt}
                          </p>
                        </div>
                        <div
                          className="p-1.5 rounded-xl bg-white/5 border border-purple-300/18 shrink-0"
                          data-testid="rule-exercise-visual"
                        >
                          <VisualIllustration
                            visualKey={getRuleVisualKey(rule.id)}
                            label={rule.title}
                            className="w-12 h-12 sm:w-14 sm:h-14"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
                        {rule.exercise.options.map((opt, idx) => {
                          const answered = chosenIdx !== undefined;
                          const isChosen = chosenIdx === idx;
                          const isCorrect = idx === rule.exercise!.correctIndex;
                          const shortcut = getShortcutDigitLabel(idx);
                          let style =
                            'bg-white/5 border-purple-300/18 text-purple-100 hover:bg-white/10';
                          if (answered && isCorrect) {
                            style = 'bg-blue-500/25 border-blue-400/65 text-blue-50';
                          } else if (answered && isChosen && !isCorrect) {
                            style = 'bg-red-500/25 border-red-400/65 text-red-100';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              data-rule-option="true"
                              onClick={(e) => {
                                if (e.detail > 0) e.currentTarget.blur();
                                handleSelectRuleOption(rule, idx);
                              }}
                              className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-medium text-left transition-colors flex items-center gap-2 ${style}`}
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

                      {chosenIdx !== undefined && (
                        <div className="mt-3 p-3 rounded-xl bg-black/25 border border-purple-300/18 flex items-start gap-2 text-xs sm:text-sm text-purple-100">
                          {isRight ? (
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
                          <p>
                            <span className="font-semibold">
                              {isRight ? 'Correcto: ' : 'Incorrecto: '}
                            </span>
                            {rule.exercise.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
