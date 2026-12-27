import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Languages,
  MessageSquare,
  Sparkles,
  Users,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { MiniStory, StoryCharacter, StorySpeakerRole } from '../data/stories';
import { audioEngine } from '../utils/audio';
import { playAnswerOutcomeFeedback, playSoundHaptic, playTapHaptic } from '../utils/soundHaptics';

interface StoryLessonPlayerProps {
  story: MiniStory;
  isPhoneMode?: boolean;
  nextStepLabel?: string;
  onContinueNextStep?: () => void;
  onComplete?: (storyId: string) => void;
  onExit: () => void;
}

const TONE_AVATAR_STYLES: Record<StoryCharacter['tone'], string> = {
  sky: 'bg-sky-500/22 border-sky-300/45 text-sky-100',
  fuchsia: 'bg-fuchsia-500/22 border-fuchsia-300/45 text-fuchsia-100',
  amber: 'bg-amber-500/22 border-amber-300/45 text-amber-100',
  purple: 'bg-purple-500/25 border-purple-300/45 text-purple-100',
};

const ROLE_BUBBLE_STYLES: Record<StorySpeakerRole, string> = {
  narrator: 'bg-white/[0.04] border-white/10 text-center text-slate-300 italic',
  a: 'bg-[#14171F] border-sky-400/28 text-slate-100 rounded-bl-md',
  b: 'bg-[#181B24] border-violet-400/32 text-slate-100 rounded-br-md',
  learner: 'bg-[#1B1928] border-violet-400/45 text-white rounded-br-md',
  c: 'bg-[#19181A] border-amber-400/30 text-slate-100 rounded-bl-md',
  d: 'bg-[#161922] border-white/18 text-slate-100 rounded-br-md',
};

const ROLE_LABEL_COLOR: Record<StorySpeakerRole, string> = {
  narrator: 'text-purple-300',
  a: 'text-sky-300',
  b: 'text-fuchsia-300',
  learner: 'text-fuchsia-200',
  c: 'text-amber-300',
  d: 'text-purple-200',
};

