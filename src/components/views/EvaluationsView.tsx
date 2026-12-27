import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, History, Play, XCircle } from 'lucide-react';
import { THEMATIC_CATEGORIES, getCategoryById } from '../../data/categories';
import {
  AppProgressDatabase,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  EvaluationQuestion,
  SectionId,
} from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import {
  EVALUATION_MODALITIES,
  QuestionOutcomeInput,
  generateEvaluationQuestions,
} from '../../utils/evaluationEngine';
import { AudioCoachFeedbackEvent } from '../AudioCoachDock';
import { EvaluationRunner } from '../EvaluationRunner';
import { GlassCard } from '../GlassCard';

export interface EvaluationReturnTarget {
  section: SectionId;
  selectedCategoryId: string | null;
  scrollY: number;
  exitLabel: string;
}

export interface EvaluationLaunchRequest {
  scopeType: 'category' | 'subcategory' | 'section';
  scopeId: string;
  modality?: EvaluationModality;
  nonce: number;
  returnTo?: EvaluationReturnTarget;
  customQuestions?: EvaluationQuestion[];
  customTitle?: string;
  nextStepLabel?: string;
  onContinueNextStep?: () => void;
}

interface EvaluationsViewProps {
  db: AppProgressDatabase;
  audioState: AudioStatusSnapshot;
  isPhoneMode?: boolean;
  isCenteredDesktopPhoneFrame?: boolean;
  initialLaunch?: EvaluationLaunchRequest | null;
  onReturnToOrigin?: (target: EvaluationReturnTarget) => void;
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
}

