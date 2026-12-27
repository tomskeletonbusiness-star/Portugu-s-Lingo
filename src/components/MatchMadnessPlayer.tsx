import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Flame,
  RotateCcw,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { ALL_VOCAB_ITEMS, getCategoryById } from '../data/categories';
import { VocabItem } from '../types/learning';
import { audioEngine } from '../utils/audio';
import { trueShuffle } from '../utils/random';
import { playAnswerOutcomeFeedback, playSoundHaptic, playTapHaptic } from '../utils/soundHaptics';

interface MatchMadnessPlayerProps {
  title: string;
  categoryId?: string;
  durationSeconds?: number;
  targetMatches?: number;
  isPhoneMode?: boolean;
  nextStepLabel?: string;
  onContinueNextStep?: () => void;
  onComplete?: (stats: { matched: number; mistakes: number; bestCombo: number }) => void;
  onExit: () => void;
}

interface ActiveSlot {
  word: VocabItem | null;
  status: 'idle' | 'matched' | 'wrong';
}

const VISIBLE_SLOTS = 5;

function buildBoardPool(categoryId?: string): VocabItem[] {
  const cat = categoryId ? getCategoryById(categoryId) : undefined;
  const catWords = cat ? cat.subsections.flatMap((s) => s.items) : [];
  if (catWords.length >= 12) return trueShuffle(catWords);
  // Blend category words with general pool so timed sprints never run dry
  const seen = new Set(catWords.map((w) => w.id));
  const extras = trueShuffle(ALL_VOCAB_ITEMS.filter((w) => !seen.has(w.id))).slice(
    0,
    Math.max(18, 24 - catWords.length)
  );
  return trueShuffle([...catWords, ...extras]);
}

