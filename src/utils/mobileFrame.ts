import { useCallback, useEffect, useState } from 'react';

export type MobileFramingMode = 'auto' | 'phone' | 'desktop';
export type MobileScalePreset = 'compact' | 'balanced' | 'comfortable';

export interface MobileFramingConfig {
  mode: MobileFramingMode;
  scale: MobileScalePreset;
}

export const MOBILE_FRAMING_STORAGE_KEY = 'portugues_mobile_framing_v1';

export const DEFAULT_MOBILE_FRAMING: MobileFramingConfig = {
  mode: 'auto',
  scale: 'compact',
};

const listeners = new Set<(cfg: MobileFramingConfig) => void>();

export function sanitizeMobileFramingConfig(raw: unknown): MobileFramingConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_MOBILE_FRAMING };
  }
  const obj = raw as Record<string, unknown>;
  const mode: MobileFramingMode =
    obj.mode === 'phone' || obj.mode === 'desktop' ? obj.mode : 'auto';
  const scale: MobileScalePreset =
    obj.scale === 'balanced' || obj.scale === 'comfortable' ? obj.scale : 'compact';
  return { mode, scale };
}

export function loadMobileFramingConfig(): MobileFramingConfig {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_MOBILE_FRAMING };
  }
  try {
    const raw = window.localStorage.getItem(MOBILE_FRAMING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_MOBILE_FRAMING };
    return sanitizeMobileFramingConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_MOBILE_FRAMING };
  }
}

export function saveMobileFramingConfig(config: MobileFramingConfig): MobileFramingConfig {
  const clean = sanitizeMobileFramingConfig(config);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(MOBILE_FRAMING_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
  }
  listeners.forEach((cb) => cb(clean));
  return clean;
}

export function resolveEffectivePhoneMode(
  mode: MobileFramingMode,
  viewportWidth: number,
  isCoarseTouchDevice = false
): boolean {
  if (mode === 'phone') return true;
  if (mode === 'desktop') return false;
  if (viewportWidth <= 0) return false;
  return viewportWidth < 768 || (isCoarseTouchDevice && viewportWidth < 1024);
}

export function detectCoarseTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const maxTouch =
    typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
      ? navigator.maxTouchPoints > 0
      : false;
  return coarsePointer && maxTouch;
}

export function resolvePhoneFrameClasses(config: {
  phoneModeActive: boolean;
  forcedPhoneOnWideScreen: boolean;
}): {
  isPhoneLayout: boolean;
  isCenteredDesktopFrame: boolean;
} {
  return {
    isPhoneLayout: config.phoneModeActive,
    isCenteredDesktopFrame: config.phoneModeActive && config.forcedPhoneOnWideScreen,
  };
}

export function getMobileFramingLabel(mode: MobileFramingMode): string {
  if (mode === 'phone') return 'Teléfono (Duolingo)';
  if (mode === 'desktop') return 'Pantalla amplia';
  return 'Automático';
}

export function getMobileScaleLabel(scale: MobileScalePreset): string {
  if (scale === 'compact') return 'Compacto (Duolingo)';
  if (scale === 'balanced') return 'Equilibrado';
  return 'Cómodo';
}

export function useMobileFraming() {
  const [config, setConfig] = useState<MobileFramingConfig>(() => loadMobileFramingConfig());
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [isCoarseTouch, setIsCoarseTouch] = useState<boolean>(() => detectCoarseTouchDevice());

  useEffect(() => {
    const onResize = () => {
      setViewportWidth(window.innerWidth);
      setIsCoarseTouch(detectCoarseTouchDevice());
    };
    window.addEventListener('resize', onResize);

    const onCfgChange = (next: MobileFramingConfig) => setConfig(next);
    listeners.add(onCfgChange);

    return () => {
      window.removeEventListener('resize', onResize);
      listeners.delete(onCfgChange);
    };
  }, []);

  const isPhoneMode = resolveEffectivePhoneMode(config.mode, viewportWidth, isCoarseTouch);
  const isWideViewport = viewportWidth >= 768;
  const isCenteredDesktopPhoneFrame = isPhoneMode && isWideViewport && !isCoarseTouch;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-phone-mode', isPhoneMode ? 'true' : 'false');
    document.documentElement.setAttribute('data-phone-scale', config.scale);
    document.documentElement.setAttribute(
      'data-phone-forced-frame',
      isCenteredDesktopPhoneFrame ? 'true' : 'false'
    );
  }, [isPhoneMode, config.scale, isCenteredDesktopPhoneFrame]);

  const updateConfig = useCallback((patch: Partial<MobileFramingConfig>) => {
    setConfig((prev) => {
      const next = saveMobileFramingConfig({ ...prev, ...patch });
      return next;
    });
  }, []);

  const cycleMode = useCallback(() => {
    setConfig((prev) => {
      const order: MobileFramingMode[] = ['auto', 'phone', 'desktop'];
      const nextMode = order[(order.indexOf(prev.mode) + 1) % order.length];
      return saveMobileFramingConfig({ ...prev, mode: nextMode });
    });
  }, []);

  return {
    config,
    isPhoneMode,
    isCenteredDesktopPhoneFrame,
    viewportWidth,
    updateConfig,
    cycleMode,
  };
}
