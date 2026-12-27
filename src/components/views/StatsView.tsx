import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Compass,
  FolderKanban,
  GitCompare,
  Hammer,
  Languages,
  MessageSquareQuote,
  RefreshCw,
  Settings,
  Volume2,
} from 'lucide-react';
import { AppProgressDatabase, CefrLevel, SectionId } from '../../types/learning';
import { computeGlobalProgress, getAllCategoriesProgress } from '../../utils/progress';
import { buildFullCoursePath } from '../../utils/learningPath';
import { GlassCard } from '../GlassCard';
import { ProgressBar } from '../ProgressBar';
import { playTapHaptic } from '../../utils/soundHaptics';

interface StatsViewProps {
  db: AppProgressDatabase;
  onOpenCategory: (categoryId: string) => void;
  onNavigateSection: (section: SectionId) => void;
  onStartCategoryEval: (categoryId: string) => void;
}

const REFERENCE_TOOLS: {
  id: SectionId;
  label: string;
  desc: string;
  icon: typeof BookOpen;
}[] = [
  { id: 'vocabulario', label: 'Diccionario', desc: '376+ palabras con audio', icon: BookOpen },
  { id: 'verbos', label: 'Verbos', desc: 'Conjugaciones y uso', icon: Languages },
  { id: 'reglas', label: 'Reglas ES→PT', desc: 'Falsos amigos y contracciones', icon: GitCompare },
  { id: 'gramatica', label: 'Gramática', desc: 'Guía completa A1–C1', icon: Compass },
  { id: 'expresiones', label: 'Habla real', desc: 'Expresiones informales de Brasil', icon: MessageSquareQuote },
  { id: 'pronunciacion', label: 'Pronunciación', desc: 'Sonidos nasales y ritmo', icon: Volume2 },
  { id: 'oraciones', label: 'Constructor', desc: 'Arma frases por fichas', icon: Hammer },
  { id: 'categorias', label: 'Temas', desc: 'Todas las unidades A1–B2', icon: FolderKanban },
  { id: 'configuracion', label: 'Ajustes', desc: 'Audio, sincronización y datos', icon: Settings },
];

const LEVEL_STYLES: Record<CefrLevel, string> = {
  A1: 'border-white/10 bg-[#171A23] text-violet-300',
  A2: 'border-white/10 bg-[#171A23] text-violet-300',
  B1: 'border-white/10 bg-[#171A23] text-violet-300',
  B2: 'border-white/10 bg-[#171A23] text-violet-300',
  C1: 'border-amber-400/35 bg-[#191716] text-amber-300',
};

