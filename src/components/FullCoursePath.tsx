import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpenText,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Navigation,
  RefreshCw,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import {
  LearningPathNode,
  LearningPathSection,
  LearningPathUnit,
} from '../utils/learningPath';
import { audioEngine } from '../utils/audio';
import { playTapHaptic } from '../utils/soundHaptics';
import { LearningPathOrbitBlock, UNIT_ACCENT_PALETTES } from './LearningPathOrbitBlock';

export type QuickDynamicKind = 'story' | 'match_madness' | 'listening' | 'refresh' | 'spiral';

interface FullCoursePathProps {
  sections: LearningPathSection[];
  completedUnits?: LearningPathUnit[];
  allCourseUnitsCompleted?: boolean;
  showCompleted?: boolean;
  onToggleShowCompleted?: () => void;
  onQuickLaunchDynamic?: (kind: QuickDynamicKind) => void;
  isPhoneMode?: boolean;
  onStartNode: (node: LearningPathNode) => void;
  onOpenCategory: (categoryId: string) => void;
  topStats?: {
    coursePercent: number;
    masteredWords: number;
    savedCount: number;
    onOpenStats?: () => void;
    onOpenLibrary?: () => void;
  };
}

export function FullCoursePath({
  sections,
  completedUnits = [],
  allCourseUnitsCompleted = false,
  showCompleted = false,
  onToggleShowCompleted,
  onQuickLaunchDynamic,
  isPhoneMode = false,
  onStartNode,
  onOpenCategory,
  topStats,
}: FullCoursePathProps) {
  const allUnits = useMemo(() => sections.flatMap((s) => s.units), [sections]);
  const activeNode = useMemo(() => {
    for (const u of allUnits) {
      const found = u.nodes.find((n) => n.status === 'active');
      if (found) return found;
    }
    return allUnits[0]?.nodes[0] ?? null;
  }, [allUnits]);

  const initialVisibleUnitId = activeNode?.unitId ?? allUnits[0]?.id ?? '';
  const [visibleUnitId, setVisibleUnitId] = useState<string>(initialVisibleUnitId);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [guideUnit, setGuideUnit] = useState<LearningPathUnit | null>(null);
  const [showSectionDrawer, setShowSectionDrawer] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'active' | 'completed'>('active');
  const [isActiveNodeOffscreen, setIsActiveNodeOffscreen] = useState(false);

  const unitRefs = useRef<Record<string, HTMLElement | null>>({});

  // Keep visibleUnitId valid if units disappear after completion
  useEffect(() => {
    if (!allUnits.some((u) => u.id === visibleUnitId)) {
      setVisibleUnitId(activeNode?.unitId ?? allUnits[0]?.id ?? '');
    }
  }, [allUnits, activeNode?.unitId, visibleUnitId]);

  // Deterministically sync sticky unit banner with scroll position (handles fast scroll & jump-to-top)
  useEffect(() => {
    const syncVisibleUnit = () => {
      if (window.scrollY < 160 && allUnits[0]) {
        setVisibleUnitId(allUnits[0].id);
        return;
      }
      const probeY = 200;
      let chosen = allUnits[0]?.id ?? '';
      for (const u of allUnits) {
        const el = unitRefs.current[u.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          chosen = u.id;
        } else {
          break;
        }
      }
      if (chosen) {
        setVisibleUnitId((prev) => (prev === chosen ? prev : chosen));
      }
    };

    syncVisibleUnit();
    window.addEventListener('scroll', syncVisibleUnit, { passive: true });
    window.addEventListener('resize', syncVisibleUnit, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncVisibleUnit);
      window.removeEventListener('resize', syncVisibleUnit);
    };
  }, [allUnits]);

  // Show subtle "Ir al paso actual" jump button when user scrolls away from active step
  useEffect(() => {
    if (!activeNode || typeof IntersectionObserver === 'undefined') return;
    const el = document.querySelector(`[data-path-node-id="${activeNode.id}"]`);
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsActiveNodeOffscreen(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeNode]);

  // Close modals cleanly with Escape
  useEffect(() => {
    if (!guideUnit && !showSectionDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideUnit(null);
        setShowSectionDrawer(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guideUnit, showSectionDrawer]);

  const currentBannerUnit =
    allUnits.find((u) => u.id === visibleUnitId) ??
    allUnits.find((u) => u.id === activeNode?.unitId) ??
    allUnits[0];

  const isCurrentBannerAdvanced = Boolean(
    currentBannerUnit?.isDailyRefresh || (currentBannerUnit?.sectionNumber ?? 1) >= 5
  );
  const currentBannerPalette = UNIT_ACCENT_PALETTES[isCurrentBannerAdvanced ? 'amber' : 'purple'];

  const scrollToUnit = (unitId: string) => {
    setShowSectionDrawer(false);
    setSelectedNodeId(null);
    const el = unitRefs.current[unitId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToActiveNode = () => {
    if (!activeNode) return;
    playTapHaptic();
    const el = document.querySelector(`[data-path-node-id="${activeNode.id}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleNodeTap = (node: LearningPathNode) => {
    playTapHaptic();
    if (selectedNodeId === node.id) {
      setSelectedNodeId(null);
      onStartNode(node);
      return;
    }
    setSelectedNodeId(node.id);
  };

  return (
    <div className="space-y-4 sm:space-y-5" data-testid="full-course-path">
      {/* Compact Top Course Strip (real stats only) */}
      {topStats && (
        <div
          className="flex items-center justify-between gap-2 px-1"
          data-testid="path-top-stats"
        >
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              setShowSectionDrawer(true);
            }}
            data-testid="open-etapas-overview-btn"
            className="inline-flex items-center gap-2 min-w-0 group focus-visible:outline-2 focus-visible:outline-violet-400 rounded-xl py-1 pr-2"
            aria-label={`Abrir resumen de etapas del curso (${topStats.coursePercent}%)`}
          >
            <span
              className="w-8 h-8 rounded-lg bg-[#1A1E27] border border-white/14 inline-flex items-center justify-center text-[11px] font-extrabold text-white shrink-0 group-hover:border-violet-400/50 transition-colors"
              aria-hidden="true"
            >
              BR
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200 group-hover:text-white font-mono-tabular whitespace-nowrap">
              <span className="text-sky-400">{topStats.coursePercent}%</span>
              <span className="hidden sm:inline text-xs font-sans font-medium text-slate-400">
                · {sections.filter((s) => !s.isDailyRefresh).length} etapas
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3.5 text-sm font-semibold font-mono-tabular">
            {completedUnits.length > 0 && onToggleShowCompleted && (
              <button
                type="button"
                data-testid="toggle-completed-units-btn"
                onClick={() => {
                  playTapHaptic();
                  onToggleShowCompleted();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14171E] hover:bg-[#1C202A] border border-white/10 text-[11px] font-sans font-medium text-slate-300 hover:text-white whitespace-nowrap"
                title={showCompleted ? 'Ocultar unidades completadas' : 'Mostrar unidades completadas'}
              >
                {showCompleted ? (
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                )}
                <span>
                  {showCompleted ? 'Solo nuevas' : `Hechas (${completedUnits.length})`}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                topStats.onOpenStats?.();
              }}
              className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 whitespace-nowrap"
              title="Palabras dominadas"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>{topStats.masteredWords}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                topStats.onOpenLibrary?.();
              }}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white whitespace-nowrap"
              title="Elementos guardados en Mi biblioteca"
            >
              <Sparkles className="w-4 h-4 text-violet-400" aria-hidden="true" />
              <span>{topStats.savedCount}</span>
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Sticky Current Unit Banner (updates cleanly as you scroll down) */}
      {currentBannerUnit && (
        <div
          data-testid="sticky-unit-banner"
          data-banner-tier={currentBannerPalette.tier}
          className={`sticky ${isPhoneMode ? 'top-[62px]' : 'top-[72px]'} z-20 overflow-hidden rounded-2xl bg-gradient-to-r ${currentBannerPalette.bannerGradient} border ${currentBannerPalette.bannerBorder} border-b-4 ${currentBannerPalette.bannerBottom} p-3.5 sm:px-5 sm:py-4 shadow-xl shadow-black/60 transition-colors duration-300`}
        >
          <div className="relative flex items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                setShowSectionDrawer(true);
              }}
              className="min-w-0 flex-1 text-left group rounded-lg focus-visible:outline-2 focus-visible:outline-white/70"
              aria-label="Cambiar de etapa o unidad"
            >
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/85 flex items-center gap-1.5">
                <span className="truncate">
                  {currentBannerUnit.isDailyRefresh
                    ? 'Refresco diario · A1–C1'
                    : `Etapa ${currentBannerUnit.sectionNumber} · Unidad ${currentBannerUnit.unitNumber}`}
                </span>
                <span className="opacity-75">▾</span>
              </p>
              <h2 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight truncate group-hover:underline">
                {currentBannerUnit.title}
              </h2>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  setGuideUnit(currentBannerUnit);
                }}
                aria-label={`Ver guía de ${currentBannerUnit.title}`}
                className="duo-tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-black/25 hover:bg-black/38 border border-white/22 border-b-black/45 text-xs font-semibold text-white whitespace-nowrap"
              >
                <BookOpenText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className={isPhoneMode ? 'sr-only sm:not-sr-only' : ''}>Guía</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playTapHaptic();
                  setShowSectionDrawer(true);
                }}
                aria-label="Ver todas las etapas del curso"
                className="duo-tactile-btn inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-black/25 hover:bg-black/38 border border-white/22 border-b-black/45 text-xs font-semibold text-white whitespace-nowrap"
              >
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className={isPhoneMode ? 'hidden' : 'hidden sm:inline'}>Etapas</span>
              </button>
            </div>
          </div>

          <div className="relative mt-2.5 h-1.5 rounded-full bg-black/28 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${currentBannerPalette.progressBar} transition-all duration-300`}
              style={{ width: `${Math.max(4, currentBannerUnit.progressPercent)}%` }}
            />
          </div>
        </div>
      )}

      {/* Dynamic activities (Diálogo, Escucha, Parejas, Espiral, Reglas y Verbos) live directly inside the vertical path below */}

      {/* Celebratory pill when all main units are done and Daily Refresh is promoted to #1 */}
      {allCourseUnitsCompleted && !showCompleted && (
        <div
          data-testid="all-units-completed-banner"
          className="rounded-2xl bg-[#151820] border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Curso principal completado
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              Ya dominaste las {completedUnits.length} unidades. Aquí tienes tu sesión continua diaria.
            </p>
          </div>
          {onToggleShowCompleted && (
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                onToggleShowCompleted();
              }}
              className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-white whitespace-nowrap"
            >
              Ver completadas ({completedUnits.length})
            </button>
          )}
        </div>
      )}

      {/* Extensive Continuous Multi-Etapa / Multi-Unit Winding Path */}
      <div className="space-y-10 sm:space-y-14 pb-16">
        {sections.map((section, sectionIdx) => {
          const isRefresh = Boolean(section.isDailyRefresh);
          const isAdvancedTier =
            isRefresh || section.cefrLevel === 'C1' || section.number >= 5;
          const sectionAccent = UNIT_ACCENT_PALETTES[isAdvancedTier ? 'amber' : 'purple'];
          const nextSection = sections[sectionIdx + 1] ?? null;

          // Cumulative milestone number at the end of this Etapa
          const cumulativeUnitCount = sections
            .slice(0, sectionIdx + 1)
            .reduce((sum, s) => sum + s.totalUnits, 0);

          return (
            <section
              key={section.id}
              aria-labelledby={`course-${section.id}-title`}
              className="space-y-6 sm:space-y-8"
            >
              {/* Etapa Header Divider */}
              <div className={sectionIdx === 0 ? 'pt-0' : 'pt-2'}>
                <div className="flex items-center gap-3">
                  <div
                    className={`h-px flex-1 ${
                      isAdvancedTier ? 'bg-amber-500/25' : 'bg-white/[0.09]'
                    }`}
                  />
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] whitespace-nowrap ${
                      isAdvancedTier ? 'text-amber-400' : 'text-violet-300'
                    }`}
                  >
                    {isRefresh && <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
                    {isRefresh
                      ? `Ciclo continuo · ${section.progressPercent}% hoy`
                      : `Etapa ${section.number}${section.cefrLevel ? ` · ${section.cefrLevel}` : ''} · ${section.completedUnits}/${section.totalUnits}`}
                  </span>
                  <div
                    className={`h-px flex-1 ${
                      isAdvancedTier ? 'bg-amber-500/25' : 'bg-white/[0.09]'
                    }`}
                  />
                </div>
                <div className="text-center mt-1.5">
                  <h2
                    id={`course-${section.id}-title`}
                    className="font-display text-lg sm:text-2xl font-semibold text-white"
                  >
                    {section.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{section.subtitle}</p>
                </div>
              </div>

              {/* Every Unit in the Etapa rendered continuously */}
              <div className="space-y-10 sm:space-y-14">
                {section.units.map((unit) => {
                  const unitPalette =
                    UNIT_ACCENT_PALETTES[
                      unit.isDailyRefresh || isAdvancedTier ? 'amber' : 'purple'
                    ];
                  const isFirstUnit = unit.id === allUnits[0]?.id;
                  return (
                    <article
                      key={unit.id}
                      ref={(el) => {
                        unitRefs.current[unit.id] = el;
                      }}
                      data-unit-section-id={unit.id}
                      className="scroll-mt-44 space-y-2"
                    >
                      {/* In-path Unit Divider Banner (skip on Unit 1 since sticky banner already displays it) */}
                      {!isFirstUnit && (
                        <div
                          className={`mx-auto max-w-md rounded-2xl bg-[#14171F] border ${
                            unitPalette.tier === 'advanced'
                              ? 'border-amber-500/30 border-b-amber-900/70'
                              : 'border-white/10 border-b-black'
                          } border-b-4 px-4 py-3 flex items-center justify-between gap-3 shadow-lg shadow-black/40`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`text-[10px] font-extrabold uppercase tracking-wider ${
                                unitPalette.tier === 'advanced'
                                  ? 'text-amber-400'
                                  : 'text-violet-300'
                              }`}
                            >
                              {unit.isDailyRefresh
                                ? 'Refresco continuo'
                                : `Etapa ${unit.sectionNumber} · Unidad ${unit.unitNumber}`}{' '}
                              · {unit.completedNodes}/{unit.totalNodes} pasos
                            </p>
                            <h3 className="font-display text-base sm:text-lg font-semibold text-white leading-tight truncate">
                              {unit.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playTapHaptic();
                              setGuideUnit(unit);
                            }}
                            aria-label={`Abrir guía rápida de ${unit.title}`}
                            className="h-9 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-100 shrink-0"
                          >
                            <BookOpenText className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Guía</span>
                          </button>
                        </div>
                      )}

                      {/* Vertical top-to-bottom winding path */}
                      <LearningPathOrbitBlock
                        nodes={unit.nodes}
                        accentTheme={
                          unit.isDailyRefresh || isAdvancedTier ? 'amber' : 'purple'
                        }
                        isPhoneMode={isPhoneMode}
                        showStartMarker={isFirstUnit}
                        suppressActiveCallout={Boolean(unit.isDailyRefresh && sectionIdx > 0)}
                        selectedNodeId={selectedNodeId}
                        onTapNode={handleNodeTap}
                        onStartNode={onStartNode}
                        onClearSelection={() => setSelectedNodeId(null)}
                      />
                    </article>
                  );
                })}
              </div>

              {/* Sculpted Milestone Badge + "¿QUÉ SIGUE DESPUÉS?" Transition Card */}
              {!isRefresh && (
                <div className="pt-4 space-y-6" data-testid={`etapa-milestone-${section.number}`}>
                  {/* Sculpted Milestone Pedestal Badge */}
                  <div className="flex flex-col items-center justify-center">
                    <div
                      className={`relative w-24 h-24 rounded-full ${sectionAccent.milestoneBg} border-2 ${sectionAccent.milestoneBorder} border-b-[8px] ${sectionAccent.milestonePedestal} flex flex-col items-center justify-center shadow-[0_14px_32px_-8px_rgba(0,0,0,0.75)]`}
                      aria-label={`Hito Etapa ${section.number}: ${cumulativeUnitCount} unidades acumuladas`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/75 leading-none">
                        Etapa {section.number}
                      </span>
                      <span className="font-mono-tabular text-3xl font-extrabold text-white leading-tight mt-0.5">
                        {cumulativeUnitCount}
                      </span>
                    </div>
                  </div>

                  {/* "¿QUÉ SIGUE DESPUÉS?" Transition Block */}
                  {nextSection && (
                    <div
                      data-testid={`etapa-transition-${section.number}`}
                      className="mx-auto max-w-md rounded-3xl bg-[#12151C] border border-white/[0.09] p-5 sm:p-6 text-center space-y-3 shadow-2xl shadow-black/50"
                    >
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-300">
                        ¿Qué sigue después?
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-white">
                          {nextSection.isDailyRefresh
                            ? 'Refresca tus habilidades'
                            : `Etapa ${nextSection.number}${nextSection.cefrLevel ? ` · ${nextSection.cefrLevel}` : ''}`}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                          {nextSection.isDailyRefresh
                            ? 'Repasa en espiral todo lo aprendido con diálogos, escucha y retos diarios.'
                            : `${nextSection.title}. ${nextSection.subtitle}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        data-testid={`etapa-continue-btn-${section.number}`}
                        onClick={() => {
                          playTapHaptic();
                          const targetUnitId = nextSection.units[0]?.id;
                          if (targetUnitId) {
                            scrollToUnit(targetUnitId);
                          } else if (nextSection.isDailyRefresh && onQuickLaunchDynamic) {
                            onQuickLaunchDynamic('refresh');
                          }
                        }}
                        className="duo-tactile-btn duo-btn-sheen w-full min-h-[48px] mt-1 inline-flex items-center justify-center rounded-2xl bg-sky-400 hover:bg-sky-300 border border-sky-200/40 border-b-4 border-b-sky-600 text-sm font-extrabold uppercase tracking-[0.08em] text-[#082F49] transition-colors"
                      >
                        Continuar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Subtle floating "Jump back to current active step" pill when scrolled away */}
      {isActiveNodeOffscreen && activeNode && (
        <div
          className={`fixed z-25 ${
            isPhoneMode ? 'right-4 bottom-20' : 'right-6 bottom-6'
          }`}
        >
          <button
            type="button"
            data-testid="jump-to-active-step-btn"
            onClick={scrollToActiveNode}
            aria-label="Ir al paso actual"
            className="duo-tactile-btn inline-flex items-center gap-2 h-12 px-4 rounded-2xl bg-[#151821] hover:bg-[#1D222E] border border-white/15 border-b-violet-600 text-xs font-bold uppercase tracking-wider text-white shadow-2xl shadow-black/80"
          >
            <Navigation className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <span>Paso actual</span>
          </button>
        </div>
      )}

      {/* Quick Unit Guidebook Modal */}
      {guideUnit &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`Guía de ${guideUnit.title}`}
            onClick={() => setGuideUnit(null)}
          >
            <div
              className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl bg-[#13161E] border border-white/12 p-5 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                    {guideUnit.eyebrow}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-white mt-0.5">
                    {guideUnit.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">{guideUnit.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideUnit(null)}
                  aria-label="Cerrar guía"
                  className="h-9 w-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 inline-flex items-center justify-center text-slate-300 shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {guideUnit.guideTip && (
                <div className="rounded-xl bg-violet-500/10 border border-violet-400/25 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300 mb-1">
                    Clave de esta unidad
                  </p>
                  <p>{guideUnit.guideTip}</p>
                </div>
              )}

              {guideUnit.guideWords && guideUnit.guideWords.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-300">
                    Vocabulario esencial de ejemplo
                  </p>
                  <div className="divide-y divide-white/[0.07] rounded-xl border border-white/10 bg-[#0E1016] overflow-hidden">
                    {guideUnit.guideWords.map((w) => (
                      <div
                        key={w.id}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            {w.article ? `${w.article} ` : ''}
                            {w.pt}{' '}
                            <span className="font-normal text-slate-400">· {w.es}</span>
                          </p>
                          <p className="text-xs text-slate-400 truncate mt-0.5">
                            {w.examplePt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            playTapHaptic();
                            void audioEngine.speak(w.examplePt, { id: `guide_${w.id}` });
                          }}
                          aria-label={`Escuchar ejemplo de ${w.pt}`}
                          className="h-9 w-9 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/25 inline-flex items-center justify-center text-sky-400 shrink-0"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {guideUnit.categoryId && (
                <button
                  type="button"
                  onClick={() => {
                    const cid = guideUnit.categoryId!;
                    setGuideUnit(null);
                    onOpenCategory(cid);
                  }}
                  className="duo-tactile-btn w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 border border-violet-300/30 border-b-violet-900 text-sm font-bold text-white"
                >
                  <span>Ver lista completa de la unidad</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Full-Screen "Curso de português" Etapa Overview Selector */}
      {showSectionDrawer &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-testid="etapas-overview-modal"
            className="fixed inset-0 z-50 bg-[#0B0C10] flex flex-col overflow-hidden animate-section-enter"
            role="dialog"
            aria-modal="true"
            aria-label="Curso de português — Etapas"
          >
            {/* Clean Minimal Top Bar */}
            <header className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 h-16 border-b border-white/[0.08] bg-[#0B0C10]">
              <button
                type="button"
                onClick={() => setShowSectionDrawer(false)}
                aria-label="Cerrar resumen de etapas"
                className="h-10 w-10 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.07] transition-colors shrink-0"
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </button>
              <div className="text-center min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-200 tracking-tight truncate">
                  Curso de português
                </h2>
                <p className="text-[11px] text-slate-400 truncate">
                  Base Sudeste (SP–RJ–MG) · {allUnits.length} unidades · {allUnits.reduce((s, u) => s + u.nodes.length, 0)} islas · arriba → abajo
                </p>
              </div>
              <div className="w-10 shrink-0" aria-hidden="true" />
            </header>

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
              <div className="max-w-lg mx-auto space-y-4">
                {completedUnits.length > 0 && (
                  <div className="flex items-center gap-2 p-1 rounded-xl bg-[#14171E] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => setDrawerTab('active')}
                      className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                        drawerTab === 'active'
                          ? 'bg-white/10 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Etapas ({sections.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerTab('completed')}
                      className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                        drawerTab === 'completed'
                          ? 'bg-sky-500/20 text-sky-200'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Completadas ({completedUnits.length})
                    </button>
                  </div>
                )}

                {drawerTab === 'active' ? (
                  <div className="space-y-3.5 pb-8">
                    {sections.map((sec) => {
                      const isRefresh = Boolean(sec.isDailyRefresh);
                      const isAdv = isRefresh || sec.cefrLevel === 'C1' || sec.number >= 5;
                      const firstUnitNum = sec.units[0]?.unitNumber ?? 1;
                      const lastUnitNum =
                        sec.units[sec.units.length - 1]?.unitNumber ?? firstUnitNum;
                      const rangeLabel = isRefresh
                        ? 'A1–C1'
                        : `${sec.cefrLevel ? `${sec.cefrLevel} · ` : ''}${firstUnitNum}–${lastUnitNum}`;
                      const isCurrentSection = sec.units.some(
                        (u) => u.id === currentBannerUnit?.id
                      );

                      return (
                        <button
                          key={sec.id}
                          type="button"
                          data-testid={`etapa-card-${sec.id}`}
                          onClick={() => {
                            const targetId = sec.units[0]?.id;
                            if (targetId) {
                              playTapHaptic();
                              scrollToUnit(targetId);
                            }
                          }}
                          className={`w-full text-left rounded-2xl p-4 sm:p-5 border border-b-4 transition-all space-y-3.5 ${
                            isCurrentSection
                              ? isAdv
                                ? 'bg-[#17181E] border-amber-400/55 border-b-amber-700/80'
                                : 'bg-[#171820] border-violet-400/55 border-b-violet-800/80'
                              : 'bg-[#13161D] hover:bg-[#191D26] border-white/10 border-b-black'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                                {isRefresh ? 'Refresco diario' : `Etapa ${sec.number}`}
                              </h3>
                              <p className="text-xs text-slate-400 mt-0.5 truncate">
                                {sec.title}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#0B0C10] border border-white/10 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isAdv ? 'bg-amber-400' : 'bg-violet-400'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{rangeLabel}</span>
                            </span>
                          </div>

                          {/* Thick Duolingo-style Horizontal Progress Bar */}
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-full rounded-full bg-[#0B0C10] border border-white/[0.06] overflow-hidden p-[2px]">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  sec.progressPercent >= 100
                                    ? 'bg-sky-400'
                                    : isAdv
                                      ? 'bg-amber-500'
                                      : 'bg-violet-500'
                                }`}
                                style={{
                                  width: `${Math.max(4, sec.progressPercent)}%`,
                                }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                              <span>
                                {isRefresh
                                  ? 'Ciclo continuo'
                                  : `${sec.completedUnits}/${sec.totalUnits} unidades`}
                              </span>
                              <span
                                className={
                                  sec.progressPercent >= 100
                                    ? 'text-sky-400 font-bold'
                                    : isAdv
                                      ? 'text-amber-300 font-bold'
                                      : 'text-violet-300 font-bold'
                                }
                              >
                                {sec.progressPercent}%
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3 pb-8">
                    <div className="grid grid-cols-1 gap-2.5">
                      {completedUnits.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setShowSectionDrawer(false);
                            if (u.categoryId) {
                              onOpenCategory(u.categoryId);
                            }
                          }}
                          className="text-left px-4 py-3.5 rounded-2xl border bg-[#13161D] hover:bg-[#191D26] border-sky-400/30 text-white flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                              Etapa {u.sectionNumber} · Unidad {u.unitNumber} · Hecha
                            </p>
                            <p className="text-sm font-semibold truncate">{u.title}</p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    {onToggleShowCompleted && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleShowCompleted();
                          setShowSectionDrawer(false);
                        }}
                        className="w-full min-h-[44px] rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/12 text-xs font-semibold text-slate-200"
                      >
                        {showCompleted
                          ? 'Ocultar completadas de la ruta'
                          : 'Mostrar también en la ruta principal'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
