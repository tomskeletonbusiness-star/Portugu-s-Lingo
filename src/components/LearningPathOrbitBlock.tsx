import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  Dumbbell,
  GitCompare,
  Headphones,
  Languages,
  MessageSquareText,
  Mic,
  Play,
  Sparkles,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  LearningPathNode,
  PathAccentTheme,
  PathNodeKind,
  getVerticalPathStepLayout,
} from '../utils/learningPath';
import { audioEngine } from '../utils/audio';
import { playTapHaptic } from '../utils/soundHaptics';

export interface UnitAccentPalette {
  tier: 'core' | 'advanced';
  bannerGradient: string;
  bannerBorder: string;
  bannerBottom: string;
  progressBar: string;
  progressBarSolid: string;
  activeNode: string;
  ringStroke: string;
  calloutBorderBottom: string;
  calloutIconClass: string;
  connectorActive: string;
  milestoneBg: string;
  milestoneBorder: string;
  milestonePedestal: string;
  milestoneText: string;
  sparkleA: string;
  sparkleB: string;
}

const CORE_VIOLET_PALETTE: UnitAccentPalette = {
  tier: 'core',
  bannerGradient: 'from-[#6D28D9] to-[#7C3AED]',
  bannerBorder: 'border-violet-400/35',
  bannerBottom: 'border-b-[#3B0764]',
  progressBar: 'from-violet-200 to-white',
  progressBarSolid: 'bg-violet-500',
  activeNode:
    'bg-[#7C3AED] hover:bg-[#8B5CF6] border border-violet-300/35 border-b-[6px] border-b-[#3B0764] text-white shadow-[0_10px_28px_-6px_rgba(124,58,237,0.6)]',
  ringStroke: '#A78BFA',
  calloutBorderBottom: 'border-b-violet-500',
  calloutIconClass: 'text-violet-300 fill-violet-300',
  connectorActive: '#8B5CF6',
  milestoneBg: 'bg-gradient-to-b from-[#7C3AED] to-[#5B21B6]',
  milestoneBorder: 'border-violet-300/50',
  milestonePedestal: 'border-b-[#2E1065]',
  milestoneText: 'text-violet-100',
  sparkleA: 'bg-transparent',
  sparkleB: 'bg-transparent',
};

const ADVANCED_BRONZE_PALETTE: UnitAccentPalette = {
  tier: 'advanced',
  bannerGradient: 'from-[#B45309] to-[#D97706]',
  bannerBorder: 'border-amber-300/35',
  bannerBottom: 'border-b-[#451A03]',
  progressBar: 'from-amber-100 to-white',
  progressBarSolid: 'bg-amber-500',
  activeNode:
    'bg-[#D97706] hover:bg-[#F59E0B] border border-amber-200/35 border-b-[6px] border-b-[#451A03] text-white shadow-[0_10px_28px_-6px_rgba(217,119,6,0.55)]',
  ringStroke: '#FBBF24',
  calloutBorderBottom: 'border-b-amber-500',
  calloutIconClass: 'text-amber-300 fill-amber-300',
  connectorActive: '#F59E0B',
  milestoneBg: 'bg-gradient-to-b from-[#D97706] to-[#92400E]',
  milestoneBorder: 'border-amber-200/55',
  milestonePedestal: 'border-b-[#451A03]',
  milestoneText: 'text-amber-100',
  sparkleA: 'bg-transparent',
  sparkleB: 'bg-transparent',
};

export const UNIT_ACCENT_PALETTES: Record<PathAccentTheme, UnitAccentPalette> = {
  purple: CORE_VIOLET_PALETTE,
  fuchsia: CORE_VIOLET_PALETTE,
  sky: CORE_VIOLET_PALETTE,
  amethyst: CORE_VIOLET_PALETTE,
  sapphire: CORE_VIOLET_PALETTE,
  amber: ADVANCED_BRONZE_PALETTE,
};

export function getNodeIcon(kind: PathNodeKind) {
  switch (kind) {
    case 'vocab':
      return Dumbbell;
    case 'practice':
      return BookOpen;
    case 'rules':
      return GitCompare;
    case 'verbs':
      return Languages;
    case 'sentences':
      return MessageSquareText;
    case 'story':
      return BookMarked;
    case 'listening':
      return Headphones;
    case 'speaking':
      return Mic;
    case 'match_madness':
      return Zap;
    case 'checkpoint':
      return Trophy;
    default:
      return Sparkles;
  }
}

function getKindLabel(kind: PathNodeKind): string {
  switch (kind) {
    case 'vocab':
      return 'Vocabulario';
    case 'practice':
      return 'Práctica';
    case 'rules':
      return 'Regla ES → PT';
    case 'verbs':
      return 'Verbo y conjugación';
    case 'sentences':
      return 'Estructura de oraciones';
    case 'story':
      return 'Diálogo · Historia';
    case 'listening':
      return 'Escucha real';
    case 'speaking':
      return 'Habla y pronunciación';
    case 'match_madness':
      return 'Parejas rápidas';
    case 'checkpoint':
      return 'Cofre final';
    default:
      return 'Lección';
  }
}

