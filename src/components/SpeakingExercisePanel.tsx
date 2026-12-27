import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Snail, Volume2, AlertCircle } from 'lucide-react';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';
import {
  PronunciationEvaluationResult,
  evaluateSpokenPronunciation,
  tokenizePortugueseSentence,
} from '../utils/pronunciationMatcher';
import { playTapHaptic } from '../utils/soundHaptics';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface SpeakingExercisePanelProps {
  targetSentence: string;
  translationHint?: string;
  phoneticHint?: string;
  audioState: AudioStatusSnapshot;
  audioId: string;
  disabled?: boolean;
  result: PronunciationEvaluationResult | null;
  onResultChange: (res: PronunciationEvaluationResult | null) => void;
  onSkipWithoutMic: () => void;
}

/**
 * Interactive Duolingo-style Brazilian Portuguese speaking exercise.
 * Evaluates up to 5 Web Speech recognition alternatives word-by-word against
 * the expected sentence using our Sudeste PT-BR phonetic matcher so stray
 * transcription quirks don't unfairly fail accurate speech.
 */
export function SpeakingExercisePanel({
  targetSentence,
  translationHint,
  phoneticHint,
  audioState,
  audioId,
  disabled = false,
  result,
  onResultChange,
  onSkipWithoutMic,
}: SpeakingExercisePanelProps) {
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const latestAlternativesRef = useRef<string[]>([]);

  const isSupported = getSpeechRecognitionCtor() !== null;
  const targetTokens = tokenizePortugueseSentence(targetSentence);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore cleanup abort errors
      }
      recognitionRef.current = null;
    };
  }, []);

  // Reset mic state whenever the target sentence changes
  useEffect(() => {
    try {
      recognitionRef.current?.abort();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setIsListening(false);
    setErrorMsg(null);
    latestAlternativesRef.current = [];
  }, [targetSentence]);

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  };

  const handleToggleMic = async () => {
    if (disabled) return;
    playTapHaptic();
    setErrorMsg(null);

    if (isListening) {
      stopListening();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    const isInIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();
    const isBrave =
      typeof navigator !== 'undefined' &&
      Boolean((navigator as unknown as { brave?: unknown }).brave);

    if (!Ctor) {
      setErrorMsg(
        isBrave
          ? 'Brave bloquea el reconocimiento de voz. Abre el enlace en Chrome o instala el APK nativo de Android.'
          : 'Tu navegador no incluye reconocimiento de voz. Usa Chrome/Edge o instala el APK nativo de Android.'
      );
      return;
    }

    // Stop any TTS playback before opening the mic so it doesn't hear itself
    audioEngine.stop();

    // Explicitly trigger the browser / Android WebView permission dialog first
    // (SpeechRecognition alone often fails silently inside iframes without getUserMedia).
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        probeStream.getTracks().forEach((track) => track.stop());
      } catch (err) {
        const errName = (err as { name?: string })?.name ?? '';
        if (errName === 'NotAllowedError' || errName === 'SecurityError') {
          setErrorMsg(
            isInIframe
              ? 'La vista previa de AI Studio (o Brave) bloqueó el micrófono. Abre la URL compartida directamente en Chrome o instala el APK independiente de Android.'
              : isBrave
                ? 'Brave bloqueó el permiso del micrófono. Revisa el ícono del candado en la barra de direcciones o usa Chrome / el APK de Android.'
                : 'Activa el permiso del micrófono en los ajustes de tu navegador o de Android para practicar hablando.'
          );
          return;
        }
        // If no hardware device exists or another transient issue, let SpeechRecognition report cleanly
      }
    }

    const rec = new Ctor();
    rec.lang = 'pt-BR';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 5;
    latestAlternativesRef.current = [];

    rec.onresult = (ev) => {
      const mergedAlts: string[] = [];
      let hasFinal = false;

      // Collect the best alternative slots across all result chunks
      const maxSlots = 5;
      for (let slot = 0; slot < maxSlots; slot += 1) {
        const parts: string[] = [];
        for (let r = 0; r < ev.results.length; r += 1) {
          const res = ev.results[r];
          if (res.isFinal) hasFinal = true;
          const alt = res[slot] ?? res[0];
          if (alt?.transcript) parts.push(alt.transcript.trim());
        }
        const combined = parts.join(' ').trim();
        if (combined && !mergedAlts.includes(combined)) {
          mergedAlts.push(combined);
        }
      }

      latestAlternativesRef.current = mergedAlts;
      const evaluated = evaluateSpokenPronunciation({
        targetSentence,
        alternatives: mergedAlts,
        isFinal: hasFinal,
      });
      onResultChange(evaluated);

      // Auto-stop right after the full sentence is cleanly pronounced
      if (evaluated.scorePercent >= 90 && hasFinal) {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      }
    };

    rec.onerror = (ev) => {
      setIsListening(false);
      if (ev.error === 'not-allowed' || ev.error === 'permission-denied') {
        setErrorMsg(
          isInIframe
            ? 'La vista previa de AI Studio (o Brave) bloqueó el micrófono. Abre la URL compartida directamente en Chrome o instala el APK independiente de Android.'
            : isBrave
              ? 'Brave bloquea el servicio de voz o el permiso. Prueba abrir la app en Chrome o instala el APK de Android.'
              : 'Activa el permiso del micrófono en tu navegador para practicar hablando.'
        );
      } else if (ev.error === 'service-not-allowed' || ev.error === 'network') {
        setErrorMsg(
          isBrave
            ? 'Brave bloquea el motor de voz en la nube. Usa Chrome o instala el APK de Android.'
            : 'El reconocimiento de voz requiere conexión o servicio de voz activo en Android.'
        );
      } else if (ev.error === 'no-speech') {
        setErrorMsg('No se detectó voz. Acércate un poco e intenta decir la frase.');
      } else if (ev.error !== 'aborted') {
        setErrorMsg('No se pudo escuchar en este momento. Intenta de nuevo o salta este paso.');
      }
    };

    rec.onend = () => {
      setIsListening(false);
      if (latestAlternativesRef.current.length > 0) {
        onResultChange(
          evaluateSpokenPronunciation({
            targetSentence,
            alternatives: latestAlternativesRef.current,
            isFinal: true,
          })
        );
      }
    };

    recognitionRef.current = rec;
    onResultChange(null);
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setErrorMsg('No fue posible iniciar el micrófono. Reintenta o salta este paso.');
    }
  };

  const handlePlayRef = (slow: boolean) => {
    playTapHaptic();
    if (isListening) stopListening();
    void audioEngine.speak(targetSentence, {
      id: slow ? `${audioId}_slow` : audioId,
      settings: slow ? { rate: 0.72 } : undefined,
    });
  };

  const isPlayingNormal = audioState.isSpeaking && audioState.activeId === audioId;
  const isPlayingSlow = audioState.isSpeaking && audioState.activeId === `${audioId}_slow`;

  return (
    <div className="space-y-4" data-testid="speaking-exercise-panel">
      {/* Target Sentence with Live Word-by-Word Highlighting */}
      <div className="rounded-2xl bg-[#13161D] border border-white/10 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlayRef(false)}
              aria-label="Escuchar frase normal"
              className={`duo-tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-b-[3px] text-xs font-bold transition-colors ${
                isPlayingNormal
                  ? 'bg-sky-500/25 border-sky-300/60 border-b-sky-700 text-sky-100'
                  : 'bg-[#1B1F29] hover:bg-[#232836] border-white/12 border-b-black text-sky-300'
              }`}
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Escuchar</span>
            </button>
            <button
              type="button"
              onClick={() => handlePlayRef(true)}
              aria-label="Escuchar frase lento"
              className={`duo-tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-b-[3px] text-xs font-bold transition-colors ${
                isPlayingSlow
                  ? 'bg-violet-500/25 border-violet-300/60 border-b-violet-700 text-violet-100'
                  : 'bg-[#1B1F29] hover:bg-[#232836] border-white/12 border-b-black text-slate-300'
              }`}
            >
              <Snail className="w-4 h-4" aria-hidden="true" />
              <span>Lento</span>
            </button>
          </div>
          {result && (
            <span
              className={`font-mono-tabular text-xs font-extrabold ${
                result.passed
                  ? 'text-sky-400'
                  : result.scorePercent >= 50
                    ? 'text-amber-400'
                    : 'text-rose-400'
              }`}
              data-testid="speaking-score-readout"
            >
              {result.scorePercent}% precisión
            </span>
          )}
        </div>

        {audioState.lastError && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 flex items-start gap-2 text-[11px] leading-snug text-amber-200">
            <AlertCircle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{audioState.lastError}</span>
          </div>
        )}

        <p
          className="flex flex-wrap gap-x-2 gap-y-2 text-xl sm:text-2xl font-display font-semibold leading-relaxed"
          data-testid="speaking-target-words"
        >
          {targetTokens.map((word, idx) => {
            const aligned = result?.wordAlignments[idx];
            const cls =
              aligned?.status === 'match'
                ? 'text-sky-300 border-b-2 border-sky-400'
                : aligned?.status === 'close'
                  ? 'text-amber-300 border-b-2 border-amber-400'
                  : aligned?.status === 'missing'
                    ? 'text-rose-300/90 border-b-2 border-rose-400/70'
                    : 'text-white border-b-2 border-dotted border-white/20';

            return (
              <span
                key={`${word}-${idx}`}
                className={`pb-0.5 transition-colors duration-150 ${cls}`}
                title={aligned?.tip}
              >
                {word}
              </span>
            );
          })}
        </p>

        {(translationHint || phoneticHint) && (
          <div className="pt-2 border-t border-white/[0.07] space-y-0.5 text-xs text-slate-400">
            {translationHint && <p>{translationHint}</p>}
            {phoneticHint && <p className="text-violet-300/90">{phoneticHint}</p>}
          </div>
        )}
      </div>

      {/* Primary Tactile Microphone Trigger */}
      <div className="flex flex-col items-center gap-3 pt-1">
        <button
          type="button"
          data-testid="speaking-mic-btn"
          disabled={disabled}
          onClick={handleToggleMic}
          aria-pressed={isListening}
          className={`duo-tactile-btn w-full min-h-[58px] rounded-2xl border border-b-4 inline-flex items-center justify-center gap-2.5 text-sm font-extrabold uppercase tracking-wider transition-all ${
            isListening
              ? 'bg-sky-500 hover:bg-sky-400 border-sky-200/50 border-b-sky-800 text-[#082F49] shadow-[0_0_28px_-4px_rgba(56,189,248,0.55)]'
              : 'bg-violet-600 hover:bg-violet-500 border-violet-300/35 border-b-violet-950 text-white'
          } disabled:opacity-50`}
        >
          {isListening ? (
            <>
              <MicOff className="w-5 h-5" aria-hidden="true" />
              <span>Escuchando… toca para evaluar</span>
            </>
          ) : result ? (
            <>
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Volver a pronunciar</span>
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" aria-hidden="true" />
              <span>Pulsa para hablar</span>
            </>
          )}
        </button>

        {result && (
          <div className="w-full rounded-xl bg-[#0E1016] border border-white/[0.08] px-3.5 py-2.5 text-xs space-y-1">
            <p className="text-slate-400">
              Detectado:{' '}
              <span className="text-slate-200 font-medium">
                “{result.bestTranscript || '—'}”
              </span>
            </p>
            <p
              className={
                result.passed
                  ? 'text-sky-300 font-medium'
                  : 'text-amber-300 font-medium'
              }
            >
              {result.coachingTip}
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="w-full rounded-xl bg-rose-500/10 border border-rose-400/30 px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!disabled && (
          <button
            type="button"
            data-testid="speaking-skip-btn"
            onClick={() => {
              playTapHaptic();
              stopListening();
              onSkipWithoutMic();
            }}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 py-1.5 underline underline-offset-4 decoration-white/20"
          >
            {isSupported ? 'No puedo hablar ahora' : 'Continuar sin micrófono'}
          </button>
        )}
      </div>
    </div>
  );
}
