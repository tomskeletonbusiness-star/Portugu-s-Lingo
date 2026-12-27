import { BarChart3, BookMarked, Compass, MessageSquare } from 'lucide-react';
import { SectionId } from '../types/learning';
import { playTapHaptic } from '../utils/soundHaptics';

interface MobileBottomNavProps {
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  forceShow?: boolean;
  onSelectSection: (section: SectionId) => void;
  onOpenMenu: () => void;
}

const BOTTOM_TABS: { id: SectionId; label: string; icon: typeof Compass }[] = [
  { id: 'inicio', label: 'Aprender', icon: Compass },
  { id: 'historias', label: 'Conversar', icon: MessageSquare },
  { id: 'biblioteca', label: 'Biblioteca', icon: BookMarked },
  { id: 'estadisticas', label: 'Progreso', icon: BarChart3 },
];

export function MobileBottomNav({
  activeSection,
  mobileMenuOpen,
  forceShow = false,
  onSelectSection,
}: MobileBottomNavProps) {
  const isTabActive = (tabId: SectionId) => {
    if (mobileMenuOpen) return false;
    if (activeSection === tabId) return true;
    if (
      tabId === 'estadisticas' &&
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
  };

  return (
    <nav
      aria-label="Navegación rápida móvil"
      data-testid="mobile-bottom-nav"
      className={`${
        forceShow ? '' : 'lg:hidden'
      } phone-frame-bottom-nav fixed bottom-0 inset-x-0 z-40 border-t border-white/[0.08] bg-[#0D0F14]/96 backdrop-blur-xl pb-safe`}
    >
      <div className="flex items-stretch justify-around h-16 px-2">
        {BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = isTabActive(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTapHaptic();
                onSelectSection(tab.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              data-mobile-nav={tab.id}
              className={`flex-1 min-w-0 min-h-[44px] my-1.5 mx-0.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold tracking-wide transition-colors ${
                isActive
                  ? 'bg-violet-600/20 text-white border border-violet-400/40'
                  : 'text-slate-500 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon
                className={`w-[20px] h-[20px] shrink-0 ${
                  isActive ? 'text-violet-300' : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span className="truncate max-w-full px-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
