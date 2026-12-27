import { useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { PHONETIC_TOPICS } from '../../data/phonetics';
import { AudioSettings } from '../../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import { GlassCard, RepeatAudioButton, SpeakButton } from '../GlassCard';

interface PronunciationViewProps {
  audioState: AudioStatusSnapshot;
  audioSettings: AudioSettings;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
}

export function PronunciationView({
  audioState,
  audioSettings,
  onUpdateAudioSettings,
}: PronunciationViewProps) {
  const [customPhrase, setCustomPhrase] = useState('Eu estou cozinhando arroz e feijão na cozinha.');

  return (
    <div className="space-y-6 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Fonética brasileña y síntesis de voz (Web Speech API)
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
          Pronunciación y audio
        </h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
          Ajusta la velocidad, volumen y voz en portugués brasileño (pt-BR), y domina los sonidos que más diferencian al portugués del español.
        </p>
      </div>

      {/* Audio Engine Controls & Honest Voice Detection */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-purple-50">
              Configuración de voz pt-BR
            </h2>
            <div className="flex items-center gap-2 mt-1.5">
              {audioState.hasPtBrVoice ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  <span className="text-sm text-emerald-100">
                    Voz en portugués brasileño (pt-BR) detectada ({audioState.ptVoices.length}{' '}
                    disponible{audioState.ptVoices.length === 1 ? '' : 's'}).
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                  <span className="text-sm text-amber-100">
                    {audioState.isSupported
                      ? 'No se detectó una voz pt-BR instalada en este navegador. Si no se escucha audio al pulsar, instala el idioma Português (Brasil) en tu sistema o usa las transcripciones fonéticas.'
                      : 'Web Speech API no está disponible en este navegador. Usa las guías fonéticas detalladas abajo.'}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => audioEngine.refreshVoices()}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/10 border border-purple-300/18 text-xs font-medium text-purple-100 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Actualizar voces</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-5 pt-4 border-t border-purple-300/12">
          <div>
            <label htmlFor="audio-voice-select" className="block text-xs text-purple-300 mb-1.5">
              Voz de lectura
            </label>
            <select
              id="audio-voice-select"
              value={audioSettings.preferredVoiceURI}
              onChange={(e) => onUpdateAudioSettings({ preferredVoiceURI: e.target.value })}
              disabled={audioState.ptVoices.length === 0}
              className="w-full h-11 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 disabled:opacity-60"
            >
              {audioState.ptVoices.length === 0 ? (
                <option value="">Sin voces pt-BR instaladas</option>
              ) : (
                <>
                  <option value="">Automática (pt-BR prioritaria)</option>
                  {audioState.ptVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-purple-300 mb-1.5">
              <label htmlFor="audio-rate-slider">Velocidad de reproducción</label>
              <span className="font-mono-tabular text-purple-100">
                {audioSettings.rate.toFixed(2)}x
              </span>
            </div>
            <input
              id="audio-rate-slider"
              type="range"
              min="0.6"
              max="1.4"
              step="0.05"
              value={audioSettings.rate}
              onChange={(e) => onUpdateAudioSettings({ rate: parseFloat(e.target.value) })}
              className="w-full accent-purple-400 h-11 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-purple-300 mb-1.5">
              <label htmlFor="audio-volume-slider">Volumen</label>
              <span className="font-mono-tabular text-purple-100">
                {Math.round(audioSettings.volume * 100)}%
              </span>
            </div>
            <input
              id="audio-volume-slider"
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={audioSettings.volume}
              onChange={(e) => onUpdateAudioSettings({ volume: parseFloat(e.target.value) })}
              className="w-full accent-purple-400 h-11 cursor-pointer"
            />
          </div>
        </div>

        {/* Custom sentence reader */}
        <div className="pt-4 border-t border-purple-300/12">
          <label htmlFor="custom-tts-input" className="block text-xs text-purple-300 mb-1.5">
            Prueba cualquier frase en portugués
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="custom-tts-input"
              type="text"
              value={customPhrase}
              onChange={(e) => setCustomPhrase(e.target.value)}
              placeholder="Escribe una frase en portugués para escucharla..."
              className="flex-1 h-11 px-4 rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            />
            <div className="flex items-center gap-2">
              <SpeakButton
                text={customPhrase}
                id="pron_custom_tester"
                audioState={audioState}
                label="Escuchar frase"
              />
              <RepeatAudioButton text={customPhrase} id="pron_custom_tester" />
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Phonetic Guide for Spanish Speakers */}
      <div className="grid lg:grid-cols-2 gap-4">
        {PHONETIC_TOPICS.map((topic) => (
          <GlassCard key={topic.id} className="p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-purple-300 font-medium">{topic.soundLabel}</p>
              <h2 className="font-display text-xl font-semibold text-purple-50 mt-1">
                {topic.title}
              </h2>
              <p className="text-sm text-purple-100/90 mt-2.5 leading-relaxed">
                {topic.explanation}
              </p>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-2.5 p-3 rounded-xl bg-amber-400/10 border border-amber-300/20">
                {topic.contrastWithSpanish}
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-purple-300/12 grid sm:grid-cols-2 gap-2.5">
              {topic.examples.map((ex, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-white/4 border border-purple-300/14 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-purple-50">{ex.pt}</p>
                    <p className="font-mono-tabular text-xs text-purple-300">[{ex.phoneticHint}]</p>
                    <p className="text-xs text-purple-200/80 truncate">
                      {ex.es} · {ex.note}
                    </p>
                  </div>
                  <SpeakButton
                    text={ex.pt}
                    id={`phon_${topic.id}_${i}`}
                    audioState={audioState}
                    compact
                  />
                </div>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