export function MatchMadnessPlayer({
  title,
  categoryId,
  durationSeconds = 60,
  targetMatches = 12,
  isPhoneMode = false,
  nextStepLabel,
  onContinueNextStep,
  onComplete,
  onExit,
}: MatchMadnessPlayerProps) {
  const [pool] = useState<VocabItem[]>(() => buildBoardPool(categoryId));
  const nextPoolIdxRef = useRef(VISIBLE_SLOTS);

  const initColumns = useMemo(() => {
    const first = pool.slice(0, VISIBLE_SLOTS);
    return {
      left: first.map((w) => ({ word: w, status: 'idle' as const })),
      right: trueShuffle(first).map((w) => ({ word: w, status: 'idle' as const })),
    };
  }, [pool]);

  const [leftSlots, setLeftSlots] = useState<ActiveSlot[]>(initColumns.left);
  const [rightSlots, setRightSlots] = useState<ActiveSlot[]>(initColumns.right);
  const [selectedLeftIdx, setSelectedLeftIdx] = useState<number | null>(null);
  const [selectedRightIdx, setSelectedRightIdx] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [matchedCount, setMatchedCount] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [finished, setFinished] = useState(false);

  const matchedRef = useRef(0);
  const mistakesRef = useRef(0);
  const bestComboRef = useRef(0);

  // Countdown timer
  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(id);
          setFinished(true);
          playSoundHaptic('complete');
          onComplete?.({
            matched: matchedRef.current,
            mistakes: mistakesRef.current,
            bestCombo: bestComboRef.current,
          });
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished, onComplete]);

  const drawNextWord = (): VocabItem => {
    const idx = nextPoolIdxRef.current % pool.length;
    nextPoolIdxRef.current += 1;
    return pool[idx];
  };

  const evaluatePair = (lIdx: number, rIdx: number) => {
    const leftWord = leftSlots[lIdx]?.word;
    const rightWord = rightSlots[rIdx]?.word;
    if (!leftWord || !rightWord) return;

    if (leftWord.id === rightWord.id) {
      playAnswerOutcomeFeedback('correct');
      void audioEngine.speak(leftWord.pt, {
        id: `mm_${leftWord.id}`,
        silentMissingVoice: true,
      });

      const nextMatched = matchedRef.current + 1;
      matchedRef.current = nextMatched;
      setMatchedCount(nextMatched);

      setCombo((prev) => {
        const next = prev + 1;
        if (next > bestComboRef.current) {
          bestComboRef.current = next;
          setBestCombo(next);
        }
        return next;
      });

      setLeftSlots((prev) =>
        prev.map((s, i) => (i === lIdx ? { ...s, status: 'matched' } : s))
      );
      setRightSlots((prev) =>
        prev.map((s, i) => (i === rIdx ? { ...s, status: 'matched' } : s))
      );
      setSelectedLeftIdx(null);
      setSelectedRightIdx(null);

      if (nextMatched >= targetMatches) {
        window.setTimeout(() => {
          setFinished(true);
          playSoundHaptic('complete');
          onComplete?.({
            matched: nextMatched,
            mistakes: mistakesRef.current,
            bestCombo: bestComboRef.current,
          });
        }, 280);
        return;
      }

      // Dynamically replace cleared pair with a fresh word after brief flash
      const replacement = drawNextWord();
      window.setTimeout(() => {
        setLeftSlots((prev) =>
          prev.map((s, i) => (i === lIdx ? { word: replacement, status: 'idle' } : s))
        );
        setRightSlots((prev) =>
          prev.map((s, i) => (i === rIdx ? { word: replacement, status: 'idle' } : s))
        );
      }, 260);
    } else {
      playAnswerOutcomeFeedback('incorrect');
      mistakesRef.current += 1;
      setMistakes(mistakesRef.current);
      setCombo(0);

      setLeftSlots((prev) =>
        prev.map((s, i) => (i === lIdx ? { ...s, status: 'wrong' } : s))
      );
      setRightSlots((prev) =>
        prev.map((s, i) => (i === rIdx ? { ...s, status: 'wrong' } : s))
      );
      setSelectedLeftIdx(null);
      setSelectedRightIdx(null);

      window.setTimeout(() => {
        setLeftSlots((prev) =>
          prev.map((s, i) => (i === lIdx && s.status === 'wrong' ? { ...s, status: 'idle' } : s))
        );
        setRightSlots((prev) =>
          prev.map((s, i) => (i === rIdx && s.status === 'wrong' ? { ...s, status: 'idle' } : s))
        );
      }, 360);
    }
  };

  const handleTapLeft = (idx: number) => {
    if (finished || leftSlots[idx].status !== 'idle') return;
    playTapHaptic();
    if (selectedRightIdx !== null) {
      evaluatePair(idx, selectedRightIdx);
      return;
    }
    setSelectedLeftIdx((prev) => (prev === idx ? null : idx));
  };

  const handleTapRight = (idx: number) => {
    if (finished || rightSlots[idx].status !== 'idle') return;
    playTapHaptic();
    if (selectedLeftIdx !== null) {
      evaluatePair(selectedLeftIdx, idx);
      return;
    }
    setSelectedRightIdx((prev) => (prev === idx ? null : idx));
  };

  const handleRestart = () => {
    const fresh = buildBoardPool(categoryId);
    const first = fresh.slice(0, VISIBLE_SLOTS);
    nextPoolIdxRef.current = VISIBLE_SLOTS;
    matchedRef.current = 0;
    mistakesRef.current = 0;
    bestComboRef.current = 0;
    setLeftSlots(first.map((w) => ({ word: w, status: 'idle' })));
    setRightSlots(trueShuffle(first).map((w) => ({ word: w, status: 'idle' })));
    setSelectedLeftIdx(null);
    setSelectedRightIdx(null);
    setTimeLeft(durationSeconds);
    setMatchedCount(0);
    setMistakes(0);
    setCombo(0);
    setBestCombo(0);
    setFinished(false);
  };

  if (finished) {
    const accuracy =
      matchedCount + mistakes > 0
        ? Math.round((matchedCount / (matchedCount + mistakes)) * 100)
        : 0;
    return (
      <div
        className="w-full max-w-lg mx-auto px-3 py-8 animate-section-enter"
        data-testid="match-madness-complete"
      >
        <div className="rounded-3xl bg-[#160D2B]/96 border border-amber-300/35 border-b-4 border-b-purple-900 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-fuchsia-500 flex items-center justify-center shadow-lg">
            <Trophy className="w-8 h-8 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {matchedCount >= targetMatches ? '¡Desafío superado!' : 'Tiempo completado'}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1">
              {title}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-sky-500/15 border border-sky-300/30 p-3">
              <p className="text-[11px] text-sky-200">Parejas</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {matchedCount}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-500/15 border border-amber-300/30 p-3">
              <p className="text-[11px] text-amber-200">Mejor racha</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                ×{bestCombo}
              </p>
            </div>
            <div className="rounded-2xl bg-purple-500/18 border border-purple-300/30 p-3">
              <p className="text-[11px] text-purple-200">Precisión</p>
              <p className="font-mono-tabular text-xl font-bold text-white mt-0.5">
                {accuracy}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {onContinueNextStep && (
              <button
                type="button"
                data-testid="lesson-next-node-btn"
                onClick={() => {
                  playTapHaptic();
                  onContinueNextStep();
                }}
                className="duo-tactile-btn inline-flex items-center gap-2 min-h-[48px] px-5 rounded-2xl bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 border border-purple-200/40 border-b-purple-800 text-white text-sm font-bold"
              >
                <span className="truncate max-w-[220px]">
                  {nextStepLabel ?? 'Siguiente paso'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={handleRestart}
              className="duo-tactile-btn inline-flex items-center gap-2 min-h-[48px] px-5 rounded-2xl bg-white/8 hover:bg-white/14 border border-purple-300/25 border-b-purple-900 text-sm font-semibold text-purple-100"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Jugar otra vez</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-medium text-purple-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const timePct = Math.max(0, Math.min(100, (timeLeft / durationSeconds) * 100));

  return (
    <div
      className={`flex flex-col ${isPhoneMode ? 'px-3.5 py-3' : 'max-w-2xl mx-auto py-3'} space-y-5`}
      data-testid="match-madness-player"
    >
      {/* Top Bar: Exit + Countdown Bar + Combo */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            audioEngine.stop();
            onExit();
          }}
          aria-label="Salir de parejas rápidas"
          className="h-10 w-10 rounded-xl bg-[#14171F] hover:bg-[#1C202A] border border-white/10 inline-flex items-center justify-center text-slate-200 shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="flex-1 h-3 rounded-full bg-[#14171F] border border-white/[0.06] overflow-hidden p-[2px]">
          <div
            className={`h-full rounded-full transition-all duration-1000 linear ${
              timeLeft <= 10 ? 'bg-red-500' : 'bg-amber-500'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>

        <span
          className={`inline-flex items-center gap-1 font-mono-tabular text-sm font-bold shrink-0 ${
            timeLeft <= 10 ? 'text-red-400' : 'text-amber-400'
          }`}
        >
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>{timeLeft}s</span>
        </span>
      </div>

      {/* Title & Live Match Score */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Parejas rápidas</span>
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-white">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-300/45 text-xs font-bold font-mono-tabular text-amber-200">
              <Flame className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>×{combo}</span>
            </span>
          )}
          <span className="px-3 py-1 rounded-xl bg-purple-500/20 border border-purple-300/35 text-xs font-bold font-mono-tabular text-purple-100">
            {matchedCount}/{targetMatches}
          </span>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-purple-200/85">
        Toca una palabra en portugués y su pareja en español lo más rápido posible.
      </p>

      {/* 2-Column Tactile Matching Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4" data-testid="match-madness-grid">
        <div className="space-y-2.5">
          {leftSlots.map((slot, idx) => {
            const isSelected = selectedLeftIdx === idx;
            let style =
              'bg-white/7 hover:bg-white/12 border-purple-300/24 border-b-purple-900/90 text-white';
            if (slot.status === 'matched') {
              style = 'bg-sky-500/30 border-sky-300 border-b-sky-600 text-sky-50 scale-[0.98]';
            } else if (slot.status === 'wrong') {
              style = 'bg-red-500/30 border-red-400 border-b-red-600 text-red-50';
            } else if (isSelected) {
              style =
                'bg-purple-500/38 border-fuchsia-300 border-b-purple-700 text-white ring-2 ring-fuchsia-300/40';
            }
            return (
              <button
                key={`left-${idx}`}
                type="button"
                onClick={() => handleTapLeft(idx)}
                className={`duo-tactile-btn w-full min-h-[60px] sm:min-h-[66px] px-3 sm:px-4 rounded-2xl border border-b-4 text-sm sm:text-base font-semibold transition-all flex items-center justify-center text-center leading-snug ${style}`}
              >
                <span className="break-words">{slot.word?.pt ?? ''}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightSlots.map((slot, idx) => {
            const isSelected = selectedRightIdx === idx;
            let style =
              'bg-white/7 hover:bg-white/12 border-purple-300/24 border-b-purple-900/90 text-purple-100';
            if (slot.status === 'matched') {
              style = 'bg-sky-500/30 border-sky-300 border-b-sky-600 text-sky-50 scale-[0.98]';
            } else if (slot.status === 'wrong') {
              style = 'bg-red-500/30 border-red-400 border-b-red-600 text-red-50';
            } else if (isSelected) {
              style =
                'bg-purple-500/38 border-fuchsia-300 border-b-purple-700 text-white ring-2 ring-fuchsia-300/40';
            }
            return (
              <button
                key={`right-${idx}`}
                type="button"
                onClick={() => handleTapRight(idx)}
                className={`duo-tactile-btn w-full min-h-[60px] sm:min-h-[66px] px-3 sm:px-4 rounded-2xl border border-b-4 text-sm sm:text-base font-medium transition-all flex items-center justify-center text-center leading-snug ${style}`}
              >
                <span className="break-words">{slot.word?.es ?? ''}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
