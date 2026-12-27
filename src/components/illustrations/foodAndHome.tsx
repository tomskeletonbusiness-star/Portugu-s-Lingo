import type { ReactNode } from 'react';
import { VisualIconKey } from '../../types/learning';

export function renderFoodAndHomeGraphic(visualKey: VisualIconKey): ReactNode | null {
  switch (visualKey) {
    // Cocina - utensilios & electrodomésticos
    case 'knife':
      return (
        <g>
          <path d="M22 96 L46 72 L54 80 L30 104 Q22 108 18 104 Q14 100 22 96 Z" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="2.5" />
          <path d="M48 74 L98 20 Q106 38 92 56 L58 84 Z" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2.5" />
          <circle cx="34" cy="90" r="2.5" fill="#F5F3FF" />
        </g>
      );
    case 'spoon':
      return (
        <g>
          <ellipse cx="78" cy="38" rx="16" ry="22" transform="rotate(42 78 38)" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="2.5" />
          <path d="M64 52 L24 96 Q20 100 24 104 Q28 108 32 102 L70 58" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2" />
        </g>
      );
    case 'fork':
      return (
        <g>
          <path d="M74 22 L92 40 M80 18 L98 36 M86 24 L102 40" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M72 24 L66 44 L80 58 L98 48" fill="none" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M72 52 L26 98" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'plate':
      return (
        <g>
          <circle cx="60" cy="60" r="42" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="3" />
          <circle cx="60" cy="60" r="28" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="60" cy="60" r="18" fill="#F8FAFC" opacity="0.35" />
        </g>
      );
    case 'cup':
      return (
        <g>
          <path d="M36 28 L84 28 L76 96 L44 96 Z" fill="#E2E8F0" fillOpacity="0.22" stroke="#E0F2FE" strokeWidth="3" strokeLinejoin="round" />
          <path d="M40 52 Q60 47 80 52 L75 92 L45 92 Z" fill="#38BDF8" fillOpacity="0.55" />
          <ellipse cx="60" cy="28" rx="24" ry="5" fill="none" stroke="#E0F2FE" strokeWidth="2.5" />
        </g>
      );
    case 'pot':
      return (
        <g>
          <rect x="28" y="48" width="64" height="44" rx="10" fill="#7C3AED" fillOpacity="0.6" stroke="#DDD6FE" strokeWidth="3" />
          <path d="M16 58 L28 58 M92 58 L104 58" stroke="#E9D5FF" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 42 Q60 32 88 42" fill="none" stroke="#F5F3FF" strokeWidth="3" strokeLinecap="round" />
          <rect x="52" y="30" width="16" height="6" rx="3" fill="#DDD6FE" />
          <path d="M46 22 Q44 14 50 10 M62 20 Q60 12 66 8 M76 22 Q74 14 80 10" fill="none" stroke="#C4B5FD" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'pan':
      return (
        <g>
          <circle cx="48" cy="56" r="28" fill="#334155" stroke="#CBD5E1" strokeWidth="3.5" />
          <circle cx="48" cy="56" r="19" fill="#1E293B" />
          <path d="M70 72 L104 98" stroke="#A855F7" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'fridge':
      return (
        <g>
          <rect x="34" y="16" width="52" height="88" rx="8" fill="#E2E8F0" fillOpacity="0.24" stroke="#E9D5FF" strokeWidth="3" />
          <line x1="34" y1="48" x2="86" y2="48" stroke="#E9D5FF" strokeWidth="2.5" />
          <line x1="43" y1="28" x2="43" y2="40" stroke="#F5F3FF" strokeWidth="3" strokeLinecap="round" />
          <line x1="43" y1="58" x2="43" y2="78" stroke="#F5F3FF" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'stove':
      return (
        <g>
          <rect x="24" y="24" width="72" height="76" rx="8" fill="#312E81" fillOpacity="0.5" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="36" y="54" width="48" height="34" rx="4" fill="#0F172A" stroke="#C4B5FD" strokeWidth="2" />
          <circle cx="38" cy="38" r="5" fill="#F59E0B" />
          <circle cx="53" cy="38" r="5" fill="#F59E0B" />
          <circle cx="67" cy="38" r="5" fill="#94A3B8" />
          <circle cx="82" cy="38" r="5" fill="#94A3B8" />
        </g>
      );
    case 'oven':
      return (
        <g>
          <rect x="22" y="28" width="76" height="66" rx="8" fill="#312E81" fillOpacity="0.5" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="32" y="44" width="56" height="38" rx="5" fill="#F97316" fillOpacity="0.4" stroke="#FDBA74" strokeWidth="2.5" />
          <line x1="42" y1="36" x2="78" y2="36" stroke="#E9D5FF" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'blender':
      return (
        <g>
          <path d="M42 24 L78 24 L72 68 L48 68 Z" fill="#A7F3D0" fillOpacity="0.35" stroke="#D1FAE5" strokeWidth="2.5" />
          <rect x="44" y="68" width="32" height="28" rx="6" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <path d="M78 32 L90 32 L86 58 L74 58" fill="none" stroke="#D1FAE5" strokeWidth="2.5" />
          <circle cx="60" cy="82" r="4.5" fill="#F5F3FF" />
        </g>
      );
    case 'microwave':
      return (
        <g>
          <rect x="18" y="34" width="84" height="52" rx="7" fill="#312E81" fillOpacity="0.48" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="26" y="42" width="48" height="36" rx="4" fill="#0F172A" stroke="#C4B5FD" strokeWidth="2" />
          <circle cx="88" cy="48" r="3.5" fill="#C4B5FD" />
          <circle cx="88" cy="58" r="3.5" fill="#C4B5FD" />
          <rect x="82" y="68" width="12" height="8" rx="2" fill="#A855F7" />
        </g>
      );
    // Alimentos e ingredientes
    case 'rice':
      return (
        <g>
          <path d="M24 62 Q60 56 96 62 Q92 94 60 94 Q28 94 24 62 Z" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="3" />
          <path d="M28 60 Q40 34 60 36 Q80 34 92 60 Z" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
          <ellipse cx="48" cy="48" rx="3" ry="1.5" fill="#CBD5E1" />
          <ellipse cx="62" cy="44" rx="3" ry="1.5" fill="#CBD5E1" />
          <ellipse cx="72" cy="52" rx="3" ry="1.5" fill="#CBD5E1" />
        </g>
      );
    case 'beans':
      return (
        <g>
          <ellipse cx="44" cy="48" rx="14" ry="9" transform="rotate(-25 44 48)" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
          <ellipse cx="76" cy="48" rx="14" ry="9" transform="rotate(20 76 48)" fill="#92400E" stroke="#FDE68A" strokeWidth="2" />
          <ellipse cx="58" cy="74" rx="15" ry="9" transform="rotate(-10 58 74)" fill="#78350F" stroke="#FDE68A" strokeWidth="2" />
        </g>
      );
    case 'meat':
      return (
        <g>
          <path d="M24 66 C20 44 42 28 70 30 C92 32 100 50 96 68 C90 88 52 92 34 84 C26 80 26 74 24 66 Z" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.8" />
          <circle cx="44" cy="58" r="9" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="2" />
          <path d="M62 46 Q74 52 78 68" fill="none" stroke="#FEE2E2" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case 'chicken':
      return (
        <g>
          <path d="M40 34 C58 22 86 30 88 52 C90 70 72 80 56 76 L34 92 L26 84 L42 66 C34 56 30 42 40 34 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="26" cy="92" r="5.5" fill="#FEF3C7" />
          <circle cx="33" cy="97" r="5.5" fill="#FEF3C7" />
        </g>
      );
    case 'egg':
      return (
        <g>
          <path d="M60 22 C80 22 90 54 90 72 C90 90 77 100 60 100 C43 100 30 90 30 72 C30 54 40 22 60 22 Z" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="3" />
          <ellipse cx="48" cy="46" rx="5" ry="10" transform="rotate(15 48 46)" fill="#FFFFFF" opacity="0.6" />
        </g>
      );
    case 'onion':
      return (
        <g>
          <path d="M56 18 L60 28 L64 18" fill="none" stroke="#84CC16" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 28 C78 36 90 54 90 70 C90 88 76 96 60 96 C44 96 30 88 30 70 C30 54 42 36 60 28 Z" fill="#A855F7" fillOpacity="0.65" stroke="#E9D5FF" strokeWidth="2.5" />
          <path d="M60 28 Q48 64 60 96 M60 28 Q72 64 60 96" fill="none" stroke="#DDD6FE" strokeWidth="1.8" opacity="0.7" />
        </g>
      );
    case 'garlic':
      return (
        <g>
          <path d="M56 22 L60 32 L64 22" fill="none" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <path d="M60 32 C76 40 88 58 86 76 C84 90 72 94 60 94 C48 94 36 90 34 76 C32 58 44 40 60 32 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M60 34 Q48 64 50 92 M60 34 Q72 64 70 92" fill="none" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <circle cx="60" cy="64" r="32" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
          <path d="M46 34 L60 40 L74 34 M60 26 L60 42" fill="none" stroke="#22C55E" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="48" cy="52" rx="4" ry="8" transform="rotate(20 48 52)" fill="#FFFFFF" opacity="0.45" />
        </g>
      );
    case 'potato':
      return (
        <g>
          <path d="M30 62 C26 42 48 34 74 38 C94 42 98 62 90 78 C80 92 38 90 30 62 Z" fill="#D97706" fillOpacity="0.85" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="48" cy="56" r="2.2" fill="#78350F" />
          <circle cx="72" cy="64" r="2.2" fill="#78350F" />
          <circle cx="58" cy="74" r="2" fill="#78350F" />
        </g>
      );
    case 'salt':
      return (
        <g>
          <rect x="40" y="38" width="40" height="54" rx="8" fill="#F8FAFC" fillOpacity="0.85" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M42 38 C42 26 78 26 78 38 Z" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="52" cy="32" r="1.8" fill="#0F172A" />
          <circle cx="60" cy="31" r="1.8" fill="#0F172A" />
          <circle cx="68" cy="32" r="1.8" fill="#0F172A" />
          <text x="60" y="72" textAnchor="middle" fill="#475569" fontSize="14" fontWeight="700">SAL</text>
        </g>
      );
    case 'sugar':
      return (
        <g>
          <path d="M32 54 L88 54 L82 90 L38 90 Z" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="44" y="38" width="16" height="16" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="62" y="40" width="14" height="14" rx="3" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="52" y="26" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      );
    case 'bread':
      return (
        <g>
          <path d="M24 58 C24 38 42 30 60 30 C78 30 96 38 96 58 L92 84 C92 88 86 90 60 90 C34 90 28 88 28 84 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="3" />
          <path d="M40 42 L48 56 M58 38 L64 54 M76 42 L80 56" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'cheese':
      return (
        <g>
          <polygon points="22,74 96,52 96,86 22,86" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="22,74 68,32 96,52" fill="#FDE047" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="52" cy="74" r="5" fill="#CA8A04" />
          <circle cx="76" cy="70" r="4" fill="#CA8A04" />
          <circle cx="66" cy="52" r="4" fill="#EAB308" />
        </g>
      );
    case 'apple':
      return (
        <g>
          <path d="M60 36 C42 28 24 44 26 68 C28 90 44 100 54 96 C58 94 62 94 66 96 C76 100 92 90 94 68 C96 44 78 28 60 36 Z" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
          <path d="M60 36 Q60 22 68 16" fill="none" stroke="#A16207" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="72" cy="24" rx="10" ry="5" transform="rotate(-25 72 24)" fill="#22C55E" />
        </g>
      );
    case 'pineapple':
      return (
        <g>
          <path d="M60 16 L50 38 M60 16 L70 38 M44 22 L54 40 M76 22 L66 40" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="68" rx="24" ry="30" fill="#EAB308" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M42 56 L78 80 M42 80 L78 56" stroke="#A16207" strokeWidth="2" opacity="0.65" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M28 76 Q58 84 86 30 Q94 46 82 68 Q62 96 26 84 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 28 L89 22" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'orange':
      return (
        <g>
          <circle cx="60" cy="64" r="32" fill="#F97316" stroke="#FED7AA" strokeWidth="2.5" />
          <ellipse cx="68" cy="26" rx="10" ry="5" transform="rotate(-20 68 26)" fill="#22C55E" />
          <circle cx="48" cy="54" r="2" fill="#FFEDD5" />
          <circle cx="70" cy="70" r="2" fill="#FFEDD5" />
          <circle cx="64" cy="48" r="2" fill="#FFEDD5" />
        </g>
      );
    case 'grapes':
      return (
        <g>
          <path d="M60 18 L60 32" stroke="#84CC16" strokeWidth="4" strokeLinecap="round" />
          <circle cx="46" cy="44" r="10" fill="#9333EA" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="74" cy="44" r="10" fill="#9333EA" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="60" cy="42" r="10" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="52" cy="62" r="10" fill="#7E22CE" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="68" cy="62" r="10" fill="#9333EA" stroke="#E9D5FF" strokeWidth="2" />
          <circle cx="60" cy="80" r="10" fill="#7E22CE" stroke="#E9D5FF" strokeWidth="2" />
        </g>
      );
    case 'strawberry':
      return (
        <g>
          <path d="M46 32 L60 40 L74 32 M60 22 L60 38" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 52 C32 34 88 34 88 52 C88 74 66 96 60 96 C54 96 32 74 32 52 Z" fill="#E11D48" stroke="#FDA4AF" strokeWidth="2.5" />
          <circle cx="48" cy="56" r="2" fill="#FEF08A" />
          <circle cx="62" cy="52" r="2" fill="#FEF08A" />
          <circle cx="72" cy="60" r="2" fill="#FEF08A" />
          <circle cx="58" cy="74" r="2" fill="#FEF08A" />
        </g>
      );
    case 'butter':
      return (
        <g>
          <rect x="22" y="72" width="76" height="14" rx="5" fill="#CBD5E1" stroke="#F8FAFC" strokeWidth="2" />
          <polygon points="34,46 82,46 88,54 34,54" fill="#FEF08A" />
          <rect x="34" y="54" width="54" height="18" rx="3" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2" />
        </g>
      );
    case 'salad':
      return (
        <g>
          <path d="M24 60 L96 60 C92 88 74 96 60 96 C46 96 28 88 24 60 Z" fill="#DDD6FE" stroke="#F5F3FF" strokeWidth="2.5" />
          <circle cx="44" cy="50" r="14" fill="#22C55E" />
          <circle cx="76" cy="50" r="14" fill="#16A34A" />
          <circle cx="60" cy="44" r="14" fill="#4ADE80" />
          <circle cx="52" cy="48" r="5" fill="#EF4444" />
          <circle cx="70" cy="52" r="4.5" fill="#F97316" />
        </g>
      );
    case 'cake':
      return (
        <g>
          <rect x="28" y="48" width="64" height="42" rx="6" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M28 56 Q38 66 48 56 Q60 66 72 56 Q82 66 92 56 L92 48 L28 48 Z" fill="#FBCFE8" />
          <rect x="57" y="28" width="6" height="20" rx="2" fill="#E0F2FE" />
          <path d="M60 16 Q66 22 60 28 Q54 22 60 16 Z" fill="#FACC15" />
        </g>
      );
    case 'ice_cream':
      return (
        <g>
          <polygon points="44,58 76,58 60,102" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="44" r="18" fill="#F472B6" stroke="#FBCFE8" strokeWidth="2.5" />
          <circle cx="60" cy="24" r="5" fill="#EF4444" />
        </g>
      );
    // Bebidas
    case 'milk':
      return (
        <g>
          <polygon points="38,40 82,40 72,22 48,22" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="38" y="40" width="44" height="58" rx="4" fill="#F8FAFC" stroke="#BAE6FD" strokeWidth="2.5" />
          <rect x="44" y="54" width="32" height="22" rx="3" fill="#38BDF8" fillOpacity="0.35" />
        </g>
      );
    case 'coffee':
      return (
        <g>
          <path d="M32 48 L80 48 L74 86 C72 92 40 92 38 86 Z" fill="#78350F" stroke="#FDE68A" strokeWidth="2.5" />
          <path d="M80 54 C94 54 94 74 78 74" fill="none" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="26" y1="94" x2="86" y2="94" stroke="#E9D5FF" strokeWidth="4" strokeLinecap="round" />
          <path d="M46 36 Q44 26 50 20 M62 36 Q60 26 66 20" fill="none" stroke="#E9D5FF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'water':
      return (
        <g>
          <path d="M60 18 C60 18 88 54 88 72 C88 89 75 100 60 100 C45 100 32 89 32 72 C32 54 60 18 60 18 Z" fill="#38BDF8" fillOpacity="0.78" stroke="#BAE6FD" strokeWidth="3" />
          <path d="M46 72 Q46 84 56 88" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        </g>
      );
    case 'juice':
      return (
        <g>
          <path d="M38 40 L80 40 L74 96 L44 96 Z" fill="#FB923C" fillOpacity="0.85" stroke="#FED7AA" strokeWidth="2.5" />
          <path d="M66 40 L76 18 L86 18" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="38" cy="40" r="11" fill="#F97316" stroke="#FEF08A" strokeWidth="2.5" />
        </g>
      );
    case 'tea':
      return (
        <g>
          <path d="M30 48 L80 48 L74 86 C72 92 38 92 36 86 Z" fill="#D1FAE5" fillOpacity="0.25" stroke="#A7F3D0" strokeWidth="2.8" />
          <path d="M80 54 C92 54 92 74 78 74" fill="none" stroke="#A7F3D0" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="62" y1="48" x2="62" y2="62" stroke="#FDE68A" strokeWidth="2" />
          <rect x="56" y="62" width="12" height="14" rx="2" fill="#84CC16" stroke="#ECFCCB" strokeWidth="1.5" />
          <path d="M46 34 Q44 24 50 18 M60 32 Q58 22 64 16" fill="none" stroke="#A7F3D0" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'soda':
      return (
        <g>
          <rect x="38" y="34" width="44" height="64" rx="8" fill="#EF4444" fillOpacity="0.85" stroke="#FCA5A5" strokeWidth="2.5" />
          <rect x="38" y="54" width="44" height="20" fill="#F8FAFC" fillOpacity="0.9" />
          <path d="M62 34 L70 16 L78 16" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="26" r="2.5" fill="#BAE6FD" />
          <circle cx="56" cy="20" r="2" fill="#BAE6FD" />
        </g>
      );
    case 'beer':
      return (
        <g>
          <rect x="34" y="42" width="46" height="54" rx="6" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M80 52 C94 52 94 78 80 78" fill="none" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 42 C32 30 46 28 54 34 C62 24 78 28 82 42 Z" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
        </g>
      );
    case 'wine':
      return (
        <g>
          <path d="M38 24 L82 24 C82 54 70 64 60 64 C50 64 38 54 38 24 Z" fill="#9F1239" fillOpacity="0.85" stroke="#FECDD3" strokeWidth="2.5" />
          <line x1="60" y1="64" x2="60" y2="94" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
          <line x1="42" y1="94" x2="78" y2="94" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'coconut':
      return (
        <g>
          <circle cx="60" cy="64" r="30" fill="#16A34A" stroke="#86EFAC" strokeWidth="2.5" />
          <ellipse cx="60" cy="42" rx="16" ry="7" fill="#FEF3C7" stroke="#A7F3D0" strokeWidth="2" />
          <path d="M62 42 L78 16" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'smoothie':
      return (
        <g>
          <path d="M38 38 L82 38 L74 96 L46 96 Z" fill="#EC4899" fillOpacity="0.75" stroke="#FBCFE8" strokeWidth="2.5" />
          <path d="M36 38 C36 24 84 24 84 38 Z" fill="#F8FAFC" fillOpacity="0.5" stroke="#FBCFE8" strokeWidth="2" />
          <path d="M60 32 L68 14" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'hot_chocolate':
      return (
        <g>
          <path d="M32 48 L80 48 L74 86 C72 92 40 92 38 86 Z" fill="#7C2D12" stroke="#FDBA74" strokeWidth="2.5" />
          <path d="M80 54 C92 54 92 74 78 74" fill="none" stroke="#FDBA74" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="44" y="42" width="10" height="8" rx="2" fill="#FEF3C7" />
          <rect x="58" y="40" width="10" height="8" rx="2" fill="#FEF3C7" />
          <path d="M46 30 Q44 20 50 16 M64 28 Q62 18 68 14" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'lemonade':
      return (
        <g>
          <path d="M38 38 L82 38 L74 96 L46 96 Z" fill="#FDE047" fillOpacity="0.8" stroke="#FEF9C3" strokeWidth="2.5" />
          <circle cx="80" cy="40" r="10" fill="#84CC16" stroke="#ECFCCB" strokeWidth="2" />
          <rect x="48" y="54" width="12" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.65" />
          <rect x="60" y="68" width="12" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.65" />
        </g>
      );
    // Casa & dormitorio & baño
    case 'living_room':
    case 'sofa':
      return (
        <g>
          <rect x="24" y="52" width="72" height="28" rx="6" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="18" y="62" width="12" height="22" rx="4" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="2" />
          <rect x="90" y="62" width="12" height="22" rx="4" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="2" />
          <line x1="28" y1="84" x2="28" y2="94" stroke="#E9D5FF" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="92" y1="84" x2="92" y2="94" stroke="#E9D5FF" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'bedroom_space':
    case 'bed':
      return (
        <g>
          <rect x="20" y="60" width="80" height="24" rx="4" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="3" />
          <rect x="26" y="44" width="24" height="16" rx="4" fill="#F5F3FF" />
          <path d="M20 34 L20 96 M100 48 L100 96 M20 84 L100 84" stroke="#E9D5FF" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'bathroom_space':
      return (
        <g>
          <path d="M22 62 L98 62 L92 86 C90 92 78 94 60 94 C42 94 30 92 28 86 Z" fill="#F8FAFC" fillOpacity="0.88" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M28 62 L28 34 Q28 24 38 24" fill="none" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="48" r="6" fill="#BAE6FD" fillOpacity="0.7" />
          <circle cx="62" cy="42" r="4" fill="#BAE6FD" fillOpacity="0.7" />
        </g>
      );
    case 'balcony':
      return (
        <g>
          <rect x="24" y="22" width="72" height="56" rx="4" fill="#38BDF8" fillOpacity="0.2" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="20" y1="68" x2="100" y2="68" stroke="#F5F3FF" strokeWidth="4" strokeLinecap="round" />
          <line x1="30" y1="68" x2="30" y2="96" stroke="#DDD6FE" strokeWidth="3" />
          <line x1="50" y1="68" x2="50" y2="96" stroke="#DDD6FE" strokeWidth="3" />
          <line x1="70" y1="68" x2="70" y2="96" stroke="#DDD6FE" strokeWidth="3" />
          <line x1="90" y1="68" x2="90" y2="96" stroke="#DDD6FE" strokeWidth="3" />
        </g>
      );
    case 'table':
      return (
        <g>
          <rect x="18" y="46" width="84" height="12" rx="4" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <line x1="30" y1="58" x2="30" y2="94" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
          <line x1="90" y1="58" x2="90" y2="94" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'chair':
      return (
        <g>
          <path d="M36 22 L36 62 L84 62" fill="none" stroke="#A78BFA" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="36" y1="62" x2="36" y2="98" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" />
          <line x1="82" y1="62" x2="82" y2="98" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'roof':
      return (
        <g>
          <polygon points="16,64 60,24 104,64" fill="#EF4444" fillOpacity="0.8" stroke="#FCA5A5" strokeWidth="3" strokeLinejoin="round" />
          <rect x="30" y="64" width="60" height="34" fill="#6D28D9" fillOpacity="0.45" stroke="#DDD6FE" strokeWidth="2.5" />
          <rect x="52" y="74" width="16" height="24" fill="#FDE68A" fillOpacity="0.6" />
        </g>
      );
    case 'yard':
      return (
        <g>
          <rect x="16" y="74" width="88" height="24" rx="6" fill="#22C55E" fillOpacity="0.7" />
          <path d="M26 74 L26 48 L36 42 L46 48 L46 74 M60 74 L60 48 L70 42 L80 48 L80 74" fill="#D97706" stroke="#FDE68A" strokeWidth="2" />
          <circle cx="90" cy="40" r="14" fill="#16A34A" />
        </g>
      );
    case 'stairs':
      return (
        <g>
          <path d="M22 92 L42 92 L42 74 L62 74 L62 56 L82 56 L82 38 L100 38" fill="none" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 72 L86 24" fill="none" stroke="#A855F7" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'lamp':
      return (
        <g>
          <polygon points="36,54 84,54 72,24 48,24" fill="#FACC15" fillOpacity="0.85" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="60" y1="54" x2="60" y2="88" stroke="#DDD6FE" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="60" cy="90" rx="20" ry="5" fill="#C4B5FD" />
        </g>
      );
    case 'window':
      return (
        <g>
          <rect x="24" y="22" width="72" height="76" rx="5" fill="#38BDF8" fillOpacity="0.25" stroke="#DDD6FE" strokeWidth="3.5" />
          <line x1="60" y1="22" x2="60" y2="98" stroke="#DDD6FE" strokeWidth="3" />
          <line x1="24" y1="60" x2="96" y2="60" stroke="#DDD6FE" strokeWidth="3" />
        </g>
      );
    case 'door':
      return (
        <g>
          <rect x="34" y="18" width="52" height="84" rx="4" fill="#7C3AED" fillOpacity="0.45" stroke="#DDD6FE" strokeWidth="3.5" />
          <circle cx="74" cy="60" r="4.5" fill="#FACC15" />
        </g>
      );
    case 'key':
      return (
        <g>
          <circle cx="38" cy="54" r="18" fill="none" stroke="#FACC15" strokeWidth="6" />
          <path d="M56 54 L100 54 L100 68 M84 54 L84 66" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'pillow':
      return (
        <g>
          <path d="M22 44 Q60 36 98 44 Q94 64 98 84 Q60 92 22 84 Q26 64 22 44 Z" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="3" strokeLinejoin="round" />
          <path d="M36 56 Q60 64 84 56" fill="none" stroke="#DDD6FE" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'sheet':
      return (
        <g>
          <rect x="24" y="40" width="72" height="18" rx="6" fill="#E0E7FF" stroke="#A5B4FC" strokeWidth="2" />
          <rect x="24" y="56" width="72" height="18" rx="6" fill="#C7D2FE" stroke="#818CF8" strokeWidth="2" />
          <rect x="24" y="72" width="72" height="18" rx="6" fill="#F5F3FF" stroke="#A5B4FC" strokeWidth="2" />
        </g>
      );
    case 'blanket':
      return (
        <g>
          <rect x="24" y="34" width="72" height="54" rx="10" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="24" y1="52" x2="96" y2="52" stroke="#FDE047" strokeWidth="3" />
          <line x1="24" y1="70" x2="96" y2="70" stroke="#DDD6FE" strokeWidth="3" />
        </g>
      );
    case 'wardrobe':
      return (
        <g>
          <rect x="26" y="18" width="68" height="84" rx="6" fill="#6D28D9" fillOpacity="0.55" stroke="#DDD6FE" strokeWidth="3" />
          <line x1="60" y1="18" x2="60" y2="102" stroke="#DDD6FE" strokeWidth="2.5" />
          <circle cx="52" cy="58" r="3" fill="#FACC15" />
          <circle cx="68" cy="58" r="3" fill="#FACC15" />
        </g>
      );
    case 'mattress':
      return (
        <g>
          <polygon points="18,62 60,42 102,62 60,82" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="18,62 60,82 60,94 18,74" fill="#C4B5FD" />
          <polygon points="102,62 60,82 60,94 102,74" fill="#A78BFA" />
        </g>
      );
    case 'alarm_clock':
      return (
        <g>
          <circle cx="34" cy="30" r="10" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" />
          <circle cx="86" cy="30" r="10" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2" />
          <circle cx="60" cy="64" r="30" fill="#1E1B4B" stroke="#DDD6FE" strokeWidth="3" />
          <path d="M60 44 L60 64 L74 70" fill="none" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'curtain':
      return (
        <g>
          <line x1="18" y1="24" x2="102" y2="24" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 24 Q42 54 26 96 L48 96 Q54 58 46 24 Z" fill="#A855F7" fillOpacity="0.78" stroke="#E9D5FF" strokeWidth="2" />
          <path d="M96 24 Q78 54 94 96 L72 96 Q66 58 74 24 Z" fill="#A855F7" fillOpacity="0.78" stroke="#E9D5FF" strokeWidth="2" />
        </g>
      );
    case 'pajamas':
      return (
        <g>
          <path d="M36 24 L48 24 L60 34 L72 24 L84 24 L94 44 L82 50 L76 40 L76 74 L44 74 L44 40 L38 50 L26 44 Z" fill="#818CF8" stroke="#E0E7FF" strokeWidth="2.5" />
          <circle cx="52" cy="48" r="2.5" fill="#FDE047" />
          <circle cx="68" cy="58" r="2.5" fill="#FDE047" />
        </g>
      );
    case 'nightstand':
      return (
        <g>
          <rect x="30" y="34" width="60" height="58" rx="6" fill="#7C3AED" fillOpacity="0.55" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="30" y1="62" x2="90" y2="62" stroke="#DDD6FE" strokeWidth="2.5" />
          <circle cx="60" cy="48" r="3" fill="#FACC15" />
          <circle cx="60" cy="76" r="3" fill="#FACC15" />
        </g>
      );
    case 'soap':
      return (
        <g>
          <rect x="26" y="46" width="68" height="38" rx="18" fill="#F472B6" stroke="#FBCFE8" strokeWidth="2.5" />
          <circle cx="40" cy="30" r="6" fill="#BAE6FD" fillOpacity="0.7" />
          <circle cx="56" cy="24" r="4" fill="#BAE6FD" fillOpacity="0.7" />
          <circle cx="80" cy="32" r="5" fill="#BAE6FD" fillOpacity="0.7" />
        </g>
      );
    case 'towel':
      return (
        <g>
          <line x1="20" y1="30" x2="100" y2="30" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <rect x="32" y="30" width="56" height="64" rx="6" fill="#38BDF8" fillOpacity="0.8" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="32" y1="78" x2="88" y2="78" stroke="#F8FAFC" strokeWidth="4" />
        </g>
      );
    case 'toothbrush':
      return (
        <g>
          <path d="M24 92 L82 34" stroke="#38BDF8" strokeWidth="7" strokeLinecap="round" />
          <rect x="74" y="20" width="22" height="14" rx="4" transform="rotate(-45 85 27)" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      );
    case 'toothpaste':
      return (
        <g>
          <polygon points="24,84 44,96 90,46 74,30" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="78" y="22" width="14" height="12" rx="3" transform="rotate(42 85 28)" fill="#F8FAFC" />
        </g>
      );
    case 'shampoo':
      return (
        <g>
          <rect x="42" y="38" width="36" height="60" rx="8" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2.5" />
          <rect x="52" y="24" width="16" height="14" rx="3" fill="#F8FAFC" />
          <path d="M58 24 L58 18 L72 18" fill="none" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'mirror':
      return (
        <g>
          <ellipse cx="60" cy="58" rx="30" ry="38" fill="#38BDF8" fillOpacity="0.3" stroke="#DDD6FE" strokeWidth="3.5" />
          <line x1="44" y1="42" x2="62" y2="30" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <line x1="46" y1="54" x2="72" y2="36" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    case 'toilet':
      return (
        <g>
          <rect x="34" y="20" width="34" height="32" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M36 52 L88 52 C88 72 72 78 52 78 L46 96 L74 96 L70 78" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'sink':
      return (
        <g>
          <path d="M56 38 L56 26 Q56 20 66 20 Q72 20 72 26" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 50 L96 50 L86 72 L34 72 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="52" y="72" width="16" height="26" fill="#CBD5E1" />
        </g>
      );
    case 'toilet_paper':
      return (
        <g>
          <ellipse cx="62" cy="40" rx="22" ry="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <ellipse cx="62" cy="40" rx="7" ry="3.5" fill="#94A3B8" />
          <path d="M40 40 L40 78 C40 84 84 84 84 78 L84 40" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M40 60 L24 72 L24 96 L48 84" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    case 'comb':
      return (
        <g>
          <rect x="24" y="34" width="72" height="14" rx="5" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <path d="M30 48 L30 78 M40 48 L40 78 M50 48 L50 78 M60 48 L60 78 M70 48 L70 78 M80 48 L80 78 M90 48 L90 78" stroke="#E9D5FF" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'hairdryer':
      return (
        <g>
          <path d="M26 36 L78 36 L88 46 L78 58 L26 58 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="38" y="58" width="14" height="34" rx="4" transform="rotate(14 45 75)" fill="#831843" stroke="#FBCFE8" strokeWidth="2" />
          <path d="M94 40 L106 36 M94 48 L108 48 M94 56 L106 60" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'shower':
      return (
        <g>
          <path d="M26 24 L56 24 Q70 24 70 38" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <polygon points="52,44 88,44 76,36 64,36" fill="#E2E8F0" stroke="#F8FAFC" strokeWidth="2" />
          <path d="M56 54 L52 72 M64 56 L62 76 M72 56 L72 76 M80 54 L84 72" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    // Ropa y accesorios
    case 'shirt':
      return (
        <g>
          <path d="M36 24 L50 24 L60 36 L70 24 L84 24 L100 44 L86 54 L78 44 L78 94 L42 94 L42 44 L34 54 L20 44 Z" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="60" y1="36" x2="60" y2="94" stroke="#DBEAFE" strokeWidth="2" />
        </g>
      );
    case 'tshirt':
      return (
        <g>
          <path d="M36 26 Q60 38 84 26 L102 44 L88 56 L80 48 L80 94 L40 94 L40 48 L32 56 L18 44 Z" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'pants':
      return (
        <g>
          <path d="M34 22 L86 22 L90 96 L66 96 L60 54 L54 96 L30 96 Z" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="34" y1="30" x2="86" y2="30" stroke="#93C5FD" strokeWidth="2" />
        </g>
      );
    case 'shoe':
      return (
        <g>
          <path d="M26 52 L48 52 L58 66 L94 68 C100 68 102 82 94 84 L26 84 Z" fill="#92400E" stroke="#FDE68A" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="84" width="16" height="8" rx="2" fill="#451A03" />
        </g>
      );
    case 'sneakers':
      return (
        <g>
          <path d="M24 52 L44 52 L58 66 L96 70 C102 72 102 82 94 84 L24 84 Z" fill="#6366F1" stroke="#E0E7FF" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="22" y="80" width="76" height="8" rx="3" fill="#F8FAFC" />
        </g>
      );
    case 'socks':
      return (
        <g>
          <path d="M40 22 L62 22 L62 66 L86 78 C92 82 88 94 78 92 L44 82 C38 80 38 72 40 66 Z" fill="#F472B6" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="40" y1="34" x2="62" y2="34" stroke="#F8FAFC" strokeWidth="4" />
        </g>
      );
    case 'dress':
      return (
        <g>
          <path d="M44 22 L52 34 L68 34 L76 22 L84 26 L74 52 L92 96 L28 96 L46 52 L36 26 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'skirt':
      return (
        <g>
          <rect x="40" y="30" width="40" height="10" rx="3" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="2" />
          <polygon points="40,40 80,40 94,90 26,90" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      );
    case 'coat':
      return (
        <g>
          <path d="M36 22 L52 22 L60 34 L68 22 L84 22 L98 54 L86 60 L80 44 L80 96 L40 96 L40 44 L34 60 L22 54 Z" fill="#0F766E" stroke="#99F6E4" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="56" cy="54" r="2.5" fill="#FDE047" />
          <circle cx="56" cy="70" r="2.5" fill="#FDE047" />
        </g>
      );
    case 'hat':
      return (
        <g>
          <path d="M36 64 L44 34 Q60 28 76 34 L84 64 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
          <ellipse cx="60" cy="66" rx="44" ry="10" fill="#B45309" stroke="#FDE68A" strokeWidth="2.5" />
        </g>
      );
    case 'belt':
      return (
        <g>
          <rect x="18" y="48" width="84" height="24" rx="8" fill="#78350F" stroke="#FDE68A" strokeWidth="2.5" />
          <rect x="50" y="44" width="20" height="32" rx="4" fill="none" stroke="#FACC15" strokeWidth="4" />
          <line x1="60" y1="60" x2="70" y2="60" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'bag':
      return (
        <g>
          <path d="M44 42 C44 24 76 24 76 42" fill="none" stroke="#FDE68A" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="28" y="42" width="64" height="50" rx="10" fill="#9333EA" stroke="#E9D5FF" strokeWidth="2.5" />
          <line x1="28" y1="62" x2="92" y2="62" stroke="#FDE68A" strokeWidth="2.5" />
        </g>
      );
    case 'glasses':
      return (
        <g>
          <rect x="20" y="46" width="32" height="24" rx="6" fill="#38BDF8" fillOpacity="0.3" stroke="#E9D5FF" strokeWidth="3.5" />
          <rect x="68" y="46" width="32" height="24" rx="6" fill="#38BDF8" fillOpacity="0.3" stroke="#E9D5FF" strokeWidth="3.5" />
          <path d="M52 56 Q60 50 68 56" fill="none" stroke="#E9D5FF" strokeWidth="3.5" />
        </g>
      );
    case 'chop_cut':
      return (
        <g>
          <rect x="18" y="56" width="84" height="36" rx="8" fill="#B45309" stroke="#FDE68A" strokeWidth="2.5" />
          <circle cx="44" cy="74" r="10" fill="#FB923C" stroke="#FED7AA" strokeWidth="2" />
          <path d="M54 58 L86 24 L94 32 L64 62 Z" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2" strokeLinejoin="round" />
          <path d="M86 24 L98 14" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'boil_pot':
      return (
        <g>
          <rect x="28" y="46" width="64" height="44" rx="10" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
          <ellipse cx="60" cy="46" rx="32" ry="7" fill="#38BDF8" fillOpacity="0.7" stroke="#BAE6FD" strokeWidth="2" />
          <circle cx="48" cy="34" r="4" fill="#BAE6FD" />
          <circle cx="62" cy="26" r="5" fill="#E0F2FE" />
          <circle cx="74" cy="34" r="3.5" fill="#BAE6FD" />
        </g>
      );
    case 'mix_bowl':
      return (
        <g>
          <path d="M22 54 L98 54 C96 86 78 94 60 94 C42 94 24 86 22 54 Z" fill="#A855F7" stroke="#DDD6FE" strokeWidth="2.5" />
          <line x1="60" y1="60" x2="86" y2="24" stroke="#FACC15" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 44 Q52 38 64 44" fill="none" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'wash_dishes':
      return (
        <g>
          <circle cx="60" cy="64" r="28" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="60" cy="64" r="16" fill="#E2E8F0" />
          <circle cx="38" cy="38" r="7" fill="#38BDF8" fillOpacity="0.75" stroke="#BAE6FD" strokeWidth="2" />
          <circle cx="80" cy="36" r="9" fill="#38BDF8" fillOpacity="0.75" stroke="#BAE6FD" strokeWidth="2" />
          <circle cx="84" cy="82" r="6" fill="#BAE6FD" fillOpacity="0.85" />
        </g>
      );
    case 'eat_meal':
      return (
        <g>
          <circle cx="60" cy="62" r="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="60" cy="62" r="15" fill="#FACC15" fillOpacity="0.35" stroke="#FDE047" strokeWidth="2" />
          <line x1="22" y1="32" x2="22" y2="90" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" />
          <line x1="98" y1="32" x2="98" y2="90" stroke="#DDD6FE" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}
