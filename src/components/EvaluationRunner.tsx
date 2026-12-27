import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { getVocabItemById } from '../data/categories';
import { FalseFriendSpotlight, findFalseFriendForQuestion } from '../data/falseFriends';
import {
  AnswerGradeResult,
  AudioSettings,
  EvaluationAttempt,
  EvaluationDifficulty,
  EvaluationModality,
  EvaluationQuestion,
  FailedQuestionEntry,
  MasterySettings,
  WordLearningRecord,
} from '../types/learning';
import { gradePairingCounts, gradeSentenceOrder, gradeTextAnswer } from '../utils/answerFeedback';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';
import { EVALUATION_MODALITIES, QuestionOutcomeInput } from '../utils/evaluationEngine';
import {
  getContinueKeyKind,
  isModalDialogOpen,
  resolveEnterAction,
  shouldIgnoreGlobalEnterTarget,
} from '../utils/keyboardContinue';
import {
  getShortcutDigitLabel,
  moveOrderedWord,
  resolveBankIndexFromDigitKey,
  toggleBankWordSelection,
} from '../utils/sentenceOrderState';
import {
  computeSmartRepeatPlan,
  getHistoricalFailureCount,
  resolveQuestionPortugueseAudio,
} from '../utils/smartAudio';
import {
  buildSentenceWordGlosses,
  getPortugueseWordGloss,
} from '../utils/wordGloss';
import { shuffleDeranged } from '../utils/random';
import {
  playAnswerOutcomeFeedback,
  playSoundHaptic,
  playTapHaptic,
} from '../utils/soundHaptics';
import { AudioCoachFeedbackEvent } from './AudioCoachDock';
import { GlassCard, SpeakButton } from './GlassCard';
import { OrderedSentenceBuilder } from './OrderedSentenceBuilder';
import { ProgressBar } from './ProgressBar';
import { SentenceSpeechPrompt } from './SentenceSpeechPrompt';
import { SpeakingExercisePanel } from './SpeakingExercisePanel';
import { PronunciationEvaluationResult } from '../utils/pronunciationMatcher';
import { VisualIllustration } from './VisualIllustration';

interface EvaluationRunnerProps {
  title: string;
  scopeType: EvaluationAttempt['scopeType'];
  scopeId: string;
  modality: EvaluationModality;
  difficulty: EvaluationDifficulty;
  questions: EvaluationQuestion[];
  audioState: AudioStatusSnapshot;
  audioSettings: AudioSettings;
  wordProgress: Record<string, WordLearningRecord>;
  failedQuestions: FailedQuestionEntry[];
  masterySettings: MasterySettings;
  isPhoneMode?: boolean;
  isCenteredDesktopPhoneFrame?: boolean;
  exitLabel?: string;
  nextStepLabel?: string;
  onContinueNextStep?: () => void;
  onAudioCoachEvent?: (event: AudioCoachFeedbackEvent) => void;
  onFinishAttempt: (params: {
    scopeType: EvaluationAttempt['scopeType'];
    scopeId: string;
    scopeTitle: string;
    modality: EvaluationModality;
    difficulty: EvaluationDifficulty;
    durationSeconds: number;
    outcomes: QuestionOutcomeInput[];
  }) => EvaluationAttempt;
  onExit: () => void;
  onRestart: () => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function EvaluationRunner({
  title,
  scopeType,
  scopeId,
  modality,
  difficulty,
  questions,
  audioState,
  audioSettings,
  wordProgress,
  failedQuestions,
  masterySettings,
  isPhoneMode = false,
  isCenteredDesktopPhoneFrame = false,
  exitLabel,
  nextStepLabel,
  onContinueNextStep,
  onAudioCoachEvent,
  onFinishAttempt,
  onExit,
  onRestart,
}: EvaluationRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<QuestionOutcomeInput[]>([]);
  const [comboStreak, setComboStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finishedAttempt, setFinishedAttempt] = useState<EvaluationAttempt | null>(null);

  // Per-question answer states
  const [textInput, setTextInput] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [orderedSlotIndices, setOrderedSlotIndices] = useState<number[]>([]);
  const [pairAssignments, setPairAssignments] = useState<Record<string, string>>({});
  const [selectedChipPt, setSelectedChipPt] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerGradeResult | null>(null);
  const [speakingResult, setSpeakingResult] = useState<PronunciationEvaluationResult | null>(null);
  const [lastSubmittedText, setLastSubmittedText] = useState('');
  const [showClozeGloss, setShowClozeGloss] = useState(false);
  const [answerAudioMeta, setAnswerAudioMeta] = useState<AudioCoachFeedbackEvent | null>(null);
  const [viewportRect, setViewportRect] = useState<{ height: number; offsetTop: number } | null>(
    null
  );
  const sessionFailCountsRef = useRef<Record<string, number>>({});
  const seenFalseFriendsRef = useRef<Set<string>>(new Set());
  const [dismissedTrapId, setDismissedTrapId] = useState<string | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);
  const enterHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  const currentQuestion = questions[currentIndex];
  const activeTrap: FalseFriendSpotlight | null = useMemo(() => {
    const found = findFalseFriendForQuestion(currentQuestion, seenFalseFriendsRef.current);
    if (!found || found.id === dismissedTrapId) return null;
    return found;
  }, [currentQuestion, dismissedTrapId]);

  const dismissActiveTrap = () => {
    if (!activeTrap) return;
    playTapHaptic();
    seenFalseFriendsRef.current.add(activeTrap.id);
    setDismissedTrapId(activeTrap.id);
  };

