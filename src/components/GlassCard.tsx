import React from 'react';
import { Bookmark, RotateCcw, Volume2, Square, AlertCircle } from 'lucide-react';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children: React.ReactNode;
}

export function GlassCard({
  interactive = false,
  className = '',
  children,
  onMouseMove,
  ...rest
}: GlassCardProps) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactive) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      e.currentTarget.style.setProperty('--spotlight-x', `${x}px`);
      e.currentTarget.style.setProperty('--spotlight-y', `${y}px`);
    }
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`glass-surface rounded-2xl ${interactive ? 'glass-interactive' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

interface SpeakButtonProps {
  text: string;
  id?: string;
  audioUrl?: string;
  audioState: AudioStatusSnapshot;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function SpeakButton({
  text,
  id,
  audioUrl,
  audioState,
  label,
  compact = false,
  className = '',
}: SpeakButtonProps) {
  const itemKey = id ?? text;
  const isPlayingThis = audioState.isSpeaking && audioState.activeId === itemKey;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (e.detail > 0) e.currentTarget.blur();
    if (isPlayingThis) {
      audioEngine.stop();
    } else {
      void audioEngine.speak(text, { id: itemKey, audioUrl });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isPlayingThis ? `Detener audio de ${text}` : `Escuchar pronunciación de ${text}`}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
        isPlayingThis
          ? 'bg-purple-500/30 border-purple-300/60 text-purple-50'
          : 'bg-purple-500/12 border-purple-300/20 text-purple-100 hover:bg-purple-500/25 hover:border-purple-300/40'
      } ${compact ? 'h-10 w-10' : 'min-h-[40px] px-3.5 py-2 text-sm font-medium'} ${className}`}
    >
      {isPlayingThis ? (
        <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="w-4 h-4" aria-hidden="true" />
      )}
      {!compact && <span>{isPlayingThis ? 'Detener' : label ?? 'Escuchar'}</span>}
    </button>
  );
}

interface RepeatButtonProps {
  text: string;
  id?: string;
  audioUrl?: string;
}

export function RepeatAudioButton({ text, id, audioUrl }: RepeatButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (e.detail > 0) e.currentTarget.blur();
        void audioEngine.speak(text, { id: id ?? text, audioUrl });
      }}
      aria-label={`Repetir pronunciación de ${text}`}
      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-purple-300/20 bg-white/5 text-sm font-medium text-purple-100 hover:bg-white/10 hover:border-purple-300/35 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
    >
      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Repetir</span>
    </button>
  );
}

interface FavoriteButtonProps {
  saved: boolean;
  onToggle: () => void;
  itemLabel: string;
  compact?: boolean;
}

export function FavoriteButton({ saved, onToggle, itemLabel, compact = false }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-pressed={saved}
      aria-label={saved ? `Quitar "${itemLabel}" de Mi biblioteca` : `Guardar "${itemLabel}" en Mi biblioteca`}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
        saved
          ? 'bg-purple-500/28 border-purple-300/50 text-purple-50'
          : 'bg-white/5 border-purple-300/15 text-purple-200 hover:bg-white/10 hover:border-purple-300/35'
      } ${compact ? 'h-10 w-10' : 'min-h-[40px] px-3.5 py-2 text-sm font-medium'}`}
    >
      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
      {!compact && <span>{saved ? 'Guardado' : 'Guardar'}</span>}
    </button>
  );
}

interface AudioBannerProps {
  audioState: AudioStatusSnapshot;
  onOpenPronunciation: () => void;
  onDismissError: () => void;
}

export function AudioStatusBanner({
  audioState,
  onOpenPronunciation,
  onDismissError,
}: AudioBannerProps) {
  if (!audioState.isSpeaking && !audioState.lastError) return null;

  return (
    <div className="mb-5" role="status" aria-live="polite">
      {audioState.isSpeaking && audioState.activeText && (
        <div className="glass-surface rounded-xl px-4 py-3 flex items-center justify-between gap-4 border-purple-300/35">
          <div className="flex items-center gap-3 min-w-0">
            <Volume2 className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
            <p className="text-sm text-purple-50 truncate">
              <span className="text-purple-300 font-medium">Reproduciendo en pt-BR:</span>{' '}
              {audioState.activeText}
            </p>
          </div>
          <button
            type="button"
            onClick={() => audioEngine.stop()}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-purple-100 whitespace-nowrap shrink-0"
          >
            Detener
          </button>
        </div>
      )}

      {!audioState.isSpeaking && audioState.lastError && (
        <div className="glass-surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-amber-300/30">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-amber-100">{audioState.lastError}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPronunciation}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-300/15 hover:bg-amber-300/25 text-amber-100 whitespace-nowrap"
            >
              Ver guía y voces
            </button>
            <button
              type="button"
              onClick={onDismissError}
              className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-purple-200 whitespace-nowrap"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