function getSpeakerInitials(name: string): string {
  const cleaned = name.replace(/^(Tú\s*\(|\)|Dra\.|Dr\.|Dona|Sra\.|Prof\.|Profa\.)/gi, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return name.slice(0, 1).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function StoryLessonPlayer({
  story,
  isPhoneMode = false,
  nextStepLabel,
  onContinueNextStep,
  onComplete,
  onExit,
}: StoryLessonPlayerProps) {
  const [revealedCount, setRevealedCount] = useState(1);
  const [showTranslations, setShowTranslations] = useState<Record<string, boolean>>({});
  const [answeredQuestions, setAnsweredQuestions] = useState<
    Record<string, { chosen: number; correct: boolean }>
  >({});
  const [answeredChoices, setAnsweredChoices] = useState<
    Record<string, { chosen: number; naturalness: 'ideal' | 'formal' | 'off'; feedbackEs: string; pt: string; es: string }>
  >({});
  const [isFinished, setIsFinished] = useState(false);
  const [comboStreak, setComboStreak] = useState(0);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  const lastLine = story.lines[revealedCount - 1];
  const pendingQuestion =
    lastLine?.question && !answeredQuestions[lastLine.id] ? lastLine : null;
  const pendingRoleplayChoice =
    lastLine?.roleplayChoices && !answeredChoices[lastLine.id] ? lastLine : null;
  const isBlockedByInteraction = Boolean(pendingQuestion || pendingRoleplayChoice);

  useEffect(() => {
    if (isFinished || revealedCount <= 1) return;
    const t = window.setTimeout(() => {
      bottomSentinelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 80);
    return () => window.clearTimeout(t);
  }, [revealedCount, isFinished]);

  useEffect(() => {
    if (!lastLine || isFinished || lastLine.roleplayChoices) return;
    void audioEngine.speak(lastLine.pt, { id: `story_${story.id}_${lastLine.id}`, silentMissingVoice: true });
    return () => {
      audioEngine.stop();
    };
  }, [lastLine?.id, story.id, isFinished, lastLine?.roleplayChoices]);

  const progressPct = isFinished
    ? 100
    : Math.round((revealedCount / Math.max(1, story.lines.length)) * 100);

  const totalChecks = story.lines.filter((l) => Boolean(l.question || l.roleplayChoices)).length;
  const correctQuestions = Object.values(answeredQuestions).filter((a) => a.correct).length;
  const idealChoices = Object.values(answeredChoices).filter((a) => a.naturalness !== 'off').length;
  const totalScore = correctQuestions + idealChoices;

  const findCharacterTone = (speakerName: string, role: StorySpeakerRole): StoryCharacter['tone'] => {
    const matched = story.characters.find((c) =>
      speakerName.toLowerCase().includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(speakerName.toLowerCase())
    );
    if (matched) return matched.tone;
    if (role === 'a') return 'sky';
    if (role === 'c') return 'amber';
    if (role === 'd') return 'purple';
    return 'fuchsia';
  };

  const handleAdvance = () => {
    if (isBlockedByInteraction) return;
    playTapHaptic();
    if (revealedCount < story.lines.length) {
      setRevealedCount((c) => c + 1);
    } else {
      playSoundHaptic('complete');
      setIsFinished(true);
      onComplete?.(story.id);
    }
  };

  const handlePickOption = (lineId: string, optionIdx: number, correctIndex: number) => {
    if (answeredQuestions[lineId]) return;
    const isCorrect = optionIdx === correctIndex;
    const nextStreak = isCorrect ? comboStreak + 1 : 0;
    setComboStreak(nextStreak);
    playAnswerOutcomeFeedback(isCorrect ? 'correct' : 'incorrect', { comboStreak: nextStreak });
    setAnsweredQuestions((prev) => ({
      ...prev,
      [lineId]: { chosen: optionIdx, correct: isCorrect },
    }));
  };

  const handlePickRoleplay = (
    lineId: string,
    choiceIdx: number,
    choice: NonNullable<(typeof story.lines)[number]['roleplayChoices']>[number]
  ) => {
    if (answeredChoices[lineId]) return;
    const verdict =
      choice.naturalness === 'ideal'
        ? 'correct'
        : choice.naturalness === 'formal'
          ? 'partial'
          : 'incorrect';
    const nextStreak = choice.naturalness === 'off' ? 0 : comboStreak + 1;
    setComboStreak(nextStreak);
    playAnswerOutcomeFeedback(verdict, { comboStreak: nextStreak });
    setAnsweredChoices((prev) => ({
      ...prev,
      [lineId]: {
        chosen: choiceIdx,
        naturalness: choice.naturalness,
        feedbackEs: choice.feedbackEs,
        pt: choice.pt,
        es: choice.es,
      },
    }));
    void audioEngine.speak(choice.pt, { id: `story_rp_${story.id}_${lineId}`, silentMissingVoice: true });
  };

  const toggleHint = (lineId: string) => {
    playTapHaptic();
    setShowTranslations((prev) => ({ ...prev, [lineId]: !prev[lineId] }));
  };

  if (isFinished) {
    return (
      <div
        className="w-full max-w-xl mx-auto px-3 py-6 sm:py-10 animate-section-enter"
        data-testid="story-complete-card"
      >
        <div className="relative overflow-hidden rounded-3xl bg-[#160D2B]/96 border border-purple-300/35 border-b-4 border-b-purple-900 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
          <div className="duo-vfx-sparkle-field pointer-events-none" aria-hidden="true" />
          <div className="flex justify-center">
            <div className="relative h-20 w-20 rounded-3xl bg-gradient-to-br from-fuchsia-500 via-purple-600 to-sky-500 border border-white/30 flex items-center justify-center shadow-[0_14px_40px_-8px_rgba(192,132,252,0.75)]">
              <CheckCircle2 className="w-10 h-10 text-white" aria-hidden="true" />
              <span className="duo-orb-pulse" aria-hidden="true" />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-fuchsia-300">
              {story.mode === 'roleplay' ? 'Roleplay completado' : 'Conversación completada'} · {story.cefrLevel}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
              {story.title}
            </h1>
            <p className="text-sm text-purple-200/85 mt-1">{story.ptTitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto">
            <div className="rounded-2xl bg-sky-500/14 border border-sky-300/28 p-3">
              <p className="text-[11px] text-sky-200">Voces</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {story.characters.length}
              </p>
            </div>
            <div className="rounded-2xl bg-purple-500/16 border border-purple-300/28 p-3">
              <p className="text-[11px] text-purple-200">Turnos</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {story.lines.length}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-500/14 border border-amber-300/28 p-3">
              <p className="text-[11px] text-amber-200">Aciertos</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {totalChecks > 0 ? `${totalScore}/${totalChecks}` : '—'}
              </p>
            </div>
          </div>

          {story.learningPoints.length > 0 && (
            <div className="text-left rounded-2xl bg-white/[0.04] border border-purple-300/20 p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Lo que aprendiste
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-purple-100/90 leading-relaxed">
                {story.learningPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 mt-1 shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {onContinueNextStep && (
              <button
                type="button"
                data-testid="lesson-next-node-btn"
                onClick={() => {
                  playTapHaptic();
                  onContinueNextStep();
                }}
                className="duo-tactile-btn duo-btn-sheen inline-flex items-center gap-2 min-h-[48px] px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 border border-purple-200/40 border-b-purple-800 text-white text-sm font-bold"
              >
                <span className="truncate max-w-[230px]">
                  {nextStepLabel ?? 'Siguiente paso'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                onExit();
              }}
              className="duo-tactile-btn inline-flex items-center gap-2 min-h-[48px] px-5 rounded-2xl bg-white/8 hover:bg-white/14 border border-purple-300/25 border-b-purple-900 text-sm font-semibold text-purple-100"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${isPhoneMode ? 'min-h-[calc(100dvh-20px)] px-3.5 py-3' : 'max-w-2xl mx-auto py-2 space-y-5'}`}
      data-testid="story-lesson-player"
    >
      {/* Clean top progress bar (zero brand header above!) */}
      <div className="flex items-center gap-3 shrink-0 pb-3 pt-1">
        <button
          type="button"
          onClick={() => {
            audioEngine.stop();
            onExit();
          }}
          aria-label="Salir de la conversación"
          className="h-10 w-10 rounded-xl bg-[#14171F] hover:bg-[#1C202A] border border-white/10 inline-flex items-center justify-center text-slate-200 shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex-1 h-3 rounded-full bg-[#14171F] border border-white/[0.06] overflow-hidden p-[2px]">
          <div
            className="h-full rounded-full bg-violet-500 transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 shrink-0">
          <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="font-mono-tabular">
            {revealedCount}/{story.lines.length}
          </span>
        </span>
      </div>

      {/* Story Title & Cast strip */}
      <div className="text-center pb-3 space-y-2.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
          {story.mode === 'roleplay' ? 'Roleplay interactivo' : 'Conversación'} · {story.cefrLevel} · {story.registerNote}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
          {story.title}
        </h1>
        <p className="text-xs sm:text-sm text-purple-300/85 max-w-lg mx-auto">{story.summaryEs}</p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {story.characters.map((ch) => (
            <div
              key={ch.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.04] border border-purple-300/18 pl-1 pr-2.5 py-0.5 text-[11px] text-purple-100"
            >
              <span
                className={`h-5 w-5 rounded-full border text-[10px] font-bold inline-flex items-center justify-center ${TONE_AVATAR_STYLES[ch.tone]}`}
              >
                {getSpeakerInitials(ch.name)}
              </span>
              <span className="font-semibold">{ch.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-person dialogue stream */}
      <div className="flex-1 space-y-3.5 pb-6">
        {story.lines.slice(0, revealedCount).map((line) => {
          const isNarrator = line.role === 'narrator';
          const isRightAligned = line.role === 'b' || line.role === 'learner' || line.role === 'd';
          const showEs = Boolean(showTranslations[line.id]);
          const ans = answeredQuestions[line.id];
          const chosenRp = answeredChoices[line.id];
          const tone = findCharacterTone(line.speaker, line.role);

          const displayPt = chosenRp ? chosenRp.pt : line.pt;
          const displayEs = chosenRp ? chosenRp.es : line.es;

          return (
            <div key={line.id} className="space-y-3 animate-section-enter">
              {line.roleplayChoices && !chosenRp ? (
                <div className="rounded-2xl bg-[#190F31]/95 border border-fuchsia-300/40 p-4 space-y-3 shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-fuchsia-300">
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tu turno · Elige cómo responder ({line.speaker})</span>
                  </div>
                  <div className="grid gap-2">
                    {line.roleplayChoices.map((choice, idx) => (
                      <button
                        key={choice.pt}
                        type="button"
                        data-testid={`roleplay-choice-${idx}`}
                        onClick={() => handlePickRoleplay(line.id, idx, choice)}
                        className="duo-tactile-btn w-full min-h-[52px] px-4 py-3 rounded-xl border border-purple-300/24 border-b-purple-900/70 bg-white/[0.06] hover:bg-purple-500/20 text-left space-y-0.5 transition-colors"
                      >
                        <p className="text-sm font-medium text-white leading-snug">{choice.pt}</p>
                        <p className="text-xs text-purple-300/80">{choice.es}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className={`flex items-end gap-2 ${
                    isNarrator ? 'justify-center' : isRightAligned ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isNarrator && !isRightAligned && (
                    <span
                      className={`h-8 w-8 rounded-full border text-[11px] font-bold inline-flex items-center justify-center shrink-0 mb-1 ${TONE_AVATAR_STYLES[tone]}`}
                    >
                      {getSpeakerInitials(line.speaker)}
                    </span>
                  )}

                  <div
                    className={`max-w-[86%] rounded-2xl p-3.5 sm:p-4 border ${ROLE_BUBBLE_STYLES[line.role]}`}
                  >
                    {!isNarrator && (
                      <p
                        className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${ROLE_LABEL_COLOR[line.role]}`}
                      >
                        {line.speaker}
                      </p>
                    )}

                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          playTapHaptic();
                          void audioEngine.speak(displayPt, { id: `story_replay_${line.id}` });
                        }}
                        aria-label={`Escuchar: ${displayPt}`}
                        className="mt-0.5 h-8 w-8 rounded-full bg-sky-500/18 hover:bg-sky-500/30 border border-sky-300/30 inline-flex items-center justify-center text-sky-300 shrink-0"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <div className="min-w-0 text-left">
                        <p className="text-sm sm:text-base font-medium leading-relaxed text-white">
                          {displayPt}
                        </p>
                        {showEs && (
                          <p className="text-xs sm:text-sm text-purple-200/85 mt-1.5 pt-1.5 border-t border-white/10">
                            {displayEs}
                          </p>
                        )}
                      </div>
                    </div>

                    {line.registerTip && (
                      <p className="mt-2.5 rounded-xl bg-amber-500/10 border border-amber-300/22 px-3 py-1.5 text-[11px] sm:text-xs text-amber-100/95 text-left">
                        {line.registerTip}
                      </p>
                    )}

                    {chosenRp && (
                      <p
                        className={`mt-2.5 rounded-xl border px-3 py-1.5 text-xs text-left ${
                          chosenRp.naturalness === 'ideal'
                            ? 'bg-sky-500/16 border-sky-300/30 text-sky-100'
                            : chosenRp.naturalness === 'formal'
                              ? 'bg-purple-500/18 border-purple-300/30 text-purple-100'
                              : 'bg-red-500/18 border-red-400/35 text-red-100'
                        }`}
                      >
                        {chosenRp.feedbackEs}
                      </p>
                    )}

                    <div className="mt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleHint(line.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-300/90 hover:text-white"
                      >
                        <Languages className="w-3 h-3" aria-hidden="true" />
                        <span>{showEs ? 'Ocultar español' : 'Ver en español'}</span>
                      </button>
                    </div>
                  </div>

                  {!isNarrator && isRightAligned && (
                    <span
                      className={`h-8 w-8 rounded-full border text-[11px] font-bold inline-flex items-center justify-center shrink-0 mb-1 ${TONE_AVATAR_STYLES[tone]}`}
                    >
                      {getSpeakerInitials(line.speaker)}
                    </span>
                  )}
                </div>
              )}

              {/* Embedded comprehension check card */}
              {line.question && (
                <div className="rounded-2xl bg-[#160D2B]/95 border border-purple-300/35 p-4 space-y-3 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Comprensión</span>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-white">
                    {line.question.prompt}
                  </p>
                  <div className="grid gap-2">
                    {line.question.options.map((opt, idx) => {
                      const isCorrectOpt = idx === line.question!.correctIndex;
                      const isChosen = ans?.chosen === idx;
                      let style =
                        'bg-white/6 hover:bg-white/12 border-purple-300/22 border-b-purple-300/35 text-purple-50';
                      if (ans) {
                        if (isCorrectOpt) {
                          style =
                            'bg-sky-500/28 border-sky-300 border-b-sky-400 text-sky-50 font-semibold';
                        } else if (isChosen && !isCorrectOpt) {
                          style =
                            'bg-red-500/28 border-red-400 border-b-red-500 text-red-50 font-semibold';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(ans)}
                          onClick={() =>
                            handlePickOption(line.id, idx, line.question!.correctIndex)
                          }
                          className={`duo-tactile-btn w-full min-h-[46px] px-4 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition-colors ${style}`}
                        >
                          <span>{opt}</span>
                          {ans && isCorrectOpt && (
                            <CheckCircle2 className="w-4 h-4 text-sky-200 shrink-0" />
                          )}
                          {ans && isChosen && !isCorrectOpt && (
                            <XCircle className="w-4 h-4 text-red-200 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {ans && (
                    <p
                      className={`text-xs sm:text-sm rounded-xl px-3 py-2 ${
                        ans.correct
                          ? 'bg-sky-500/16 text-sky-100 border border-sky-300/30'
                          : 'bg-amber-500/16 text-amber-100 border border-amber-300/30'
                      }`}
                    >
                      {line.question.explanation}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div ref={bottomSentinelRef} className="h-1" aria-hidden="true" />
      </div>

      {/* Bottom tactile Continue CTA in normal flow */}
      <div className="pt-2 pb-6">
        <button
          type="button"
          data-testid="story-continue-btn"
          disabled={isBlockedByInteraction}
          onClick={handleAdvance}
          className={`duo-tactile-btn duo-btn-sheen w-full min-h-[52px] rounded-2xl border text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
            isBlockedByInteraction
              ? 'bg-white/8 border-purple-300/20 border-b-purple-900/50 text-purple-300/70 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 border-purple-200/40 border-b-purple-900 text-white shadow-lg shadow-purple-950/60'
          }`}
        >
          <span>
            {pendingRoleplayChoice
              ? 'Elige tu respuesta para seguir'
              : pendingQuestion
                ? 'Responde la pregunta para seguir'
                : revealedCount < story.lines.length
                  ? 'Continuar'
                  : 'Finalizar conversación'}
          </span>
          {!isBlockedByInteraction && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
