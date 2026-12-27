import { useState } from 'react';
import { ChevronRight, RotateCcw, Sparkles, Square, Volume2, VolumeX } from 'lucide-react';
import { AudioSettings } from '../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';

export interface AudioCoachFeedbackEvent {
  text: string;
  repeatCount: number;
  totalFailures: number;
  badgeLabel: string;
}

interface AudioCoachDockProps {
  audioSettings: AudioSettings;
  audioState: AudioStatusSnapshot;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  lastEvent?: AudioCoachFeedbackEvent | null;
}

export function AudioCoachDock({
  audioSettings,
  audioState,
  onUpdateAudioSettings,
  lastEvent,
}: AudioCoachDockProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1280 : false
  );

  if (collapsed) {
    return (
      <aside
        aria-label="Control lateral de audio inteligente"
        data-testid="audio-coach-dock"
        className="xl:sticky xl:top-24 xl:shrink-0 flex justify-end"
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-expanded={false}
          className="glass-surface inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-2xl border border-purple-300/25 hover:border-purple-300/45 text-xs font-semibold text-purple-50"
        >
          {audioSettings.autoSpeakOnAnswer ? (
            <Volume2 className="w-4 h-4 text-purple-300" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-purple-300/70" aria-hidden="true" />
          )}
          <span>
            Audio {audioSettings.autoSpeakOnAnswer ? (audioSettings.smartRepeatMode ? '3×' : '1×') : 'Off'}
          </span>
          {audioState.isSpeaking && audioState.repeatTotal > 1 && (
            <span className="font-mono-tabular text-[11px] text-purple-200">
              {audioState.repeatCurrent}/{audioState.repeatTotal}
            </span>
          )}
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Control lateral de audio inteligente"
      data-testid="audio-coach-dock"
      className="w-full xl:w-[252px] xl:shrink-0 xl:sticky xl:top-24"
    >
      <div className="glass-surface rounded-2xl p-3.5 border border-purple-300/22 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Volume2 className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold text-purple-50 truncate">
              Audio al responder
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Minimizar panel lateral de audio"
            className="p-1 rounded-lg text-purple-300 hover:text-purple-50 hover:bg-white/8 transition-colors"
            title="Minimizar panel"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-1 gap-2">
          {/* Toggle 1: Auto pronounce on every answer */}
          <button
            type="button"
            role="switch"
            aria-checked={audioSettings.autoSpeakOnAnswer}
            data-testid="toggle-auto-speak"
            onClick={() =>
              onUpdateAudioSettings({ autoSpeakOnAnswer: !audioSettings.autoSpeakOnAnswer })
            }
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors ${
              audioSettings.autoSpeakOnAnswer
                ? 'bg-purple-500/22 border-purple-300/40 text-purple-50'
                : 'bg-white/4 border-purple-300/14 text-purple-300 hover:bg-white/8'
            }`}
          >
            <div className="min-w-0">
              <span className="block text-xs font-medium leading-tight">Repetir al contestar</span>
              <span className="block text-[11px] text-purple-200/75 leading-tight mt-0.5">
                Suena si aciertas o fallas
              </span>
            </div>
            <span
              className={`font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                audioSettings.autoSpeakOnAnswer
                  ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                  : 'bg-white/5 border-purple-300/20 text-purple-300'
              }`}
            >
              {audioSettings.autoSpeakOnAnswer ? 'Sí' : 'No'}
            </span>
          </button>

          {/* Toggle 2: Smart 3x repetition when failing 2+ times */}
          <button
            type="button"
            role="switch"
            aria-checked={audioSettings.smartRepeatMode}
            disabled={!audioSettings.autoSpeakOnAnswer}
            data-testid="toggle-smart-repeat"
            onClick={() =>
              onUpdateAudioSettings({ smartRepeatMode: !audioSettings.smartRepeatMode })
            }
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors disabled:opacity-45 ${
              audioSettings.smartRepeatMode && audioSettings.autoSpeakOnAnswer
                ? 'bg-purple-500/22 border-purple-300/40 text-purple-50'
                : 'bg-white/4 border-purple-300/14 text-purple-300 hover:bg-white/8'
            }`}
          >
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-xs font-medium leading-tight">
                <Sparkles className="w-3 h-3 text-purple-300 shrink-0" aria-hidden="true" />
                <span>Modo inteligente (3×)</span>
              </span>
              <span className="block text-[11px] text-purple-200/75 leading-tight mt-0.5">
                Repite 3 veces si fallas 2+ veces
              </span>
            </div>
            <span
              className={`font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                audioSettings.smartRepeatMode && audioSettings.autoSpeakOnAnswer
                  ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                  : 'bg-white/5 border-purple-300/20 text-purple-300'
              }`}
            >
              {audioSettings.smartRepeatMode ? '3×' : '1×'}
            </span>
          </button>
        </div>

        {/* Active / Last Reinforced Word Feedback */}
        {(lastEvent || audioState.isSpeaking) && (
          <div
            data-testid="audio-coach-status"
            className="pt-2 border-t border-purple-300/12 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-purple-100 truncate">
                {audioState.isSpeaking && audioState.activeText
                  ? audioState.activeText
                  : lastEvent?.text}
              </p>
              <p className="text-[10px] text-purple-300/85 truncate">
                {audioState.isSpeaking && audioState.repeatTotal > 1
                  ? `Repetición ${audioState.repeatCurrent}/${audioState.repeatTotal}`
                  : lastEvent?.badgeLabel}
              </p>
            </div>
            {audioState.isSpeaking ? (
              <button
                type="button"
                onClick={() => audioEngine.stop()}
                aria-label="Detener repetición"
                className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-purple-300/20 text-purple-100 shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              </button>
            ) : lastEvent ? (
              <button
                type="button"
                onClick={() =>
                  void audioEngine.speakRepeated(lastEvent.text, {
                    repeatCount: lastEvent.repeatCount,
                    silentMissingVoice: true,
                  })
                }
                aria-label={`Repetir ${lastEvent.text}`}
                className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-purple-300/20 text-purple-100 shrink-0"
                title="Volver a escuchar"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        )}
      </div>
    </aside>
  );
}
