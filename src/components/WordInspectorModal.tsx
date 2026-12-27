import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, CheckCircle2, Clock, StickyNote, X } from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { MasteryStatus, VocabItem } from '../types/learning';
import { AudioStatusSnapshot } from '../utils/audio';
import { FavoriteButton, GlassCard, RepeatAudioButton, SpeakButton } from './GlassCard';
import { VisualIllustration } from './VisualIllustration';

interface WordInspectorModalProps {
  word: VocabItem | null;
  audioState: AudioStatusSnapshot;
  isSaved: boolean;
  isPending: boolean;
  masteryStatus: MasteryStatus;
  personalNote: string;
  onToggleSave: (wordId: string) => void;
  onToggleStudied: (word: VocabItem) => void;
  onTogglePending: (wordId: string) => void;
  onSaveNote: (wordId: string, note: string) => void;
  onClose: () => void;
  onNavigateCategory: (categoryId: string) => void;
}

const STATUS_LABEL: Record<MasteryStatus, string> = {
  unseen: 'Sin estudiar',
  seen: 'Vista (en progreso)',
  studied: 'Estudiada',
  mastered: 'Dominada',
};

export function WordInspectorModal({
  word,
  audioState,
  isSaved,
  isPending,
  masteryStatus,
  personalNote,
  onToggleSave,
  onToggleStudied,
  onTogglePending,
  onSaveNote,
  onClose,
  onNavigateCategory,
}: WordInspectorModalProps) {
  const [noteDraft, setNoteDraft] = useState(personalNote);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNoteDraft(personalNote);
    setNoteSavedToast(false);
  }, [word?.id, personalNote]);

  useEffect(() => {
    if (!word) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [word, onClose]);

  if (!word) return null;

  const category = getCategoryById(word.categoryId);
  const isStudied = masteryStatus === 'studied' || masteryStatus === 'mastered';

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-inspector-title"
      onClick={onClose}
    >
      <GlassCard
        className="w-full max-w-xl my-auto p-6 sm:p-7 border-purple-300/30 bg-[#1A1033]/96 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            {word.visualKey && (
              <div className="p-1.5 sm:p-2 rounded-xl bg-white/5 border border-purple-300/18 shrink-0">
                <VisualIllustration
                  visualKey={word.visualKey}
                  label={word.pt}
                  className="w-14 h-14 sm:w-16 sm:h-16"
                />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs text-purple-300">
                {category?.name ?? word.categoryId} · {word.subsection} · {word.partOfSpeech}
              </p>
              <h2
                id="word-inspector-title"
                className="font-display text-3xl font-semibold text-purple-50 mt-1"
              >
                {word.article ? `${word.article} ` : ''}
                {word.pt}
              </h2>
              <p className="text-lg text-purple-200 mt-1">{word.es}</p>
              <p className="text-xs text-purple-300/90 mt-1.5">
                Estado: <span className="font-semibold text-purple-100">{STATUS_LABEL[masteryStatus]}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha de palabra"
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/6 border border-purple-300/18 text-purple-200 hover:bg-white/12 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-5">
          <SpeakButton
            text={word.pt}
            id={`modal_word_${word.id}`}
            audioUrl={word.audioUrl}
            audioState={audioState}
            label="Pronunciar en pt-BR"
          />
          <RepeatAudioButton
            text={word.pt}
            id={`modal_word_${word.id}`}
            audioUrl={word.audioUrl}
          />
          <FavoriteButton
            saved={isSaved}
            onToggle={() => onToggleSave(word.id)}
            itemLabel={word.pt}
          />
          <button
            type="button"
            onClick={() => onToggleStudied(word)}
            aria-pressed={isStudied}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
              isStudied
                ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                : 'bg-white/5 border-purple-300/18 text-purple-200 hover:bg-white/10'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isStudied ? 'Estudiada' : 'Marcar estudiada'}</span>
          </button>
          <button
            type="button"
            onClick={() => onTogglePending(word.id)}
            aria-pressed={isPending}
            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
              isPending
                ? 'bg-amber-500/25 border-amber-400/50 text-amber-50'
                : 'bg-white/5 border-purple-300/18 text-purple-200 hover:bg-white/10'
            }`}
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{isPending ? 'Pendiente' : 'Dejar pendiente'}</span>
          </button>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-purple-300/14 text-sm">
          <div>
            <dt className="text-xs text-purple-300/80">Categoría gramatical</dt>
            <dd className="text-purple-50 font-medium mt-0.5 capitalize">{word.partOfSpeech}</dd>
          </div>
          <div>
            <dt className="text-xs text-purple-300/80">Género</dt>
            <dd className="text-purple-50 font-medium mt-0.5 capitalize">{word.gender}</dd>
          </div>
          <div>
            <dt className="text-xs text-purple-300/80">Artículo y plural</dt>
            <dd className="text-purple-50 font-medium mt-0.5">
              {word.article ? `art. "${word.article}"` : 'sin artículo'}
              {word.plural ? ` · pl. ${word.plural}` : ''}
            </dd>
          </div>
        </dl>

        <div className="mt-5 p-4 rounded-xl bg-white/5 border border-purple-300/14 space-y-2">
          <p className="text-xs text-purple-300 font-medium">Guía de pronunciación</p>
          <p className="text-sm text-purple-100">
            {word.pronunciationTip}
            {word.ipa && <span className="font-mono-tabular text-purple-300 ml-2">{word.ipa}</span>}
          </p>
          {word.note && <p className="text-xs text-amber-200/95 pt-1">{word.note}</p>}
        </div>

        <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border border-purple-300/20">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-purple-300 font-medium">Ejemplo de uso</p>
              <p className="text-base text-purple-50 font-medium mt-1">{word.examplePt}</p>
              <p className="text-sm text-purple-200/85 mt-0.5">{word.exampleEs}</p>
            </div>
            <SpeakButton
              text={word.examplePt}
              id={`modal_ex_${word.id}`}
              audioState={audioState}
              compact
            />
          </div>
        </div>

        {/* Personal Note Editor */}
        <div className="mt-4 p-4 rounded-xl bg-white/4 border border-purple-300/14 space-y-2">
          <label
            htmlFor="modal-personal-note"
            className="flex items-center gap-1.5 text-xs text-purple-300 font-medium"
          >
            <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nota personal sobre esta palabra</span>
          </label>
          <textarea
            id="modal-personal-note"
            rows={2}
            value={noteDraft}
            onChange={(e) => {
              setNoteDraft(e.target.value);
              setNoteSavedToast(false);
            }}
            placeholder="Ej. Recordar que es femenino en portugués..."
            className="w-full px-3 py-2 rounded-xl bg-black/25 border border-purple-300/20 text-sm text-purple-50 placeholder:text-purple-300/50 focus:outline-none focus:border-purple-300/50"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-blue-200">
              {noteSavedToast ? 'Nota guardada en tu biblioteca' : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                onSaveNote(word.id, noteDraft);
                setNoteSavedToast(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/35 border border-purple-300/35 text-xs font-medium text-purple-50"
            >
              Guardar nota
            </button>
          </div>
        </div>

        {category && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onNavigateCategory(category.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-purple-200 hover:text-purple-50 transition-colors"
            >
              <span>Ir a la categoría {category.name}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </GlassCard>
    </div>,
    document.body
  );
}
