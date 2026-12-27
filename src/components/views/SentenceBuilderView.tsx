import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { THEMATIC_CATEGORIES } from '../../data/categories';
import { SENTENCE_TEMPLATES } from '../../data/phonetics';
import {
  AnswerGradeResult,
  AppProgressDatabase,
  AudioSettings,
  MasterySettings,
} from '../../types/learning';
import { gradeSentenceOrder } from '../../utils/answerFeedback';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  resolveEnterAction,
  shouldIgnoreGlobalEnterTarget,
} from '../../utils/keyboardContinue';
import {
  BUILDER_CONNECTORS,
  BUILDER_LOCATIONS,
  BUILDER_OBJECTS,
  BUILDER_SUBJECTS,
  BUILDER_VERBS,
  BuilderMode,
  BuilderSubjectId,
  buildSentence,
} from '../../utils/sentenceBuilder';
import {
  moveOrderedWord,
  toggleBankWordSelection,
} from '../../utils/sentenceOrderState';
import { computeSmartRepeatPlan } from '../../utils/smartAudio';
import { playAnswerOutcomeFeedback, playTapHaptic } from '../../utils/soundHaptics';
import { getSentenceObjectVisualKey } from '../../utils/practiceVisuals';
import { scrambleSentenceWordGlosses } from '../../utils/wordGloss';
import { collectWorkedWordIds } from '../../utils/workedSentences';
import {
  SentenceSessionLevel,
  buildCategorySentenceSession,
} from '../../utils/categorySentenceEngine';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { GlassCard, RepeatAudioButton, SpeakButton } from '../GlassCard';
import { OrderedSentenceBuilder } from '../OrderedSentenceBuilder';
import { SentenceSpeechPrompt } from '../SentenceSpeechPrompt';
import { VisualIllustration } from '../VisualIllustration';

interface SentenceBuilderViewProps {
  db: AppProgressDatabase;
  audioState: AudioStatusSnapshot;
  audioSettings: AudioSettings;
  masterySettings: MasterySettings;
  isPhoneMode?: boolean;
  initialCategoryId?: string | null;
  initialTab?: 'constructor' | 'practica';
  launchNonce?: number;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
}

const MODE_OPTIONS: { id: BuilderMode; label: string }[] = [
  { id: 'afirmativa', label: 'Afirmativa' },
  { id: 'negativa', label: 'Negativa (não)' },
  { id: 'pregunta', label: 'Pregunta (?)' },
  { id: 'pasado', label: 'Pasado' },
  { id: 'futuro', label: 'Futuro (ir + inf.)' },
];

