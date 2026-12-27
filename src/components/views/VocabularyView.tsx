import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ALL_VOCAB_ITEMS, THEMATIC_CATEGORIES } from '../../data/categories';
import { AppProgressDatabase, VocabItem } from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import { getWordMasteryStatus } from '../../utils/progress';
import { normalizeSearchText } from '../../utils/search';
import { FavoriteButton, GlassCard, SpeakButton } from '../GlassCard';
import { VisualIllustration } from '../VisualIllustration';

interface VocabularyViewProps {
  audioState: AudioStatusSnapshot;
  db: AppProgressDatabase;
  onToggleSaveWord: (wordId: string) => void;
  onToggleStudiedWord: (word: VocabItem) => void;
  onInspectWord: (word: VocabItem) => void;
}

export function VocabularyView({
  audioState,
  db,
  onToggleSaveWord,
  onToggleStudiedWord,
  onInspectWord,
}: VocabularyViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [posFilter, setPosFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'pending' | 'studied' | 'mastered'>('ALL');
  const [query, setQuery] = useState('');

  const categoryNameById = useMemo(
    () => new Map(THEMATIC_CATEGORIES.map((c) => [c.id, c.name])),
    []
  );

  const filteredWords = useMemo(() => {
    const cleanQ = normalizeSearchText(query);
    return ALL_VOCAB_ITEMS.filter((item) => {
      if (categoryFilter !== 'ALL' && item.categoryId !== categoryFilter) return false;
      if (posFilter !== 'ALL' && item.partOfSpeech !== posFilter) return false;
      const status = getWordMasteryStatus(db.wordProgress[item.id]);
      if (statusFilter === 'pending' && (status === 'studied' || status === 'mastered')) {
        return false;
      }
      if (statusFilter === 'studied' && status !== 'studied' && status !== 'mastered') {
        return false;
      }
      if (statusFilter === 'mastered' && status !== 'mastered') return false;
      if (!cleanQ) return true;
      const hay = normalizeSearchText(`${item.pt} ${item.es} ${item.examplePt}`);
      return hay.includes(cleanQ);
    });
  }, [categoryFilter, posFilter, statusFilter, query, db.wordProgress]);

  return (
    <div className="space-y-6 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Léxico completo · {ALL_VOCAB_ITEMS.length} términos interactivos
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">Vocabulario</h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-2xl">
          Filtra por categoría, tipo de palabra o estado de dominio. Marca lo ya estudiado para que el repaso y las estadísticas reflejen tu avance real.
        </p>
      </div>

      {/* Filters */}
      <GlassCard className="p-4 sm:p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="vocab-search" className="block text-xs text-purple-300 mb-1.5">
              Buscar palabra
            </label>
            <input
              id="vocab-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej. panela, olla, pão..."
              className="w-full h-11 px-3.5 rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 placeholder:text-purple-300/60 focus:outline-none focus:border-purple-300/50"
            />
          </div>

          <div>
            <label htmlFor="vocab-cat-select" className="block text-xs text-purple-300 mb-1.5">
              Categoría
            </label>
            <select
              id="vocab-cat-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todas las categorías</option>
              {THEMATIC_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="vocab-pos-select" className="block text-xs text-purple-300 mb-1.5">
              Categoría gramatical
            </label>
            <select
              id="vocab-pos-select"
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todas</option>
              <option value="sustantivo">Sustantivo</option>
              <option value="verbo">Verbo</option>
              <option value="adjetivo">Adjetivo</option>
              <option value="adverbio">Adverbio</option>
              <option value="conjunción">Conjunción</option>
              <option value="pronombre">Pronombre</option>
              <option value="expresión">Expresión</option>
              <option value="oración">Oración</option>
              <option value="color">Color</option>
              <option value="número">Número</option>
            </select>
          </div>

          <div>
            <label htmlFor="vocab-status-select" className="block text-xs text-purple-300 mb-1.5">
              Estado de estudio
            </label>
            <select
              id="vocab-status-select"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'pending' | 'studied' | 'mastered')
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todos los estados</option>
              <option value="pending">Sin estudiar</option>
              <option value="studied">Estudiadas</option>
              <option value="mastered">Dominadas</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {filteredWords.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-base text-purple-100">
            No se encontraron palabras con los filtros seleccionados.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('ALL');
              setPosFilter('ALL');
              setStatusFilter('ALL');
              setQuery('');
            }}
            className="mt-3 text-sm font-medium text-purple-300 hover:text-purple-100"
          >
            Restablecer filtros
          </button>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredWords.map((word) => {
            const status = getWordMasteryStatus(db.wordProgress[word.id]);
            const isStudied = status === 'studied' || status === 'mastered';
            return (
              <GlassCard key={word.id} interactive className="p-4 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => onInspectWord(word)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-purple-400 rounded-lg w-full"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-purple-300/80 truncate">
                        {categoryNameById.get(word.categoryId)} · {word.partOfSpeech}
                        {word.gender !== 'N/A' ? ` · ${word.gender}` : ''}
                        {status === 'mastered'
                          ? ' · Dominada'
                          : status === 'studied'
                            ? ' · Estudiada'
                            : ''}
                      </p>
                      <h2 className="text-lg font-semibold text-purple-50 mt-1">
                        {word.article ? `${word.article} ` : ''}
                        {word.pt}
                      </h2>
                      <p className="text-sm text-purple-200 mt-0.5">{word.es}</p>
                    </div>
                    {word.visualKey && (
                      <VisualIllustration
                        visualKey={word.visualKey}
                        label={word.pt}
                        className="w-14 h-14 shrink-0"
                      />
                    )}
                  </div>
                  <p className="text-xs text-purple-200/75 mt-2 line-clamp-2">{word.examplePt}</p>
                </button>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-purple-300/10">
                  <SpeakButton
                    text={word.pt}
                    id={`voc_${word.id}`}
                    audioUrl={word.audioUrl}
                    audioState={audioState}
                    label="Escuchar"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleStudiedWord(word)}
                      aria-pressed={isStudied}
                      aria-label={
                        isStudied
                          ? `Quitar marca de estudiada a ${word.pt}`
                          : `Marcar ${word.pt} como estudiada`
                      }
                      className={`h-10 px-2.5 inline-flex items-center gap-1 rounded-xl border text-xs font-medium transition-colors ${
                        isStudied
                          ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                          : 'bg-white/5 border-purple-300/15 text-purple-200 hover:bg-white/10'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isStudied ? 'Estudiada' : 'Estudiar'}</span>
                    </button>
                    <FavoriteButton
                      saved={db.library.words.includes(word.id)}
                      onToggle={() => onToggleSaveWord(word.id)}
                      itemLabel={word.pt}
                      compact
                    />
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