function getStepSubtitle(node: LearningPathNode): string {
  switch (node.kind) {
    case 'rules':
      return 'Estructura y contraste';
    case 'listening':
      return 'Entrena el oído';
    case 'speaking':
      return 'Pronunciación guiada';
    case 'match_madness':
      return 'Reto ágil · 60 s';
    case 'sentences':
      return 'Ordena oraciones reales';
    case 'story':
      return 'Diálogo contextual';
    case 'checkpoint':
      return 'Repaso de la unidad';
    default:
      return getKindLabel(node.kind);
  }
}

function preventOrphanPartNumber(title: string): string {
  return title.replace(/\bParte\s+(\d+)\b/g, 'Parte\u00A0$1');
}

const CURVE_AMPLITUDE_PCT = 23; // Sweeping Duolingo S-curve while keeping captions comfortably inside view

interface VerticalNodeRowProps {
  node: LearningPathNode;
  stepNumber: number;
  normalizedX: number;
  labelSide: 'left' | 'right';
  palette: UnitAccentPalette;
  isSelected: boolean;
  isPhoneMode: boolean;
  suppressActiveCallout?: boolean;
  onTap: (node: LearningPathNode) => void;
  onQuickStart: (node: LearningPathNode) => void;
}

function VerticalNodeRow({
  node,
  stepNumber,
  normalizedX,
  labelSide,
  palette,
  isSelected,
  isPhoneMode,
  suppressActiveCallout = false,
  onTap,
  onQuickStart,
}: VerticalNodeRowProps) {
  const Icon = getNodeIcon(node.kind);
  const isCompleted = node.status === 'completed';
  const isActive = node.status === 'active';
  const isCheckpoint = node.kind === 'checkpoint';
  const isSpeaking = node.kind === 'speaking';

  const ringCircumference = 2 * Math.PI * 42;
  const ringOffset =
    ringCircumference - (Math.min(100, node.progressPercent) / 100) * ringCircumference;

  const nodeButtonClass = isCompleted
    ? 'bg-sky-500 hover:bg-sky-400 border border-sky-300/35 border-b-[6px] border-b-[#0369A1] text-white shadow-[0_8px_22px_-6px_rgba(56,189,248,0.45)]'
    : isActive
      ? palette.activeNode
      : isCheckpoint
        ? 'bg-[#1D212B] border border-amber-400/35 border-b-[6px] border-b-[#0D0F14] text-amber-300 hover:bg-[#252A36] hover:text-amber-200 shadow-[0_8px_22px_-8px_rgba(245,158,11,0.35)]'
        : isSpeaking
          ? 'bg-[#1A1D29] border border-violet-400/25 border-b-[6px] border-b-[#0D0F14] text-violet-300 hover:bg-[#232738] hover:text-violet-200'
          : 'bg-[#1C2029] border border-white/[0.1] border-b-[6px] border-b-[#0D0F14] text-slate-300 hover:bg-[#242936] hover:text-white';

  const wrapperSizeClass = isPhoneMode ? 'w-[74px] h-[74px]' : 'w-[84px] h-[84px]';
  const nodeSizeClass = isPhoneMode ? 'w-[58px] h-[58px]' : 'w-[66px] h-[66px]';
  const centerLeftPct = 50 + normalizedX * CURVE_AMPLITUDE_PCT;

  // Opposite-side caption anchoring keeps the curved SVG trail unobstructed between circles
  const labelStyle =
    labelSide === 'right'
      ? {
          left: `calc(${centerLeftPct}% + ${isPhoneMode ? 44 : 52}px)`,
          right: '4px',
        }
      : {
          right: `calc(${100 - centerLeftPct}% + ${isPhoneMode ? 44 : 52}px)`,
          left: '4px',
        };

  return (
    <div
      className={`relative w-full ${isPhoneMode ? 'h-[72px]' : 'h-[78px]'}`}
      data-path-node-id={node.id}
      data-path-node-status={node.status}
      data-vertical-step-index={stepNumber}
    >
      {/* Floating EMPEZAR callout directly above the active node */}
      {isActive && !isSelected && !suppressActiveCallout && (
        <div
          className="absolute bottom-full mb-1.5 -translate-x-1/2 z-20"
          style={{ left: `${centerLeftPct}%` }}
        >
          <button
            type="button"
            data-testid="path-empezar-pill"
            onClick={() => {
              playTapHaptic();
              onQuickStart(node);
            }}
            className={`duo-float-callout inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#14171F] border border-white/20 border-b-[3px] ${palette.calloutBorderBottom} text-[11px] font-bold uppercase tracking-wider text-white shadow-lg shadow-black/75 whitespace-nowrap`}
          >
            <Play className={`w-3 h-3 ${palette.calloutIconClass}`} aria-hidden="true" />
            <span>Empezar</span>
          </button>
        </div>
      )}

      {/* Centered-on-curve 3D circular stepping stone */}
      <div
        className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10 ${wrapperSizeClass}`}
        style={{ left: `${centerLeftPct}%` }}
      >
        {(isActive || (node.progressPercent > 0 && !isCompleted)) && (
          <svg
            viewBox="0 0 96 96"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="48"
              cy="48"
              r="42"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="6"
            />
            <circle
              cx="48"
              cy="48"
              r="42"
              fill="none"
              stroke={isActive ? palette.ringStroke : '#38BDF8'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
        )}

        <button
          type="button"
          onClick={() => onTap(node)}
          aria-label={`Paso ${stepNumber}: ${node.title} (${node.subtitle})`}
          aria-expanded={isSelected}
          className={`duo-path-node ${nodeSizeClass} rounded-full flex items-center justify-center transition-transform focus-visible:outline-2 focus-visible:outline-violet-300 focus-visible:outline-offset-4 ${nodeButtonClass} ${
            isSelected ? 'ring-4 ring-white/25 scale-105' : ''
          }`}
        >
          {isCompleted ? (
            <Check className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3]" aria-hidden="true" />
          ) : (
            <Icon className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Unboxed sequential label beside the node (zero pill clutter) */}
      <div
        className={`absolute top-1/2 -translate-y-1/2 min-w-0 flex flex-col justify-center ${
          labelSide === 'right' ? 'text-left items-start' : 'text-right items-end'
        }`}
        style={labelStyle}
      >
        <p
          className={`text-xs sm:text-[13px] font-semibold leading-snug line-clamp-2 ${
            isActive
              ? 'text-white'
              : isCompleted
                ? 'text-sky-300'
                : isCheckpoint
                  ? 'text-slate-200'
                  : 'text-slate-300/90'
          }`}
        >
          <span className="font-mono-tabular text-slate-500 mr-1">{stepNumber}.</span>
          {preventOrphanPartNumber(node.title)}
        </p>
        <p className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate max-w-full">
          {getStepSubtitle(node)}
        </p>
      </div>
    </div>
  );
}

interface NodeLaunchPopoverProps {
  node: LearningPathNode;
  stepNumber: number;
  palette: UnitAccentPalette;
  onClose: () => void;
  onStart: (node: LearningPathNode) => void;
}

function NodeLaunchPopover({
  node,
  stepNumber,
  palette,
  onClose,
  onStart,
}: NodeLaunchPopoverProps) {
  const isCompleted = node.status === 'completed';
  const isActive = node.status === 'active';

  return (
    <div
      data-testid="path-node-popover"
      className={`my-2 mx-auto w-full max-w-[360px] rounded-2xl bg-[#14171F] border ${palette.bannerBorder} border-b-4 ${palette.bannerBottom} p-4 shadow-2xl shadow-black/85 animate-section-enter z-20`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-wide text-slate-400">
            Paso {stepNumber} · {getKindLabel(node.kind)} ·{' '}
            {isCompleted ? 'Completado' : isActive ? 'Actual' : 'Disponible'}
          </p>
          <h3 className="text-base font-semibold text-white mt-0.5 leading-snug">{node.title}</h3>
          <p className="text-xs text-slate-400 mt-1">
            {node.subtitle}
            {node.totalCount > 1 ? ` · ${node.completedCount}/${node.totalCount} vistas` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle del paso"
          className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Preview words inside the step with one-tap audio */}
      {node.previewWords && node.previewWords.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {node.previewWords.map((pw) => (
            <button
              key={pw.id}
              type="button"
              onClick={() => {
                playTapHaptic();
                void audioEngine.speak(pw.pt, { id: `preview_${pw.id}` });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/10 text-[11px] text-slate-200 transition-colors"
              title={`Escuchar "${pw.pt}"`}
            >
              <Volume2 className="w-3 h-3 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white">{pw.pt}</span>
              <span className="text-slate-400">· {pw.es}</span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        data-testid="path-node-start-btn"
        onClick={() => {
          playTapHaptic();
          onStart(node);
        }}
        className={`duo-tactile-btn mt-3.5 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${palette.bannerGradient} hover:brightness-110 border ${palette.bannerBorder} ${palette.bannerBottom} text-white text-sm font-bold uppercase tracking-wide`}
      >
        <span>
          {isCompleted ? 'Practicar de nuevo' : isActive ? 'Empezar ahora' : 'Ir a este paso'}
        </span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

interface VerticalPathConnectorProps {
  fromNormalizedX: number;
  toNormalizedX: number;
  fromStatus: LearningPathNode['status'];
  palette: UnitAccentPalette;
  height?: number;
}

function VerticalPathConnector({
  fromNormalizedX,
  toNormalizedX,
  fromStatus,
  palette,
  height = 40,
}: VerticalPathConnectorProps) {
  // Normalized SVG coordinate space mirrors CSS left = 50% + normalizedX * 19%
  const viewW = 400;
  const amp = viewW * (CURVE_AMPLITUDE_PCT / 100);
  const x1 = viewW / 2 + fromNormalizedX * amp;
  const x2 = viewW / 2 + toNormalizedX * amp;
  const midY = height / 2;

  const isCompleted = fromStatus === 'completed';
  const isActive = fromStatus === 'active';

  const strokeColor = isCompleted
    ? '#38BDF8'
    : isActive
      ? palette.connectorActive
      : 'rgba(255,255,255,0.14)';

  return (
    <svg
      viewBox={`0 0 ${viewW} ${height}`}
      className="block w-full pointer-events-none select-none"
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <path
        d={`M ${x1} 0 C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${height}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isCompleted ? 6 : 5}
        strokeLinecap="round"
        strokeDasharray={isActive ? '7 7' : undefined}
        vectorEffect="non-scaling-stroke"
        opacity={isCompleted ? 0.92 : isActive ? 0.78 : 1}
      />
    </svg>
  );
}

interface LearningPathOrbitBlockProps {
  nodes: LearningPathNode[];
  companionPose?: 'reading' | 'listening';
  accentTheme?: PathAccentTheme;
  isPhoneMode?: boolean;
  suppressActiveCallout?: boolean;
  showStartMarker?: boolean;
  selectedNodeId: string | null;
  onTapNode: (node: LearningPathNode) => void;
  onStartNode: (node: LearningPathNode) => void;
  onClearSelection: () => void;
}

/**
 * Pure top-to-bottom Duolingo-style vertical winding path.
 * One stepping stone per row (1 -> 2 -> 3 -> ... -> final chest), connected by
 * smooth SVG curves so the exact study direction from start to finish is unmistakable.
 */
export function LearningPathOrbitBlock({
  nodes,
  accentTheme = 'purple',
  isPhoneMode = false,
  suppressActiveCallout = false,
  showStartMarker = false,
  selectedNodeId,
  onTapNode,
  onStartNode,
  onClearSelection,
}: LearningPathOrbitBlockProps) {
  const palette = UNIT_ACCENT_PALETTES[accentTheme];
  const amplitudePx = isPhoneMode ? 52 : 76;

  return (
    <div
      className={`relative mx-auto w-full ${
        isPhoneMode ? 'max-w-[358px] py-3' : 'max-w-[540px] py-4'
      } overflow-x-clip`}
      data-testid="vertical-path-track"
    >
      {showStartMarker && nodes.length > 0 && (
        <div className="flex flex-col items-center justify-center mb-3">
          <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-slate-400">
            Inicio · de arriba hacia abajo
          </span>
          <ChevronDown className="w-4 h-4 text-slate-500 mt-0.5" aria-hidden="true" />
        </div>
      )}

      <div className="flex flex-col items-stretch">
        {nodes.map((node, idx) => {
          const layout = getVerticalPathStepLayout(idx, amplitudePx);
          const nextNode = nodes[idx + 1] ?? null;
          const nextLayout = nextNode ? getVerticalPathStepLayout(idx + 1, amplitudePx) : null;
          const isSelected = selectedNodeId === node.id;
          const isActiveWithCallout =
            node.status === 'active' && !isSelected && !suppressActiveCallout;

          return (
            <div
              key={node.id}
              className={`flex flex-col items-stretch ${isActiveWithCallout ? 'pt-9' : ''}`}
            >
              <VerticalNodeRow
                node={node}
                stepNumber={idx + 1}
                normalizedX={layout.normalizedX}
                labelSide={layout.labelSide}
                palette={palette}
                isSelected={isSelected}
                isPhoneMode={isPhoneMode}
                suppressActiveCallout={suppressActiveCallout}
                onTap={onTapNode}
                onQuickStart={onStartNode}
              />

              {isSelected && (
                <NodeLaunchPopover
                  node={node}
                  stepNumber={idx + 1}
                  palette={palette}
                  onClose={onClearSelection}
                  onStart={(n) => {
                    onClearSelection();
                    onStartNode(n);
                  }}
                />
              )}

              {nextNode && nextLayout && (
                <VerticalPathConnector
                  fromNormalizedX={layout.normalizedX}
                  toNormalizedX={nextLayout.normalizedX}
                  fromStatus={node.status}
                  palette={palette}
                  height={isPhoneMode ? 22 : 26}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