export function StatsView({
  db,
  onOpenCategory,
  onNavigateSection,
  onStartCategoryEval,
}: StatsViewProps) {
  const global = computeGlobalProgress(db);
  const categories = getAllCategoriesProgress(db);
  const fullCourse = buildFullCoursePath(db);
  const unresolvedErrors = db.failedQuestions
    .filter((f) => !f.resolved)
    .sort((a, b) => b.failCount - a.failCount);

  return (
    <div className="space-y-8 animate-section-enter max-w-5xl mx-auto">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
          Progreso real · Sin anuncios ni ligas
        </p>
        <h1 className="font-display text-3xl font-semibold text-white mt-1">
          Tu avance A1 → C1
        </h1>
        <p className="text-sm text-purple-200/80 mt-1 max-w-2xl">
          Consulta tu dominio por nivel y accede a las guías gratuitas de consulta rápida.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <GlassCard className="p-5">
          <p className="text-xs text-purple-300">Avance total</p>
          <p className="font-mono-tabular text-3xl font-semibold text-white mt-1">
            {global.overallPercent}%
          </p>
          <p className="text-[11px] text-purple-200/75 mt-1">Curso completo</p>
        </GlassCard>

        <GlassCard className="p-5">
          <p className="text-xs text-purple-300">Palabras vistas</p>
          <p className="font-mono-tabular text-3xl font-semibold text-white mt-1">
            {global.studiedWords}{' '}
            <span className="text-base text-purple-300 font-normal">/ {global.totalWords}</span>
          </p>
          <p className="text-[11px] text-purple-200/75 mt-1">Reciclaje en espiral</p>
        </GlassCard>

        <GlassCard className="p-5">
          <p className="text-xs text-purple-300">Dominadas</p>
          <p className="font-mono-tabular text-3xl font-semibold text-sky-300 mt-1">
            {global.masteredWords}
          </p>
          <p className="text-[11px] text-purple-200/75 mt-1">
            {db.library.masterySettings.masteryCorrectStreak} aciertos seguidos
          </p>
        </GlassCard>

        <GlassCard className="p-5">
          <p className="text-xs text-purple-300">Precisión</p>
          <p className="font-mono-tabular text-3xl font-semibold text-amber-200 mt-1">
            {global.averageEvalScore}%
          </p>
          <p className="text-[11px] text-purple-200/75 mt-1">
            {global.completedEvaluations} sesiones hechas
          </p>
        </GlassCard>
      </div>

      {/* CEFR Level Progress Strip */}
      <GlassCard className="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Niveles MCER (Celpe-Bras)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {fullCourse.map((section) => {
            const lvl = section.cefrLevel ?? 'A1';
            return (
              <div
                key={section.id}
                className={`rounded-2xl border p-3.5 space-y-2 ${LEVEL_STYLES[lvl]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{lvl}</span>
                  <span className="font-mono-tabular text-xs font-semibold">
                    {section.progressPercent}%
                  </span>
                </div>
                <p className="text-xs font-medium text-white/90 leading-snug line-clamp-2">
                  {section.title}
                </p>
                <p className="text-[11px] text-purple-200/75 font-mono-tabular">
                  {section.completedUnits}/{section.totalUnits} unidades
                </p>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Reference & Tools Hub (keeps all deep learning tools cleanly accessible) */}
      <section aria-labelledby="tools-hub-heading" className="space-y-3.5">
        <div>
          <h2 id="tools-hub-heading" className="font-display text-xl font-semibold text-white">
            Consulta rápida y ajustes
          </h2>
          <p className="text-xs text-purple-300/80 mt-0.5">
            Guías gramaticales, habla informal de Brasil, diccionario y configuración.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {REFERENCE_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                data-testid={`tool-link-${tool.id}`}
                onClick={() => {
                  playTapHaptic();
                  onNavigateSection(tool.id);
                }}
                className="duo-tactile-btn text-left p-4 rounded-2xl bg-[#13161D] hover:bg-[#191D26] border border-white/10 border-b-black flex items-center gap-3.5 transition-colors"
              >
                <span className="h-10 w-10 rounded-xl bg-white/[0.05] border border-white/10 inline-flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-violet-300" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white truncate">{tool.label}</p>
                  <p className="text-xs text-slate-400 truncate">{tool.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Frequent Mistakes */}
      {unresolvedErrors.length > 0 && (
        <GlassCard className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-300" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-white">
                Puntos para reforzar ({unresolvedErrors.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                onNavigateSection('repaso');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-200 hover:text-white"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reforzar ahora</span>
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {unresolvedErrors.slice(0, 6).map((fq) => (
              <div
                key={fq.id}
                className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-300/28 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-amber-200">
                  <span>{fq.categoryId}</span>
                  <span className="font-mono-tabular">
                    {fq.failCount} {fq.failCount === 1 ? 'fallo' : 'fallos'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{fq.correctAnswer}</p>
                <p className="text-xs text-purple-200/80 line-clamp-2">{fq.prompt}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Breakdown by Thematic Unit */}
      <section aria-labelledby="stats-cats-heading" className="space-y-4">
        <h2 id="stats-cats-heading" className="font-display text-xl font-semibold text-white">
          Detalle por unidad ({categories.length})
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {categories.map((cat) => {
            const isCompleted100 = cat.percent >= 100;
            return (
              <GlassCard
                key={cat.categoryId}
                className={`p-4 space-y-3 ${isCompleted100 ? 'border-sky-400/35' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{cat.name}</h3>
                    <p className="text-xs text-purple-300/80">{cat.ptName}</p>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                      isCompleted100
                        ? 'bg-sky-500/18 border-sky-300/40 text-sky-200'
                        : 'bg-white/6 border-purple-300/18 text-purple-100'
                    }`}
                  >
                    {isCompleted100 ? 'Hecha' : `${cat.percent}%`}
                  </span>
                </div>

                <ProgressBar
                  percent={cat.percent}
                  size="sm"
                  tone={isCompleted100 ? 'emerald' : 'violet'}
                  detail={`${cat.studiedCount}/${cat.totalItems}`}
                />

                <div className="flex items-center justify-between text-xs text-purple-300/85 pt-0.5">
                  <span>{cat.masteredCount} dominadas</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onStartCategoryEval(cat.categoryId)}
                      className="text-purple-200 hover:text-white font-medium"
                    >
                      Practicar
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCategory(cat.categoryId)}
                      className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 font-medium"
                    >
                      <span>Abrir</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
