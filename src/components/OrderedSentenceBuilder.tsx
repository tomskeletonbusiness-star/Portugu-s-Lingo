import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isModalDialogOpen } from '../utils/keyboardContinue';
import {
  getShortcutDigitLabel,
  resolveBankIndexFromDigitKey,
} from '../utils/sentenceOrderState';
import { playTapHaptic } from '../utils/soundHaptics';
import { GlossedWordToken } from '../utils/wordGloss';

interface OrderedSentenceBuilderProps {
  tokens: GlossedWordToken[];
  orderedIndices: number[];
  locked?: boolean;
  isPhoneMode?: boolean;
  bankTestId?: string;
  orderedTestId?: string;
  onToggleBankIndex: (bankIndex: number) => void;
  onMovePosition: (fromPos: number, toPos: number) => void;
}

export function OrderedSentenceBuilder({
  tokens,
  orderedIndices,
  locked = false,
  isPhoneMode = false,
  bankTestId = 'sentence-order-word-bank',
  orderedTestId = 'sentence-order-placed-area',
  onToggleBankIndex,
  onMovePosition,
}: OrderedSentenceBuilderProps) {
  const [dragFromPos, setDragFromPos] = useState<number | null>(null);
  const [dragOverPos, setDragOverPos] = useState<number | null>(null);
  const keyHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keyHandlerRef.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  keyHandlerRef.current = (e: KeyboardEvent) => {
    if (locked || e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    if (isModalDialogOpen()) return;

    const activeEl = document.activeElement ?? e.target;
    if (activeEl instanceof Element) {
      const interactiveField = activeEl.closest('input, textarea, select, [contenteditable="true"]');
      if (interactiveField) {
        const isDisabled =
          interactiveField instanceof HTMLInputElement && interactiveField.disabled;
        if (!isDisabled) return;
      }
    }

    const bankIdx = resolveBankIndexFromDigitKey(e.key, tokens.length);
    if (bankIdx === null) return;

    e.preventDefault();
    playTapHaptic();
    onToggleBankIndex(bankIdx);
  };

  const totalCount = tokens.length;
  const placedCount = orderedIndices.length;
  const remainingCount = Math.max(0, totalCount - placedCount);
  const maxNumberHint =
    totalCount <= 9 ? `1–${totalCount}` : totalCount === 10 ? '1–9 y 0' : '1–9 y 0';

  return (
    <div className={`${isPhoneMode ? 'space-y-4' : 'space-y-5'} w-full max-w-full min-w-0`}>
      {/* Minimal Status Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 text-xs text-purple-300/90 min-w-0">
          <span
            className="font-mono-tabular font-semibold text-purple-100"
            data-testid="sentence-word-count"
          >
            {placedCount} / {totalCount}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {remainingCount === 0
              ? 'Lista para comprobar'
              : `Faltan ${remainingCount} ${remainingCount === 1 ? 'ficha' : 'fichas'}`}
          </span>
        </div>
        {!isPhoneMode && totalCount > 0 && (
          <p className="hidden sm:block text-[11px] text-purple-300/75">
            Teclas <span className="font-mono-tabular text-purple-100">{maxNumberHint}</span> colocan o quitan · Arrastra para reordenar
          </p>
        )}
      </div>

      {/* 3 Horizontal Lined Answer Rows (Duolingo Screenshot 1 structure in dark purple palette) */}
      <div className="relative w-full max-w-full min-w-0">
        {/* Background notebook-style guide lines */}
        <div
          aria-hidden="true"
          className={`pointer-events-none flex flex-col justify-between ${
            isPhoneMode ? 'min-h-[126px]' : 'min-h-[138px]'
          }`}
        >
          <div className="flex-1 border-b border-purple-300/20" />
          <div className="flex-1 border-b border-purple-300/20" />
          <div className="flex-1 border-b border-purple-300/20" />
        </div>

        {/* Placed Pills Overlay snugly seated on the guide rows */}
        <div
          className={`absolute inset-0 w-full max-w-full min-w-0 overflow-y-auto overflow-x-hidden flex flex-wrap content-start items-center ${
            isPhoneMode ? 'gap-x-1.5 gap-y-2 py-1' : 'gap-x-2 gap-y-3 py-1.5'
          }`}
          data-testid={orderedTestId}
        >
          {orderedIndices.length === 0 ? (
            <span className="sr-only">
              Toca las fichas de abajo para armar tu respuesta.
            </span>
          ) : (
            orderedIndices.map((bankIdx, pos) => {
              const tok = tokens[bankIdx];
              if (!tok) return null;
              const isDragTarget = dragOverPos === pos && dragFromPos !== null && dragFromPos !== pos;

              return (
                <div
                  key={`placed-${bankIdx}`}
                  data-placed-position={pos}
                  data-placed-word={tok.word}
                  draggable={!locked}
                  onDragStart={(e) => {
                    if (locked) return;
                    if (document.activeElement instanceof HTMLElement) {
                      document.activeElement.blur();
                    }
                    setDragFromPos(pos);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(pos));
                  }}
                  onDragOver={(e) => {
                    if (locked) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverPos !== pos) setDragOverPos(pos);
                  }}
                  onDragLeave={() => {
                    if (dragOverPos === pos) setDragOverPos(null);
                  }}
                  onDrop={(e) => {
                    if (locked) return;
                    e.preventDefault();
                    const rawFrom = e.dataTransfer.getData('text/plain');
                    const parsedFrom = rawFrom !== '' ? Number(rawFrom) : dragFromPos;
                    if (
                      parsedFrom !== null &&
                      !Number.isNaN(parsedFrom) &&
                      parsedFrom !== pos
                    ) {
                      playTapHaptic();
                      onMovePosition(parsedFrom, pos);
                    }
                    setDragFromPos(null);
                    setDragOverPos(null);
                  }}
                  onDragEnd={() => {
                    setDragFromPos(null);
                    setDragOverPos(null);
                  }}
                  className={`duo-tactile-btn max-w-full min-w-0 inline-flex items-center rounded-2xl border transition-colors overflow-hidden ${
                    isDragTarget
                      ? 'bg-purple-400/38 border-fuchsia-300 border-b-purple-600'
                      : 'bg-[#21143E] border-purple-300/42 border-b-purple-500/55 hover:bg-[#2B1B50]'
                  } ${!locked ? 'cursor-grab active:cursor-grabbing' : ''}`}
                >
                  {!locked && !isPhoneMode && pos > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (e.detail > 0) e.currentTarget.blur();
                        playTapHaptic();
                        onMovePosition(pos, pos - 1);
                      }}
                      aria-label={`Mover "${tok.word}" a la izquierda`}
                      title="Mover a la izquierda"
                      className="w-6 shrink-0 h-10 flex items-center justify-center text-purple-300/75 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={locked}
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      playTapHaptic();
                      onToggleBankIndex(bankIdx);
                    }}
                    onKeyDown={(e) => {
                      if (locked) return;
                      if (e.key === 'ArrowLeft' && pos > 0) {
                        e.preventDefault();
                        playTapHaptic();
                        onMovePosition(pos, pos - 1);
                      } else if (e.key === 'ArrowRight' && pos < orderedIndices.length - 1) {
                        e.preventDefault();
                        playTapHaptic();
                        onMovePosition(pos, pos + 1);
                      }
                    }}
                    title="Toca para quitar de la oración"
                    className={`min-w-0 max-w-full ${
                      isPhoneMode ? 'px-3.5 py-2' : 'px-4 py-2'
                    } text-center transition-colors disabled:cursor-default`}
                  >
                    <span className="block text-sm sm:text-base font-semibold text-purple-50 leading-tight whitespace-nowrap">
                      {tok.word}
                    </span>
                    {tok.gloss && !isPhoneMode && (
                      <span className="block text-[10px] text-purple-200/75 mt-0.5 leading-tight truncate max-w-[140px]">
                        {tok.gloss}
                      </span>
                    )}
                  </button>

                  {!locked && !isPhoneMode && pos < orderedIndices.length - 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (e.detail > 0) e.currentTarget.blur();
                        playTapHaptic();
                        onMovePosition(pos, pos + 1);
                      }}
                      aria-label={`Mover "${tok.word}" a la derecha`}
                      title="Mover a la derecha"
                      className="w-6 shrink-0 h-10 flex items-center justify-center text-purple-300/75 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Centered Tactile 3D Pill Word Bank — placed pills leave recessed ghost slots so nothing jumps */}
      <div className="w-full max-w-full min-w-0 pt-2">
        <div
          className={`w-full max-w-full min-w-0 overflow-hidden flex flex-wrap justify-center ${
            isPhoneMode ? 'gap-2' : 'gap-2.5'
          }`}
          data-testid={bankTestId}
        >
          {tokens.map((tok, bankIdx) => {
            const isPlaced = orderedIndices.includes(bankIdx);
            const shortcut = getShortcutDigitLabel(bankIdx);

            return (
              <button
                key={`${tok.word}-bank-${bankIdx}`}
                type="button"
                disabled={locked}
                data-bank-index={bankIdx}
                data-bank-placed={isPlaced ? 'true' : 'false'}
                aria-pressed={isPlaced}
                aria-label={isPlaced ? `${tok.word} (colocada, toca para quitar)` : tok.word}
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  playTapHaptic();
                  onToggleBankIndex(bankIdx);
                }}
                className={`duo-tactile-btn max-w-full min-w-0 min-h-[44px] ${
                  isPhoneMode ? 'px-3.5 py-2' : 'px-4 py-2.5'
                } rounded-2xl border text-center transition-colors disabled:opacity-50 ${
                  isPlaced
                    ? 'bg-white/[0.04] border-purple-300/12 border-b-purple-300/12 text-transparent hover:bg-white/[0.07]'
                    : 'bg-[#19102E] hover:bg-[#241645] border-purple-300/28 border-b-purple-400/42 text-purple-50 shadow-sm shadow-black/40'
                }`}
              >
                <span className="flex items-center justify-center gap-1.5 text-sm sm:text-base font-semibold leading-tight whitespace-nowrap">
                  {!isPhoneMode && shortcut && !isPlaced && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-black/35 text-[10px] font-mono-tabular text-purple-300/85 shrink-0">
                      {shortcut}
                    </span>
                  )}
                  <span>{tok.word}</span>
                </span>
                {tok.gloss && (
                  <span
                    className={`block text-[10px] mt-0.5 leading-tight truncate max-w-[140px] mx-auto ${
                      isPlaced ? 'text-transparent' : 'text-purple-200/75'
                    }`}
                  >
                    {tok.gloss}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