  // Track visualViewport height & offsetTop so phone soft keyboard never shifts controls off-screen
  useEffect(() => {
    if (!isPhoneMode || finishedAttempt || typeof window === 'undefined') {
      setViewportRect(null);
      return;
    }
    const updateRect = () => {
      const vv = window.visualViewport;
      if (vv) {
        setViewportRect({
          height: Math.round(vv.height),
          offsetTop: Math.max(0, Math.round(vv.offsetTop)),
        });
      } else {
        setViewportRect({ height: window.innerHeight, offsetTop: 0 });
      }
    };
    updateRect();
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updateRect);
    vv?.addEventListener('scroll', updateRect);
    window.addEventListener('resize', updateRect);
    return () => {
      vv?.removeEventListener('resize', updateRect);
      vv?.removeEventListener('scroll', updateRect);
      window.removeEventListener('resize', updateRect);
    };
  }, [isPhoneMode, finishedAttempt]);

  // Timer tick while active
  useEffect(() => {
    if (finishedAttempt) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finishedAttempt]);

  // Reset per-question interaction state on question change
  useEffect(() => {
    if (!currentQuestion) return;
    setTextInput('');
    setSelectedOption('');
    setOrderedSlotIndices([]);
    setPairAssignments({});
    setSelectedChipPt(null);
    setFeedback(null);
    setSpeakingResult(null);
    setLastSubmittedText('');
    setShowClozeGloss(false);
    setAnswerAudioMeta(null);
    setDismissedTrapId(null);
  }, [currentIndex, currentQuestion?.id]);

  // Auto-focus manual text input on desktop; on phones let user tap smoothly without layout jump
  useEffect(() => {
    if (isPhoneMode || finishedAttempt || feedback || !currentQuestion) return;
    const usesTextInput =
      currentQuestion.modality === 'A_manual' ||
      currentQuestion.modality === 'C_fill_blank' ||
      (currentQuestion.modality === 'I_translation' &&
        (!currentQuestion.scrambledWords || currentQuestion.scrambledWords.length === 0));
    if (usesTextInput) {
      requestAnimationFrame(() => {
        textInputRef.current?.focus({ preventScroll: true });
      });
    }
  }, [isPhoneMode, currentIndex, currentQuestion?.id, feedback, finishedAttempt]);

  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      enterHandlerRef.current(e);
    };
    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, []);

  // Word-by-word gloss for Cloze sentence (excluding blank placeholder)
  const clozeGlossTokens = useMemo(() => {
    if (!currentQuestion?.blankSentencePt) return [];
    return buildSentenceWordGlosses(currentQuestion.blankSentencePt).filter(
      (t) => !t.word.includes('_')
    );
  }, [currentQuestion?.blankSentencePt]);

  // Genuine random derangement for PT chips so Drag/Drop and Matching never repeat fixed positions
  const availablePtChips = useMemo(() => {
    if (!currentQuestion?.pairs) return [];
    const pts = currentQuestion.pairs.map((p) => p.pt);
    return shuffleDeranged(pts, (pt) => pt);
  }, [currentQuestion]);

  const usesAssistedSentencePuzzle = Boolean(
    currentQuestion &&
      (currentQuestion.modality === 'H_sentence_order' ||
        (currentQuestion.modality === 'I_translation' &&
          currentQuestion.scrambledWords &&
          currentQuestion.scrambledWords.length > 0))
  );

  const sentenceBankTokens = useMemo(() => {
    if (!currentQuestion?.scrambledWords) return [];
    const isSpanishTarget =
      currentQuestion.modality === 'I_translation' &&
      currentQuestion.prompt.toLowerCase().includes('español');
    return currentQuestion.scrambledWords.map((word) => ({
      word,
      gloss: isSpanishTarget ? '' : getPortugueseWordGloss(word),
    }));
  }, [currentQuestion?.scrambledWords, currentQuestion?.modality, currentQuestion?.prompt]);

  const orderedTokens = useMemo(
    () =>
      orderedSlotIndices
        .map((idx) => sentenceBankTokens[idx]?.word)
        .filter((w): w is string => Boolean(w)),
    [orderedSlotIndices, sentenceBankTokens]
  );

  if (questions.length === 0) {
    enterHandlerRef.current = () => {};
    return (
      <GlassCard className="p-8 text-center space-y-4">
        <p className="text-base text-purple-100">
          No hay suficientes elementos disponibles para esta combinación de evaluación.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 text-white text-sm font-medium"
        >
          Volver al selector
        </button>
      </GlassCard>
    );
  }

  // Results View
  if (finishedAttempt) {
    enterHandlerRef.current = (e: KeyboardEvent) => {
      const keyKind = getContinueKeyKind(e);
      if (!keyKind) return;
      const activeEl = document.activeElement ?? e.target;
      const isIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
        allowSelectors: ['[data-enter-continue="true"]'],
        allowDisabled: true,
      });
      const action = resolveEnterAction({
        keyKind,
        isModalOpen: isModalDialogOpen(),
        isFinished: true,
        hasFeedback: false,
        isAnswerReady: false,
        isTargetIgnored: isIgnored,
      });
      if (action === 'exit') {
        e.preventDefault();
        onExit();
      }
    };
    const recommendations: string[] = [];
    if (!finishedAttempt.passed) {
      recommendations.push(
        `Tu puntuación (${finishedAttempt.scorePercent}%) quedó por debajo del umbral configurado (${masterySettings.passThresholdPercent}%). Usa "Repaso de lo estudiado" filtrando por falladas.`
      );
    } else {
      recommendations.push(
        `Superaste el criterio de aprobación (${masterySettings.passThresholdPercent}%). Puedes avanzar a otra modalidad o subir la dificultad.`
      );
    }
    if (finishedAttempt.partialCount > 0) {
      recommendations.push(
        `Tuviste ${finishedAttempt.partialCount} respuesta(s) parcialmente correcta(s): revisa tildes nasales (ã, õ), artículos (o/a) y orden de palabras.`
      );
    }
    if (finishedAttempt.reinforceWordIds.length > 0) {
      recommendations.push(
        `Las ${finishedAttempt.reinforceWordIds.length} palabra(s) con error o acierto parcial quedaron marcadas automáticamente para aparecer más seguido en el repaso.`
      );
    }

    return (
      <div className="space-y-6 animate-section-enter" data-testid="evaluation-results-card">
        <GlassCard className="p-6 sm:p-8 border-purple-300/25">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-purple-300 font-medium">
                Resultado de evaluación · {finishedAttempt.scopeTitle}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-purple-50 mt-1">
                {finishedAttempt.scorePercent}% —{' '}
                {finishedAttempt.passed ? 'Evaluación aprobada' : 'En proceso de refuerzo'}
              </h2>
            </div>
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold ${
                finishedAttempt.passed
                  ? 'bg-blue-500/20 border-blue-400/50 text-blue-100'
                  : 'bg-orange-500/20 border-orange-400/50 text-orange-100'
              }`}
            >
              {finishedAttempt.passed ? (
                <CheckCircle2 className="w-4 h-4 text-blue-300" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-orange-300" aria-hidden="true" />
              )}
              <span>{finishedAttempt.passed ? 'Aprobado' : 'Reforzar'}</span>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="p-4 rounded-xl bg-blue-500/12 border border-blue-400/30">
              <p className="text-xs text-blue-200">Correctas</p>
              <p className="font-mono-tabular text-2xl font-semibold text-blue-100 mt-1">
                {finishedAttempt.correctCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-orange-500/12 border border-orange-400/30">
              <p className="text-xs text-orange-200">Parciales</p>
              <p className="font-mono-tabular text-2xl font-semibold text-orange-100 mt-1">
                {finishedAttempt.partialCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-red-500/12 border border-red-400/30">
              <p className="text-xs text-red-200">Incorrectas</p>
              <p className="font-mono-tabular text-2xl font-semibold text-red-100 mt-1">
                {finishedAttempt.incorrectCount}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-purple-300/16">
              <p className="text-xs text-purple-300">Tiempo invertido</p>
              <p className="font-mono-tabular text-2xl font-semibold text-purple-50 mt-1">
                {formatDuration(finishedAttempt.durationSeconds)}
              </p>
            </div>
          </div>

          {/* Mastered & Reinforce Words */}
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 rounded-xl bg-white/4 border border-purple-300/14">
              <h3 className="text-sm font-semibold text-purple-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-300" aria-hidden="true" />
                <span>Palabras dominadas ({finishedAttempt.masteredWordIds.length})</span>
              </h3>
              {finishedAttempt.masteredWordIds.length === 0 ? (
                <p className="text-xs text-purple-300/80 mt-2">
                  Sigue acumulando aciertos consecutivos ({masterySettings.masteryCorrectStreak} necesarios) para marcar palabras como dominadas.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {finishedAttempt.masteredWordIds.map((id) => {
                    const item = getVocabItemById(id);
                    return (
                      <li
                        key={id}
                        className="px-2.5 py-1 rounded-lg bg-blue-500/18 border border-blue-400/35 text-xs text-blue-100"
                      >
                        {item ? `${item.pt} (${item.es})` : id}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="p-4 rounded-xl bg-white/4 border border-purple-300/14">
              <h3 className="text-sm font-semibold text-purple-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-orange-300" aria-hidden="true" />
                <span>Palabras a reforzar ({finishedAttempt.reinforceWordIds.length})</span>
              </h3>
              {finishedAttempt.reinforceWordIds.length === 0 ? (
                <p className="text-xs text-purple-300/80 mt-2">
                  No quedaron palabras pendientes de refuerzo en esta evaluación.
                </p>
              ) : (
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {finishedAttempt.reinforceWordIds.map((id) => {
                    const item = getVocabItemById(id);
                    return (
                      <li
                        key={id}
                        className="px-2.5 py-1 rounded-lg bg-orange-500/18 border border-orange-400/35 text-xs text-orange-100"
                      >
                        {item ? `${item.pt} (${item.es})` : id}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Recommendations */}
          <div className="mt-5 p-4 rounded-xl bg-purple-500/10 border border-purple-300/20 space-y-2">
            <h3 className="text-sm font-semibold text-purple-100">Recomendaciones de estudio</h3>
            <ul className="space-y-1.5 text-sm text-purple-200/90">
              {recommendations.map((rec, i) => (
                <li key={i}>{rec}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            {onContinueNextStep && (
              <button
                type="button"
                data-enter-continue="true"
                data-testid="lesson-next-node-btn"
                onClick={() => {
                  playTapHaptic();
                  onContinueNextStep();
                }}
                className="duo-tactile-btn inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 border border-purple-200/40 border-b-purple-800 text-white text-sm font-bold transition-colors"
              >
                <span className="truncate max-w-[260px]">
                  {nextStepLabel ?? 'Siguiente paso en la ruta'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                onContinueNextStep
                  ? 'bg-white/8 hover:bg-white/14 border border-purple-300/20 text-purple-100'
                  : 'bg-purple-500 hover:bg-purple-400 text-white'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Repetir</span>
            </button>
            <button
              type="button"
              data-enter-continue={onContinueNextStep ? undefined : 'true'}
              onClick={onExit}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/20 text-purple-100 text-sm font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{exitLabel ?? 'Volver a la ruta'}</span>
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const modalityMeta = EVALUATION_MODALITIES.find((m) => m.id === currentQuestion.modality);

  const isAnswerReady = (() => {
    if (usesAssistedSentencePuzzle) {
      return orderedTokens.length > 0;
    }
    switch (currentQuestion.modality) {
      case 'A_manual':
      case 'C_fill_blank':
      case 'I_translation':
        return textInput.trim().length > 0;
      case 'B_multiple_choice':
      case 'F_visual':
      case 'G_audio':
        return selectedOption.length > 0;
      case 'H_sentence_order':
        return orderedTokens.length > 0;
      case 'D_drag_drop':
      case 'E_matching':
        return (
          (currentQuestion.pairs?.length ?? 0) > 0 &&
          Object.keys(pairAssignments).length === (currentQuestion.pairs?.length ?? 0)
        );
      case 'K_speaking':
        return speakingResult !== null;
    }
  })();

  const handleCheckAnswer = () => {
    let graded: AnswerGradeResult;
    let answerSummary = '';

    if (usesAssistedSentencePuzzle) {
      answerSummary = orderedTokens.join(' ');
      graded = gradeSentenceOrder(
        orderedTokens,
        currentQuestion.correctAnswer,
        currentQuestion.explanation
      );
    } else if (
      currentQuestion.modality === 'A_manual' ||
      currentQuestion.modality === 'C_fill_blank' ||
      currentQuestion.modality === 'I_translation'
    ) {
      answerSummary = textInput.trim();
      graded = gradeTextAnswer({
        userInput: answerSummary,
        correctAnswer: currentQuestion.correctAnswer,
        acceptedAnswers: currentQuestion.acceptedAnswers,
        explanation: currentQuestion.explanation,
        accentTolerance: masterySettings.accentToleranceInManual,
        allowArticleOmissionAsPartial: true,
      });
    } else if (currentQuestion.modality === 'K_speaking') {
      answerSummary = speakingResult?.bestTranscript ?? '';
      const verdict = speakingResult?.verdict ?? 'incorrect';
      graded = {
        verdict,
        explanation: `${speakingResult?.coachingTip ?? ''} ${currentQuestion.explanation}`.trim(),
        correctAnswerDisplay: currentQuestion.correctAnswer,
        allowRetry: verdict === 'partial',
      };
    } else if (
      currentQuestion.modality === 'B_multiple_choice' ||
      currentQuestion.modality === 'F_visual' ||
      currentQuestion.modality === 'G_audio'
    ) {
      answerSummary = selectedOption;
      const isRight = selectedOption === currentQuestion.correctAnswer;
      graded = {
        verdict: isRight ? 'correct' : 'incorrect',
        explanation: currentQuestion.explanation,
        correctAnswerDisplay: currentQuestion.correctAnswer,
        allowRetry: false,
      };
    } else {
      const pairs = currentQuestion.pairs ?? [];
      let matched = 0;
      const summaryParts: string[] = [];
      for (const p of pairs) {
        const assignedPt = pairAssignments[p.es] ?? '';
        summaryParts.push(`${assignedPt || '—'} = ${p.es}`);
        if (assignedPt === p.pt) matched += 1;
      }
      answerSummary = summaryParts.join(' · ');
      graded = gradePairingCounts(
        matched,
        pairs.length,
        currentQuestion.correctAnswer,
        currentQuestion.explanation
      );
    }

    setLastSubmittedText(answerSummary);
    setFeedback(graded);
    const nextCombo = graded.verdict === 'correct' ? comboStreak + 1 : 0;
    setComboStreak(nextCombo);
    playAnswerOutcomeFeedback(graded.verdict, { comboStreak: nextCombo });
    textInputRef.current?.blur();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // Trigger post-answer Portuguese pronunciation & smart repetition
    const itemKey = currentQuestion.targetWordId ?? currentQuestion.id;
    const priorHistorical = getHistoricalFailureCount({
      wordId: currentQuestion.targetWordId,
      prompt: currentQuestion.prompt,
      wordProgress,
      failedQuestions,
    });
    const priorSession = sessionFailCountsRef.current[itemKey] ?? 0;
    const repeatPlan = computeSmartRepeatPlan({
      verdict: graded.verdict,
      autoSpeakEnabled: audioSettings.autoSpeakOnAnswer,
      smartModeEnabled: audioSettings.smartRepeatMode,
      priorHistoricalFailures: priorHistorical,
      priorSessionFailures: priorSession,
    });
    if (graded.verdict !== 'correct') {
      sessionFailCountsRef.current[itemKey] = priorSession + 1;
    }

    const spokenPt = resolveQuestionPortugueseAudio(currentQuestion, pairAssignments);
    if (spokenPt) {
      const coachEvent: AudioCoachFeedbackEvent = {
        text: spokenPt,
        repeatCount: repeatPlan.shouldSpeak ? repeatPlan.repeatCount : 1,
        totalFailures: repeatPlan.totalFailures,
        badgeLabel: repeatPlan.badgeLabel,
      };
      setAnswerAudioMeta(repeatPlan.shouldSpeak ? coachEvent : null);
      onAudioCoachEvent?.(coachEvent);
      if (repeatPlan.shouldSpeak) {
        void audioEngine.speakRepeated(spokenPt, {
          repeatCount: repeatPlan.repeatCount,
          id: `eval_ans_${currentQuestion.id}`,
          silentMissingVoice: true,
        });
      }
    }
  };

  const handleCommitAndAdvance = () => {
    if (!feedback) return;
    audioEngine.stop();
    const nextOutcomes: QuestionOutcomeInput[] = [
      ...outcomes,
      {
        question: currentQuestion,
        verdict: feedback.verdict,
        userAnswer: lastSubmittedText,
      },
    ];
    setOutcomes(nextOutcomes);

    if (currentIndex + 1 < questions.length) {
      playTapHaptic();
      setCurrentIndex((i) => i + 1);
    } else {
      const attempt = onFinishAttempt({
        scopeType,
        scopeId,
        scopeTitle: title,
        modality,
        difficulty,
        durationSeconds: Math.max(1, elapsedSeconds),
        outcomes: nextOutcomes,
      });
      playSoundHaptic('complete');
      setFinishedAttempt(attempt);
    }
  };

  const handleRetryPartial = () => {
    setFeedback(null);
    requestAnimationFrame(() => {
      textInputRef.current?.focus({ preventScroll: true });
    });
  };

  enterHandlerRef.current = (e: KeyboardEvent) => {
    const activeEl = document.activeElement ?? e.target;

    // Number-key selection for all non-manual selectable modalities (B, D, E, F, G)
    if (
      !e.defaultPrevented &&
      !e.isComposing &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !isModalDialogOpen()
    ) {
      const inEditable =
        activeEl instanceof Element &&
        Boolean(activeEl.closest('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable="true"]'));

      if (!inEditable) {
        if (
          e.key === 'Escape' &&
          selectedChipPt &&
          (currentQuestion.modality === 'D_drag_drop' || currentQuestion.modality === 'E_matching')
        ) {
          e.preventDefault();
          setSelectedChipPt(null);
          return;
        }

        if (
          !feedback &&
          (currentQuestion.modality === 'B_multiple_choice' ||
            currentQuestion.modality === 'F_visual' ||
            currentQuestion.modality === 'G_audio') &&
          currentQuestion.options
        ) {
          const optIdx = resolveBankIndexFromDigitKey(e.key, currentQuestion.options.length);
          if (optIdx !== null) {
            e.preventDefault();
            const chosenOpt = currentQuestion.options[optIdx];
            playTapHaptic();
            setSelectedOption((prev) => (prev === chosenOpt ? '' : chosenOpt));
            return;
          }
        }

        if (
          (!feedback || feedback.verdict === 'partial') &&
          (currentQuestion.modality === 'D_drag_drop' || currentQuestion.modality === 'E_matching') &&
          currentQuestion.pairs
        ) {
          if (selectedChipPt) {
            const slotIdx = resolveBankIndexFromDigitKey(e.key, currentQuestion.pairs.length);
            if (slotIdx !== null) {
              e.preventDefault();
              handleAssignPair(currentQuestion.pairs[slotIdx].es, selectedChipPt);
              return;
            }
          } else {
            const chipIdx = resolveBankIndexFromDigitKey(e.key, availablePtChips.length);
            if (chipIdx !== null) {
              e.preventDefault();
              const pt = availablePtChips[chipIdx];
              if (assignedPtValues.has(pt)) {
                setPairAssignments((prev) => {
                  const next: Record<string, string> = {};
                  for (const [k, v] of Object.entries(prev)) {
                    if (v !== pt) next[k] = v;
                  }
                  return next;
                });
                if (feedback?.verdict === 'partial') setFeedback(null);
              } else {
                setSelectedChipPt(pt);
              }
              return;
            }
          }
        }
      }
    }

    const keyKind = getContinueKeyKind(e);
    if (!keyKind) return;
    const isTextInputFocused = Boolean(textInputRef.current && activeEl === textInputRef.current);
    const isTextInputEnabled = Boolean(textInputRef.current && !textInputRef.current.disabled);
    const allowPairSlot =
      !feedback &&
      (currentQuestion.modality === 'D_drag_drop' || currentQuestion.modality === 'E_matching') &&
      !selectedChipPt;

    const allowSelectors = feedback
      ? [
          '[data-enter-continue="true"]',
          '#eval-text-answer',
          '[data-selected-option="true"]',
          '[data-eval-option="true"]',
          '[data-pair-slot="true"]',
          '[data-pair-chip="true"]',
          '[data-eval-audio-replay="true"]',
        ]
      : [
          '[data-selected-option="true"]',
          '[data-eval-option="true"]',
          '[data-check-action="true"]',
          ...(allowPairSlot ? ['[data-pair-slot="true"]'] : []),
        ];

    const isTargetIgnored = shouldIgnoreGlobalEnterTarget(activeEl, {
      allowSelectors,
      allowDisabled: true,
    });

    const isManualTextModifiedAfterPartial =
      feedback?.verdict === 'partial' &&
      textInput.trim().length > 0 &&
      textInput.trim() !== lastSubmittedText;

    const action = resolveEnterAction({
      keyKind,
      isModalOpen: isModalDialogOpen(),
      isFinished: false,
      hasFeedback: Boolean(feedback),
      isAnswerReady,
      isManualTextModifiedAfterPartial,
      isTextInputFocused,
      isTextInputEnabled,
      isTargetIgnored,
    });

    if (action === 'check') {
      e.preventDefault();
      handleCheckAnswer();
    } else if (action === 'advance') {
      e.preventDefault();
      handleCommitAndAdvance();
    }
  };

  const handleToggleSentenceSlot = (bankIdx: number) => {
    if (feedback && feedback.verdict !== 'partial') return;
    setOrderedSlotIndices((prev) =>
      toggleBankWordSelection(prev, bankIdx, sentenceBankTokens.length)
    );
  };

  const handleMoveSentencePos = (fromPos: number, toPos: number) => {
    if (feedback && feedback.verdict !== 'partial') return;
    setOrderedSlotIndices((prev) => moveOrderedWord(prev, fromPos, toPos));
  };

  const handleAssignPair = (esSlot: string, ptValue: string) => {
    if (feedback && feedback.verdict !== 'partial') return;
    playTapHaptic();
    setPairAssignments((prev) => {
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (v !== ptValue && k !== esSlot) cleaned[k] = v;
      }
      cleaned[esSlot] = ptValue;
      return cleaned;
    });
    if (feedback?.verdict === 'partial') setFeedback(null);
    setSelectedChipPt(null);
  };

  const handleDropOnSlot = (e: React.DragEvent<HTMLDivElement>, esSlot: string) => {
    e.preventDefault();
    const pt = e.dataTransfer.getData('text/plain');
    if (pt) {
      handleAssignPair(esSlot, pt);
    }
  };

  const assignedPtValues = new Set(Object.values(pairAssignments));

  const feedbackCardClass =
    feedback?.verdict === 'correct'
      ? 'feedback-correct'
      : feedback?.verdict === 'incorrect'
        ? 'feedback-incorrect'
        : feedback?.verdict === 'partial'
          ? 'feedback-partial'
          : 'border-purple-300/25';

  const progressPct = Math.round(((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100);

  const renderModalityInputs = () => (
    <>
      {(currentQuestion.modality === 'A_manual' ||
        currentQuestion.modality === 'C_fill_blank' ||
        (currentQuestion.modality === 'I_translation' && !usesAssistedSentencePuzzle)) && (
        <div className="space-y-3">
          <div>
            {!isPhoneMode && (
              <label htmlFor="eval-text-answer" className="block text-xs text-purple-300 mb-2">
                Tu respuesta
              </label>
            )}
            <input
              ref={textInputRef}
              id="eval-text-answer"
              type="text"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={textInput}
              disabled={Boolean(feedback && feedback.verdict !== 'partial')}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Escribe tu respuesta..."
              aria-label="Tu respuesta"
              className={`w-full ${
                isPhoneMode ? 'h-12 px-4 text-base' : 'h-14 px-5 text-lg'
              } rounded-2xl bg-white/8 border border-purple-300/28 text-purple-50 placeholder:text-purple-300/55 focus:outline-none focus:border-purple-300/70`}
            />
          </div>
        </div>
      )}

      {(currentQuestion.modality === 'B_multiple_choice' ||
        currentQuestion.modality === 'F_visual' ||
        currentQuestion.modality === 'G_audio') &&
        currentQuestion.options && (
          <div className="space-y-2.5">
            {!isPhoneMode && (
              <p className="hidden sm:block text-xs text-purple-300/85">
                Teclas <span className="font-mono-tabular text-purple-100">1–{Math.min(10, currentQuestion.options.length)}</span> para elegir ·{' '}
                <span className="font-mono-tabular text-purple-100">Enter / Espacio</span> para comprobar y continuar
              </p>
            )}
            <div
              className={`grid ${isPhoneMode ? 'grid-cols-1 gap-2.5' : 'sm:grid-cols-2 gap-3'}`}
              data-testid="eval-multiple-choice-options"
            >
              {currentQuestion.options.map((opt, idx) => {
                const chosen = selectedOption === opt;
                const isCorrectOpt = opt === currentQuestion.correctAnswer;
                const shortcut = getShortcutDigitLabel(idx);
                let style =
                  'bg-white/6 border-purple-300/18 border-b-purple-300/32 text-purple-100 hover:bg-white/10';
                if (feedback) {
                  if (isCorrectOpt) {
                    style =
                      'option-feedback-correct bg-sky-500/28 border-sky-300/90 border-b-sky-400 text-sky-50 font-semibold';
                  } else if (chosen && !isCorrectOpt) {
                    style =
                      'option-feedback-incorrect bg-red-500/28 border-red-400/90 border-b-red-500 text-red-50 font-semibold';
                  }
                } else if (chosen) {
                  style = 'bg-purple-500/30 border-purple-300/70 border-b-purple-400 text-purple-50';
                }

                return (
                  <button
                    key={`${currentQuestion.id}-opt-${idx}-${opt}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    data-eval-option="true"
                    data-option-index={idx}
                    data-selected-option={chosen ? 'true' : undefined}
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      playTapHaptic();
                      setSelectedOption(opt);
                    }}
                    className={`duo-tactile-btn ${
                      isPhoneMode
                        ? 'min-h-[50px] px-4 py-2.5 text-sm gap-2.5'
                        : 'min-h-[64px] sm:min-h-[76px] px-5 sm:px-6 py-4 text-base sm:text-lg gap-3.5'
                    } rounded-2xl border text-left font-medium transition-colors flex items-center ${style}`}
                  >
                    {!isPhoneMode && shortcut && (
                      <span
                        className={`inline-flex items-center justify-center min-w-[28px] h-[28px] px-1.5 rounded-lg text-sm font-mono-tabular shrink-0 ${
                          chosen
                            ? 'bg-purple-400/45 text-white border border-purple-200/55'
                            : 'bg-black/30 text-purple-200 border border-purple-300/20'
                        }`}
                      >
                        {shortcut}
                      </span>
                    )}
                    <span className="flex-1 break-words min-w-0">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {usesAssistedSentencePuzzle && (
        <OrderedSentenceBuilder
          tokens={sentenceBankTokens}
          orderedIndices={orderedSlotIndices}
          locked={Boolean(feedback && feedback.verdict !== 'partial')}
          isPhoneMode={isPhoneMode}
          bankTestId="eval-sentence-word-bank"
          orderedTestId="eval-sentence-placed-area"
          onToggleBankIndex={handleToggleSentenceSlot}
          onMovePosition={handleMoveSentencePos}
        />
      )}

      {(currentQuestion.modality === 'D_drag_drop' ||
        currentQuestion.modality === 'E_matching') &&
        currentQuestion.pairs && (
          <div className={isPhoneMode ? 'space-y-3' : 'space-y-4'}>
            <div>
              {!isPhoneMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="text-xs text-purple-300">
                    {currentQuestion.modality === 'D_drag_drop'
                      ? 'Arrastra cada ficha portuguesa hacia su casilla en español (o tócala / usa su número):'
                      : 'Selecciona una palabra en portugués y toca su equivalente en español:'}
                  </p>
                  <p className="text-[11px] text-purple-300/85">
                    {selectedChipPt
                      ? `Pulsa 1–${currentQuestion.pairs.length} en español para colocar "${selectedChipPt}" (Esc cancela)`
                      : `Teclas 1–${availablePtChips.length} eligen o quitan ficha`}
                  </p>
                </div>
              )}
              <div className="flex flex-wrap gap-2" data-testid="eval-pair-chips">
                {availablePtChips.map((pt, idx) => {
                  const alreadyPlaced = assignedPtValues.has(pt);
                  const isSelected = selectedChipPt === pt;
                  const isLocked = Boolean(feedback && feedback.verdict !== 'partial');
                  const shortcut = getShortcutDigitLabel(idx);
                  return (
                    <button
                      key={`${currentQuestion.id}-chip-${idx}-${pt}`}
                      type="button"
                      disabled={isLocked}
                      data-pair-chip="true"
                      draggable={!alreadyPlaced && !isLocked}
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', pt)}
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        playTapHaptic();
                        if (alreadyPlaced) {
                          setPairAssignments((prev) => {
                            const next: Record<string, string> = {};
                            for (const [k, v] of Object.entries(prev)) {
                              if (v !== pt) next[k] = v;
                            }
                            return next;
                          });
                          if (feedback?.verdict === 'partial') setFeedback(null);
                        } else {
                          setSelectedChipPt(isSelected ? null : pt);
                        }
                      }}
                      className={`duo-tactile-btn min-h-[42px] px-3.5 py-1.5 rounded-xl border text-sm font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60 ${
                        isSelected
                          ? 'bg-purple-500/40 border-purple-300 border-b-purple-400 text-white'
                          : alreadyPlaced
                            ? 'bg-white/4 border-purple-300/12 border-b-purple-300/18 text-purple-300/55'
                            : 'bg-white/8 hover:bg-white/14 border-purple-300/25 border-b-purple-300/38 text-purple-50 cursor-grab'
                      }`}
                    >
                      {!isPhoneMode && shortcut && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-black/30 text-[11px] font-mono-tabular text-purple-200 border border-purple-300/20">
                          {shortcut}
                        </span>
                      )}
                      <span>{pt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`grid ${isPhoneMode ? 'grid-cols-1 gap-2' : 'sm:grid-cols-2 gap-3'}`}
              data-testid="eval-pair-slots"
            >
              {currentQuestion.pairs.map((pair, idx) => {
                const assigned = pairAssignments[pair.es];
                const isPairCorrect = feedback ? assigned === pair.pt : null;
                const isLocked = Boolean(feedback && feedback.verdict !== 'partial');
                const slotShortcut = getShortcutDigitLabel(idx);
                return (
                  <div
                    key={pair.id}
                    data-pair-slot="true"
                    aria-disabled={isLocked}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropOnSlot(e, pair.es)}
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      if (isLocked) return;
                      if (selectedChipPt) {
                        handleAssignPair(pair.es, selectedChipPt);
                      } else if (assigned) {
                        playTapHaptic();
                        setPairAssignments((prev) => {
                          const next = { ...prev };
                          delete next[pair.es];
                          return next;
                        });
                        if (feedback?.verdict === 'partial') setFeedback(null);
                      }
                    }}
                    role="button"
                    tabIndex={isLocked ? -1 : 0}
                    onKeyDown={(e) => {
                      if (isLocked) return;
                      if ((e.key === 'Enter' || e.key === ' ') && selectedChipPt) {
                        e.preventDefault();
                        handleAssignPair(pair.es, selectedChipPt);
                      }
                    }}
                    className={`min-h-[52px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      isLocked ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      isPairCorrect === true
                        ? 'bg-blue-500/18 border-blue-400/60'
                        : isPairCorrect === false
                          ? 'bg-red-500/18 border-red-400/60'
                          : assigned
                            ? 'bg-purple-500/20 border-purple-300/45'
                            : 'bg-white/4 border-dashed border-purple-300/25 hover:border-purple-300/45'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0 flex-1">
                      {!isPhoneMode && slotShortcut && (
                        <span
                          className={`hidden sm:inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded text-[11px] font-mono-tabular shrink-0 ${
                            selectedChipPt
                              ? 'bg-purple-500/45 text-white border border-purple-200/60'
                              : 'bg-black/25 text-purple-300 border border-purple-300/18'
                          }`}
                        >
                          {slotShortcut}
                        </span>
                      )}
                      {pair.visualKey && (
                        <VisualIllustration
                          visualKey={pair.visualKey}
                          label={pair.es}
                          className="w-8 h-8 shrink-0"
                        />
                      )}
                      <span className="text-sm text-purple-100 font-medium break-words min-w-0">
                        {pair.es}
                      </span>
                    </span>
                    <span className="min-w-[84px] max-w-[44%] text-center text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-black/28 text-purple-100 shrink-0 truncate">
                      {assigned ? assigned : 'Tocar'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {currentQuestion.modality === 'K_speaking' && (
        <SpeakingExercisePanel
          targetSentence={currentQuestion.correctAnswer}
          translationHint={currentQuestion.subPrompt}
          phoneticHint={currentQuestion.phoneticHint}
          audioState={audioState}
          audioId={`eval_speak_${currentQuestion.id}`}
          disabled={Boolean(feedback && feedback.verdict !== 'partial')}
          result={speakingResult}
          onResultChange={(next) => {
            setSpeakingResult(next);
            if (feedback?.verdict === 'partial') setFeedback(null);
          }}
          onSkipWithoutMic={() => {
            const skippedOutcome: QuestionOutcomeInput = {
              question: currentQuestion,
              verdict: 'partial',
              userAnswer: 'Omitido sin micrófono',
            };
            const nextOutcomes = [...outcomes, skippedOutcome];
            setOutcomes(nextOutcomes);
            if (currentIndex + 1 < questions.length) {
              setCurrentIndex((i) => i + 1);
            } else {
              const attempt = onFinishAttempt({
                scopeType,
                scopeId,
                scopeTitle: title,
                modality,
                difficulty,
                durationSeconds: Math.max(1, elapsedSeconds),
                outcomes: nextOutcomes,
              });
              playSoundHaptic('complete');
              setFinishedAttempt(attempt);
            }
          }}
        />
      )}
    </>
  );

  // ---------- PHONE MODE: Static Duolingo-inspired Full-Viewport Lesson Shell ----------
  if (isPhoneMode) {
    const shellStyle: React.CSSProperties = viewportRect
      ? { top: `${viewportRect.offsetTop}px`, height: `${viewportRect.height}px` }
      : { top: 0, height: '100dvh' };

    return (
      <div
        data-testid="phone-lesson-shell"
        style={shellStyle}
        className={`fixed inset-x-0 z-40 flex flex-col bg-[#0B0C10] overflow-hidden ${
          isCenteredDesktopPhoneFrame
            ? 'max-w-[430px] mx-auto border-x border-purple-300/18 shadow-2xl'
            : ''
        }`}
      >
        {/* Static Top Lesson Bar: Close + Slim Progress + Counter */}
        <div
          className="shrink-0 flex items-center gap-3 px-3.5 pt-2.5 pb-2 border-b border-purple-300/10 bg-[#0D0819]/90"
          data-testid="phone-lesson-topbar"
        >
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              audioEngine.stop();
              onExit();
            }}
            aria-label={exitLabel ?? 'Salir de evaluación'}
            data-testid="phone-lesson-exit"
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/18 text-purple-100 shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={title}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-400 transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>

          {comboStreak >= 2 && (
            <span
              data-testid="lesson-combo-streak"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/18 border border-amber-300/40 text-[11px] font-bold font-mono-tabular text-amber-200 shrink-0"
            >
              <Flame className="w-3 h-3 text-amber-300 fill-amber-300/40" aria-hidden="true" />
              <span>×{comboStreak}</span>
            </span>
          )}

          <span className="font-mono-tabular text-xs font-semibold text-purple-200 shrink-0">
            {currentIndex + 1}/{questions.length}
          </span>
        </div>

        {/* Middle Lesson Stage: Static Prompt Header + Scroll-Contained Answer Zone */}
        <div
          className="flex-1 min-h-0 flex flex-col overflow-hidden px-3.5 pt-2.5 pb-2"
          data-testid="evaluation-question-card"
        >
          {/* Static Prompt Header (never scrolls away or shifts) */}
          <div className="shrink-0 space-y-2 pb-2" data-testid="phone-lesson-prompt-block">
            {activeTrap && (
              <div
                data-testid="false-friend-spotlight"
                className="rounded-xl bg-amber-500/14 border border-amber-300/40 px-3 py-2 flex items-start gap-2 text-left"
              >
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 flex-1 text-xs leading-snug">
                  <p className="font-bold text-amber-200">
                    Ojo · «{activeTrap.pt}» ≠ {activeTrap.looksLikeEs}
                  </p>
                  <p className="text-amber-50/90 mt-0.5">
                    Significa <span className="font-semibold">{activeTrap.realMeaningEs}</span>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissActiveTrap}
                  aria-label="Entendido"
                  className="text-[11px] font-bold text-amber-200 hover:text-white px-1.5 py-0.5 rounded-md bg-white/10 shrink-0"
                >
                  OK
                </button>
              </div>
            )}
            {currentQuestion.spiralTag && (
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="spiral-stage-badge"
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${
                    currentQuestion.spiralTag === 'espiral'
                      ? 'bg-sky-500/16 border-sky-300/35 text-sky-200'
                      : currentQuestion.spiralTag === 'contexto'
                        ? 'bg-fuchsia-500/16 border-fuchsia-300/35 text-fuchsia-200'
                        : currentQuestion.spiralTag === 'avanzado'
                          ? 'bg-amber-500/16 border-amber-300/35 text-amber-200'
                          : 'bg-purple-500/16 border-purple-300/30 text-purple-200'
                  }`}
                >
                  {currentQuestion.spiralTag === 'espiral'
                    ? 'Repaso en espiral'
                    : currentQuestion.spiralTag === 'contexto'
                      ? 'En nuevo contexto'
                      : currentQuestion.spiralTag === 'avanzado'
                        ? 'Nivel C1'
                        : 'Nueva'}
                </span>
                {currentQuestion.cefrLevel && (
                  <span className="text-[10px] font-mono-tabular font-semibold text-purple-300/80">
                    {currentQuestion.cefrLevel}
                  </span>
                )}
              </div>
            )}
            {usesAssistedSentencePuzzle ? (
              <SentenceSpeechPrompt
                heading={
                  currentQuestion.modality === 'I_translation'
                    ? 'Traduce esta oración'
                    : 'Construye esta oración'
                }
                sentence={
                  currentQuestion.subPrompt?.replace(/^["“]|["”]$/g, '') || currentQuestion.prompt
                }
                audioText={currentQuestion.audioText}
                audioId={`eval_speech_${currentQuestion.id}`}
                audioState={audioState}
                isPhoneMode
              />
            ) : (
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-semibold text-purple-50 leading-snug break-words">
                  {currentQuestion.prompt}
                </h2>
                {currentQuestion.subPrompt && (
                  <p className="text-xs text-purple-200/85 mt-1 break-words">
                    {currentQuestion.subPrompt}
                  </p>
                )}
              </div>

              {currentQuestion.visualKey &&
                currentQuestion.modality !== 'F_visual' &&
                !currentQuestion.visualRevealAfterAnswer && (
                  <div
                    className="p-1.5 rounded-xl bg-white/6 border border-purple-300/18 shrink-0"
                    data-testid="eval-prompt-visual"
                  >
                    <VisualIllustration
                      visualKey={currentQuestion.visualKey}
                      label={currentQuestion.subsection ?? 'apoyo visual'}
                      className="w-12 h-12"
                    />
                  </div>
                )}
            </div>
            )}

            {currentQuestion.modality === 'F_visual' && currentQuestion.visualKey && (
              <div className="flex justify-center pt-1">
                <div className="p-2.5 rounded-2xl bg-white/5 border border-purple-300/18">
                  <VisualIllustration
                    visualKey={currentQuestion.visualKey}
                    label="referencia visual"
                    className="w-24 h-24"
                  />
                </div>
              </div>
            )}

            {currentQuestion.modality === 'G_audio' && currentQuestion.audioText && (
              <div className="p-2.5 rounded-xl bg-white/5 border border-purple-300/18 flex items-center justify-between gap-2.5">
                <p className="text-xs text-purple-200">Escucha y elige el significado:</p>
                <SpeakButton
                  text={currentQuestion.audioText}
                  id={`eval_audio_${currentQuestion.id}`}
                  audioState={audioState}
                  label="Escuchar"
                />
              </div>
            )}

            {currentQuestion.modality === 'C_fill_blank' && currentQuestion.blankSentencePt && (
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-300/20 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-medium text-purple-50 break-words">
                    {currentQuestion.blankSentencePt}
                  </p>
                  {clozeGlossTokens.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playTapHaptic();
                        setShowClozeGloss((v) => !v);
                      }}
                      className="text-xs font-medium text-purple-300 hover:text-purple-100 underline underline-offset-2"
                    >
                      {showClozeGloss ? 'Ocultar ayuda' : 'Ver palabras'}
                    </button>
                  )}
                </div>
                {showClozeGloss && clozeGlossTokens.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-purple-300/14">
                    {clozeGlossTokens.map((tok, i) => (
                      <div
                        key={`${tok.word}-${i}`}
                        className="px-2 py-1 rounded-lg bg-white/6 border border-purple-300/16 text-center"
                      >
                        <span className="block text-xs font-semibold text-purple-50">{tok.word}</span>
                        {tok.gloss && (
                          <span className="block text-[10px] text-purple-200/85">{tok.gloss}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scroll-Contained Answer Area */}
          <div className="flex-1 min-h-0 overflow-y-auto pt-1 pb-2">
            {renderModalityInputs()}
          </div>
        </div>

        {/* Static Bottom Thumb Dock — Feedback & Primary CTA always stay anchored here */}
        <div
          data-testid="phone-lesson-bottom-dock"
          className={`shrink-0 px-3.5 pt-2.5 pb-3 pb-safe border-t transition-colors ${
            feedback?.verdict === 'correct'
              ? 'bg-[#0C1D3A] border-blue-400/45'
              : feedback?.verdict === 'partial'
                ? 'bg-[#2A1509] border-orange-400/45'
                : feedback?.verdict === 'incorrect'
                  ? 'bg-[#2C0E17] border-red-400/45'
                  : 'bg-[#120A22] border-purple-300/15'
          }`}
        >
          {feedback && (
            <div
              data-testid="evaluation-feedback-box"
              className="mb-2.5 flex items-start gap-2.5 text-xs"
            >
              {feedback.verdict === 'correct' && (
                <CheckCircle2 className="feedback-icon-pop w-5 h-5 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              {feedback.verdict === 'partial' && (
                <AlertTriangle className="feedback-icon-pop w-5 h-5 text-orange-300 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              {feedback.verdict === 'incorrect' && (
                <XCircle className="feedback-icon-pop w-5 h-5 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">
                    {feedback.verdict === 'correct'
                      ? 'Correcto'
                      : feedback.verdict === 'partial'
                        ? 'Casi perfecto'
                        : 'Incorrecto'}
                  </p>
                  {answerAudioMeta && (
                    <button
                      type="button"
                      data-eval-audio-replay="true"
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        playTapHaptic();
                        void audioEngine.speakRepeated(answerAudioMeta.text, {
                          repeatCount: answerAudioMeta.repeatCount,
                          id: `eval_replay_${currentQuestion.id}`,
                          silentMissingVoice: true,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/12 text-[11px] font-medium text-white shrink-0"
                    >
                      <Volume2 className="w-3 h-3" aria-hidden="true" />
                      <span>Escuchar</span>
                    </button>
                  )}
                </div>
                {feedback.verdict === 'incorrect' && (
                  <p className="text-red-100">
                    Correcto: <span className="font-semibold">{feedback.correctAnswerDisplay}</span>
                  </p>
                )}
                {feedback.partialHint && <p className="text-orange-100">{feedback.partialHint}</p>}
                <p className="text-purple-100/90 line-clamp-2">{feedback.explanation}</p>
              </div>
            </div>
          )}

          {!feedback ? (
            <button
              type="button"
              data-check-action="true"
              disabled={!isAnswerReady}
              onClick={handleCheckAnswer}
              className="duo-tactile-btn min-h-[48px] w-full px-5 rounded-2xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
            >
              Comprobar respuesta
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {feedback.verdict === 'partial' && feedback.allowRetry && (
                <button
                  type="button"
                  onClick={() => {
                    playTapHaptic();
                    handleRetryPartial();
                  }}
                  className="duo-tactile-btn min-h-[48px] px-4 rounded-2xl bg-orange-500/25 hover:bg-orange-500/35 border border-orange-300/50 border-b-orange-500/70 text-orange-50 text-sm font-semibold shrink-0"
                >
                  Corregir
                </button>
              )}
              <button
                type="button"
                data-enter-continue="true"
                onClick={handleCommitAndAdvance}
                className="duo-tactile-btn min-h-[48px] flex-1 inline-flex items-center justify-center gap-2 px-5 rounded-2xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 text-white text-sm font-semibold transition-colors"
              >
                <span>
                  {currentIndex + 1 < questions.length ? 'Continuar' : 'Ver resultados'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-section-enter relative">
      {/* Brief luminous screen-edge aura pulse when checking an answer */}
      {feedback && (
        <div
          key={`flash-${currentQuestion.id}-${feedback.verdict}`}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-20 ${
            feedback.verdict === 'correct'
              ? 'feedback-screen-flash-correct'
              : feedback.verdict === 'partial'
                ? 'feedback-screen-flash-partial'
                : 'feedback-screen-flash-incorrect'
          }`}
        />
      )}

      {/* Top Status Strip: icon-only back arrow pinned far-left edge */}
      <div className="flex items-center justify-between gap-3 sm:-mx-6 lg:-mx-8 sm:px-5">
        <button
          type="button"
          onClick={() => {
            audioEngine.stop();
            onExit();
          }}
          aria-label={exitLabel ?? 'Volver'}
          title={exitLabel ?? 'Volver'}
          data-testid="lesson-exit-arrow-btn"
          className="h-11 w-11 inline-flex items-center justify-center rounded-xl bg-white/6 hover:bg-white/14 border border-purple-300/20 text-purple-100 transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-purple-200">
          {comboStreak >= 2 && (
            <span
              data-testid="lesson-combo-streak"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/18 border border-amber-300/40 text-xs font-bold font-mono-tabular text-amber-200 shrink-0"
            >
              <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300/40" aria-hidden="true" />
              <span>Racha ×{comboStreak}</span>
            </span>
          )}
          <span className="font-mono-tabular font-medium">
            Pregunta {currentIndex + 1} / {questions.length}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono-tabular">
            <Clock className="w-3.5 h-3.5 text-purple-300" aria-hidden="true" />
            {formatDuration(elapsedSeconds)}
          </span>
        </div>
      </div>

      <div className="w-full max-w-[1180px] mx-auto space-y-5">
      <ProgressBar
        percent={progressPct}
        label={title}
        detail={`Modalidad ${modalityMeta?.code ?? ''} · ${modalityMeta?.name ?? ''}`}
      />

      {/* Active Question Card — Enlarged focus stage with vivid scoped answer feedback */}
      <GlassCard
        className={`p-5 sm:p-8 lg:p-9 transition-colors ${feedbackCardClass}`}
        data-testid="evaluation-question-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-medium text-purple-300">
              {modalityMeta?.name ?? 'Práctica'} ·{' '}
              {currentQuestion.difficulty === 'basico' ? 'Básico' : 'Intermedio'}
            </span>
            {currentQuestion.spiralTag && (
              <span
                data-testid="spiral-stage-badge"
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-bold uppercase tracking-wide ${
                  currentQuestion.spiralTag === 'espiral'
                    ? 'bg-sky-500/16 border-sky-300/35 text-sky-200'
                    : currentQuestion.spiralTag === 'contexto'
                      ? 'bg-fuchsia-500/16 border-fuchsia-300/35 text-fuchsia-200'
                      : currentQuestion.spiralTag === 'avanzado'
                        ? 'bg-amber-500/16 border-amber-300/35 text-amber-200'
                        : 'bg-purple-500/16 border-purple-300/30 text-purple-200'
                }`}
              >
                {currentQuestion.spiralTag === 'espiral'
                  ? 'Repaso en espiral'
                  : currentQuestion.spiralTag === 'contexto'
                    ? 'Nuevo contexto'
                    : currentQuestion.spiralTag === 'avanzado'
                      ? 'Nivel C1'
                      : 'Nueva'}
              </span>
            )}
            {currentQuestion.cefrLevel && (
              <span className="text-[11px] font-mono-tabular font-semibold text-purple-300/85">
                {currentQuestion.cefrLevel}
              </span>
            )}
          </div>
          {currentQuestion.subsection && (
            <span className="text-xs sm:text-sm text-purple-300/80">{currentQuestion.subsection}</span>
          )}
        </div>

        {/* Single-concept False-Friend pre-exercise spotlight card */}
        {activeTrap && (
          <div
            data-testid="false-friend-spotlight"
            className="mb-5 rounded-2xl bg-amber-500/12 border border-amber-300/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-section-enter"
          >
            <div className="flex items-start gap-3 min-w-0">
              <span className="h-9 w-9 rounded-xl bg-amber-500/20 border border-amber-300/35 inline-flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4 text-amber-300" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Ojo · No te confundas con el español
                </p>
                <p className="text-sm sm:text-base text-white mt-0.5">
                  <span className="font-bold">«{activeTrap.pt}»</span> no es{' '}
                  <span className="line-through text-amber-200/75">{activeTrap.looksLikeEs}</span>:
                  significa <span className="font-bold text-amber-100">{activeTrap.realMeaningEs}</span>.
                </p>
                <p className="text-xs text-amber-100/85 mt-1">{activeTrap.tipEs}</p>
                <p className="text-xs text-purple-200/80 mt-1 italic">
                  «{activeTrap.examplePt}» — {activeTrap.exampleEs}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  void audioEngine.speak(activeTrap.examplePt, { id: `trap_${activeTrap.id}` });
                }}
                aria-label={`Escuchar ejemplo de ${activeTrap.pt}`}
                className="h-9 w-9 rounded-xl bg-sky-500/18 hover:bg-sky-500/28 border border-sky-300/35 inline-flex items-center justify-center text-sky-200"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={dismissActiveTrap}
                className="min-h-[36px] px-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-300/40 text-xs font-bold text-amber-50"
              >
                Entendido
              </button>
            </div>
          </div>
        )}

        {/* Subtle VFX Sparkle Burst on correct answer */}
        {feedback?.verdict === 'correct' && (
          <div
            key={`burst-${currentQuestion.id}`}
            className="duo-vfx-burst"
            aria-hidden="true"
          >
            <span className="duo-vfx-mote bg-sky-300" style={{ '--tx': '-58px', '--ty': '-46px' } as React.CSSProperties} />
            <span className="duo-vfx-mote bg-fuchsia-300" style={{ '--tx': '54px', '--ty': '-52px' } as React.CSSProperties} />
            <span className="duo-vfx-mote bg-purple-200" style={{ '--tx': '-28px', '--ty': '-64px' } as React.CSSProperties} />
            <span className="duo-vfx-mote bg-amber-200" style={{ '--tx': '32px', '--ty': '-40px' } as React.CSSProperties} />
            <span className="duo-vfx-mote bg-sky-200" style={{ '--tx': '68px', '--ty': '-18px' } as React.CSSProperties} />
            <span className="duo-vfx-mote bg-fuchsia-200" style={{ '--tx': '-72px', '--ty': '-20px' } as React.CSSProperties} />
          </div>
        )}

        {usesAssistedSentencePuzzle ? (
          <SentenceSpeechPrompt
            heading={
              currentQuestion.modality === 'I_translation'
                ? 'Traduce esta oración'
                : 'Construye esta oración'
            }
            sentence={
              currentQuestion.subPrompt?.replace(/^["“]|["”]$/g, '') || currentQuestion.prompt
            }
            audioText={currentQuestion.audioText}
            audioId={`eval_speech_${currentQuestion.id}`}
            audioState={audioState}
          />
        ) : (
        <div className="flex items-start justify-between gap-4 sm:gap-6">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-semibold text-purple-50 leading-[1.18]">
              {currentQuestion.prompt}
            </h2>
            {currentQuestion.subPrompt && (
              <p className="text-sm sm:text-base text-purple-200/85 mt-2 sm:mt-3">{currentQuestion.subPrompt}</p>
            )}
          </div>
          {currentQuestion.visualKey &&
            currentQuestion.modality !== 'F_visual' &&
            !currentQuestion.visualRevealAfterAnswer && (
              <div
                className="p-2.5 sm:p-3 rounded-2xl bg-white/5 border border-purple-300/18 shrink-0"
                data-testid="eval-prompt-visual"
              >
                <VisualIllustration
                  visualKey={currentQuestion.visualKey}
                  label={currentQuestion.subsection ?? 'apoyo visual'}
                  className="w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28"
                />
              </div>
            )}
        </div>
        )}

        {/* Modality F: Visual SVG */}
        {currentQuestion.modality === 'F_visual' && currentQuestion.visualKey && (
          <div className="mt-5 flex justify-center">
            <div className="p-4 rounded-2xl bg-white/5 border border-purple-300/18">
              <VisualIllustration
                visualKey={currentQuestion.visualKey}
                label="referencia visual"
                className="w-32 h-32"
              />
            </div>
          </div>
        )}

        {/* Modality G: Audio prompt */}
        {currentQuestion.modality === 'G_audio' && currentQuestion.audioText && (
          <div className="mt-5 p-4 rounded-xl bg-white/5 border border-purple-300/18 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-purple-300">Audio en portugués brasileño</p>
              <p className="text-sm text-purple-100 mt-0.5">
                Pulsa para escuchar la pronunciación y selecciona su significado.
              </p>
            </div>
            <SpeakButton
              text={currentQuestion.audioText}
              id={`eval_audio_${currentQuestion.id}`}
              audioState={audioState}
              label="Escuchar palabra"
            />
          </div>
        )}

        {/* Modality C: Cloze sentence */}
        {currentQuestion.modality === 'C_fill_blank' && currentQuestion.blankSentencePt && (
          <div className="mt-5 p-4 rounded-xl bg-purple-500/10 border border-purple-300/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-lg font-medium text-purple-50">{currentQuestion.blankSentencePt}</p>
              {clozeGlossTokens.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowClozeGloss((v) => !v)}
                  className="text-xs font-medium text-purple-300 hover:text-purple-100 underline underline-offset-2"
                >
                  {showClozeGloss ? 'Ocultar significado por palabra' : 'Ver significado por palabra'}
                </button>
              )}
            </div>
            {showClozeGloss && clozeGlossTokens.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-purple-300/14">
                {clozeGlossTokens.map((tok, i) => (
                  <div
                    key={`${tok.word}-${i}`}
                    className="px-2.5 py-1.5 rounded-lg bg-white/6 border border-purple-300/16 text-center"
                  >
                    <span className="block text-xs font-semibold text-purple-50">{tok.word}</span>
                    {tok.gloss && (
                      <span className="block text-[11px] text-purple-200/85 mt-0.5">{tok.gloss}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Inputs by Modality */}
        <div className="mt-5 sm:mt-6 min-w-0">
          {renderModalityInputs()}
        </div>

        {/* Feedback Banner inside Card */}
        {feedback && (
          <div
            data-testid="evaluation-feedback-box"
            className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${
              feedback.verdict === 'correct'
                ? 'bg-blue-500/16 border-blue-400/50 text-blue-50'
                : feedback.verdict === 'partial'
                  ? 'bg-orange-500/16 border-orange-400/50 text-orange-50'
                  : 'bg-red-500/16 border-red-400/50 text-red-50'
            }`}
          >
            {feedback.verdict === 'correct' && (
              <CheckCircle2 className="feedback-icon-pop w-6 h-6 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            {feedback.verdict === 'partial' && (
              <AlertTriangle className="feedback-icon-pop w-6 h-6 text-orange-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            {feedback.verdict === 'incorrect' && (
              <XCircle className="feedback-icon-pop w-6 h-6 text-red-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}

            <div className="space-y-1 text-sm flex-1 min-w-0">
              <p className="font-semibold">
                {feedback.verdict === 'correct'
                  ? 'Correcto'
                  : feedback.verdict === 'partial'
                    ? 'Parcialmente correcto'
                    : 'Incorrecto'}
              </p>
              {feedback.partialHint && <p className="text-orange-100">{feedback.partialHint}</p>}
              {feedback.verdict === 'incorrect' && (
                <p>
                  Respuesta esperada:{' '}
                  <span className="font-semibold">{feedback.correctAnswerDisplay}</span>
                </p>
              )}
              <p className="opacity-90">{feedback.explanation}</p>
              {answerAudioMeta && (
                <div className="pt-2 mt-2 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium opacity-95">
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Audio: &ldquo;{answerAudioMeta.text}&rdquo; · {answerAudioMeta.badgeLabel}
                    </span>
                  </span>
                  <button
                    type="button"
                    data-eval-audio-replay="true"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      void audioEngine.speakRepeated(answerAudioMeta.text, {
                        repeatCount: answerAudioMeta.repeatCount,
                        id: `eval_replay_${currentQuestion.id}`,
                        silentMissingVoice: true,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Escuchar ({answerAudioMeta.repeatCount}×)</span>
                  </button>
                </div>
              )}
            </div>

            {currentQuestion.visualKey && currentQuestion.visualRevealAfterAnswer && (
              <div
                className="p-1.5 rounded-xl bg-white/8 border border-white/15 shrink-0"
                data-testid="eval-feedback-visual"
              >
                <VisualIllustration
                  visualKey={currentQuestion.visualKey}
                  label="ilustración de respuesta"
                  className="w-14 h-14 sm:w-16 sm:h-16"
                />
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 sm:mt-6 flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-3">
          {!feedback ? (
            <button
              type="button"
              data-check-action="true"
              disabled={!isAnswerReady}
              onClick={handleCheckAnswer}
              className="duo-tactile-btn min-h-[54px] w-full sm:w-auto px-8 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-base font-semibold transition-colors"
            >
              Comprobar respuesta
            </button>
          ) : (
            <>
              {feedback.verdict === 'partial' && feedback.allowRetry && (
                <button
                  type="button"
                  onClick={handleRetryPartial}
                  className="duo-tactile-btn inline-flex items-center justify-center gap-2 min-h-[52px] w-full sm:w-auto px-6 py-3 rounded-2xl bg-orange-500/25 hover:bg-orange-500/35 border border-orange-300/50 border-b-orange-500/70 text-orange-50 text-base font-semibold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Corregir intento</span>
                </button>
              )}
              <button
                type="button"
                data-enter-continue="true"
                onClick={handleCommitAndAdvance}
                className="duo-tactile-btn inline-flex items-center justify-center gap-2 min-h-[54px] w-full sm:w-auto px-8 py-3 rounded-2xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-700 text-white text-base font-semibold transition-colors"
              >
                <span>
                  {currentIndex + 1 < questions.length
                    ? 'Siguiente pregunta'
                    : 'Finalizar y ver resultados'}
                </span>
                <span className="text-xs opacity-80 font-mono-tabular hidden sm:inline">
                  (Enter / Espacio)
                </span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </GlassCard>
      </div>
    </div>
  );
}
