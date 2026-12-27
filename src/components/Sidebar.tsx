import {
  BarChart3,
  BookMarked,
  Compass,
  MessageSquare,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { AppProgressDatabase, SectionId } from '../types/learning';
import { MobileFramingMode, getMobileFramingLabel } from '../utils/mobileFrame';
import { BrandIcon } from './BrandIcon';
import { PWAInstallButton } from './PWAInstallButton';
import { playTapHaptic } from '../utils/soundHaptics';

export interface NavItem {
  id: SectionId;
  label: string;
  icon: typeof Compass;
}

/**
 * Clean, Duolingo-inspired 4-tab primary navigation.
 * No cluttered menus, ads, credits, shops, leagues, or redundant labels.
 */
export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Aprender', icon: Compass },
  { id: 'historias', label: 'Conversar', icon: MessageSquare },
  { id: 'biblioteca', label: 'Biblioteca', icon: BookMarked },
  { id: 'estadisticas', label: 'Progreso', icon: BarChart3 },
];

interface SidebarProps {
  db: AppProgressDatabase;
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  libraryCount: number;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSyncModal?: () => void;
  mobileFramingMode?: MobileFramingMode;
  forceMobileDrawer?: boolean;
  autoCollapsed?: boolean;
  onCycleMobileFraming?: () => void;
}

function isPrimaryNavActive(navId: SectionId, activeSection: SectionId): boolean {
  if (navId === activeSection) return true;
  // Secondary study tools live under "Progreso"
  if (
    navId === 'estadisticas' &&
    [
      'vocabulario',
      'gramatica',
      'reglas',
      'verbos',
      'oraciones',
      'expresiones',
      'pronunciacion',
      'categorias',
      'evaluaciones',
      'repaso',
      'configuracion',
    ].includes(activeSection)
  ) {
    return true;
  }
  return false;
}

export function Sidebar({
  db,
  activeSection,
  onSelectSection,
  libraryCount,
  reducedMotion,
  onToggleReducedMotion,
  mobileOpen,
  onCloseMobile,
  onOpenSyncModal,
  mobileFramingMode = 'auto',
  forceMobileDrawer = false,
  autoCollapsed = false,
  onCycleMobileFraming,
}: SidebarProps) {
  const drawerMode = forceMobileDrawer || autoCollapsed;
  const navContent = (
    <div className="flex flex-col h-full justify-between py-7 px-4">
      <div>
        <div className="flex items-center justify-between px-2.5 mb-9">
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              onSelectSection('inicio');
              onCloseMobile();
            }}
            className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 rounded-xl"
          >
            <BrandIcon className="w-10 h-10 rounded-xl border border-purple-300/30 shadow-lg shadow-purple-950/60 shrink-0" />
            <span className="min-w-0">
              <span className="font-display text-lg font-semibold tracking-tight text-white block leading-tight">
                Português
              </span>
              <span className="text-[11px] font-medium tracking-wide text-purple-300/80 block mt-0.5">
                Español → BR · A1–C1
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className={`${
              drawerMode ? '' : 'lg:hidden'
            } h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-100 hover:bg-white/10`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegación principal" className="space-y-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isPrimaryNavActive(item.id, activeSection);
            return (
              <button
                key={item.id}
                type="button"
                data-nav-id={item.id}
                onClick={() => {
                  playTapHaptic();
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                aria-current={active ? 'page' : undefined}
                className={`duo-tactile-btn w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[15px] font-bold tracking-wide transition-all text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                  active
                    ? 'bg-violet-600/20 text-white border border-violet-400/45 border-b-violet-600/75'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent border-b-transparent'
                }`}
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      active ? 'text-violet-300' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'biblioteca' && libraryCount > 0 && (
                  <span className="font-mono-tabular text-xs font-bold px-2 py-0.5 rounded-lg bg-white/[0.08] text-slate-200 shrink-0">
                    {libraryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-5 mt-6 border-t border-white/[0.07] space-y-2.5 px-1">
        <PWAInstallButton
          db={db}
          variant="sidebar"
          onOpenSyncModal={() => {
            onCloseMobile();
            onOpenSyncModal?.();
          }}
        />

        {onCycleMobileFraming && (
          <button
            type="button"
            onClick={onCycleMobileFraming}
            data-testid="sidebar-framing-toggle"
            className="w-full flex items-center justify-between gap-2 min-h-[42px] px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span>Encuadre</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-slate-300 truncate">
              {getMobileFramingLabel(mobileFramingMode)}
            </span>
          </button>
        )}

        <button
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          onClick={onToggleReducedMotion}
          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-slate-300 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Reducir animaciones</span>
          </span>
          <span className="font-mono-tabular text-slate-200">
            {reducedMotion ? 'Sí' : 'No'}
          </span>
        </button>

        <p className="text-[11px] text-slate-500 leading-relaxed px-2 pt-1">
          Aprendizaje libre, sin anuncios ni cuotas.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {!drawerMode && (
        <aside
          data-testid="desktop-sidebar"
          className="hidden lg:block w-64 shrink-0 border-r border-white/[0.07] bg-[#0D0F14] sticky top-0 h-screen overflow-y-auto"
        >
          {navContent}
        </aside>
      )}

      {mobileOpen && (
        <div
          data-testid="sections-menu-drawer"
          className={`${drawerMode ? '' : 'lg:hidden'} fixed inset-0 z-50 flex`}
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal"
        >
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 max-w-[84vw] h-full bg-[#0E1016] border-r border-white/10 overflow-y-auto pt-safe pb-safe">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
