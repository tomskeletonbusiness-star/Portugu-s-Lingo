import { useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
} from 'lucide-react';
import { ALL_VOCAB_ITEMS } from '../../data/categories';
import { AppProgressDatabase, SectionId, VocabItem } from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import { DynamicActivityProgress } from '../../utils/dynamicProgress';
import {
  LearningPathNode,
  buildDailyRefreshSection,
  buildFullCoursePath,
  filterActivePathSections,
} from '../../utils/learningPath';
import { computeGlobalProgress } from '../../utils/progress';
import { FullCoursePath, QuickDynamicKind } from '../FullCoursePath';
import { GlassCard, SpeakButton } from '../GlassCard';
import { ProgressBar } from '../ProgressBar';
import { VisualIllustration } from '../VisualIllustration';
import { playTapHaptic } from '../../utils/soundHaptics';

interface HomeViewProps {
  audioState: AudioStatusSnapshot;
  db: AppProgressDatabase;
  dynamicProgress: DynamicActivityProgress;
  isPhoneMode?: boolean;
  onNavigateSection: (section: SectionId) => void;
  onOpenCategory: (categoryId: string) => void;
  onInspectWord: (word: VocabItem) => void;
  onStartPathNode: (node: LearningPathNode) => void;
  onQuickLaunchDynamic?: (kind: QuickDynamicKind) => void;
}

export function HomeView({
  audioState,
  db,
  dynamicProgress,
  isPhoneMode = false,
  onNavigateSection,
  onOpenCategory,
  onInspectWord,
  onStartPathNode,
  onQuickLaunchDynamic,
}: HomeViewProps) {
  const { library } = db;
  const sampleWord = ALL_VOCAB_ITEMS.find((w) => w.pt === 'Abacaxi') ?? ALL_VOCAB_ITEMS[0];
  const progress = computeGlobalProgress(db);
  const [showCompleted, setShowCompleted] = useState(false);

  const filteredCourse = useMemo(() => {
    const fullCourse = buildFullCoursePath(db, dynamicProgress);
    const dailyRefresh = buildDailyRefreshSection(db, { dynamicProgress });
    return filterActivePathSections(fullCourse, dailyRefresh, showCompleted);
  }, [db, dynamicProgress, showCompleted]);

  const totalSaved =
    library.words.length +
    library.expressions.length +
    library.verbs.length +
    library.rules.length +
    library.pendingCategories.length +
    library.pendingWords.length;

  const topStats = {
    coursePercent: progress.overallPercent,
    masteredWords: progress.masteredWords,
    savedCount: totalSaved,
    onOpenStats: () => onNavigateSection('estadisticas'),
    onOpenLibrary: () => onNavigateSection('biblioteca'),
  };

  if (isPhoneMode) {
    return (
      <div className="animate-section-enter" data-testid="home-phone-layout">
        <FullCoursePath
          sections={filteredCourse.visibleSections}
          completedUnits={filteredCourse.completedUnits}
          allCourseUnitsCompleted={filteredCourse.allCourseUnitsCompleted}
          showCompleted={showCompleted}
          onToggleShowCompleted={() => setShowCompleted((v) => !v)}
          onQuickLaunchDynamic={onQuickLaunchDynamic}
          isPhoneMode
          topStats={topStats}
          onStartNode={onStartPathNode}
          onOpenCategory={onOpenCategory}
        />
      </div>
    );
  }

  return (
    <div className="animate-section-enter" data-testid="home-desktop-layout">
      <div className="grid lg:grid-cols-12 gap-7 items-start">
        {/* Continuous A1 → C1 Duolingo-Style Learning Path */}
        <div className="lg:col-span-8 min-w-0">
          <FullCoursePath
            sections={filteredCourse.visibleSections}
            completedUnits={filteredCourse.completedUnits}
            allCourseUnitsCompleted={filteredCourse.allCourseUnitsCompleted}
            showCompleted={showCompleted}
            onToggleShowCompleted={() => setShowCompleted((v) => !v)}
            onQuickLaunchDynamic={onQuickLaunchDynamic}
            topStats={topStats}
            onStartNode={onStartPathNode}
            onOpenCategory={onOpenCategory}
          />
        </div>

        {/* Clean, Focused Sticky Side Rail */}
        <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 min-w-0">
          <GlassCard className="p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                  Ruta A1 → C1 · Sudeste
                </p>
                <h2 className="font-display text-lg font-semibold text-white mt-0.5">
                  Portugués brasileño
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Variante más hablada (eje São Paulo) · estructura real paso a paso.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  onNavigateSection('estadisticas');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ver</span>
              </button>
            </div>

            <ProgressBar
              percent={progress.overallPercent}
              tone={progress.overallPercent >= 100 ? 'emerald' : 'violet'}
              detail={`${progress.studiedWords}/${progress.totalWords} palabras · ${progress.masteredWords} dominadas`}
            />

            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                onNavigateSection('biblioteca');
              }}
              className="w-full pt-2.5 border-t border-white/[0.07] flex items-center justify-between gap-2 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <span className="inline-flex items-center gap-1.5">
                <BookMarked className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Biblioteca personal</span>
              </span>
              <span className="font-mono-tabular text-slate-200">{totalSaved} guardados</span>
            </button>
          </GlassCard>

          {/* Diálogos, escucha, parejas, reglas y repaso en espiral están integrados dentro de cada unidad de la ruta vertical */}

          <GlassCard className="p-5">
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onInspectWord(sampleWord)}
                className="text-left group min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Ejemplo en espiral
                </p>
                <span className="font-display text-2xl font-semibold text-white group-hover:text-violet-200 transition-colors block mt-1">
                  {sampleWord.article} {sampleWord.pt}
                </span>
                <span className="text-xs text-slate-400 block mt-0.5 leading-relaxed">
                  {sampleWord.es} · vuelve en frases nuevas A1→C1
                </span>
              </button>
              {sampleWord.visualKey && (
                <VisualIllustration
                  visualKey={sampleWord.visualKey}
                  label={sampleWord.pt}
                  className="w-14 h-14 shrink-0"
                />
              )}
            </div>
            <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-white/[0.07]">
              <SpeakButton
                text="Eu gosto muito do suco de abacaxi gelado."
                id="home_sample_word"
                audioState={audioState}
                label="Escuchar"
              />
              <button
                type="button"
                onClick={() => onInspectWord(sampleWord)}
                className="text-xs font-semibold text-slate-400 hover:text-white whitespace-nowrap"
              >
                Ver ficha
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
