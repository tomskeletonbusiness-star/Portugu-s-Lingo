import { Volume2 } from 'lucide-react';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';
import { playTapHaptic } from '../utils/soundHaptics';

interface SentenceSpeechPromptProps {
  heading: string;
  sentence: string;
  audioText?: string;
  audioId?: string;
  audioState?: AudioStatusSnapshot;
  isPhoneMode?: boolean;
  caption?: string;
}

/**
 * Clean, mascot-free audio prompt stage with a sleek pulsing acoustic orb
 * strictly using the app's dark obsidian-violet, fuchsia, and sky-blue palette.
 */
export function SentenceSpeechPrompt({
  heading,
  sentence,
  audioText,
  audioId = 'speech_prompt',
  audioState,
  isPhoneMode = false,
  caption,
}: SentenceSpeechPromptProps) {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const isPlaying = Boolean(audioText && audioState?.isSpeaking && audioState.activeId === audioId);

  const handlePlay = () => {
    if (!audioText) return;
    playTapHaptic();
    void audioEngine.speak(audioText, { id: audioId });
  };

  return (
    <div className={isPhoneMode ? 'space-y-3' : 'space-y-4'} data-testid="sentence-speech-prompt">
      <div className="space-y-1">
        <h2
          className={`font-display font-semibold text-purple-50 leading-tight ${
            isPhoneMode ? 'text-xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {heading}
        </h2>
        {caption && <p className="text-xs sm:text-sm text-purple-300/85">{caption}</p>}
      </div>

      <div className="flex items-center gap-3 sm:gap-4 rounded-2xl bg-[#160E2A] border border-purple-300/24 px-4 py-3.5 sm:px-5 sm:py-4 shadow-md shadow-black/35">
        {audioText && (
          <button
            type="button"
            onClick={handlePlay}
            aria-label="Escuchar oración"
            title="Escuchar oración"
            className={`relative h-12 w-12 sm:h-14 sm:w-14 rounded-2xl inline-flex items-center justify-center shrink-0 transition-all border border-b-[3px] ${
              isPlaying
                ? 'bg-gradient-to-br from-sky-400/35 to-fuchsia-500/30 border-sky-300/70 border-b-sky-700 text-sky-100 shadow-[0_0_24px_rgba(56,189,248,0.45)] scale-105'
                : 'bg-sky-500/18 hover:bg-sky-500/28 border-sky-300/35 border-b-sky-900/80 text-sky-200'
            }`}
          >
            {isPlaying && <span className="duo-orb-pulse" aria-hidden="true" />}
            <Volume2 className="w-6 h-6 relative z-10" aria-hidden="true" />
          </button>
        )}

        <p
          className={`min-w-0 flex-1 flex flex-wrap gap-x-1.5 gap-y-1 font-medium text-purple-50 leading-relaxed ${
            isPhoneMode ? 'text-[15px]' : 'text-lg sm:text-xl'
          }`}
        >
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="border-b-2 border-dotted border-purple-300/45 pb-0.5"
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
