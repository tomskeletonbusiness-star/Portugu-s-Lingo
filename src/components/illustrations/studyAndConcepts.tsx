import type { ReactNode } from 'react';
import { VisualIconKey } from '../../types/learning';

export function renderStudyAndConceptGraphic(visualKey: VisualIconKey): ReactNode | null {
  switch (visualKey) {
    // Tecnología
    case 'phone':
      return (
        <g>
          <rect x="38" y="18" width="44" height="84" rx="8" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="44" y="28" width="32" height="58" rx="3" fill="#8B5CF6" fillOpacity="0.38" />
          <circle cx="60" cy="94" r="3" fill="#DDD6FE" />
        </g>
      );
    case 'laptop':
      return (
        <g>
          <rect x="24" y="28" width="72" height="48" rx="6" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="30" y="34" width="60" height="36" rx="2" fill="#38BDF8" fillOpacity="0.3" />
          <path d="M14 78 L106 78 L98 90 L22 90 Z" fill="#CBD5E1" />
        </g>
      );
    case 'screen':
      return (
        <g>
          <rect x="18" y="24" width="84" height="56" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
          <line x1="60" y1="80" x2="60" y2="94" stroke="#CBD5E1" strokeWidth="5" />
          <line x1="40" y1="94" x2="80" y2="94" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'lock':
      return (
        <g>
          <path d="M40 50 L40 36 C40 22 80 22 80 36 L80 50" fill="none" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          <rect x="32" y="50" width="56" height="44" rx="8" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="3" />
          <circle cx="60" cy="70" r="6" fill="#FACC15" />
        </g>
      );
    case 'download':
      return (
        <g>
          <path d="M60 24 L60 72 M42 54 L60 74 L78 54" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 78 L24 92 L96 92 L96 78" fill="none" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'keyboard':
      return (
        <g>
          <rect x="18" y="42" width="84" height="40" rx="6" fill="#312E81" stroke="#DDD6FE" strokeWidth="2.5" />
          <path d="M28 54 L36 54 M44 54 L52 54 M60 54 L68 54 M76 54 L84 54 M34 68 L86 68" stroke="#E0E7FF" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'mouse':
      return (
        <g>
          <rect x="42" y="26" width="36" height="68" rx="18" fill="#4F46E5" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="42" y1="54" x2="78" y2="54" stroke="#DDD6FE" strokeWidth="2" />
          <rect x="57" y="34" width="6" height="12" rx="3" fill="#FACC15" />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M28 66 L28 54 C28 30 92 30 92 54 L92 66" fill="none" stroke="#DDD6FE" strokeWidth="6" strokeLinecap="round" />
          <rect x="20" y="60" width="16" height="28" rx="6" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <rect x="84" y="60" width="16" height="28" rx="6" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
        </g>
      );
    case 'charger':
      return (
        <g>
          <rect x="42" y="38" width="36" height="32" rx="6" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="50" y1="22" x2="50" y2="38" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="70" y1="22" x2="70" y2="38" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M60 70 L60 98" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'printer':
      return (
        <g>
          <rect x="38" y="22" width="44" height="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="20" y="42" width="80" height="36" rx="6" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="38" y="70" width="44" height="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      );
    case 'camera':
      return (
        <g>
          <path d="M22 40 L40 40 L48 28 L72 28 L80 40 L98 40 L98 86 L22 86 Z" fill="#334155" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="63" r="16" fill="#38BDF8" fillOpacity="0.45" stroke="#E0F2FE" strokeWidth="3" />
          <circle cx="84" cy="48" r="3" fill="#FACC15" />
        </g>
      );
    case 'wifi':
      return (
        <g>
          <path d="M24 48 Q60 20 96 48" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          <path d="M38 64 Q60 44 82 64" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="82" r="6" fill="#38BDF8" />
        </g>
      );
    case 'message':
      return (
        <g>
          <path d="M22 30 L98 30 L98 76 L48 76 L28 94 L32 76 L22 76 Z" fill="#8B5CF6" fillOpacity="0.8" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="36" y1="48" x2="82" y2="48" stroke="#F5F3FF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="36" y1="60" x2="68" y2="60" stroke="#DDD6FE" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    // Escuela & Trabajo
    case 'book':
    case 'dictionary':
      return (
        <g>
          <path d="M24 28 L58 34 L58 92 L24 86 Z" fill="#7C3AED" fillOpacity="0.65" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M96 28 L62 34 L62 92 L96 86 Z" fill="#A855F7" fillOpacity="0.48" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          {visualKey === 'dictionary' && <text x="41" y="64" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontWeight="700">AZ</text>}
        </g>
      );
    case 'notebook':
      return (
        <g>
          <rect x="30" y="22" width="60" height="76" rx="6" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="2.5" />
          <line x1="42" y1="22" x2="42" y2="98" stroke="#C7D2FE" strokeWidth="2" />
          <line x1="52" y1="44" x2="78" y2="44" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
          <line x1="52" y1="58" x2="78" y2="58" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'pen':
      return (
        <g>
          <path d="M26 92 L34 74 L82 26 L94 38 L46 86 Z" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="26,92 34,74 46,86" fill="#E2E8F0" />
        </g>
      );
    case 'pencil':
      return (
        <g>
          <path d="M26 92 L34 74 L82 26 L94 38 L46 86 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="26,92 34,74 46,86" fill="#FDBA74" />
          <circle cx="88" cy="32" r="7" fill="#F472B6" />
        </g>
      );
    case 'eraser':
      return (
        <g>
          <polygon points="24,68 62,36 96,54 58,86" fill="#F472B6" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="24,68 42,52 76,70 58,86" fill="#38BDF8" />
        </g>
      );
    case 'backpack':
      return (
        <g>
          <path d="M46 28 C46 18 74 18 74 28" fill="none" stroke="#FDE68A" strokeWidth="4" />
          <rect x="30" y="28" width="60" height="66" rx="14" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.5" />
          <rect x="40" y="56" width="40" height="28" rx="6" fill="#991B1B" stroke="#FCA5A5" strokeWidth="2" />
        </g>
      );
    case 'classroom':
    case 'blackboard':
      return (
        <g>
          <rect x="18" y="24" width="84" height="58" rx="4" fill="#14532D" stroke="#D97706" strokeWidth="4" />
          <text x="60" y="58" textAnchor="middle" fill="#F8FAFC" fontSize="18" fontWeight="700">PT-BR</text>
        </g>
      );
    case 'exam':
    case 'contract':
    case 'prescription':
      return (
        <g>
          <rect x="30" y="20" width="60" height="80" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="42" y1="38" x2="78" y2="38" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="42" y1="54" x2="78" y2="54" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M42 74 L52 84 L74 64" fill="none" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'student':
    case 'teacher':
      return (
        <g>
          <polygon points="30,36 60,22 90,36 60,50" fill="#1E293B" stroke="#DDD6FE" strokeWidth="2" />
          <circle cx="60" cy="60" r="14" fill="#FDBA74" />
          <path d="M36 96 C36 78 84 78 84 96 Z" fill="#7C3AED" />
        </g>
      );
    case 'office':
    case 'company':
      return (
        <g>
          <rect x="34" y="20" width="52" height="78" rx="4" fill="#312E81" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="44" y="30" width="12" height="12" fill="#38BDF8" />
          <rect x="64" y="30" width="12" height="12" fill="#38BDF8" />
          <rect x="44" y="50" width="12" height="12" fill="#38BDF8" />
          <rect x="64" y="50" width="12" height="12" fill="#38BDF8" />
          <rect x="52" y="74" width="16" height="24" fill="#FACC15" />
        </g>
      );
    case 'meeting':
      return (
        <g>
          <ellipse cx="60" cy="64" rx="34" ry="18" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <circle cx="42" cy="36" r="9" fill="#FDBA74" />
          <circle cx="78" cy="36" r="9" fill="#FED7AA" />
        </g>
      );
    case 'money':
      return (
        <g>
          <rect x="20" y="38" width="80" height="44" rx="6" fill="#16A34A" stroke="#86EFAC" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="13" fill="#22C55E" stroke="#DCFCE7" strokeWidth="2" />
          <text x="60" y="65" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">R$</text>
        </g>
      );
    case 'briefcase':
    case 'project':
      return (
        <g>
          <path d="M46 38 L46 28 L74 28 L74 38" fill="none" stroke="#FDE68A" strokeWidth="4" />
          <rect x="22" y="38" width="76" height="52" rx="8" fill="#78350F" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="54" y="58" width="12" height="10" rx="2" fill="#FACC15" />
        </g>
      );
    case 'vacation':
      return (
        <g>
          <path d="M24 58 C24 30 96 30 96 58 Z" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
          <line x1="60" y1="58" x2="60" y2="96" stroke="#FDE68A" strokeWidth="4" />
          <ellipse cx="60" cy="96" rx="28" ry="6" fill="#FACC15" />
        </g>
      );
    case 'email':
      return (
        <g>
          <rect x="20" y="32" width="80" height="56" rx="8" fill="#3B82F6" fillOpacity="0.8" stroke="#BFDBFE" strokeWidth="2.5" />
          <path d="M22 34 L60 64 L98 34" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      );
    // Salud
    case 'medicine':
      return (
        <g>
          <rect x="34" y="42" width="52" height="28" rx="14" transform="rotate(-35 60 56)" fill="#EF4444" stroke="#F8FAFC" strokeWidth="2.5" />
          <path d="M60 56 L82 40" stroke="#F8FAFC" strokeWidth="6" />
        </g>
      );
    case 'fever':
    case 'thermometer':
      return (
        <g>
          <rect x="52" y="20" width="16" height="58" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="60" cy="84" r="14" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
          <rect x="56" y="38" width="8" height="44" rx="4" fill="#EF4444" />
        </g>
      );
    case 'doctor':
      return (
        <g>
          <circle cx="60" cy="40" r="16" fill="#FDBA74" />
          <path d="M32 96 C32 68 88 68 88 96 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M46 66 Q60 88 74 66" fill="none" stroke="#38BDF8" strokeWidth="3.5" />
        </g>
      );
    case 'bandage':
      return (
        <g>
          <rect x="24" y="46" width="72" height="28" rx="12" transform="rotate(-28 60 60)" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2.5" />
          <rect x="48" y="50" width="24" height="20" rx="4" transform="rotate(-28 60 60)" fill="#FEF3C7" />
        </g>
      );
    case 'vaccine':
      return (
        <g>
          <line x1="22" y1="98" x2="42" y2="78" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          <rect x="40" y="42" width="44" height="20" rx="4" transform="rotate(-45 62 52)" fill="#38BDF8" fillOpacity="0.65" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="80" y1="34" x2="96" y2="18" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'toothache':
      return (
        <g>
          <path d="M38 36 C38 26 52 26 60 34 C68 26 82 26 82 36 C82 58 76 88 68 88 C62 88 62 68 60 68 C58 68 58 88 52 88 C44 88 38 58 38 36 Z" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="80" cy="40" r="8" fill="#38BDF8" />
        </g>
      );
    // Deportes
    case 'soccer':
    case 'ball':
      return (
        <g>
          <circle cx="60" cy="60" r="36" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <polygon points="60,44 74,54 68,70 52,70 46,54" fill="#1E293B" />
        </g>
      );
    case 'running':
      return (
        <g>
          <circle cx="72" cy="28" r="9" fill="#FDBA74" />
          <path d="M68 40 L54 64 L72 74 L68 94 M54 64 L36 74 M44 46 L72 42 L84 54" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'swimming':
      return (
        <g>
          <circle cx="74" cy="46" r="10" fill="#FDBA74" />
          <path d="M32 62 L58 46 L82 60" fill="none" stroke="#FDBA74" strokeWidth="6" strokeLinecap="round" />
          <path d="M18 76 Q38 66 60 76 Q82 86 102 76" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'gym':
      return (
        <g>
          <rect x="22" y="42" width="12" height="36" rx="4" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <rect x="86" y="42" width="12" height="36" rx="4" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <line x1="34" y1="60" x2="86" y2="60" stroke="#E2E8F0" strokeWidth="7" />
        </g>
      );
    case 'basketball':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#EA580C" stroke="#FED7AA" strokeWidth="2.5" />
          <path d="M26 60 L94 60 M60 26 L60 94 M36 36 Q60 60 36 84 M84 36 Q60 60 84 84" fill="none" stroke="#1E293B" strokeWidth="2.5" />
        </g>
      );
    case 'cycling':
      return (
        <g>
          <circle cx="34" cy="76" r="15" fill="none" stroke="#22C55E" strokeWidth="4" />
          <circle cx="86" cy="76" r="15" fill="none" stroke="#22C55E" strokeWidth="4" />
          <path d="M34 76 L58 48 L82 48 L86 76" fill="none" stroke="#DDD6FE" strokeWidth="3.5" />
        </g>
      );
    case 'volleyball':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#FDE047" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M60 26 Q72 48 60 60 Q48 72 34 84 M28 48 Q54 64 90 54" fill="none" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'trophy':
      return (
        <g>
          <path d="M38 26 L82 26 L76 62 C74 74 46 74 44 62 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
          <rect x="55" y="70" width="10" height="16" fill="#EAB308" />
          <rect x="42" y="86" width="36" height="10" rx="3" fill="#B45309" />
        </g>
      );
    // Clima y tiempo
    case 'sun':
      return (
        <g>
          <circle cx="60" cy="60" r="22" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M60 18 L60 28 M60 92 L60 102 M18 60 L28 60 M92 60 L102 60 M30 30 L38 38 M82 82 L90 90 M90 30 L82 38 M38 82 L30 90" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'heat':
      return (
        <g>
          <rect x="52" y="20" width="16" height="58" rx="8" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="2.5" />
          <circle cx="60" cy="84" r="14" fill="#DC2626" />
          <rect x="55" y="28" width="10" height="54" rx="5" fill="#DC2626" />
        </g>
      );
    case 'cold':
    case 'snow':
      return (
        <g>
          <path d="M60 20 L60 100 M20 60 L100 60 M32 32 L88 88 M88 32 L32 88" stroke="#7DD3FC" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="8" fill="#E0F2FE" />
        </g>
      );
    case 'wind':
      return (
        <g>
          <path d="M20 46 L76 46 C86 46 86 30 74 30" fill="none" stroke="#BAE6FD" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M26 62 L92 62 C100 62 100 76 88 76" fill="none" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M22 78 L66 78" fill="none" stroke="#BAE6FD" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    case 'clock':
      return (
        <g>
          <circle cx="60" cy="60" r="36" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="3.5" />
          <path d="M60 36 L60 60 L78 68" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'calendar':
      return (
        <g>
          <rect x="24" y="28" width="72" height="66" rx="8" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="24" y="28" width="72" height="18" rx="6" fill="#8B5CF6" />
          <text x="60" y="76" textAnchor="middle" fill="#F8FAFC" fontSize="24" fontWeight="700">15</text>
        </g>
      );
    case 'morning':
      return (
        <g>
          <line x1="18" y1="78" x2="102" y2="78" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
          <path d="M36 78 A24 24 0 0 1 84 78 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
        </g>
      );
    case 'afternoon':
      return (
        <g>
          <circle cx="60" cy="48" r="18" fill="#F97316" />
          <path d="M20 82 L100 82" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'night':
      return (
        <g>
          <path d="M70 28 C52 30 40 46 42 64 C44 80 58 92 76 88 C62 82 56 68 58 52 C60 40 65 33 70 28 Z" fill="#FDE047" />
          <circle cx="84" cy="42" r="3" fill="#F8FAFC" />
          <circle cx="34" cy="36" r="2.5" fill="#F8FAFC" />
        </g>
      );
    // Colores (muestras cromáticas exactas)
    case 'color_purple':
    case 'color_red':
    case 'color_blue':
    case 'color_white':
    case 'color_black':
    case 'color_green':
    case 'color_yellow':
    case 'color_orange':
    case 'color_pink':
    case 'color_gray':
    case 'color_brown':
    case 'color_gold': {
      const swatchMap: Record<string, { fill: string; stroke: string }> = {
        color_purple: { fill: '#9333EA', stroke: '#E9D5FF' },
        color_red: { fill: '#EF4444', stroke: '#FCA5A5' },
        color_blue: { fill: '#3B82F6', stroke: '#BFDBFE' },
        color_white: { fill: '#F8FAFC', stroke: '#CBD5E1' },
        color_black: { fill: '#0F172A', stroke: '#94A3B8' },
        color_green: { fill: '#22C55E', stroke: '#BBF7D0' },
        color_yellow: { fill: '#FACC15', stroke: '#FEF9C3' },
        color_orange: { fill: '#F97316', stroke: '#FED7AA' },
        color_pink: { fill: '#EC4899', stroke: '#FBCFE8' },
        color_gray: { fill: '#94A3B8', stroke: '#E2E8F0' },
        color_brown: { fill: '#78350F', stroke: '#FDE68A' },
        color_gold: { fill: '#EAB308', stroke: '#FEF08A' },
      };
      const sw = swatchMap[visualKey];
      return (
        <g>
          <path
            d="M60 22 C60 22 90 54 90 72 C90 89 77 98 60 98 C43 98 30 89 30 72 C30 54 60 22 60 22 Z"
            fill={sw.fill}
            stroke={sw.stroke}
            strokeWidth="3.5"
          />
          <circle cx="48" cy="70" r="5" fill="#FFFFFF" opacity="0.35" />
        </g>
      );
    }
    // Números
    case 'num_zero':
    case 'num_one':
    case 'num_two':
    case 'num_three':
    case 'num_four':
    case 'num_five':
    case 'num_six':
    case 'num_seven':
    case 'num_eight':
    case 'num_nine':
    case 'num_ten':
    case 'num_twenty':
    case 'num_hundred': {
      const labelMap: Record<string, string> = {
        num_zero: '0',
        num_one: '1',
        num_two: '2',
        num_three: '3',
        num_four: '4',
        num_five: '5',
        num_six: '6',
        num_seven: '7',
        num_eight: '8',
        num_nine: '9',
        num_ten: '10',
        num_twenty: '20',
        num_hundred: '100',
      };
      const numStr = labelMap[visualKey];
      return (
        <g>
          <circle cx="60" cy="60" r="36" fill="#7C3AED" fillOpacity="0.6" stroke="#DDD6FE" strokeWidth="3" />
          <text
            x="60"
            y="72"
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={numStr.length >= 3 ? '28' : '38'}
            fontWeight="800"
          >
            {numStr}
          </text>
        </g>
      );
    }
    // Emociones y actividades
    case 'happy':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
          <circle cx="48" cy="52" r="4" fill="#1E293B" />
          <circle cx="72" cy="52" r="4" fill="#1E293B" />
          <path d="M44 68 Q60 82 76 68" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'tired':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2.5" />
          <line x1="42" y1="54" x2="54" y2="54" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="66" y1="54" x2="78" y2="54" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="74" rx="7" ry="5" fill="#1E293B" />
        </g>
      );
    case 'sad':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#60A5FA" stroke="#DBEAFE" strokeWidth="2.5" />
          <circle cx="48" cy="52" r="4" fill="#1E293B" />
          <circle cx="72" cy="52" r="4" fill="#1E293B" />
          <path d="M44 76 Q60 64 76 76" fill="none" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'calm':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#34D399" stroke="#D1FAE5" strokeWidth="2.5" />
          <path d="M42 54 Q48 60 54 54 M66 54 Q72 60 78 54" fill="none" stroke="#064E3B" strokeWidth="3" strokeLinecap="round" />
          <path d="M48 70 Q60 76 72 70" fill="none" stroke="#064E3B" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'nervous':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
          <circle cx="48" cy="50" r="4" fill="#1E293B" />
          <circle cx="72" cy="50" r="4" fill="#1E293B" />
          <path d="M42 74 L50 68 L58 74 L66 68 L74 74" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'surprised':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#C084FC" stroke="#F3E8FF" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="4.5" fill="#1E293B" />
          <circle cx="72" cy="48" r="4.5" fill="#1E293B" />
          <circle cx="60" cy="72" r="8" fill="#1E293B" />
        </g>
      );
    case 'scared':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#818CF8" stroke="#E0E7FF" strokeWidth="2.5" />
          <circle cx="48" cy="48" r="5" fill="#FFFFFF" />
          <circle cx="48" cy="48" r="2.2" fill="#0F172A" />
          <circle cx="72" cy="48" r="5" fill="#FFFFFF" />
          <circle cx="72" cy="48" r="2.2" fill="#0F172A" />
          <ellipse cx="60" cy="74" rx="9" ry="7" fill="#0F172A" />
        </g>
      );
    case 'pride':
      return (
        <g>
          <polygon points="60,18 71,44 98,46 77,64 84,92 60,77 36,92 43,64 22,46 49,44" fill="#A855F7" stroke="#FDE047" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path d="M60 94 C60 94 20 68 20 44 C20 30 32 22 44 22 C52 22 58 27 60 32 C62 27 68 22 76 22 C88 22 100 30 100 44 C100 68 60 94 60 94 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" />
        </g>
      );
    case 'wake_up':
      return (
        <g>
          <path d="M22 76 L98 76" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          <path d="M36 76 A24 24 0 0 1 84 76 Z" fill="#FACC15" />
          <path d="M60 24 L60 36 M32 38 L40 46 M88 38 L80 46" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'sleep':
      return (
        <g>
          <path d="M64 28 C46 30 34 46 36 64 C38 80 54 92 72 88 C58 82 52 68 54 52 C56 40 60 33 64 28 Z" fill="#A5B4FC" />
          <text x="80" y="42" fill="#E0E7FF" fontSize="18" fontWeight="700">Z</text>
          <text x="90" y="30" fill="#DDD6FE" fontSize="14" fontWeight="700">z</text>
        </g>
      );
    case 'cleaning':
      return (
        <g>
          <line x1="78" y1="22" x2="48" y2="66" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          <polygon points="34,64 62,64 70,94 24,94" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    case 'shopping':
      return (
        <g>
          <path d="M44 42 C44 26 76 26 76 42" fill="none" stroke="#FDE68A" strokeWidth="4" />
          <polygon points="28,42 92,42 86,94 34,94" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'cooking_act':
      return (
        <g>
          <rect x="28" y="52" width="64" height="38" rx="8" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <path d="M46 28 Q44 18 50 14 M62 28 Q60 18 66 14" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    // Viajes, Hotel y Turismo
    case 'ticket':
      return (
        <g>
          <path d="M22 40 L98 40 L98 52 C92 52 92 68 98 68 L98 80 L22 80 L22 68 C28 68 28 52 22 52 Z" fill="#8B5CF6" fillOpacity="0.75" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="72" y1="42" x2="72" y2="78" stroke="#DDD6FE" strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M36 60 L58 60 M48 52 L56 60 L48 68" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'passport':
      return (
        <g>
          <rect x="34" y="20" width="52" height="80" rx="6" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="2.5" />
          <circle cx="60" cy="54" r="14" fill="none" stroke="#FACC15" strokeWidth="2.5" />
          <ellipse cx="60" cy="54" rx="7" ry="14" fill="none" stroke="#FACC15" strokeWidth="2" />
          <line x1="46" y1="54" x2="74" y2="54" stroke="#FACC15" strokeWidth="2" />
          <line x1="44" y1="80" x2="76" y2="80" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'suitcase':
      return (
        <g>
          <path d="M46 34 L46 22 L74 22 L74 34" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <rect x="28" y="34" width="64" height="54" rx="8" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="44" y1="34" x2="44" y2="88" stroke="#FACC15" strokeWidth="3.5" />
          <line x1="76" y1="34" x2="76" y2="88" stroke="#FACC15" strokeWidth="3.5" />
          <circle cx="38" cy="94" r="5" fill="#CBD5E1" />
          <circle cx="82" cy="94" r="5" fill="#CBD5E1" />
        </g>
      );
    case 'hotel':
      return (
        <g>
          <rect x="28" y="24" width="64" height="72" rx="6" fill="#312E81" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="42" y="16" width="36" height="14" rx="4" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <text x="60" y="27" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="800">H</text>
          <rect x="40" y="40" width="14" height="12" rx="2" fill="#38BDF8" />
          <rect x="66" y="40" width="14" height="12" rx="2" fill="#38BDF8" />
          <rect x="52" y="70" width="16" height="26" fill="#FACC15" />
        </g>
      );
    case 'reservation':
      return (
        <g>
          <rect x="24" y="26" width="72" height="68" rx="8" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="24" y="26" width="72" height="18" rx="6" fill="#8B5CF6" />
          <circle cx="60" cy="68" r="16" fill="#22C55E" fillOpacity="0.25" stroke="#4ADE80" strokeWidth="2.5" />
          <path d="M52 68 L58 74 L70 60" fill="none" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'bell_desk':
      return (
        <g>
          <path d="M32 72 C32 48 88 48 88 72 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
          <rect x="56" y="38" width="8" height="8" rx="2" fill="#FEF08A" />
          <rect x="24" y="72" width="72" height="12" rx="4" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />
        </g>
      );
    case 'compass_map':
      return (
        <g>
          <polygon points="20,30 46,24 74,34 100,26 100,88 74,96 46,86 20,92" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="46" y1="24" x2="46" y2="86" stroke="#475569" strokeWidth="2" />
          <line x1="74" y1="34" x2="74" y2="96" stroke="#475569" strokeWidth="2" />
          <path d="M34 68 Q56 44 84 62" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" />
          <circle cx="84" cy="56" r="6" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
        </g>
      );
    case 'museum':
      return (
        <g>
          <polygon points="20,44 60,22 100,44" fill="#A855F7" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="34" y1="48" x2="34" y2="84" stroke="#E9D5FF" strokeWidth="6" strokeLinecap="round" />
          <line x1="52" y1="48" x2="52" y2="84" stroke="#E9D5FF" strokeWidth="6" strokeLinecap="round" />
          <line x1="68" y1="48" x2="68" y2="84" stroke="#E9D5FF" strokeWidth="6" strokeLinecap="round" />
          <line x1="86" y1="48" x2="86" y2="84" stroke="#E9D5FF" strokeWidth="6" strokeLinecap="round" />
          <rect x="20" y="84" width="80" height="10" rx="3" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2" />
        </g>
      );
    case 'tour_walk':
      return (
        <g>
          <circle cx="82" cy="34" r="10" fill="#FACC15" />
          <path d="M20 92 Q42 62 60 72 Q78 82 96 52" fill="none" stroke="#4ADE80" strokeWidth="6" strokeLinecap="round" />
          <circle cx="34" cy="52" r="9" fill="#EF4444" stroke="#FECACA" strokeWidth="2" />
          <path d="M34 61 L34 74" stroke="#FECACA" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'boarding':
      return (
        <g>
          <path d="M26 70 L94 46 L86 58 L54 70 L64 84 L52 86 L40 72 L24 76 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 92 L96 92" stroke="#DDD6FE" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'currency_exchange':
      return (
        <g>
          <circle cx="42" cy="48" r="17" fill="#16A34A" stroke="#86EFAC" strokeWidth="2.5" />
          <text x="42" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">R$</text>
          <circle cx="78" cy="72" r="17" fill="#2563EB" stroke="#93C5FD" strokeWidth="2.5" />
          <text x="78" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800">$</text>
          <path d="M64 34 Q82 34 84 48" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 86 Q38 86 36 72" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    // Compras, Dinero y Banco
    case 'credit_card':
      return (
        <g>
          <rect x="18" y="34" width="84" height="54" rx="8" fill="#4F46E5" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="18" y="46" width="84" height="10" fill="#1E1B4B" />
          <rect x="28" y="64" width="16" height="12" rx="3" fill="#FACC15" />
          <line x1="54" y1="72" x2="88" y2="72" stroke="#C7D2FE" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'pix_pay':
      return (
        <g>
          <polygon points="60,22 92,60 60,98 28,60" fill="#14B8A6" fillOpacity="0.35" stroke="#2DD4BF" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="60,40 76,60 60,80 44,60" fill="#2DD4BF" />
          <text x="60" y="65" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="900">PIX</text>
        </g>
      );
    case 'coins_change':
      return (
        <g>
          <ellipse cx="48" cy="76" rx="22" ry="10" fill="#CA8A04" stroke="#FEF08A" strokeWidth="2" />
          <ellipse cx="48" cy="64" rx="22" ry="10" fill="#EAB308" stroke="#FEF08A" strokeWidth="2" />
          <ellipse cx="72" cy="52" rx="20" ry="9" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2.5" />
          <text x="72" y="56" textAnchor="middle" fill="#713F12" fontSize="11" fontWeight="800">1</text>
        </g>
      );
    case 'discount_tag':
      return (
        <g>
          <path d="M24 62 L58 24 L94 24 L94 60 L60 94 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="80" cy="38" r="5" fill="#1E1B4B" />
          <text x="58" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="800">%</text>
        </g>
      );
    case 'price_tag':
      return (
        <g>
          <path d="M24 60 L56 26 L94 26 L94 62 L62 94 Z" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="80" cy="40" r="4.5" fill="#FDE047" />
          <text x="58" y="68" textAnchor="middle" fill="#FDE047" fontSize="17" fontWeight="800">R$</text>
        </g>
      );
    case 'receipt':
      return (
        <g>
          <path d="M32 20 L88 20 L88 96 L78 88 L68 96 L60 88 L52 96 L42 88 L32 96 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="44" y1="38" x2="76" y2="38" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="44" y1="52" x2="72" y2="52" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="44" y1="68" x2="76" y2="68" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'cashier':
      return (
        <g>
          <rect x="24" y="54" width="72" height="36" rx="6" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="38" y="28" width="44" height="26" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <text x="60" y="45" textAnchor="middle" fill="#4ADE80" fontSize="12" fontWeight="800">R$ 20</text>
          <rect x="38" y="72" width="44" height="8" rx="2" fill="#94A3B8" />
        </g>
      );
    case 'shopping_bag':
      return (
        <g>
          <path d="M44 42 C44 24 76 24 76 42" fill="none" stroke="#FDE68A" strokeWidth="4" />
          <polygon points="28,42 92,42 86,94 34,94" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    // Cultura, Música y Ocio
    case 'music_note':
      return (
        <g>
          <path d="M44 80 L44 34 L84 26 L84 72" fill="none" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="36" cy="82" r="10" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2" />
          <circle cx="76" cy="74" r="10" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
        </g>
      );
    case 'movie_reel':
      return (
        <g>
          <rect x="22" y="44" width="76" height="48" rx="6" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="2.5" />
          <polygon points="22,44 98,44 94,28 18,28" fill="#A855F7" stroke="#DDD6FE" strokeWidth="2" />
          <polygon points="52,58 72,68 52,78" fill="#FACC15" />
        </g>
      );
    case 'party_mask':
      return (
        <g>
          <polygon points="28,88 54,32 78,66" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="78" cy="30" r="5" fill="#EC4899" />
          <circle cx="92" cy="48" r="4" fill="#38BDF8" />
          <circle cx="36" cy="36" r="4" fill="#4ADE80" />
        </g>
      );
    case 'guitar':
      return (
        <g>
          <circle cx="52" cy="76" r="19" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="62" cy="54" r="13" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="52" cy="76" r="6" fill="#451A03" />
          <line x1="68" y1="46" x2="92" y2="20" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'concert_mic':
      return (
        <g>
          <circle cx="60" cy="40" r="16" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2.5" />
          <line x1="46" y1="40" x2="74" y2="40" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="54" y="54" width="12" height="36" rx="4" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2" />
          <path d="M32 32 Q24 40 32 48 M88 32 Q96 40 88 48" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'dance':
      return (
        <g>
          <circle cx="60" cy="28" r="9" fill="#FDBA74" />
          <path d="M60 38 L56 62 L72 86 M56 62 L40 86 M36 46 Q56 42 82 32" fill="none" stroke="#EC4899" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'theater':
      return (
        <g>
          <path d="M24 34 L62 34 L60 66 C56 80 30 80 26 66 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
          <path d="M58 44 L96 44 L94 76 C90 90 64 90 60 76 Z" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <path d="M36 62 Q43 68 50 62" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M70 74 Q77 68 84 74" fill="none" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'board_game':
      return (
        <g>
          <rect x="30" y="30" width="60" height="60" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="46" cy="46" r="5" fill="#7C3AED" />
          <circle cx="60" cy="60" r="5" fill="#7C3AED" />
          <circle cx="74" cy="74" r="5" fill="#7C3AED" />
        </g>
      );
    case 'drum_samba':
      return (
        <g>
          <ellipse cx="60" cy="40" rx="32" ry="12" fill="#FEF08A" stroke="#FACC15" strokeWidth="3" />
          <path d="M28 40 L28 76 C28 84 92 84 92 76 L92 40" fill="#16A34A" stroke="#86EFAC" strokeWidth="2.5" />
          <path d="M32 52 L48 76 L64 52 L80 76" fill="none" stroke="#FACC15" strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    // Conectores y Preguntas
    case 'question_mark':
      return (
        <g>
          <circle cx="60" cy="60" r="36" fill="#7C3AED" fillOpacity="0.55" stroke="#DDD6FE" strokeWidth="3" />
          <text x="60" y="75" textAnchor="middle" fill="#FDE047" fontSize="46" fontWeight="800">?</text>
        </g>
      );
    case 'location_pin':
      return (
        <g>
          <path d="M60 96 C60 96 32 66 32 46 C32 30 44 20 60 20 C76 20 88 30 88 46 C88 66 60 96 60 96 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" />
          <circle cx="60" cy="46" r="10" fill="#F8FAFC" />
        </g>
      );
    case 'connector_link':
      return (
        <g>
          <rect x="22" y="46" width="38" height="26" rx="13" fill="none" stroke="#38BDF8" strokeWidth="6" />
          <rect x="60" y="46" width="38" height="26" rx="13" fill="none" stroke="#A855F7" strokeWidth="6" />
          <line x1="48" y1="59" x2="72" y2="59" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'always_loop':
      return (
        <g>
          <path d="M36 60 C36 42 56 42 60 60 C64 78 84 78 84 60 C84 42 64 42 60 60 C56 78 36 78 36 60 Z" fill="none" stroke="#4ADE80" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'never_ban':
      return (
        <g>
          <circle cx="60" cy="60" r="32" fill="none" stroke="#EF4444" strokeWidth="6" />
          <line x1="38" y1="38" x2="82" y2="82" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}
