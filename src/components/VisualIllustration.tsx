import { VisualIconKey } from '../types/learning';
import { renderFoodAndHomeGraphic } from './illustrations/foodAndHome';
import { renderStudyAndConceptGraphic } from './illustrations/studyAndConcepts';
import { renderWorldAndLifeGraphic } from './illustrations/worldAndLife';

interface VisualIllustrationProps {
  visualKey?: VisualIconKey;
  label?: string;
  className?: string;
}

export function hasCustomVisualGraphic(visualKey?: VisualIconKey): boolean {
  if (!visualKey || visualKey === 'generic') return false;
  return Boolean(
    renderFoodAndHomeGraphic(visualKey) ??
      renderWorldAndLifeGraphic(visualKey) ??
      renderStudyAndConceptGraphic(visualKey)
  );
}

/**
 * Custom offline-safe vector illustrations for vocabulary cards, word modals,
 * and Modalidad F (Identificación visual). Designed to match Soft Glass Purple.
 */
export function VisualIllustration({
  visualKey = 'generic',
  label,
  className = 'w-28 h-28',
}: VisualIllustrationProps) {
  const graphic =
    renderFoodAndHomeGraphic(visualKey) ??
    renderWorldAndLifeGraphic(visualKey) ??
    renderStudyAndConceptGraphic(visualKey) ?? (
      <g>
        <circle cx="60" cy="60" r="34" fill="#7C3AED" fillOpacity="0.32" stroke="#DDD6FE" strokeWidth="2.5" />
        <path d="M44 50 L76 50 M44 62 L68 62 M44 74 L60 74" stroke="#F5F3FF" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={label ? `Ilustración de ${label}` : `Ilustración de referencia (${visualKey})`}
    >
      <rect
        x="4"
        y="4"
        width="112"
        height="112"
        rx="24"
        fill="rgba(255,255,255,0.04)"
        stroke="rgba(216,180,254,0.22)"
        strokeWidth="2"
      />
      {graphic}
    </svg>
  );
}
