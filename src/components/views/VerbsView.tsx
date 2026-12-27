import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  PenTool,
  XCircle,
} from 'lucide-react';
import { VERBS_DATA } from '../../data/verbs';
import { AnswerGradeResult, MasterySettings, UserLibraryState } from '../../types/learning';
import { gradeTextAnswer } from '../../utils/answerFeedback';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  resolveEnterAction,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import { getVerbVisualKey } from '../../utils/practiceVisuals';
import { normalizeSearchText } from '../../utils/search';
import { computeSmartRepeatPlan } from '../../utils/smartAudio';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { FavoriteButton, GlassCard, SpeakButton } from '../GlassCard';
import { ProgressBar } from '../ProgressBar';
import { VisualIllustration } from '../VisualIllustration';

interface VerbsViewProps {
  audioState: AudioStatusSnapshot;
  library: UserLibraryState;
  practicedVerbIds: string[];
  masterySettings: MasterySettings;
  onToggleSaveVerb: (verbId: string) => void;
  onMarkVerbPracticed: (verbId: string) => void;
  onStartEvaluation: () => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  initialVerbId?: string | null;
}

type VerbTabMode = 'estudiar' | 'comparar' | 'practicar';

export function VerbsView({
  audioState,
  library,
  practicedVerbIds,
  masterySettings,
  onToggleSaveVerb,
  onMarkVerbPracticed,
  onStartEvaluation,
  onAudioCoachEvent,
  initialVerbId,
}: VerbsViewProps) {
  const [tabMode, setTabMode] = useState<VerbTabMode>('estudiar');
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [regularityFilter, setRegularityFilter] = useState<'ALL' | 'regular' | 'irregular'>('ALL');
  const [selectedVerbId, setSelectedVerbId] = useState<string>(initialVerbId || 'fazer');
  const [compareVerbId, setCompareVerbId] = useState<string>('ter');

  // Quick conjugation practice state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizFeedback, setQuizFeedback] = useState<AnswerGradeResult | null>(null);
  const verbFailCountsRef = useRef<Record<string, number>>({});
  const quizInputRef = useRef<HTMLInputElement | null>(null);
  const enterHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      enterHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (initialVerbId) {
      setSelectedVerbId(initialVerbId);
    }
  }, [initialVerbId]);

  const filteredVerbs = useMemo(() => {
    const clean = normalizeSearchText(query);
    return VERBS_DATA.filter((v) => {
      if (groupFilter !== 'ALL' && !v.group.startsWith(groupFilter)) return false;
      if (regularityFilter !== 'ALL' && v.regularity !== regularityFilter) return false;
      if (!clean) return true;
      const hay = normalizeSearchText(
        `${v.infinitive} ${v.es} ${v.conjugations.presente.map((r) => r.form).join(' ')}`
      );
      return hay.includes(clean);
    });
  }, [query, groupFilter, regularityFilter]);

  const activeVerb =
    filteredVerbs.find((v) => v.id === selectedVerbId) ??
    VERBS_DATA.find((v) => v.id === selectedVerbId) ??
    filteredVerbs[0] ??
    VERBS_DATA[0];

  const secondVerb = VERBS_DATA.find((v) => v.id === compareVerbId) ?? VERBS_DATA[1];
  const isSaved = library.verbs.includes(activeVerb.id);
  const isPracticed = practicedVerbIds.includes(activeVerb.id);

  const verbsPercent =
    VERBS_DATA.length > 0 ? Math.round((practicedVerbIds.length / VERBS_DATA.length) * 100) : 0;

  // Conjugation drill prompt derived deterministically from activeVerb + quizIndex
  const drillTenses = [
    { key: 'presente' as const, label: 'Presente' },
    { key: 'preteritoPerfeito' as const, label: 'Pretérito perfeito' },
    { key: 'futuro' as const, label: 'Futuro do presente' },
  ];
  const currentTense = drillTenses[quizIndex % drillTenses.length];
  const tenseRows = activeVerb.conjugations[currentTense.key];
  const currentRow = tenseRows[quizIndex % tenseRows.length];

  const handleCheckConjugation = () => {
    const spokenPhrase = `${currentRow.pronoun.split('/')[0].trim()} ${currentRow.form}`;
    const graded = gradeTextAnswer({
      userInput: quizAnswer,
      correctAnswer: currentRow.form,
      acceptedAnswers: [spokenPhrase],
      explanation: `En ${currentTense.label}, "${currentRow.pronoun}" + "${activeVerb.infinitive}" se conjuga "${currentRow.form}".`,
      accentTolerance: masterySettings.accentToleranceInManual,
    });
    setQuizFeedback(graded);
    quizInputRef.current?.blur();
    if (graded.verdict === 'correct') {
      onMarkVerbPracticed(activeVerb.id);
    }

    const key = `${activeVerb.id}_${currentTense.key}_${currentRow.pronoun}`;
    const priorFails = verbFailCountsRef.current[key] ?? 0;
    const plan = computeSmartRepeatPlan({
      verdict: graded.verdict,
      autoSpeakEnabled: library.audioSettings.autoSpeakOnAnswer,
      smartModeEnabled: library.audioSettings.smartRepeatMode,
      priorHistoricalFailures: 0,
      priorSessionFailures: priorFails,
    });
    if (graded.verdict !== 'correct') {
      verbFailCountsRef.current[key] = priorFails + 1;
    }
    onAudioCoachEvent?.({
      text: spokenPhrase,
      repeatCount: plan.shouldSpeak ? plan.repeatCount : 1,
      totalFailures: plan.totalFailures,
      badgeLabel: plan.badgeLabel,
    });
    if (plan.shouldSpeak) {
      void audioEngine.speakRepeated(spokenPhrase, {
        repeatCount: plan.repeatCount,
        id: `verb_quiz_${key}`,
        silentMissingVoice: true,
      });
    }
  };

  const handleNextConjugation = (focusInput = false) => {
    audioEngine.stop();
    setQuizIndex((i) => i + 1);
    setQuizAnswer('');
    setQuizFeedback(null);
    if (focusInput) {
      requestAnimationFrame(() => {
        quizInputRef.current?.focus({ preventScroll: true });
      });
    }
  };

  enterHandlerRef.current = (e: KeyboardEvent) => {
    if (tabMode !== 'practicar') return;
    const keyKind = getContinueKeyKind(e);
    if (!keyKind) return;
    const activeEl = document.activeElement ?? e.target;
    const isTextInputFocused = Boolean(quizInputRef.current && activeEl === quizInputRef.current);
    const isTextInputEnabled = Boolean(quizInputRef.current && !quizInputRef.current.disabled);
    const allowSelectors = quizFeedback
      ? ['[data-enter-continue="true"]', '[data-check-action="true"]', '[data-verb-quiz-input="true"]']
      : ['[data-check-action="true"]'];
    const isTargetIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
      allowSelectors,
      allowDisabled: true,
    });
    const action = resolveEnterAction({
      keyKind,
      isModalOpen: isModalDialogOpen(),
      hasFeedback: Boolean(quizFeedback),
      isAnswerReady: quizAnswer.trim().length > 0,
      isTextInputFocused,
      isTextInputEnabled,
      isTargetIgnored,
    });
    if (action === 'check') {
      e.preventDefault();
      handleCheckConjugation();
    } else if (action === 'advance') {
      e.preventDefault();
      handleNextConjugation(true);
    }
  };

  return (
    <div className="space-y-6 animate-section-enter">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-purple-300 font-medium">
            Conjugación brasileña validada · {VERBS_DATA.length} verbos esenciales
          </p>
          <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
            Verbos y conjugaciones
          </h1>
          <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
            Consulta tablas completas, compara dos verbos lado a lado o practica conjugación escrita con corrección inmediata.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <ProgressBar
              percent={verbsPercent}
              size="sm"
              label="Verbos practicados"
              detail={`${practicedVerbIds.length}/${VERBS_DATA.length}`}
            />
          </div>
          <button
            type="button"
            onClick={onStartEvaluation}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Evaluar Verbos</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl glass-surface w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setTabMode('estudiar')}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            tabMode === 'estudiar'
              ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
              : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
          }`}
        >
          Tabla completa
        </button>
        <button
          type="button"
          onClick={() => setTabMode('comparar')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            tabMode === 'comparar'
              ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
              : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
          }`}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Comparar 2 verbos</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTabMode('practicar');
            setQuizFeedback(null);
            setQuizAnswer('');
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            tabMode === 'practicar'
              ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
              : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Práctica de conjugación</span>
        </button>
      </div>

      {/* Search & Filters */}
      <GlassCard className="p-4 sm:p-5">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="verb-search-input" className="block text-xs text-purple-300 mb-1.5">
              Buscar verbo
            </label>
            <input
              id="verb-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej. fazer, hacer, faço, ir..."
              className="w-full h-11 px-3.5 rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 placeholder:text-purple-300/60 focus:outline-none focus:border-purple-300/50"
            />
          </div>

          <div>
            <label htmlFor="verb-group-select" className="block text-xs text-purple-300 mb-1.5">
              Grupo verbal
            </label>
            <select
              id="verb-group-select"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todos los grupos</option>
              <option value="-ar">1.ª conjugación (-ar)</option>
              <option value="-er">2.ª conjugación (-er)</option>
              <option value="-ir">3.ª conjugación (-ir)</option>
              <option value="irregular">Irregular (-ôr)</option>
            </select>
          </div>

          <div>
            <label htmlFor="verb-reg-select" className="block text-xs text-purple-300 mb-1.5">
              Clasificación
            </label>
            <select
              id="verb-reg-select"
              value={regularityFilter}
              onChange={(e) =>
                setRegularityFilter(e.target.value as 'ALL' | 'regular' | 'irregular')
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Regulares e irregulares</option>
              <option value="regular">Regulares</option>
              <option value="irregular">Irregulares</option>
            </select>
          </div>
        </div>
      </GlassCard>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Verb Selector List */}
        <GlassCard className="lg:col-span-4 p-3 max-h-[72vh] overflow-y-auto">
          {filteredVerbs.length === 0 ? (
            <p className="p-4 text-sm text-purple-200/80">
              No hay verbos que coincidan con &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-1">
              {filteredVerbs.map((verb) => {
                const active = verb.id === activeVerb.id;
                const practiced = practicedVerbIds.includes(verb.id);
                return (
                  <button
                    key={verb.id}
                    type="button"
                    onClick={() => {
                      setSelectedVerbId(verb.id);
                      setQuizFeedback(null);
                      setQuizAnswer('');
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-colors flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-purple-500/24 text-purple-50 border border-purple-300/35'
                        : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-semibold flex items-center gap-1.5 truncate">
                        {practiced && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-blue-300 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {verb.infinitive}
                      </span>
                      <span className="text-xs text-purple-300/85 block truncate">{verb.es}</span>
                    </div>
                    <span className="text-xs font-mono-tabular text-purple-300 shrink-0">
                      {verb.group}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </GlassCard>

        {/* Main Right Panel */}
        <div className="lg:col-span-8 space-y-5">
          {tabMode === 'comparar' && (
            <GlassCard className="p-6 sm:p-7 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-purple-300 font-medium">Comparación directa</p>
                  <h2 className="font-display text-2xl font-semibold text-purple-50">
                    {activeVerb.infinitive} vs. {secondVerb.infinitive}
                  </h2>
                </div>
                <div className="sm:w-64">
                  <label htmlFor="compare-verb-select" className="block text-xs text-purple-300 mb-1">
                    Segundo verbo a comparar
                  </label>
                  <select
                    id="compare-verb-select"
                    value={secondVerb.id}
                    onChange={(e) => setCompareVerbId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
                  >
                    {VERBS_DATA.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.infinitive} ({v.es})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(['presente', 'preteritoPerfeito', 'futuro'] as const).map((tenseKey) => (
                <div key={tenseKey} className="p-4 rounded-xl bg-white/4 border border-purple-300/14">
                  <h3 className="text-sm font-semibold text-purple-200 mb-3 capitalize">
                    {tenseKey === 'presente'
                      ? 'Presente'
                      : tenseKey === 'preteritoPerfeito'
                        ? 'Pretérito perfeito'
                        : 'Futuro do presente'}
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-xs text-purple-300 pb-2 border-b border-purple-300/12">
                    <span className="min-w-0 truncate">Pronombre</span>
                    <span className="font-semibold text-purple-100 min-w-0 truncate">
                      {activeVerb.infinitive}
                    </span>
                    <span className="font-semibold text-purple-100 min-w-0 truncate">
                      {secondVerb.infinitive}
                    </span>
                  </div>
                  <div className="divide-y divide-purple-300/10 text-xs sm:text-sm">
                    {activeVerb.conjugations[tenseKey].map((row, idx) => (
                      <div key={row.pronoun} className="grid grid-cols-3 gap-2 py-2">
                        <span className="text-purple-300/85 min-w-0 break-words">
                          {row.pronoun}
                        </span>
                        <span className="font-semibold text-purple-50 min-w-0 break-words">
                          {row.form}
                        </span>
                        <span className="font-semibold text-purple-200 min-w-0 break-words">
                          {secondVerb.conjugations[tenseKey][idx]?.form ?? '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </GlassCard>
          )}

          {tabMode === 'practicar' && (
            <GlassCard
              className={`p-6 sm:p-7 transition-colors ${
                quizFeedback?.verdict === 'correct'
                  ? 'feedback-correct'
                  : quizFeedback?.verdict === 'partial'
                    ? 'feedback-partial'
                    : quizFeedback?.verdict === 'incorrect'
                      ? 'feedback-incorrect'
                      : 'border-purple-300/25'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-purple-300 font-medium">
                      Práctica de conjugación · Verbo {activeVerb.infinitive} ({activeVerb.es})
                    </p>
                    <span className="text-xs font-mono-tabular text-purple-300">
                      {currentTense.label}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-purple-50 mt-2">
                    Conjuga &ldquo;{activeVerb.infinitive}&rdquo; para{' '}
                    <span className="text-purple-300">{currentRow.pronoun}</span>
                  </h2>
                  <p className="text-sm text-purple-200/85 mt-1">
                    Tiempo: {currentTense.label} · Grupo {activeVerb.group} ({activeVerb.regularity})
                  </p>
                </div>
                <div
                  className="p-2 rounded-xl bg-white/5 border border-purple-300/18 shrink-0"
                  data-testid="verb-practice-visual"
                >
                  <VisualIllustration
                    visualKey={getVerbVisualKey(activeVerb.id)}
                    label={activeVerb.infinitive}
                    className="w-14 h-14 sm:w-16 sm:h-16"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <input
                  ref={quizInputRef}
                  data-verb-quiz-input="true"
                  type="text"
                  value={quizAnswer}
                  onChange={(e) => {
                    setQuizAnswer(e.target.value);
                    if (quizFeedback) setQuizFeedback(null);
                  }}
                  placeholder={`Forma para ${currentRow.pronoun}...`}
                  className="flex-1 h-12 px-4 rounded-xl bg-white/8 border border-purple-300/25 text-base text-purple-50 placeholder:text-purple-300/50 focus:outline-none focus:border-purple-300/60"
                />
                <button
                  type="button"
                  data-check-action="true"
                  disabled={!quizAnswer.trim()}
                  onClick={handleCheckConjugation}
                  className={`min-h-[48px] px-5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-45 ${
                    quizFeedback
                      ? 'bg-white/8 hover:bg-white/14 border border-purple-300/20 text-purple-100'
                      : 'bg-purple-500 hover:bg-purple-400 text-white'
                  }`}
                >
                  Comprobar
                </button>
              </div>

              {quizFeedback && (
                <div className="mt-4 p-4 rounded-xl bg-black/25 border border-purple-300/18 flex items-start gap-2.5 text-sm">
                  {quizFeedback.verdict === 'correct' && (
                    <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0 mt-0.5" />
                  )}
                  {quizFeedback.verdict === 'partial' && (
                    <AlertTriangle className="w-5 h-5 text-orange-300 shrink-0 mt-0.5" />
                  )}
                  {quizFeedback.verdict === 'incorrect' && (
                    <XCircle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold text-purple-50">
                      {quizFeedback.verdict === 'correct'
                        ? 'Correcto'
                        : quizFeedback.verdict === 'partial'
                          ? 'Parcialmente correcto'
                          : `Incorrecto — Respuesta: ${quizFeedback.correctAnswerDisplay}`}
                    </p>
                    {quizFeedback.partialHint && (
                      <p className="text-orange-100">{quizFeedback.partialHint}</p>
                    )}
                    <p className="text-purple-200">{quizFeedback.explanation}</p>
                  </div>
                </div>
              )}

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  data-enter-continue="true"
                  onClick={() => handleNextConjugation(true)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    quizFeedback
                      ? 'bg-purple-500 hover:bg-purple-400 text-white'
                      : 'bg-white/8 hover:bg-white/14 border border-purple-300/20 text-purple-100 font-medium'
                  }`}
                >
                  <span>Siguiente pronombre / tiempo</span>
                  {quizFeedback && (
                    <span className="text-[11px] opacity-80 font-mono-tabular hidden sm:inline">
                      (Enter / Espacio)
                    </span>
                  )}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </GlassCard>
          )}

          {tabMode === 'estudiar' && (
            <GlassCard className="p-6 sm:p-7" data-testid="verb-detail-card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="p-2 rounded-xl bg-white/5 border border-purple-300/18 shrink-0">
                    <VisualIllustration
                      visualKey={getVerbVisualKey(activeVerb.id)}
                      label={activeVerb.infinitive}
                      className="w-14 h-14 sm:w-16 sm:h-16"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-purple-300 font-medium">
                      Grupo {activeVerb.group} · Verbo {activeVerb.regularity} ·{' '}
                      {activeVerb.pronunciationTip}
                    </p>
                    <h2 className="font-display text-3xl font-semibold text-purple-50 mt-1">
                      {activeVerb.infinitive} — {activeVerb.es}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <SpeakButton
                    text={activeVerb.infinitive}
                    id={`verb_inf_${activeVerb.id}`}
                    audioState={audioState}
                    label="Pronunciar"
                  />
                  <button
                    type="button"
                    onClick={() => onMarkVerbPracticed(activeVerb.id)}
                    aria-pressed={isPracticed}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                      isPracticed
                        ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                        : 'bg-white/5 border-purple-300/18 text-purple-200 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPracticed ? 'Practicado' : 'Marcar practicado'}</span>
                  </button>
                  <FavoriteButton
                    saved={isSaved}
                    onToggle={() => onToggleSaveVerb(activeVerb.id)}
                    itemLabel={activeVerb.infinitive}
                  />
                </div>
              </div>

              <p className="text-sm sm:text-base text-purple-100/90 mt-4 leading-relaxed">
                {activeVerb.meaningNote}
              </p>

              <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-purple-300/12 text-sm">
                <div>
                  <span className="text-xs text-purple-300/80 block">Gerundio</span>
                  <span className="font-medium text-purple-50">{activeVerb.gerund}</span>
                </div>
                <div>
                  <span className="text-xs text-purple-300/80 block">Participio</span>
                  <span className="font-medium text-purple-50">{activeVerb.pastParticiple}</span>
                </div>
              </div>

              {/* Conjugation Tables */}
              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                {[
                  { title: 'Presente', rows: activeVerb.conjugations.presente },
                  {
                    title: 'Pretérito perfeito (Pasado)',
                    rows: activeVerb.conjugations.preteritoPerfeito,
                  },
                  {
                    title: 'Pretérito imperfeito',
                    rows: activeVerb.conjugations.preteritoImperfeito,
                  },
                  { title: 'Futuro do presente', rows: activeVerb.conjugations.futuro },
                ].map((block) => (
                  <div
                    key={block.title}
                    className="p-4 rounded-xl bg-white/4 border border-purple-300/14"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-purple-200">{block.title}</h3>
                      <SpeakButton
                        text={block.rows
                          .map((r) => `${r.pronoun.split('/')[0].trim()} ${r.form}`)
                          .join(', ')}
                        id={`verb_tense_${activeVerb.id}_${block.title}`}
                        audioState={audioState}
                        compact
                      />
                    </div>
                    <dl className="space-y-1.5 text-sm">
                      {block.rows.map((row) => (
                        <div
                          key={row.pronoun}
                          className="flex items-center justify-between gap-2 py-0.5 border-b border-purple-300/8 last:border-b-0"
                        >
                          <dt className="text-purple-300/85">{row.pronoun}</dt>
                          <dd className="font-semibold text-purple-50">{row.form}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              {/* Imperativo & Daily Examples */}
              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/4 border border-purple-300/14">
                  <h3 className="text-sm font-semibold text-purple-200 mb-2">Imperativo</h3>
                  <dl className="space-y-1.5 text-sm">
                    {activeVerb.conjugations.imperativo.map((row) => (
                      <div key={row.pronoun} className="flex items-center justify-between">
                        <dt className="text-purple-300/85">{row.pronoun}</dt>
                        <dd className="font-semibold text-purple-50">{row.form}!</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-300/20 space-y-3">
                  <h3 className="text-sm font-semibold text-purple-200">Ejemplos cotidianos</h3>
                  {activeVerb.examples.map((ex, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-purple-300">{ex.tense}</p>
                        <p className="text-sm font-medium text-purple-50">{ex.pt}</p>
                        <p className="text-xs text-purple-200/85">{ex.es}</p>
                      </div>
                      <SpeakButton
                        text={ex.pt}
                        id={`verb_ex_${activeVerb.id}_${idx}`}
                        audioState={audioState}
                        compact
                      />
                    </div>
                  ))}
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}
