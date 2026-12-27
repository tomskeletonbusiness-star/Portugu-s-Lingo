import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { searchPlatformContent } from '../utils/search';
import { GlobalSearchResult, VocabItem } from '../types/learning';
import { AudioStatusSnapshot } from '../utils/audio';
import { SpeakButton } from './GlassCard';

interface GlobalSearchBarProps {
  audioState: AudioStatusSnapshot;
  onSelectResult: (result: GlobalSearchResult) => void;
  onInspectWord: (word: VocabItem) => void;
  compact?: boolean;
  expanded?: boolean;
}

export function GlobalSearchBar({
  audioState,
  onSelectResult,
  onInspectWord,
  compact = false,
  expanded = false,
}: GlobalSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const results = useMemo(() => searchPlatformContent(query, 18), [query]);

  const handleChoose = (item: GlobalSearchResult) => {
    if (item.vocabItem) {
      onInspectWord(item.vocabItem);
    } else {
      onSelectResult(item);
    }
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex-1 min-w-0 ${
        expanded ? 'max-w-3xl mx-auto w-full' : 'max-w-2xl'
      }`}
    >
      <label htmlFor="global-search-input" className="sr-only">
        Buscar palabras, verbos, reglas, contracciones o expresiones
      </label>
      <div className="relative flex items-center">
        <Search
          className={`w-4 h-4 text-purple-300/80 absolute pointer-events-none ${
            compact ? 'left-3' : 'left-3.5'
          }`}
          aria-hidden="true"
        />
        <input
          id="global-search-input"
          type="search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder={
            compact
              ? 'Buscar palabra, verbo...'
              : 'Buscar en español o portugués (ej. cuchillo, faca, fazer, na, coração)...'
          }
          className={`w-full rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 placeholder:text-purple-300/60 focus:outline-none focus:border-purple-300/50 focus:bg-white/9 transition-colors ${
            compact ? 'h-10 pl-9 pr-8 text-[13px]' : 'h-11 pl-10 pr-10'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label="Limpiar búsqueda"
            className="absolute right-2 h-8 w-8 inline-flex items-center justify-center rounded-lg text-purple-300 hover:text-purple-50 hover:bg-white/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && query.trim().length > 0 && (
        <div
          className="absolute left-0 right-0 top-13 z-40 rounded-2xl bg-[#180F30]/96 backdrop-blur-2xl border border-purple-300/25 shadow-2xl max-h-[70vh] overflow-y-auto p-2"
          role="region"
          aria-label="Resultados de búsqueda"
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-purple-300/12">
            <span className="text-xs font-medium text-purple-300">
              {results.length === 0
                ? 'Sin coincidencias directas'
                : `${results.length} resultado${results.length === 1 ? '' : 's'} para "${query.trim()}"`}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-purple-300 hover:text-purple-100 px-2 py-1 rounded-md hover:bg-white/8"
            >
              Cerrar
            </button>
          </div>

          {results.length === 0 ? (
            <p className="px-4 py-5 text-sm text-purple-200/80">
              Prueba con otra palabra en español o portugués, como &quot;cuchillo&quot;, &quot;fazer&quot;, &quot;viaje&quot; o &quot;contracciones&quot;.
            </p>
          ) : (
            <ul className="divide-y divide-purple-300/10">
              {results.map((res) => (
                <li key={res.id} className="p-1.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-white/7 transition-colors">
                    <button
                      type="button"
                      onClick={() => handleChoose(res)}
                      className="flex-1 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-purple-400 rounded-lg"
                    >
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-purple-50">{res.title}</span>
                        <span className="text-sm text-purple-200">— {res.subtitle}</span>
                      </div>
                      <p className="text-xs text-purple-300/85 mt-0.5 truncate">{res.meta}</p>
                      {res.vocabItem && (
                        <p className="text-xs text-purple-200/80 mt-1 truncate">
                          Ejemplo: {res.vocabItem.examplePt} ({res.vocabItem.exampleEs})
                        </p>
                      )}
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {(res.type === 'vocabulario' || res.type === 'verbo' || res.type === 'expresión') && (
                        <SpeakButton
                          text={res.title}
                          id={`search_${res.id}`}
                          audioState={audioState}
                          compact
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleChoose(res)}
                        aria-label={`Abrir ${res.title}`}
                        className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-200 hover:bg-white/10"
                      >
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
