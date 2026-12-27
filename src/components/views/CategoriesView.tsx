import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MessageSquareText,
} from 'lucide-react';
import { THEMATIC_CATEGORIES, getCategoryById } from '../../data/categories';
import { AppProgressDatabase, VocabItem } from '../../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import { computeCategoryProgress, getWordMasteryStatus } from '../../utils/progress';
import { LearningPathNode, buildCategoryLearningPath } from '../../utils/learningPath';
import { FavoriteButton, GlassCard, RepeatAudioButton, SpeakButton } from '../GlassCard';
import { LearningPathMap } from '../LearningPathMap';
import { ProgressBar } from '../ProgressBar';
import { VisualIllustration } from '../VisualIllustration';

interface CategoriesViewProps {
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null, scrollYAtAction?: number) => void;
  filterText?: string;
  onFilterTextChange?: (next: string) => void;
  audioState: AudioStatusSnapshot;
  db: AppProgressDatabase;
  isPhoneMode?: boolean;
  onToggleSaveWord: (wordId: string) => void;
  onToggleStudiedWord: (word: VocabItem) => void;
  onTogglePendingWord: (wordId: string) => void;
  onMarkWordSeen: (word: VocabItem) => void;
  onTogglePendingCategory: (categoryId: string) => void;
  onInspectWord: (word: VocabItem) => void;
  onStartEvaluation: (params: { scopeType: 'category' | 'subcategory'; scopeId: string }) => void;
  onPracticeSentences?: (categoryId: string) => void;
  onStartPathNode?: (node: LearningPathNode) => void;
}

