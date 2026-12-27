import { useState } from 'react';
import { ArrowRight, Play, Sparkles, Trophy } from 'lucide-react';
import { LearningPathNode, LearningPathUnit } from '../utils/learningPath';
import { playTapHaptic } from '../utils/soundHaptics';
import { LearningPathOrbitBlock, UNIT_ACCENT_PALETTES } from './LearningPathOrbitBlock';

interface LearningPathMapProps {
  unit: LearningPathUnit;
  isPhoneMode?: boolean;
  onStartNode: (node: LearningPathNode) => void;
  bannerAction?: {
    label: string;
    onClick: () => void;
  };
  /** Optional compact top badge metrics (studied / mastered / saved) */
  topStats?: {
    coursePercent: number;
    masteredWords: number;
    savedCount: number;
    onOpenStats?: () => void;
    onOpenLibrary?: () => void;
  };
}

export function LearningPathMap({
  unit,
  isPhoneMode = false,
  onStartNode,
  bannerAction,
  topStats,
}: LearningPathMapProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const activeNode = unit.nodes.find((n) => n.status === 'active') ?? unit.nodes[0] ?? null;
  const palette = UNIT_ACCENT_PALETTES[unit.accentTheme ?? 'purple'];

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
    <div className="space-y-4 sm:space-y-5" data-testid="learning-path-map">
      {topStats && (
        <div
          className="flex items-center justify-between gap-2 px-1"
          data-testid="path-top-stats"
        >
          <div className="inline-flex items-center gap-2 min-w-0">
            <span
              className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 border border-purple-200/40 inline-flex items-center justify-center text-xs font-bold text-white shrink-0"
              aria-hidden="true"
            >
              BR
            </span>
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                topStats.onOpenStats?.();
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-100 hover:text-white font-mono-tabular whitespace-nowrap"
              aria-label={`Avance general del curso: ${topStats.coursePercent}%`}
            >
              <span className="text-sky-300">{topStats.coursePercent}%</span>
            </button>
          </div>

          <div className="flex items-center gap-3.5 text-sm font-semibold font-mono-tabular">
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                topStats.onOpenStats?.();
              }}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 whitespace-nowrap"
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
              className="inline-flex items-center gap-1.5 text-fuchsia-300 hover:text-fuchsia-200 whitespace-nowrap"
              title="Elementos guardados en Mi biblioteca"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{topStats.savedCount}</span>
            </button>
          </div>
        </div>
      )}

      {/* Unit Banner Card */}
      <div
        data-testid="path-unit-banner"
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${palette.bannerGradient} border ${palette.bannerBorder} border-b-4 ${palette.bannerBottom} p-4 sm:px-6 sm:py-5 shadow-lg shadow-purple-950/50`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/12 to-transparent"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-purple-100/85">
              {unit.eyebrow}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5 leading-tight truncate">
              {unit.title}
            </h2>
            <p className="text-[11px] sm:text-sm text-purple-100/85 mt-1 leading-snug line-clamp-2">
              {unit.subtitle} · {unit.completedNodes}/{unit.totalNodes} pasos
            </p>
          </div>

          {bannerAction && (
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                bannerAction.onClick();
              }}
              className="duo-tactile-btn inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-black/22 hover:bg-black/32 border border-purple-200/35 border-b-black/45 text-xs sm:text-sm font-semibold text-white whitespace-nowrap"
            >
              <span>{bannerAction.label}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="relative mt-3.5 h-2 rounded-full bg-black/28 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${palette.progressBar} transition-all duration-300`}
            style={{ width: `${Math.max(4, unit.progressPercent)}%` }}
          />
        </div>
      </div>

      {/* Centered-mascot orbit layout shared with the extensive Home course */}
      <LearningPathOrbitBlock
        nodes={unit.nodes}
        companionPose={unit.companionPose ?? 'reading'}
        accentTheme={unit.accentTheme ?? 'purple'}
        isPhoneMode={isPhoneMode}
        selectedNodeId={selectedNodeId}
        onTapNode={handleNodeTap}
        onStartNode={onStartNode}
        onClearSelection={() => setSelectedNodeId(null)}
      />

      {activeNode && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              onStartNode(activeNode);
            }}
            className="duo-tactile-btn w-full max-w-sm min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-purple-500 hover:bg-purple-400 border border-purple-300/40 border-b-purple-800 text-white text-sm font-bold"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span className="truncate">Continuar: {activeNode.title}</span>
          </button>
        </div>
      )}
    </div>
  );
}
