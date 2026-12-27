interface ProgressBarProps {
  percent: number;
  label?: string;
  detail?: string;
  tone?: 'violet' | 'blue' | 'amber' | 'emerald';
  size?: 'sm' | 'md';
}

export function ProgressBar({
  percent,
  label,
  detail,
  tone = 'violet',
  size = 'md',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  const fillClass =
    tone === 'emerald'
      ? 'bg-gradient-to-r from-emerald-500 to-green-400'
      : tone === 'blue'
        ? 'bg-gradient-to-r from-blue-500 to-sky-400'
        : tone === 'amber'
          ? 'bg-gradient-to-r from-amber-500 to-orange-400'
          : 'bg-gradient-to-r from-purple-500 to-fuchsia-400';

  const trackClass =
    tone === 'emerald'
      ? 'bg-emerald-950/35 border border-emerald-400/35'
      : 'bg-white/8 border border-purple-300/12';

  const labelClass = tone === 'emerald' ? 'text-emerald-200 font-semibold' : 'text-purple-200 font-medium';
  const detailClass =
    tone === 'emerald'
      ? 'font-mono-tabular text-emerald-300 font-semibold shrink-0'
      : 'font-mono-tabular text-purple-100 shrink-0';

  return (
    <div className="space-y-1.5">
      {(label || detail) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label ? <span className={`${labelClass} truncate`}>{label}</span> : <span />}
          <span className={detailClass}>
            {detail ? `${detail} · ${clamped}%` : `${clamped}%`}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Progreso de aprendizaje'}
        className={`w-full rounded-full overflow-hidden ${trackClass} ${
          size === 'sm' ? 'h-2' : 'h-2.5'
        }`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