export function SentenceBuilderView({
  db,
  audioState,
  audioSettings,
  masterySettings: _masterySettings,
  isPhoneMode = false,
  initialCategoryId = null,
  initialTab,
  launchNonce,
  onAudioCoachEvent,
}: SentenceBuilderViewProps) {
  const [activeTab, setActiveTab] = useState<'constructor' | 'practica'>(
    initialTab ?? (initialCategoryId ? 'practica' : 'constructor')
  );
  const [selectedSessionCategory, setSelectedSessionCategory] = useState<string>(
    initialCategoryId ?? 'ALL_WORKED'
  );
  const [sessionLevel, setSessionLevel] = useState<SentenceSessionLevel>('mixto');
  const [sessionSize, setSessionSize] = useState<number>(20);
  const [showTemplates, setShowTemplates] = useState<boolean>(false);

  // Constructor state
  const [subjectId, setSubjectId] = useState<BuilderSubjectId>('eu');
  const [mode, setMode] = useState<BuilderMode>('afirmativa');
  const [verbId, setVerbId] = useState<string>('cozinhar');
  const [objectId, setObjectId] = useState<string>('arroz');
  const [locationId, setLocationId] = useState<string>('cozinha');
  const [connectorId, setConnectorId] = useState<string>('none');

  // Signature changes when worked words set or priority changes so new worked words appear automatically
  const workedSignature = useMemo(() => {
    const ids = Array.from(collectWorkedWordIds(db)).sort();
    const failCount = db.failedQuestions.filter((f) => !f.resolved).length;
    return `${ids.join(',')}#${failCount}`;
  }, [db]);

  const [drillSetNonce, setDrillSetNonce] = useState(0);
  const sessionResult = useMemo(
    () =>
      buildCategorySentenceSession({
        db,
        categoryId: selectedSessionCategory,
        level: sessionLevel,
        count: sessionSize,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [workedSignature, selectedSessionCategory, sessionLevel, sessionSize, drillSetNonce]
  );

  // Practice state (assisted ordered puzzle only — manual raw chat mode discarded)
  const [drillIdx, setDrillIdx] = useState(0);
  const [scrambleNonce, setScrambleNonce] = useState(0);
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [practiceFeedback, setPracticeFeedback] = useState<AnswerGradeResult | null>(null);
  const drillFailsRef = useRef<Record<string, number>>({});
  const enterHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  // Sync direct launch from CategoriesView ("Oraciones (20+)")
  useEffect(() => {
    if (!launchNonce) return;
    if (initialCategoryId) {
      setSelectedSessionCategory(initialCategoryId);
      setSessionSize(20);
    }
    setActiveTab(initialTab ?? 'practica');
    setDrillIdx(0);
    setOrderedIndices([]);
    setPracticeFeedback(null);
    setScrambleNonce((n) => n + 1);
    setDrillSetNonce((n) => n + 1);
  }, [launchNonce, initialCategoryId, initialTab]);

  useEffect(() => {
    setDrillIdx(0);
    setOrderedIndices([]);
    setPracticeFeedback(null);
    setScrambleNonce((n) => n + 1);
  }, [workedSignature, selectedSessionCategory, sessionLevel, sessionSize]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      enterHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeVerb = useMemo(
    () => BUILDER_VERBS.find((v) => v.id === verbId) ?? BUILDER_VERBS[0],
    [verbId]
  );

  const compatibleObjects = useMemo(
    () => BUILDER_OBJECTS.filter((o) => activeVerb.allowedObjects.includes(o.id)),
    [activeVerb]
  );

  const handleVerbChange = (nextVerbId: string) => {
    setVerbId(nextVerbId);
    const nextVerb = BUILDER_VERBS.find((v) => v.id === nextVerbId);
    if (nextVerb && !nextVerb.allowedObjects.includes(objectId)) {
      setObjectId(nextVerb.allowedObjects[0]);
    }
  };

  const result = useMemo(
    () =>
      buildSentence({
        subjectId,
        mode,
        verbId,
        objectId,
        locationId,
        connectorId,
      }),
    [subjectId, mode, verbId, objectId, locationId, connectorId]
  );

  const drills = sessionResult.drills;
  const safeDrillIdx = drills.length > 0 ? drillIdx % drills.length : 0;
  const currentDrill = drills[safeDrillIdx];

  const scrambledTokenObjects = useMemo(
    () => scrambleSentenceWordGlosses(currentDrill.ptTarget),
    // Re-scramble cleanly with Web Crypto whenever drill or reset nonce changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentDrill.id, currentDrill.ptTarget, scrambleNonce]
  );

  const orderedChips = useMemo(
    () =>
      orderedIndices
        .map((idx) => scrambledTokenObjects[idx]?.word)
        .filter((w): w is string => Boolean(w)),
    [orderedIndices, scrambledTokenObjects]
  );

  const resetDrill = (nextIdx = safeDrillIdx) => {
    audioEngine.stop();
    setDrillIdx(drills.length > 0 ? nextIdx % drills.length : 0);
    setOrderedIndices([]);
    setPracticeFeedback(null);
    setScrambleNonce((n) => n + 1);
  };

  const handleReshuffleDrills = () => {
    audioEngine.stop();
    setDrillSetNonce((n) => n + 1);
    setDrillIdx(0);
    setOrderedIndices([]);
    setPracticeFeedback(null);
    setScrambleNonce((n) => n + 1);
  };

  const handleCheckPractice = () => {
    const graded = gradeSentenceOrder(
      orderedChips,
      currentDrill.ptTarget,
      currentDrill.grammarTip
    );

    setPracticeFeedback(graded);
    playAnswerOutcomeFeedback(graded.verdict);

    const priorFails = drillFailsRef.current[currentDrill.id] ?? 0;
    const plan = computeSmartRepeatPlan({
      verdict: graded.verdict,
      autoSpeakEnabled: audioSettings.autoSpeakOnAnswer,
      smartModeEnabled: audioSettings.smartRepeatMode,
      priorHistoricalFailures: 0,
      priorSessionFailures: priorFails,
    });
    if (graded.verdict !== 'correct') {
      drillFailsRef.current[currentDrill.id] = priorFails + 1;
    }
    onAudioCoachEvent?.({
      text: currentDrill.ptTarget,
      repeatCount: plan.shouldSpeak ? plan.repeatCount : 1,
      totalFailures: plan.totalFailures,
      badgeLabel: plan.badgeLabel,
    });
    if (plan.shouldSpeak) {
      void audioEngine.speakRepeated(currentDrill.ptTarget, {
        repeatCount: plan.repeatCount,
        id: `sb_ans_${currentDrill.id}`,
        silentMissingVoice: true,
      });
    }
  };

  const isPracticeReady = orderedChips.length > 0;

  enterHandlerRef.current = (e: KeyboardEvent) => {
    if (activeTab !== 'practica') return;
    const keyKind = getContinueKeyKind(e);
    if (!keyKind) return;
    const activeEl = document.activeElement ?? e.target;
    const allowSelectors = practiceFeedback
      ? ['[data-enter-continue="true"]', '[data-check-action="true"]']
      : ['[data-check-action="true"]'];
    const isTargetIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
      allowSelectors,
      allowDisabled: true,
    });
    const action = resolveEnterAction({
      keyKind,
      isModalOpen: isModalDialogOpen(),
      hasFeedback: Boolean(practiceFeedback),
      isAnswerReady: isPracticeReady,
      isTextInputFocused: false,
      isTextInputEnabled: false,
      isTargetIgnored,
    });
    if (action === 'check') {
      e.preventDefault();
      handleCheckPractice();
    } else if (action === 'advance') {
      e.preventDefault();
      resetDrill((safeDrillIdx + 1) % drills.length);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-section-enter min-w-0 max-w-full">
      <div className="min-w-0">
        {!isPhoneMode && (
          <p className="text-xs text-purple-300 font-medium">
            Sintaxis práctica · De las piezas a la oración natural
          </p>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-purple-50 mt-0.5">
          Construcción de oraciones
        </h1>
        {!isPhoneMode && (
          <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
            Combina piezas gramaticales en el constructor guiado o arma oraciones reales usando las palabras que ya has trabajado.
          </p>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl glass-surface w-full sm:w-fit max-w-full">
        <button
          type="button"
          onClick={() => {
            playTapHaptic();
            setActiveTab('constructor');
          }}
          className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            activeTab === 'constructor'
              ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
              : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
          }`}
        >
          Constructor guiado
        </button>
        <button
          type="button"
          onClick={() => {
            playTapHaptic();
            setActiveTab('practica');
          }}
          className={`flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
            activeTab === 'practica'
              ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
              : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
          }`}
        >
          Práctica de oraciones
        </button>
      </div>

      {activeTab === 'constructor' ? (
        <GlassCard className="p-4 sm:p-7 border-purple-300/25 overflow-hidden">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-purple-50 mb-4 sm:mb-5">
            Constructor interactivo
          </h2>

          {/* Mode Tabs */}
          <div className="mb-5 sm:mb-6">
            <p className="text-xs text-purple-300 font-medium mb-2">1. Tipo de oración</p>
            <div className="flex flex-wrap gap-1.5">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    mode === opt.id
                      ? 'bg-purple-500/32 text-purple-50 border border-purple-300/45'
                      : 'bg-white/5 text-purple-200 hover:text-purple-50 hover:bg-white/10 border border-purple-300/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selectors Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
            <div className="min-w-0">
              <label htmlFor="sb-subject" className="block text-xs text-purple-300 mb-1.5">
                2. Sujeto
              </label>
              <select
                id="sb-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as BuilderSubjectId)}
                className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {BUILDER_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.pt} ({s.es})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="sb-verb" className="block text-xs text-purple-300 mb-1.5">
                3. Verbo
              </label>
              <select
                id="sb-verb"
                value={verbId}
                onChange={(e) => handleVerbChange(e.target.value)}
                className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {BUILDER_VERBS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.infinitive} ({v.esInfinitive})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="sb-object" className="block text-xs text-purple-300 mb-1.5">
                4. Complemento
              </label>
              <select
                id="sb-object"
                value={objectId}
                onChange={(e) => setObjectId(e.target.value)}
                className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {compatibleObjects.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.pt} ({o.es})
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="sb-location" className="block text-xs text-purple-300 mb-1.5">
                5. Lugar (opcional)
              </label>
              <select
                id="sb-location"
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {BUILDER_LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id === 'none' ? 'Sin lugar' : l.esPhrase}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="sb-connector" className="block text-xs text-purple-300 mb-1.5">
                6. Conector (opcional)
              </label>
              <select
                id="sb-connector"
                value={connectorId}
                onChange={(e) => setConnectorId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
              >
                {BUILDER_CONNECTORS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id === 'none' ? 'Sin conector' : c.es}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Constructed Sentence Output */}
          <div
            className="mt-6 p-4 sm:p-6 rounded-2xl bg-purple-500/12 border border-purple-300/30 min-w-0 max-w-full overflow-hidden"
            data-testid="constructed-sentence-output"
          >
            <div className="flex items-start justify-between gap-3 sm:gap-4 min-w-0">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-purple-300 font-medium">
                  Oración construida en portugués brasileño
                </p>
                <p className="font-display text-xl sm:text-3xl font-semibold text-purple-50 mt-2 break-words">
                  {result.ptSentence}
                </p>
                <p className="text-sm sm:text-base text-purple-200 mt-1.5 break-words">
                  {result.esTranslation}
                </p>
              </div>
              <div
                className="p-2 rounded-2xl bg-white/6 border border-purple-300/18 shrink-0"
                data-testid="sb-constructor-visual"
              >
                <VisualIllustration
                  visualKey={getSentenceObjectVisualKey(objectId, verbId)}
                  label={result.ptSentence}
                  className="w-14 h-14 sm:w-20 sm:h-20"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <SpeakButton
                text={result.ptSentence}
                id="sentence_builder_output"
                audioState={audioState}
                label="Escuchar oración"
              />
              <RepeatAudioButton text={result.ptSentence} id="sentence_builder_output" />
            </div>

            <div className="mt-5 pt-4 border-t border-purple-300/16 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {result.tokens.map((tok, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/5 border border-purple-300/12 min-w-0"
                >
                  <p className="text-xs text-purple-300/85 break-words">{tok.label}</p>
                  <p className="text-sm font-semibold text-purple-50 mt-0.5 break-words">
                    {tok.text}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-sm text-purple-100/90 mt-4 leading-relaxed break-words">
              <span className="font-semibold text-purple-200">Explicación gramatical: </span>
              {result.grammarExplanation}
            </p>
          </div>
        </GlassCard>
      ) : (
        <GlassCard
          className={`p-3.5 sm:p-5 transition-colors overflow-hidden min-w-0 max-w-full ${
            practiceFeedback?.verdict === 'correct'
              ? 'feedback-correct'
              : practiceFeedback?.verdict === 'partial'
                ? 'feedback-partial'
                : practiceFeedback?.verdict === 'incorrect'
                  ? 'feedback-incorrect'
                  : 'border-purple-300/25'
          }`}
        >
          <div className="space-y-3 min-w-0">
            {/* Compact session controls: Category + Level + Session size */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2 min-w-0">
              <div className="min-w-0">
                <label htmlFor="sb-category-select" className="sr-only">
                  Categoría de la sesión
                </label>
                <select
                  id="sb-category-select"
                  data-testid="sb-category-select"
                  value={selectedSessionCategory}
                  onChange={(e) => {
                    playTapHaptic();
                    setSelectedSessionCategory(e.target.value);
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
                >
                  <option value="ALL_WORKED">Palabras trabajadas (general)</option>
                  {THEMATIC_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.ptName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 min-w-0">
                <div className="flex-1 sm:flex-initial min-w-0">
                  <label htmlFor="sb-level-select" className="sr-only">
                    Nivel de dificultad
                  </label>
                  <select
                    id="sb-level-select"
                    data-testid="sb-level-select"
                    value={sessionLevel}
                    onChange={(e) => {
                      playTapHaptic();
                      setSessionLevel(e.target.value as SentenceSessionLevel);
                    }}
                    className="w-full h-10 px-3 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
                  >
                    <option value="mixto">Nivel: Mixto</option>
                    <option value="basico">Nivel: Básico</option>
                    <option value="intermedio">Nivel: Intermedio</option>
                  </select>
                </div>

                <div className="w-[104px] sm:w-[116px] shrink-0">
                  <label htmlFor="sb-count-select" className="sr-only">
                    Cantidad de oraciones
                  </label>
                  <select
                    id="sb-count-select"
                    data-testid="sb-count-select"
                    value={sessionSize}
                    onChange={(e) => {
                      playTapHaptic();
                      setSessionSize(Number(e.target.value));
                    }}
                    className="w-full h-10 px-2.5 rounded-xl bg-[#180F30] border border-purple-300/22 text-xs sm:text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
                  >
                    <option value={12}>12 frases</option>
                    <option value={20}>20 frases</option>
                    <option value={30}>30 frases</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-purple-300 font-medium break-words" data-testid="sb-session-counter">
                  Práctica activa ({safeDrillIdx + 1} de {drills.length})
                  {selectedSessionCategory !== 'ALL_WORKED' ? ` · ${sessionResult.categoryName}` : ''}
                  {currentDrill.priorityBucket === 'reinforce' ? ' · Para reforzar' : ''}
                  {currentDrill.newWordLabels.length > 0 && (
                    <span className="text-purple-100">
                      {' '}
                      · {currentDrill.newWordLabels.length}{' '}
                      {currentDrill.newWordLabels.length === 1 ? 'palabra nueva' : 'palabras nuevas'}
                    </span>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  handleReshuffleDrills();
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/18 text-xs font-medium text-purple-100 shrink-0"
                title="Mezclar nuevas oraciones aleatorias"
                data-testid="sb-reshuffle-drills"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isPhoneMode ? 'Mezclar' : 'Nuevas oraciones'}</span>
              </button>
            </div>

            {!isPhoneMode &&
              selectedSessionCategory === 'ALL_WORKED' &&
              !currentDrill.isFromWorkedWord && (
                <p className="text-[11px] text-purple-300/80 break-words">
                  {sessionResult.workedCount} palabras trabajadas aún — elige una categoría arriba para practicar 20+ oraciones temáticas desde hoy.
                </p>
              )}

            <SentenceSpeechPrompt
              heading="Traduce esta oración"
              sentence={currentDrill.esPrompt}
              audioState={audioState}
              isPhoneMode={isPhoneMode}
            />
          </div>

          <div className="mt-4 min-w-0 max-w-full">
            <OrderedSentenceBuilder
              tokens={scrambledTokenObjects}
              orderedIndices={orderedIndices}
              isPhoneMode={isPhoneMode}
              bankTestId="sentence-order-word-bank"
              orderedTestId="sentence-order-placed-area"
              onToggleBankIndex={(bankIdx) => {
                setOrderedIndices((prev) =>
                  toggleBankWordSelection(prev, bankIdx, scrambledTokenObjects.length)
                );
                if (practiceFeedback) setPracticeFeedback(null);
              }}
              onMovePosition={(fromPos, toPos) => {
                setOrderedIndices((prev) => moveOrderedWord(prev, fromPos, toPos));
                if (practiceFeedback) setPracticeFeedback(null);
              }}
            />
          </div>

          {practiceFeedback && (
            <div className="mt-4 p-3.5 rounded-xl bg-black/25 border border-purple-300/18 flex items-start gap-2.5 text-sm min-w-0">
              {practiceFeedback.verdict === 'correct' && (
                <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0 mt-0.5" />
              )}
              {practiceFeedback.verdict === 'partial' && (
                <AlertTriangle className="w-5 h-5 text-orange-300 shrink-0 mt-0.5" />
              )}
              {practiceFeedback.verdict === 'incorrect' && (
                <XCircle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 min-w-0">
                <p className="font-semibold text-purple-50 break-words">
                  {practiceFeedback.verdict === 'correct'
                    ? 'Correcto'
                    : practiceFeedback.verdict === 'partial'
                      ? 'Parcialmente correcto'
                      : `Incorrecto — Modelo correcto: ${practiceFeedback.correctAnswerDisplay}`}
                </p>
                {practiceFeedback.partialHint && (
                  <p className="text-orange-100 break-words">{practiceFeedback.partialHint}</p>
                )}
                <p className="text-purple-200 break-words">{practiceFeedback.explanation}</p>
                {((currentDrill.isFromWorkedWord && currentDrill.sourceWordLabel) ||
                  currentDrill.newWordLabels.length > 0) && (
                  <p className="text-xs text-purple-300 break-words pt-1 border-t border-purple-300/12">
                    {currentDrill.isFromWorkedWord && currentDrill.sourceWordLabel && (
                      <span>Vocabulario visto: {currentDrill.sourceWordLabel}</span>
                    )}
                    {currentDrill.isFromWorkedWord &&
                      currentDrill.sourceWordLabel &&
                      currentDrill.newWordLabels.length > 0 && <span> · </span>}
                    {currentDrill.newWordLabels.length > 0 && (
                      <span>
                        Palabras nuevas: {currentDrill.newWordLabels.slice(0, 3).join(', ')}
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  resetDrill(safeDrillIdx);
                }}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/18 text-xs font-medium text-purple-100"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reiniciar</span>
              </button>
              <SpeakButton
                text={currentDrill.ptTarget}
                id={`sb_drill_${currentDrill.id}`}
                audioState={audioState}
                label={isPhoneMode ? 'Escuchar' : 'Escuchar modelo'}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                data-check-action="true"
                disabled={orderedChips.length === 0}
                onClick={handleCheckPractice}
                className={`duo-tactile-btn flex-1 sm:flex-initial min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-45 ${
                  practiceFeedback
                    ? 'bg-white/8 hover:bg-white/14 border border-purple-300/20 border-b-purple-300/35 text-purple-100'
                    : 'bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 text-white'
                }`}
              >
                Comprobar oración
              </button>
              <button
                type="button"
                data-enter-continue="true"
                onClick={() => {
                  playTapHaptic();
                  resetDrill((safeDrillIdx + 1) % drills.length);
                }}
                className={`duo-tactile-btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                  practiceFeedback
                    ? 'bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 text-white'
                    : 'bg-white/8 hover:bg-white/14 border border-purple-300/20 border-b-purple-300/35 text-purple-100 font-medium'
                }`}
              >
                <span>Siguiente oración</span>
                {practiceFeedback && !isPhoneMode && (
                  <span className="text-[11px] opacity-80 font-mono-tabular hidden sm:inline">
                    (Enter / Espacio)
                  </span>
                )}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Structural Formulas Reference — collapsible so practice stays distraction-free */}
      <section aria-labelledby="sentence-templates-heading" className="min-w-0">
        <button
          type="button"
          data-testid="sb-toggle-templates"
          aria-expanded={showTemplates}
          onClick={() => {
            playTapHaptic();
            setShowTemplates((v) => !v);
          }}
          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl glass-surface hover:bg-white/8 border border-purple-300/20 text-left transition-colors"
        >
          <div className="min-w-0">
            <h2
              id="sentence-templates-heading"
              className="font-display text-base sm:text-xl font-semibold text-purple-50"
            >
              Estructuras esenciales de referencia ({SENTENCE_TEMPLATES.length})
            </h2>
            <p className="text-xs text-purple-300/85 mt-0.5">
              {showTemplates
                ? 'Toca para ocultar las fórmulas gramaticales'
                : 'Toca para consultar fórmulas y ejemplos de referencia'}
            </p>
          </div>
          {showTemplates ? (
            <ChevronUp className="w-5 h-5 text-purple-200 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-purple-200 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showTemplates && (
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {SENTENCE_TEMPLATES.map((tpl) => (
              <GlassCard key={tpl.id} interactive className="p-4 sm:p-5 flex flex-col justify-between min-w-0">
                <div className="min-w-0">
                  <p className="text-xs text-purple-300 font-medium">{tpl.category}</p>
                  <h3 className="text-lg font-semibold text-purple-50 mt-1 break-words">{tpl.title}</h3>
                  <p className="font-mono-tabular text-xs text-purple-200 mt-2 break-words">{tpl.formula}</p>
                  <div className="mt-3 p-3.5 rounded-xl bg-white/5 border border-purple-300/12">
                    <p className="text-base font-medium text-purple-50 break-words">{tpl.pt}</p>
                    <p className="text-sm text-purple-200/85 mt-0.5 break-words">{tpl.es}</p>
                  </div>
                  <p className="text-xs text-purple-200/85 mt-3 leading-relaxed break-words">{tpl.breakdown}</p>
                </div>
                <div className="mt-4">
                  <SpeakButton
                    text={tpl.pt}
                    id={`tpl_${tpl.id}`}
                    audioState={audioState}
                    label="Escuchar ejemplo"
                  />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
