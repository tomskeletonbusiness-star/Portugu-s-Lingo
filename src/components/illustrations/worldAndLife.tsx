import type { ReactNode } from 'react';
import { VisualIconKey } from '../../types/learning';

export function renderWorldAndLifeGraphic(visualKey: VisualIconKey): ReactNode | null {
  switch (visualKey) {
    // Partes del cuerpo
    case 'head':
      return (
        <g>
          <circle cx="60" cy="58" r="28" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2.5" />
          <path d="M32 52 C32 30 88 30 88 52 C80 40 40 40 32 52 Z" fill="#451A03" />
          <circle cx="50" cy="58" r="3" fill="#1E293B" />
          <circle cx="70" cy="58" r="3" fill="#1E293B" />
          <path d="M52 72 Q60 77 68 72" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'eye':
      return (
        <g>
          <path d="M16 60 Q60 26 104 60 Q60 94 16 60 Z" fill="#F8FAFC" stroke="#DDD6FE" strokeWidth="3" />
          <circle cx="60" cy="60" r="16" fill="#6366F1" />
          <circle cx="60" cy="60" r="7" fill="#0F172A" />
          <circle cx="65" cy="55" r="3" fill="#FFFFFF" />
        </g>
      );
    case 'nose':
      return (
        <g>
          <path d="M58 26 L68 68 C70 76 62 84 52 82 C44 80 40 72 46 66" fill="none" stroke="#FDBA74" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="56" cy="76" r="3" fill="#9A3412" />
        </g>
      );
    case 'mouth':
      return (
        <g>
          <path d="M24 58 Q44 40 60 48 Q76 40 96 58 Q60 88 24 58 Z" fill="#E11D48" stroke="#FDA4AF" strokeWidth="2.5" />
          <path d="M36 58 L84 58" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'ear':
      return (
        <g>
          <path d="M48 30 C72 24 84 42 80 62 C76 80 62 94 50 90 C42 86 44 74 52 70 C62 66 64 46 52 44" fill="none" stroke="#FDBA74" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      );
    case 'hand':
      return (
        <g>
          <path
            d="M42 54 L42 26 C42 22 48 22 48 26 L48 50 L54 50 L54 20 C54 16 60 16 60 20 L60 50 L66 50 L66 22 C66 18 72 18 72 22 L72 52 L78 52 L78 32 C78 28 84 28 84 32 L84 68 C84 86 72 98 56 98 C44 98 34 90 28 74 L22 60 C20 56 26 52 30 56 L38 66 L42 54 Z"
            fill="#FDBA74"
            stroke="#FEF3C7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'arm':
      return (
        <g>
          <path d="M26 76 L58 76 L86 42" fill="none" stroke="#FDBA74" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="88" cy="36" r="9" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2" />
        </g>
      );
    case 'leg':
      return (
        <g>
          <path d="M44 22 L52 62 L48 92 L72 92" fill="none" stroke="#FDBA74" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'foot':
      return (
        <g>
          <path d="M42 26 L56 26 L56 64 L92 78 C98 80 96 92 86 92 L40 92 C34 92 34 80 42 74 Z" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'back':
      return (
        <g>
          <path d="M36 32 L84 32 L78 88 L42 88 Z" fill="#8B5CF6" fillOpacity="0.65" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="60" y1="36" x2="60" y2="84" stroke="#FDE047" strokeWidth="3" strokeDasharray="5 5" />
        </g>
      );
    case 'hair':
      return (
        <g>
          <path d="M30 74 C26 42 42 22 60 22 C78 22 94 42 90 74 C82 54 74 44 60 44 C46 44 38 54 30 74 Z" fill="#78350F" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M44 34 Q54 48 48 64 M64 30 Q72 48 68 66" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'tooth':
      return (
        <g>
          <path d="M36 34 C36 24 52 24 60 32 C68 24 84 24 84 34 C86 54 78 90 70 92 C64 92 62 66 60 66 C58 66 56 92 50 92 C42 90 34 54 36 34 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
        </g>
      );
    case 'neck':
      return (
        <g>
          <circle cx="60" cy="36" r="16" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2" />
          <rect x="50" y="50" width="20" height="24" fill="#FDBA74" stroke="#EF4444" strokeWidth="2.5" />
          <path d="M34 92 C34 74 86 74 86 92" fill="#8B5CF6" />
        </g>
      );
    case 'belly':
      return (
        <g>
          <path d="M36 28 L84 28 L88 64 C90 82 76 92 60 92 C44 92 30 82 32 64 Z" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2.5" />
          <circle cx="60" cy="68" r="3" fill="#9A3412" />
        </g>
      );
    case 'finger':
      return (
        <g>
          <rect x="50" y="22" width="20" height="72" rx="10" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2.5" />
          <rect x="54" y="26" width="12" height="14" rx="5" fill="#FED7AA" />
        </g>
      );
    // Familia y relaciones
    case 'mother':
    case 'sister':
    case 'child_girl':
      return (
        <g>
          <circle cx="60" cy="42" r="18" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2" />
          <path d="M40 42 C40 20 80 20 80 42 L84 62 L36 62 Z" fill={visualKey === 'mother' ? '#78350F' : '#A855F7'} opacity="0.85" />
          <circle cx="60" cy="44" r="14" fill="#FDBA74" />
          <path d="M34 96 C34 72 86 72 86 96 Z" fill={visualKey === 'child_girl' ? '#F472B6' : '#EC4899'} />
        </g>
      );
    case 'father':
    case 'brother':
    case 'child_boy':
      return (
        <g>
          <circle cx="60" cy="42" r="17" fill="#FDBA74" stroke="#FEF3C7" strokeWidth="2" />
          <path d="M43 36 C44 22 76 22 77 36 Z" fill="#334155" />
          <path d="M34 96 C34 70 86 70 86 96 Z" fill={visualKey === 'child_boy' ? '#38BDF8' : '#3B82F6'} />
        </g>
      );
    case 'grandparents':
    case 'uncle_aunt':
    case 'cousins':
    case 'friends':
    case 'couple':
    case 'colleague':
      return (
        <g>
          <circle cx="44" cy="44" r="13" fill="#FDBA74" />
          <circle cx="76" cy="44" r="13" fill="#FED7AA" />
          <path d="M24 92 C24 68 64 68 64 92 Z" fill={visualKey === 'couple' ? '#EC4899' : '#8B5CF6'} />
          <path d="M56 92 C56 68 96 68 96 92 Z" fill={visualKey === 'grandparents' ? '#94A3B8' : '#38BDF8'} />
        </g>
      );
    case 'baby':
      return (
        <g>
          <circle cx="60" cy="46" r="18" fill="#FED7AA" stroke="#FEF3C7" strokeWidth="2.5" />
          <path d="M56 26 Q62 20 64 28" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="54" r="5" fill="#F472B6" />
          <path d="M38 92 C38 72 82 72 82 92 Z" fill="#38BDF8" />
        </g>
      );
    case 'neighbor':
      return (
        <g>
          <polygon points="18,52 44,30 70,52" fill="#7C3AED" />
          <rect x="24" y="52" width="40" height="36" fill="#6D28D9" fillOpacity="0.6" stroke="#DDD6FE" strokeWidth="2" />
          <circle cx="84" cy="48" r="10" fill="#FDBA74" />
          <path d="M70 88 C70 68 98 68 98 88 Z" fill="#38BDF8" />
        </g>
      );
    case 'hug':
      return (
        <g>
          <circle cx="48" cy="42" r="12" fill="#FDBA74" />
          <circle cx="72" cy="42" r="12" fill="#FED7AA" />
          <path d="M28 88 C28 60 92 60 92 88 Z" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2.5" />
          <path d="M38 70 Q60 80 82 70" fill="none" stroke="#FEF3C7" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'kiss':
      return (
        <g>
          <path d="M24 62 Q44 44 60 54 Q76 44 96 62 Q76 80 60 72 Q44 80 24 62 Z" fill="#E11D48" stroke="#FDA4AF" strokeWidth="2.5" />
          <path d="M28 62 Q60 68 92 62" fill="none" stroke="#881337" strokeWidth="2" />
        </g>
      );
    // Transporte y Ciudad
    case 'bus':
      return (
        <g>
          <rect x="22" y="26" width="76" height="58" rx="9" fill="#7C3AED" fillOpacity="0.72" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="30" y="36" width="60" height="24" rx="4" fill="#BAE6FD" fillOpacity="0.75" />
          <circle cx="36" cy="88" r="8" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="84" cy="88" r="8" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
        </g>
      );
    case 'metro':
      return (
        <g>
          <rect x="30" y="20" width="60" height="72" rx="14" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="3" />
          <rect x="38" y="30" width="44" height="26" rx="6" fill="#BAE6FD" />
          <circle cx="42" cy="76" r="5" fill="#FACC15" />
          <circle cx="78" cy="76" r="5" fill="#FACC15" />
          <line x1="28" y1="98" x2="92" y2="98" stroke="#94A3B8" strokeWidth="4" />
        </g>
      );
    case 'car':
      return (
        <g>
          <path d="M24 62 L34 40 L84 40 L96 62 L102 64 L102 80 L18 80 L18 64 Z" fill="#8B5CF6" fillOpacity="0.78" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="36" cy="82" r="9" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="84" cy="82" r="9" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
        </g>
      );
    case 'taxi':
      return (
        <g>
          <rect x="48" y="30" width="24" height="10" rx="3" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
          <path d="M24 62 L34 40 L84 40 L96 62 L102 64 L102 80 L18 80 L18 64 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="36" cy="82" r="9" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="84" cy="82" r="9" fill="#0F172A" stroke="#F8FAFC" strokeWidth="3" />
        </g>
      );
    case 'bus_stop':
      return (
        <g>
          <line x1="36" y1="22" x2="36" y2="98" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <rect x="24" y="22" width="24" height="22" rx="4" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2" />
          <rect x="52" y="42" width="46" height="52" rx="4" fill="#6D28D9" fillOpacity="0.35" stroke="#DDD6FE" strokeWidth="2.5" />
        </g>
      );
    case 'bicycle':
      return (
        <g>
          <circle cx="34" cy="76" r="16" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <circle cx="86" cy="76" r="16" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <path d="M34 76 L56 46 L82 46 L86 76 M56 46 L62 76 L34 76" fill="none" stroke="#DDD6FE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'airplane':
      return (
        <g>
          <path d="M22 66 L50 56 L62 22 L72 22 L66 56 L94 46 L100 54 L68 70 L72 90 L62 90 L52 72 L24 76 Z" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    case 'train':
      return (
        <g>
          <rect x="20" y="34" width="80" height="44" rx="10" fill="#10B981" fillOpacity="0.8" stroke="#A7F3D0" strokeWidth="2.5" />
          <rect x="28" y="42" width="20" height="16" rx="3" fill="#E0F2FE" />
          <rect x="54" y="42" width="20" height="16" rx="3" fill="#E0F2FE" />
          <rect x="80" y="42" width="14" height="16" rx="3" fill="#E0F2FE" />
          <circle cx="36" cy="84" r="6" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
          <circle cx="60" cy="84" r="6" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
          <circle cx="84" cy="84" r="6" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
        </g>
      );
    case 'motorcycle':
      return (
        <g>
          <circle cx="32" cy="78" r="14" fill="none" stroke="#CBD5E1" strokeWidth="4.5" />
          <circle cx="88" cy="78" r="14" fill="none" stroke="#CBD5E1" strokeWidth="4.5" />
          <path d="M32 78 L52 54 L76 54 L88 78 M70 42 L82 42" fill="none" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'traffic_light':
      return (
        <g>
          <rect x="42" y="18" width="36" height="82" rx="10" fill="#1E293B" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="60" cy="36" r="9" fill="#EF4444" />
          <circle cx="60" cy="59" r="9" fill="#FACC15" />
          <circle cx="60" cy="82" r="9" fill="#22C55E" />
        </g>
      );
    case 'airport':
    case 'station':
    case 'street':
    case 'corner':
      return (
        <g>
          <path d="M38 22 L82 22 L102 96 L18 96 Z" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="60" y1="30" x2="60" y2="88" stroke="#FACC15" strokeWidth="3.5" strokeDasharray="8 8" />
          {visualKey === 'airport' && <path d="M46 34 L60 22 L74 34" fill="none" stroke="#38BDF8" strokeWidth="4" />}
          {visualKey === 'corner' && <path d="M60 40 L94 40" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />}
        </g>
      );
    case 'bakery':
      return (
        <g>
          <rect x="24" y="42" width="72" height="54" rx="6" fill="#78350F" fillOpacity="0.6" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M20 42 L32 24 L88 24 L100 42 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
          <ellipse cx="60" cy="68" rx="18" ry="10" fill="#D97706" stroke="#FEF3C7" strokeWidth="2" />
        </g>
      );
    case 'pharmacy':
    case 'hospital':
      return (
        <g>
          <rect x="26" y="26" width="68" height="68" rx="12" fill={visualKey === 'hospital' ? '#F8FAFC' : '#10B981'} stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="52" y="38" width="16" height="44" rx="3" fill={visualKey === 'hospital' ? '#EF4444' : '#FFFFFF'} />
          <rect x="38" y="52" width="44" height="16" rx="3" fill={visualKey === 'hospital' ? '#EF4444' : '#FFFFFF'} />
        </g>
      );
    case 'supermarket':
      return (
        <g>
          <path d="M22 36 L34 36 L44 74 L88 74 L96 46 L38 46" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="86" r="6" fill="#F8FAFC" />
          <circle cx="82" cy="86" r="6" fill="#F8FAFC" />
        </g>
      );
    case 'park':
      return (
        <g>
          <rect x="18" y="82" width="84" height="14" rx="6" fill="#22C55E" fillOpacity="0.8" />
          <rect x="36" y="58" width="10" height="24" fill="#92400E" />
          <circle cx="41" cy="44" r="18" fill="#16A34A" />
          <rect x="64" y="68" width="32" height="8" rx="2" fill="#D97706" />
          <line x1="68" y1="76" x2="68" y2="86" stroke="#FDE68A" strokeWidth="3" />
          <line x1="92" y1="76" x2="92" y2="86" stroke="#FDE68A" strokeWidth="3" />
        </g>
      );
    case 'bank':
      return (
        <g>
          <polygon points="20,44 60,20 100,44" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2.5" />
          <rect x="28" y="44" width="10" height="38" fill="#CBD5E1" />
          <rect x="55" y="44" width="10" height="38" fill="#CBD5E1" />
          <rect x="82" y="44" width="10" height="38" fill="#CBD5E1" />
          <rect x="20" y="82" width="80" height="12" rx="3" fill="#94A3B8" />
        </g>
      );
    case 'post_office':
      return (
        <g>
          <rect x="20" y="34" width="80" height="54" rx="8" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M22 36 L60 66 L98 36" fill="none" stroke="#1E3A8A" strokeWidth="4" strokeLinejoin="round" />
        </g>
      );
    case 'restaurant':
      return (
        <g>
          <circle cx="60" cy="64" r="24" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2.5" />
          <line x1="26" y1="34" x2="26" y2="86" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" />
          <line x1="94" y1="34" x2="94" y2="86" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'library_place':
      return (
        <g>
          <rect x="26" y="24" width="16" height="70" rx="3" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" />
          <rect x="46" y="32" width="16" height="62" rx="3" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2" />
          <rect x="66" y="22" width="18" height="72" rx="3" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
        </g>
      );
    case 'bridge':
      return (
        <g>
          <line x1="16" y1="68" x2="104" y2="68" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
          <path d="M24 68 Q42 36 60 68 Q78 36 96 68" fill="none" stroke="#F59E0B" strokeWidth="4" />
          <path d="M18 84 Q38 78 60 84 Q82 78 102 84" fill="none" stroke="#38BDF8" strokeWidth="3.5" />
        </g>
      );
    // Naturaleza
    case 'beach':
      return (
        <g>
          <circle cx="84" cy="34" r="12" fill="#FACC15" />
          <path d="M18 68 Q60 56 102 68 L102 84 L18 84 Z" fill="#38BDF8" fillOpacity="0.8" />
          <path d="M18 80 Q60 72 102 80 L102 98 L18 98 Z" fill="#FDE68A" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <rect x="53" y="68" width="14" height="32" rx="3" fill="#92400E" />
          <circle cx="60" cy="46" r="26" fill="#22C55E" fillOpacity="0.85" stroke="#BBF7D0" strokeWidth="2.5" />
        </g>
      );
    case 'river':
      return (
        <g>
          <path d="M46 20 Q28 44 58 58 Q88 72 52 98 L80 98 Q108 72 78 56 Q48 42 66 20 Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
        </g>
      );
    case 'rain':
      return (
        <g>
          <path d="M36 62 C26 62 20 54 22 44 C24 34 34 30 42 34 C46 22 64 20 74 30 C86 28 98 38 96 50 C94 58 86 62 78 62 Z" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2.5" />
          <path d="M40 72 L34 90 M60 72 L54 90 M80 72 L74 90" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'sea':
      return (
        <g>
          <path d="M18 52 Q36 38 54 52 Q72 66 90 52 L102 52 L102 92 L18 92 Z" fill="#0284C7" stroke="#7DD3FC" strokeWidth="2.5" />
          <path d="M24 72 Q42 62 60 72 Q78 82 96 72" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'mountain':
      return (
        <g>
          <polygon points="18,92 52,30 86,92" fill="#64748B" stroke="#CBD5E1" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="50,92 78,44 104,92" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="41,50 52,30 63,50 56,46 52,52 47,46" fill="#F8FAFC" />
        </g>
      );
    case 'flower':
      return (
        <g>
          <line x1="60" y1="54" x2="60" y2="96" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="60" cy="30" r="11" fill="#F472B6" />
          <circle cx="76" cy="44" r="11" fill="#F472B6" />
          <circle cx="60" cy="58" r="11" fill="#F472B6" />
          <circle cx="44" cy="44" r="11" fill="#F472B6" />
          <circle cx="60" cy="44" r="8" fill="#FACC15" />
        </g>
      );
    case 'cloud':
      return (
        <g>
          <path d="M32 76 C22 76 18 66 22 56 C24 46 36 42 44 46 C48 32 68 30 78 42 C92 40 102 52 98 64 C96 72 88 76 78 76 Z" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2.5" />
        </g>
      );
    case 'star':
      return (
        <g>
          <polygon points="60,18 71,44 98,46 77,64 84,92 60,77 36,92 43,64 22,46 49,44" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'moon':
      return (
        <g>
          <path d="M72 24 C50 26 36 44 38 66 C40 86 58 98 80 94 C64 88 56 72 58 54 C60 40 66 30 72 24 Z" fill="#FEF08A" stroke="#FDE047" strokeWidth="2.5" />
        </g>
      );
    case 'fire':
      return (
        <g>
          <path d="M60 18 C78 38 88 56 86 72 C84 88 74 96 60 96 C46 96 36 88 34 72 C32 56 46 44 50 34 C54 44 56 32 60 18 Z" fill="#F97316" stroke="#FDBA74" strokeWidth="2.5" />
          <path d="M60 48 C68 60 72 72 68 82 C64 88 56 88 52 82 C48 72 54 60 60 48 Z" fill="#FACC15" />
        </g>
      );
    case 'earth':
      return (
        <g>
          <circle cx="60" cy="60" r="36" fill="#2563EB" stroke="#93C5FD" strokeWidth="2.5" />
          <path d="M40 40 Q56 36 62 52 Q52 68 42 78 Q30 62 40 40 Z" fill="#22C55E" />
          <path d="M70 46 Q84 52 82 70 Q70 78 66 64 Z" fill="#22C55E" />
        </g>
      );
    // Animales
    case 'dog':
      return (
        <g>
          <ellipse cx="32" cy="54" rx="10" ry="18" transform="rotate(14 32 54)" fill="#92400E" />
          <ellipse cx="88" cy="54" rx="10" ry="18" transform="rotate(-14 88 54)" fill="#92400E" />
          <circle cx="60" cy="60" r="26" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="50" cy="54" r="3.5" fill="#0F172A" />
          <circle cx="70" cy="54" r="3.5" fill="#0F172A" />
          <ellipse cx="60" cy="66" rx="7" ry="5" fill="#1E293B" />
        </g>
      );
    case 'cat':
      return (
        <g>
          <polygon points="32,46 34,20 52,36" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
          <polygon points="88,46 86,20 68,36" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="60" cy="62" r="26" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="2.5" />
          <circle cx="50" cy="58" r="3.5" fill="#22C55E" />
          <circle cx="70" cy="58" r="3.5" fill="#22C55E" />
          <polygon points="56,66 64,66 60,71" fill="#F472B6" />
        </g>
      );
    case 'bird':
      return (
        <g>
          <ellipse cx="56" cy="64" rx="26" ry="18" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2.5" />
          <circle cx="76" cy="48" r="14" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2.5" />
          <polygon points="88,46 102,52 88,56" fill="#FACC15" />
          <circle cx="80" cy="46" r="2.5" fill="#0F172A" />
        </g>
      );
    case 'fish':
      return (
        <g>
          <polygon points="20,44 38,60 20,76" fill="#F97316" stroke="#FED7AA" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="64" cy="60" rx="30" ry="18" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
          <circle cx="80" cy="56" r="3.5" fill="#0F172A" />
        </g>
      );
    case 'horse':
      return (
        <g>
          <path d="M40 32 L54 22 L72 34 L86 58 L76 68 L62 60 L54 90 L38 90 Z" fill="#92400E" stroke="#FDE68A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="66" cy="42" r="2.8" fill="#0F172A" />
        </g>
      );
    case 'cow':
      return (
        <g>
          <circle cx="60" cy="60" r="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="46" cy="48" r="7" fill="#1E293B" />
          <ellipse cx="60" cy="72" rx="18" ry="11" fill="#FBCFE8" />
          <circle cx="52" cy="54" r="3" fill="#0F172A" />
          <circle cx="68" cy="54" r="3" fill="#0F172A" />
        </g>
      );
    case 'lion':
      return (
        <g>
          <circle cx="60" cy="60" r="34" fill="#B45309" stroke="#F59E0B" strokeWidth="3" strokeDasharray="8 4" />
          <circle cx="60" cy="60" r="22" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
          <circle cx="52" cy="56" r="3" fill="#0F172A" />
          <circle cx="68" cy="56" r="3" fill="#0F172A" />
          <polygon points="56,64 64,64 60,69" fill="#78350F" />
        </g>
      );
    case 'monkey':
      return (
        <g>
          <circle cx="30" cy="58" r="10" fill="#B45309" />
          <circle cx="90" cy="58" r="10" fill="#B45309" />
          <circle cx="60" cy="60" r="26" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
          <ellipse cx="60" cy="68" rx="18" ry="14" fill="#FDE68A" />
          <circle cx="52" cy="52" r="3" fill="#0F172A" />
          <circle cx="68" cy="52" r="3" fill="#0F172A" />
        </g>
      );
    case 'butterfly':
      return (
        <g>
          <ellipse cx="42" cy="48" rx="18" ry="14" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <ellipse cx="78" cy="48" rx="18" ry="14" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <ellipse cx="44" cy="72" rx="14" ry="12" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
          <ellipse cx="76" cy="72" rx="14" ry="12" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
          <rect x="57" y="34" width="6" height="52" rx="3" fill="#1E293B" />
        </g>
      );
    case 'turtle':
      return (
        <g>
          <path d="M26 70 C26 40 84 40 84 70 Z" fill="#16A34A" stroke="#86EFAC" strokeWidth="2.5" />
          <circle cx="92" cy="64" r="10" fill="#4ADE80" />
          <line x1="36" y1="70" x2="36" y2="86" stroke="#4ADE80" strokeWidth="7" strokeLinecap="round" />
          <line x1="72" y1="70" x2="72" y2="86" stroke="#4ADE80" strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case 'rabbit':
      return (
        <g>
          <ellipse cx="48" cy="34" rx="7" ry="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx="72" cy="34" rx="7" ry="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="60" cy="68" r="24" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="52" cy="64" r="3" fill="#0F172A" />
          <circle cx="68" cy="64" r="3" fill="#0F172A" />
          <circle cx="60" cy="72" r="3.5" fill="#F472B6" />
        </g>
      );
    case 'bee':
      return (
        <g>
          <ellipse cx="48" cy="40" rx="12" ry="8" fill="#E0F2FE" fillOpacity="0.8" />
          <ellipse cx="72" cy="40" rx="12" ry="8" fill="#E0F2FE" fillOpacity="0.8" />
          <ellipse cx="60" cy="64" rx="26" ry="18" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
          <line x1="50" y1="48" x2="50" y2="80" stroke="#1E293B" strokeWidth="6" />
          <line x1="68" y1="48" x2="68" y2="80" stroke="#1E293B" strokeWidth="6" />
        </g>
      );
    default:
      return null;
  }
}