export function CategoriesView({
  selectedCategoryId,
  onSelectCategory,
  filterText: controlledFilterText,
  onFilterTextChange,
  audioState,
  db,
  isPhoneMode = false,
  onToggleSaveWord,
  onToggleStudiedWord,
  onTogglePendingWord,
  onMarkWordSeen,
  onTogglePendingCategory,
  onInspectWord,
  onStartEvaluation,
  onPracticeSentences,
  onStartPathNode,
}: CategoriesViewProps) {
  const [localFilterText, setLocalFilterText] = useState('');
  const filterText = controlledFilterText ?? localFilterText;
  const setFilterText = onFilterTextChange ?? setLocalFilterText;
  const [activeSubCode, setActiveSubCode] = useState<string>('ALL');
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [categoryViewTab, setCategoryViewTab] = useState<'ruta' | 'vocabulario'>('ruta');

  const selectedCategory = selectedCategoryId ? getCategoryById(selectedCategoryId) : null;
  const { library } = db;

  if (!selectedCategory) {
    const filteredCategories = THEMATIC_CATEGORIES.filter((cat) => {
      if (!filterText.trim()) return true;
      const q = filterText.toLowerCase();
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.ptName.toLowerCase().includes(q) ||
        cat.summary.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6 animate-section-enter">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-purple-300 font-medium">
              Aprendizaje contextual · {THEMATIC_CATEGORIES.length} unidades independientes
            </p>
            <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
              Categorías temáticas
            </h1>
            <p className="text-sm text-purple-200/85 mt-1 max-w-2xl">
              Cada categoría funciona como una unidad completa con progreso real, apartados, tarjetas interactivas y evaluación propia.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <label htmlFor="category-filter-input" className="sr-only">
              Filtrar categorías temáticas
            </label>
            <input
              id="category-filter-input"
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrar categoría (ej. cocina, bebidas)..."
              className="w-full h-11 px-4 rounded-xl bg-white/6 border border-purple-300/18 text-sm text-purple-50 placeholder:text-purple-300/60 focus:outline-none focus:border-purple-300/50"
            />
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-base text-purple-100">
              No hay categorías que coincidan con &ldquo;{filterText}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setFilterText('')}
              className="mt-3 text-sm font-medium text-purple-300 hover:text-purple-100"
            >
              Mostrar todas las categorías
            </button>
          </GlassCard>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCategories.map((cat) => {
              const prog = computeCategoryProgress(cat, db);
              const isPending = library.pendingCategories.includes(cat.id);
              const isCompleted100 = prog.percent >= 100;
              return (
                <GlassCard
                  key={cat.id}
                  data-category-card={cat.id}
                  interactive
                  className={`p-5 flex flex-col justify-between ${
                    isCompleted100 ? 'border-emerald-400/35' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-purple-300/85">
                        {cat.ptName} · {prog.totalItems} elementos
                      </p>
                      <button
                        type="button"
                        onClick={() => onTogglePendingCategory(cat.id)}
                        aria-pressed={isPending}
                        aria-label={
                          isPending
                            ? `Quitar categoría ${cat.name} de pendientes`
                            : isCompleted100
                              ? `Categoría ${cat.name} completada (marcar como pendiente)`
                              : `Marcar categoría ${cat.name} como pendiente`
                        }
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isPending
                            ? 'bg-purple-500/28 border-purple-300/45 text-purple-50'
                            : isCompleted100
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                              : 'bg-white/5 border-purple-300/15 text-purple-300 hover:text-purple-100'
                        }`}
                      >
                        {isCompleted100 && !isPending && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                        )}
                        <span>
                          {isPending ? 'En pendientes' : isCompleted100 ? 'Completada' : 'Pendiente'}
                        </span>
                      </button>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-purple-50 mt-2">
                      {cat.name}
                    </h2>
                    <p className="text-sm text-purple-200/85 mt-1.5 leading-relaxed">
                      {cat.summary}
                    </p>

                    <div className="mt-4">
                      <ProgressBar
                        percent={prog.percent}
                        size="sm"
                        tone={isCompleted100 ? 'emerald' : 'violet'}
                        label={isCompleted100 ? 'Completada' : prog.masteryLabel}
                        detail={`${prog.studiedCount}/${prog.totalItems} estudiadas`}
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-purple-300/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onStartEvaluation({ scopeType: 'category', scopeId: cat.id })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-300 hover:text-purple-100"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Evaluar</span>
                    </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSubCode('ALL');
                          setActiveWordId(null);
                          onSelectCategory(cat.id, window.scrollY);
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-200 hover:text-purple-50 whitespace-nowrap shrink-0"
                      >
                        <span>Estudiar</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Individual Category Deep-Dive Page
  const catProgress = computeCategoryProgress(selectedCategory, db);
  const categoryPathUnit = buildCategoryLearningPath(selectedCategory, db, 6);
  const visibleSubsections =
    activeSubCode === 'ALL'
      ? selectedCategory.subsections
      : selectedCategory.subsections.filter((s) => s.code === activeSubCode);

  const allCategoryItems = selectedCategory.subsections.flatMap((s) => s.items);
  const inlineInspected =
    allCategoryItems.find((item) => item.id === activeWordId) ?? allCategoryItems[0] ?? null;
  const isCategoryPending = library.pendingCategories.includes(selectedCategory.id);

  const handleSelectTerm = (item: VocabItem) => {
    setActiveWordId(item.id);
    onMarkWordSeen(item);
    void audioEngine.speak(item.pt, { id: `cat_item_${item.id}`, audioUrl: item.audioUrl });
  };

  const inspectedStatus = inlineInspected
    ? getWordMasteryStatus(db.wordProgress[inlineInspected.id])
    : 'unseen';
  const isInspectedStudied =
    inspectedStatus === 'studied' || inspectedStatus === 'mastered';
  const isInspectedPending = inlineInspected
    ? library.pendingWords.includes(inlineInspected.id)
    : false;

  return (
    <div className="space-y-6 animate-section-enter">
      {/* Category Top Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setActiveWordId(null);
            onSelectCategory(null);
          }}
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/10 border border-purple-300/18 text-sm font-medium text-purple-100 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Todas las categorías</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onStartEvaluation({ scopeType: 'category', scopeId: selectedCategory.id })
            }
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Evaluar categoría</span>
          </button>

          {onPracticeSentences && (
            <button
              type="button"
              data-testid="category-practice-sentences-btn"
              onClick={() => onPracticeSentences(selectedCategory.id)}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/25 text-purple-50 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <MessageSquareText className="w-4 h-4 text-purple-200" aria-hidden="true" />
              <span>Oraciones (20+)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onTogglePendingCategory(selectedCategory.id)}
            aria-pressed={isCategoryPending}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
              isCategoryPending
                ? 'bg-purple-500/25 border-purple-300/45 text-purple-50'
                : 'bg-white/6 border-purple-300/18 text-purple-200 hover:bg-white/10'
            }`}
          >
            {isCategoryPending ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Bookmark className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {isCategoryPending ? 'Guardada en pendientes' : 'Guardar categoría pendiente'}
            </span>
          </button>
        </div>
      </div>

      <GlassCard className="p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-purple-300 font-medium">
              Categoría · {selectedCategory.ptName} · {selectedCategory.levelNote}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-purple-50 mt-1">
              {selectedCategory.name}
            </h1>
            <p className="text-sm text-purple-200/90 mt-2 max-w-3xl">
              {selectedCategory.summary}
            </p>
          </div>

          <div
            className={`w-full lg:w-72 shrink-0 p-4 rounded-xl border space-y-2 ${
              catProgress.percent >= 100
                ? 'bg-emerald-500/10 border-emerald-400/35'
                : 'bg-white/4 border-purple-300/14'
            }`}
          >
            {catProgress.percent >= 100 && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>Completada</span>
              </div>
            )}
            <ProgressBar
              percent={catProgress.percent}
              tone={catProgress.percent >= 100 ? 'emerald' : 'violet'}
              label={
                catProgress.percent >= 100
                  ? 'Completada'
                  : `Nivel: ${catProgress.masteryLabel}`
              }
              detail={`${catProgress.studiedCount}/${catProgress.totalItems}`}
            />
            <p
              className={`text-xs ${
                catProgress.percent >= 100 ? 'text-emerald-200/90' : 'text-purple-300/85'
              }`}
            >
              {catProgress.masteredCount} dominadas · {catProgress.pendingCount} por estudiar ·{' '}
              {catProgress.passedEvaluationsCount} evaluaciones aprobadas
            </p>
          </div>
        </div>

        {/* Subsection Filter Tabs */}
        {selectedCategory.subsections.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-purple-300/12">
            <button
              type="button"
              onClick={() => setActiveSubCode('ALL')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeSubCode === 'ALL'
                  ? 'bg-purple-500/30 text-purple-50 border border-purple-300/40'
                  : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
              }`}
            >
              Todos los apartados
            </button>
            {selectedCategory.subsections.map((sub) => (
              <button
                key={sub.code}
                type="button"
                onClick={() => setActiveSubCode(sub.code)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  activeSubCode === sub.code
                    ? 'bg-purple-500/30 text-purple-50 border border-purple-300/40'
                    : 'text-purple-200 hover:text-purple-50 hover:bg-white/6 border border-transparent'
                }`}
              >
                {sub.code}. {sub.title}
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Segmented View Toggle: Bite-sized Winding Path (Default) vs Full Vocab List */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Modo de estudio de la categoría"
          className="inline-flex items-center p-1 rounded-2xl bg-white/6 border border-purple-300/18"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryViewTab === 'ruta'}
            data-testid="category-tab-ruta"
            onClick={() => setCategoryViewTab('ruta')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              categoryViewTab === 'ruta'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            Ruta por pasos ({categoryPathUnit.totalNodes})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={categoryViewTab === 'vocabulario'}
            data-testid="category-tab-vocabulario"
            onClick={() => setCategoryViewTab('vocabulario')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              categoryViewTab === 'vocabulario'
                ? 'bg-purple-500 text-white shadow-sm'
                : 'text-purple-200 hover:text-white'
            }`}
          >
            Vocabulario ({allCategoryItems.length})
          </button>
        </div>
      </div>

      {categoryViewTab === 'ruta' ? (
        <div className="max-w-2xl mx-auto">
          <LearningPathMap
            unit={categoryPathUnit}
            isPhoneMode={isPhoneMode}
            bannerAction={{
              label: 'Ver palabras',
              onClick: () => setCategoryViewTab('vocabulario'),
            }}
            onStartNode={(node) => {
              if (onStartPathNode) {
                onStartPathNode(node);
              } else {
                onStartEvaluation({ scopeType: 'category', scopeId: selectedCategory.id });
              }
            }}
          />
        </div>
      ) : (
      /* Main Split: Subsections + Active Word Detail Panel */
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          {visibleSubsections.map((sub) => {
            const subProg = catProgress.subsections.find((s) => s.code === sub.code);
            return (
              <GlassCard key={sub.code} className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-purple-50">
                      {sub.code}. {sub.title}
                    </h2>
                    {subProg && (
                      <p
                        className={`text-xs mt-0.5 ${
                          subProg.percent >= 100
                            ? 'text-emerald-300 font-medium'
                            : 'text-purple-300/85'
                        }`}
                      >
                        {subProg.studiedCount}/{subProg.totalItems} estudiadas (
                        {subProg.percent >= 100 ? '100% · Completada' : `${subProg.percent}%`})
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onStartEvaluation({
                        scopeType: 'subcategory',
                        scopeId: `${selectedCategory.id}::${sub.code}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/6 hover:bg-white/12 border border-purple-300/18 text-xs font-medium text-purple-100"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Evaluar apartado</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {sub.items.map((item) => {
                    const isSelected = inlineInspected?.id === item.id;
                    const isSaved = library.words.includes(item.id);
                    const status = getWordMasteryStatus(db.wordProgress[item.id]);
                    const statusLabel =
                      status === 'mastered'
                        ? 'Dominada'
                        : status === 'studied'
                          ? 'Estudiada'
                          : isSaved
                            ? 'Guardada'
                            : null;

                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border transition-colors p-3 sm:p-3.5 flex items-center justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-purple-500/22 border-purple-300/50'
                            : status === 'mastered'
                              ? 'bg-blue-500/10 border-blue-400/28 hover:border-blue-400/50'
                              : status === 'studied'
                                ? 'bg-purple-500/8 border-purple-300/24 hover:border-purple-300/40'
                                : 'bg-white/4 border-purple-300/14 hover:bg-white/8 hover:border-purple-300/30'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectTerm(item)}
                          className="flex-1 flex items-center gap-2.5 text-left min-w-0 focus-visible:outline-2 focus-visible:outline-purple-400 rounded-lg"
                        >
                          {item.visualKey && (
                            <VisualIllustration
                              visualKey={item.visualKey}
                              label={item.pt}
                              className="w-11 h-11 shrink-0"
                            />
                          )}
                          <span className="min-w-0 flex-1 block">
                            <span className="text-base font-semibold text-purple-50 block truncate">
                              {item.pt}
                            </span>
                            <span className="text-sm text-purple-200/90 block truncate">{item.es}</span>
                            <span className="text-xs text-purple-300/80 block mt-0.5 truncate">
                              {item.partOfSpeech}
                              {item.gender !== 'N/A' ? ` · ${item.gender}` : ''}
                              {statusLabel ? ` · ${statusLabel}` : ''}
                            </span>
                          </span>
                        </button>

                        <SpeakButton
                          text={item.pt}
                          id={`cat_item_${item.id}`}
                          audioUrl={item.audioUrl}
                          audioState={audioState}
                          compact
                        />
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            );
          })}
        </div>

        {/* Sticky Interactive Word Inspector */}
        {inlineInspected && (
          <div className="xl:col-span-5 xl:sticky xl:top-6">
            <GlassCard className="p-6 border-purple-300/25" data-testid="category-word-detail">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-purple-300 font-medium">
                    Ficha interactiva · {inlineInspected.subsection}
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-purple-50 mt-1">
                    {inlineInspected.article ? `${inlineInspected.article} ` : ''}
                    {inlineInspected.pt}
                  </h2>
                  <p className="text-lg text-purple-200 mt-1">{inlineInspected.es}</p>
                </div>
                {inlineInspected.visualKey && (
                  <div className="p-2 rounded-xl bg-white/5 border border-purple-300/16 shrink-0">
                    <VisualIllustration
                      visualKey={inlineInspected.visualKey}
                      label={inlineInspected.pt}
                      className="w-20 h-20"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-4">
                <SpeakButton
                  text={inlineInspected.pt}
                  id={`detail_${inlineInspected.id}`}
                  audioUrl={inlineInspected.audioUrl}
                  audioState={audioState}
                  label="Reproducir"
                />
                <RepeatAudioButton
                  text={inlineInspected.pt}
                  id={`detail_${inlineInspected.id}`}
                  audioUrl={inlineInspected.audioUrl}
                />
                <FavoriteButton
                  saved={library.words.includes(inlineInspected.id)}
                  onToggle={() => onToggleSaveWord(inlineInspected.id)}
                  itemLabel={inlineInspected.pt}
                />
                <button
                  type="button"
                  onClick={() => onToggleStudiedWord(inlineInspected)}
                  aria-pressed={isInspectedStudied}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    isInspectedStudied
                      ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                      : 'bg-white/5 border-purple-300/18 text-purple-200 hover:bg-white/10'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isInspectedStudied ? 'Estudiada' : 'Marcar estudiada'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePendingWord(inlineInspected.id)}
                  aria-pressed={isInspectedPending}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                    isInspectedPending
                      ? 'bg-amber-500/25 border-amber-400/50 text-amber-50'
                      : 'bg-white/5 border-purple-300/18 text-purple-200 hover:bg-white/10'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isInspectedPending ? 'Pendiente' : 'Dejar pendiente'}</span>
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-purple-300/14 text-sm">
                <div>
                  <dt className="text-xs text-purple-300/80">Categoría gramatical</dt>
                  <dd className="text-purple-50 font-medium capitalize mt-0.5">
                    {inlineInspected.partOfSpeech}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-purple-300/80">Género</dt>
                  <dd className="text-purple-50 font-medium capitalize mt-0.5">
                    {inlineInspected.gender}
                  </dd>
                </div>
                {inlineInspected.article && (
                  <div>
                    <dt className="text-xs text-purple-300/80">Artículo</dt>
                    <dd className="text-purple-50 font-medium mt-0.5">
                      {inlineInspected.article}
                    </dd>
                  </div>
                )}
                {inlineInspected.plural && (
                  <div>
                    <dt className="text-xs text-purple-300/80">Plural</dt>
                    <dd className="text-purple-50 font-medium mt-0.5">
                      {inlineInspected.plural}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-4 p-3.5 rounded-xl bg-white/5 border border-purple-300/14">
                <p className="text-xs text-purple-300 font-medium">Pronunciación</p>
                <p className="text-sm text-purple-100 mt-1">{inlineInspected.pronunciationTip}</p>
                {inlineInspected.note && (
                  <p className="text-xs text-amber-200 mt-1.5">{inlineInspected.note}</p>
                )}
              </div>

              <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border border-purple-300/20">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-purple-300 font-medium">Ejemplo de uso</p>
                    <p className="text-base font-medium text-purple-50 mt-1">
                      {inlineInspected.examplePt}
                    </p>
                    <p className="text-sm text-purple-200/85 mt-0.5">
                      {inlineInspected.exampleEs}
                    </p>
                  </div>
                  <SpeakButton
                    text={inlineInspected.examplePt}
                    id={`detail_ex_${inlineInspected.id}`}
                    audioState={audioState}
                    compact
                  />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onInspectWord(inlineInspected)}
                  className="text-xs font-medium text-purple-300 hover:text-purple-100"
                >
                  Ampliar ficha y notas personales
                </button>
              </div>
            </GlassCard>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