export function EvaluationsView({
  db,
  audioState,
  isPhoneMode = false,
  isCenteredDesktopPhoneFrame = false,
  initialLaunch,
  onReturnToOrigin,
  onLessonActiveChange,
  onAudioCoachEvent,
  onRecordAttempt,
}: EvaluationsViewProps) {
  const [scopeKind, setScopeKind] = useState<'category' | 'subcategory' | 'section'>('category');
  const [categoryId, setCategoryId] = useState<string>(THEMATIC_CATEGORIES[0].id);
  const [subCode, setSubCode] = useState<string>(THEMATIC_CATEGORIES[0].subsections[0]?.code ?? '');
  const [sectionScope, setSectionScope] = useState<'gramatica' | 'reglas' | 'verbos'>('gramatica');
  const [modality, setModality] = useState<EvaluationModality>('J_comprehensive');
  const [difficulty, setDifficulty] = useState<EvaluationDifficulty>('mixto');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const localScrollYRef = useRef<number>(0);

  const [activeSession, setActiveSession] = useState<{
    sessionKey: number;
    title: string;
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    questions: EvaluationQuestion[];
    returnTo?: EvaluationReturnTarget;
    nextStepLabel?: string;
    onContinueNextStep?: () => void;
  } | null>(null);

  const selectedCategory = useMemo(
    () => getCategoryById(categoryId) ?? THEMATIC_CATEGORIES[0],
    [categoryId]
  );

  // Sync subsection code when category changes
  useEffect(() => {
    if (!selectedCategory.subsections.some((s) => s.code === subCode)) {
      setSubCode(selectedCategory.subsections[0]?.code ?? '');
    }
  }, [selectedCategory, subCode]);

  const startEvaluationWithConfig = (cfg: {
    sType: 'category' | 'subcategory' | 'section';
    sId: string;
    mod: EvaluationModality;
    diff: EvaluationDifficulty;
    count: number;
    returnTo?: EvaluationReturnTarget;
    customQuestions?: EvaluationQuestion[];
    customTitle?: string;
    nextStepLabel?: string;
    onContinueNextStep?: () => void;
  }) => {
    if (!cfg.returnTo) {
      localScrollYRef.current = window.scrollY;
    }
    if (cfg.customQuestions && cfg.customQuestions.length > 0) {
      setActiveSession({
        sessionKey: Date.now(),
        title: cfg.customTitle ?? 'Paso de aprendizaje',
        scopeType: cfg.sType,
        scopeId: cfg.sId,
        modality: cfg.mod,
        difficulty: cfg.diff,
        questions: cfg.customQuestions,
        returnTo: cfg.returnTo,
        nextStepLabel: cfg.nextStepLabel,
        onContinueNextStep: cfg.onContinueNextStep,
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const generated = generateEvaluationQuestions({
      scopeType: cfg.sType,
      scopeId: cfg.sId,
      modality: cfg.mod,
      difficulty: cfg.diff,
      questionCount: cfg.count,
      wordProgress: db.wordProgress,
    });
    setActiveSession({
      sessionKey: Date.now(),
      title: generated.title,
      scopeType: cfg.sType,
      scopeId: cfg.sId,
      modality: cfg.mod,
      difficulty: cfg.diff,
      questions: generated.questions,
      returnTo: cfg.returnTo,
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Auto-launch when navigated from a Category, Subsection, Grammar, Rules, or Verbs button
  useEffect(() => {
    if (!initialLaunch) return;
    setScopeKind(initialLaunch.scopeType);
    if (initialLaunch.scopeType === 'category') {
      setCategoryId(initialLaunch.scopeId);
    } else if (initialLaunch.scopeType === 'subcategory') {
      const [cId, sCode] = initialLaunch.scopeId.split('::');
      if (cId) setCategoryId(cId);
      if (sCode) setSubCode(sCode);
    } else {
      if (
        initialLaunch.scopeId === 'gramatica' ||
        initialLaunch.scopeId === 'reglas' ||
        initialLaunch.scopeId === 'verbos'
      ) {
        setSectionScope(initialLaunch.scopeId);
      }
    }
    const nextMod = initialLaunch.modality ?? 'J_comprehensive';
    setModality(nextMod);
    startEvaluationWithConfig({
      sType: initialLaunch.scopeType,
      sId: initialLaunch.scopeId,
      mod: nextMod,
      diff: difficulty,
      count: questionCount,
      returnTo: initialLaunch.returnTo,
      customQuestions: initialLaunch.customQuestions,
      customTitle: initialLaunch.customTitle,
      nextStepLabel: initialLaunch.nextStepLabel,
      onContinueNextStep: initialLaunch.onContinueNextStep,
    });
  }, [initialLaunch?.nonce]);

  const handleExitActiveSession = () => {
    const returnTo = activeSession?.returnTo;
    setActiveSession(null);
    if (returnTo && onReturnToOrigin) {
      onReturnToOrigin(returnTo);
      return;
    }
    const restoreY = localScrollYRef.current;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'instant' });
      });
    });
  };

  const isSessionActive = Boolean(activeSession);
  useEffect(() => {
    onLessonActiveChange?.(isSessionActive);
    return () => {
      onLessonActiveChange?.(false);
    };
  }, [isSessionActive, onLessonActiveChange]);

  if (activeSession) {
    return (
      <EvaluationRunner
        key={activeSession.sessionKey}
        title={activeSession.title}
        scopeType={activeSession.scopeType}
        scopeId={activeSession.scopeId}
        modality={activeSession.modality}
        difficulty={activeSession.difficulty}
        questions={activeSession.questions}
        audioState={audioState}
        audioSettings={db.library.audioSettings}
        wordProgress={db.wordProgress}
        failedQuestions={db.failedQuestions}
        masterySettings={db.library.masterySettings}
        isPhoneMode={isPhoneMode}
        isCenteredDesktopPhoneFrame={isCenteredDesktopPhoneFrame}
        exitLabel={activeSession.returnTo?.exitLabel}
        nextStepLabel={activeSession.nextStepLabel}
        onContinueNextStep={activeSession.onContinueNextStep}
        onAudioCoachEvent={onAudioCoachEvent}
        onFinishAttempt={onRecordAttempt}
        onExit={handleExitActiveSession}
        onRestart={() =>
          startEvaluationWithConfig({
            sType: activeSession.scopeType as 'category' | 'subcategory' | 'section',
            sId: activeSession.scopeId,
            mod: activeSession.modality,
            diff: activeSession.difficulty,
            count: questionCount,
            returnTo: activeSession.returnTo,
          })
        }
      />
    );
  }

  const currentScopeId =
    scopeKind === 'category'
      ? categoryId
      : scopeKind === 'subcategory'
        ? `${categoryId}::${subCode}`
        : sectionScope;

  return (
    <div className="space-y-8 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Sistema completo de evaluación · 10 modalidades interactivas (A–J)
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">Evaluaciones</h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
          Evalúa cualquier categoría, subapartado o bloque gramatical. Tus aciertos actualizan tu dominio real y los errores se envían automáticamente al repaso inteligente.
        </p>
      </div>

      {/* Configuration Panel */}
      <GlassCard className="p-6 sm:p-7 space-y-6">
        <h2 className="font-display text-xl font-semibold text-purple-50">
          1. Elige qué evaluar
        </h2>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'category' as const, label: 'Categoría completa' },
            { id: 'subcategory' as const, label: 'Subapartado específico' },
            { id: 'section' as const, label: 'Sección (Gramática / Reglas / Verbos)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setScopeKind(opt.id)}
              className={`px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
                scopeKind === opt.id
                  ? 'bg-purple-500/32 border-purple-300/45 text-purple-50'
                  : 'bg-white/5 border-purple-300/15 text-purple-200 hover:bg-white/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {scopeKind !== 'section' ? (
            <div>
              <label htmlFor="eval-cat-select" className="block text-xs text-purple-300 mb-1.5">
                Categoría temática
              </label>
              <select
                id="eval-cat-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
              >
                {THEMATIC_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.ptName})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="eval-sec-select" className="block text-xs text-purple-300 mb-1.5">
                Sección del curso
              </label>
              <select
                id="eval-sec-select"
                value={sectionScope}
                onChange={(e) =>
                  setSectionScope(e.target.value as 'gramatica' | 'reglas' | 'verbos')
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
              >
                <option value="gramatica">Gramática</option>
                <option value="reglas">Reglas español-portugués</option>
                <option value="verbos">Verbos y conjugaciones</option>
              </select>
            </div>
          )}

          {scopeKind === 'subcategory' && (
            <div>
              <label htmlFor="eval-sub-select" className="block text-xs text-purple-300 mb-1.5">
                Subapartado
              </label>
              <select
                id="eval-sub-select"
                value={subCode}
                onChange={(e) => setSubCode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
              >
                {selectedCategory.subsections.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code}. {s.title} ({s.items.length})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="eval-diff-select" className="block text-xs text-purple-300 mb-1.5">
              Dificultad
            </label>
            <select
              id="eval-diff-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as EvaluationDifficulty)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value="mixto">Mixta (progresiva)</option>
              <option value="basico">Básica</option>
              <option value="intermedio">Intermedia</option>
            </select>
          </div>

          <div>
            <label htmlFor="eval-count-select" className="block text-xs text-purple-300 mb-1.5">
              Cantidad de preguntas
            </label>
            <select
              id="eval-count-select"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
            >
              <option value={4}>4 preguntas (rápida)</option>
              <option value={6}>6 preguntas</option>
              <option value={8}>8 preguntas</option>
              <option value={12}>12 preguntas (completa)</option>
              <option value={20}>20 preguntas (sesión larga)</option>
            </select>
          </div>
        </div>

        {/* Modality A-J Picker */}
        <div className="pt-2">
          <h2 className="font-display text-xl font-semibold text-purple-50 mb-3">
            2. Selecciona la modalidad (A–J)
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {EVALUATION_MODALITIES.map((mod) => {
              const selected = modality === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setModality(mod.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between ${
                    selected
                      ? 'bg-purple-500/28 border-purple-300/60 text-purple-50'
                      : 'bg-white/4 border-purple-300/14 text-purple-200 hover:bg-white/8 hover:border-purple-300/35'
                  }`}
                >
                  <div>
                    <span className="font-mono-tabular text-xs font-semibold text-purple-300">
                      Modalidad {mod.code}
                    </span>
                    <p className="text-sm font-semibold text-purple-50 mt-0.5">{mod.name}</p>
                  </div>
                  <p className="text-xs text-purple-200/80 mt-2 leading-snug">{mod.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-purple-300/12">
          <p className="text-xs text-purple-300">
            Criterio de aprobación actual: {db.library.masterySettings.passThresholdPercent}% ·
            Aciertos para dominio: {db.library.masterySettings.masteryCorrectStreak}
          </p>
          <button
            type="button"
            onClick={() =>
              startEvaluationWithConfig({
                sType: scopeKind,
                sId: currentScopeId,
                mod: modality,
                diff: difficulty,
                count: questionCount,
              })
            }
            className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold transition-colors"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Comenzar evaluación</span>
          </button>
        </div>
      </GlassCard>

      {/* Evaluation History */}
      <section aria-labelledby="eval-history-heading">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-purple-300" aria-hidden="true" />
          <h2 id="eval-history-heading" className="font-display text-2xl font-semibold text-purple-50">
            Historial de evaluaciones ({db.evaluationHistory.length})
          </h2>
        </div>

        {db.evaluationHistory.length === 0 ? (
          <GlassCard className="p-6 text-sm text-purple-200/85">
            Todavía no has completado ninguna evaluación. Cuando termines una, aparecerá aquí con su calificación, tiempo y desglose.
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {db.evaluationHistory.slice(0, 20).map((ev) => {
              const mod = EVALUATION_MODALITIES.find((m) => m.id === ev.modality);
              return (
                <GlassCard key={ev.id} className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {ev.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-orange-300 shrink-0" aria-hidden="true" />
                      )}
                      <p className="text-base font-semibold text-purple-50 truncate">
                        {ev.scopeTitle}
                      </p>
                    </div>
                    <p className="text-xs text-purple-300 mt-1">
                      Modalidad {mod?.code ?? ev.modality} ({mod?.name ?? ''}) ·{' '}
                      {new Date(ev.createdAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span className="text-blue-200">{ev.correctCount} correctas</span>
                    {ev.partialCount > 0 && (
                      <span className="text-orange-200">{ev.partialCount} parciales</span>
                    )}
                    {ev.incorrectCount > 0 && (
                      <span className="text-red-200">{ev.incorrectCount} errores</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-purple-300 font-mono-tabular">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {ev.durationSeconds}s
                    </span>
                    <span
                      className={`font-mono-tabular text-sm font-semibold px-3 py-1 rounded-lg border ${
                        ev.passed
                          ? 'bg-blue-500/20 border-blue-400/45 text-blue-100'
                          : 'bg-orange-500/20 border-orange-400/45 text-orange-100'
                      }`}
                    >
                      {ev.scorePercent}%
                    </span>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
