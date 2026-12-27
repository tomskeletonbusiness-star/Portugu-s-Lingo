import { AudioSettings } from '../types/learning';

export interface VoiceSummary {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export interface AudioStatusSnapshot {
  isSupported: boolean;
  hasPtBrVoice: boolean;
  hasAnyPtVoice: boolean;
  voices: VoiceSummary[];
  ptVoices: VoiceSummary[];
  isSpeaking: boolean;
  activeText: string | null;
  activeId: string | null;
  repeatCurrent: number;
  repeatTotal: number;
  lastError: string | null;
  lastPlayedMode: 'custom-audio' | 'native-android-tts' | 'web-speech' | null;
}

interface AndroidTtsBridge {
  isReady?: () => boolean;
  hasPtLanguage?: () => boolean;
  speak: (text: string, rate: number, volume: number, utteranceId: string) => boolean;
  stop: () => void;
}

interface AndroidTtsWindow {
  AndroidTTS?: AndroidTtsBridge;
  __onAndroidTtsEvent?: (utteranceId: string, event: 'start' | 'done' | 'error') => void;
}

function getAndroidTtsBridge(): AndroidTtsBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as AndroidTtsWindow).AndroidTTS;
  if (bridge && typeof bridge.speak === 'function' && typeof bridge.stop === 'function') {
    return bridge;
  }
  return null;
}

type Listener = (snapshot: AudioStatusSnapshot) => void;

class PortugueseAudioEngine {
  private listeners = new Set<Listener>();
  private currentAudioEl: HTMLAudioElement | null = null;
  private playbackToken = 0;
  private lastRequest: { text: string; id?: string; audioUrl?: string; settings?: Partial<AudioSettings> } | null = null;
  private pendingNativeTts: {
    id: string;
    onDone: (ok: boolean) => void;
  } | null = null;
  private state: AudioStatusSnapshot = {
    isSupported:
      typeof window !== 'undefined' &&
      ('speechSynthesis' in window || getAndroidTtsBridge() !== null),
    hasPtBrVoice: false,
    hasAnyPtVoice: false,
    voices: [],
    ptVoices: [],
    isSpeaking: false,
    activeText: null,
    activeId: null,
    repeatCurrent: 0,
    repeatTotal: 0,
    lastError: null,
    lastPlayedMode: null,
  };

  private settings: AudioSettings = {
    rate: 0.95,
    volume: 1,
    preferredVoiceURI: '',
    autoSpeakOnAnswer: true,
    smartRepeatMode: true,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      const win = window as unknown as AndroidTtsWindow;
      win.__onAndroidTtsEvent = (utteranceId, event) => {
        const pending = this.pendingNativeTts;
        if (!pending || pending.id !== utteranceId) return;
        if (event === 'done') {
          this.pendingNativeTts = null;
          pending.onDone(true);
        } else if (event === 'error') {
          this.pendingNativeTts = null;
          pending.onDone(false);
        }
      };

      if (getAndroidTtsBridge() !== null) {
        this.refreshVoices();
      } else if ('speechSynthesis' in window) {
        this.refreshVoices();
        window.speechSynthesis.addEventListener?.('voiceschanged', () => {
          this.refreshVoices();
        });
      }
    }
  }

  public updateSettings(next: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...next };
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public refreshVoices() {
    const androidTts = getAndroidTtsBridge();
    if (androidTts) {
      const hasPt = typeof androidTts.hasPtLanguage === 'function' ? androidTts.hasPtLanguage() : true;
      this.state = {
        ...this.state,
        isSupported: true,
        hasPtBrVoice: hasPt,
        hasAnyPtVoice: hasPt,
      };
      this.emit();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.state = { ...this.state, isSupported: false };
      this.emit();
      return;
    }

    const rawVoices = window.speechSynthesis.getVoices() || [];
    const mapped: VoiceSummary[] = rawVoices.map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
    }));

    const ptBrVoices = mapped.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('pt-br'));
    const ptAnyVoices = mapped.filter((v) => v.lang.toLowerCase().startsWith('pt'));

    this.state = {
      ...this.state,
      isSupported: true,
      voices: mapped,
      ptVoices: ptBrVoices.length > 0 ? ptBrVoices : ptAnyVoices,
      hasPtBrVoice: ptBrVoices.length > 0,
      hasAnyPtVoice: ptAnyVoices.length > 0,
    };
    this.emit();
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): AudioStatusSnapshot {
    return { ...this.state };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public stop() {
    this.playbackToken += 1;
    if (this.currentAudioEl) {
      this.currentAudioEl.pause();
      this.currentAudioEl.currentTime = 0;
      this.currentAudioEl = null;
    }
    if (this.pendingNativeTts) {
      const pending = this.pendingNativeTts;
      this.pendingNativeTts = null;
      pending.onDone(false);
    }
    const androidTts = getAndroidTtsBridge();
    if (androidTts) {
      try {
        androidTts.stop();
      } catch {
        // ignore stop errors
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.state = {
      ...this.state,
      isSpeaking: false,
      activeText: null,
      activeId: null,
      repeatCurrent: 0,
      repeatTotal: 0,
    };
    this.emit();
  }

  public async speak(
    text: string,
    options?: {
      id?: string;
      audioUrl?: string;
      settings?: Partial<AudioSettings>;
      silentMissingVoice?: boolean;
    }
  ): Promise<boolean> {
    return this.speakRepeated(text, { ...options, repeatCount: 1 });
  }

  public async speakRepeated(
    text: string,
    options?: {
      repeatCount?: number;
      gapMs?: number;
      id?: string;
      audioUrl?: string;
      settings?: Partial<AudioSettings>;
      silentMissingVoice?: boolean;
    }
  ): Promise<boolean> {
    const cleanText = text.trim();
    if (!cleanText) return false;

    this.stop();
    const myToken = this.playbackToken;
    const totalRepeats = Math.min(5, Math.max(1, Math.round(options?.repeatCount ?? 1)));
    const gapMs = Math.max(200, options?.gapMs ?? 520);

    this.lastRequest = { text: cleanText, id: options?.id, audioUrl: options?.audioUrl, settings: options?.settings };
    const effectiveSettings = { ...this.settings, ...options?.settings };

    let playedAny = false;
    for (let i = 1; i <= totalRepeats; i++) {
      if (this.playbackToken !== myToken) {
        return playedAny;
      }

      const ok = await this.playOnce(cleanText, {
        token: myToken,
        id: options?.id,
        audioUrl: options?.audioUrl,
        effectiveSettings,
        repeatCurrent: i,
        repeatTotal: totalRepeats,
        silentMissingVoice: Boolean(options?.silentMissingVoice),
      });

      if (!ok || this.playbackToken !== myToken) {
        break;
      }
      playedAny = true;

      if (i < totalRepeats) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, gapMs);
        });
      }
    }

    if (this.playbackToken === myToken) {
      this.state = {
        ...this.state,
        isSpeaking: false,
        activeText: null,
        activeId: null,
        repeatCurrent: 0,
        repeatTotal: 0,
      };
      this.emit();
    }

    return playedAny;
  }

  private async playOnce(
    text: string,
    ctx: {
      token: number;
      id?: string;
      audioUrl?: string;
      effectiveSettings: AudioSettings;
      repeatCurrent: number;
      repeatTotal: number;
      silentMissingVoice: boolean;
    }
  ): Promise<boolean> {
    if (ctx.audioUrl && typeof Audio !== 'undefined') {
      const customOk = await new Promise<boolean>((resolve) => {
        try {
          const audio = new Audio(ctx.audioUrl);
          audio.playbackRate = Math.min(1.5, Math.max(0.5, ctx.effectiveSettings.rate));
          audio.volume = Math.min(1, Math.max(0, ctx.effectiveSettings.volume));
          this.currentAudioEl = audio;
          this.state = {
            ...this.state,
            isSpeaking: true,
            activeText: text,
            activeId: ctx.id ?? text,
            repeatCurrent: ctx.repeatCurrent,
            repeatTotal: ctx.repeatTotal,
            lastError: null,
            lastPlayedMode: 'custom-audio',
          };
          this.emit();

          audio.onended = () => {
            this.currentAudioEl = null;
            resolve(true);
          };
          audio.onerror = () => {
            this.currentAudioEl = null;
            resolve(false);
          };
          void audio.play().catch(() => {
            this.currentAudioEl = null;
            resolve(false);
          });
        } catch {
          this.currentAudioEl = null;
          resolve(false);
        }
      });
      if (customOk || this.playbackToken !== ctx.token) {
        return customOk;
      }
    }

    const androidTts = getAndroidTtsBridge();
    if (androidTts) {
      return this.speakWithAndroidTtsOnce(androidTts, text, ctx);
    }

    return this.speakWithSpeechSynthesisOnce(text, ctx);
  }

  private speakWithAndroidTtsOnce(
    androidTts: AndroidTtsBridge,
    text: string,
    ctx: {
      token: number;
      id?: string;
      effectiveSettings: AudioSettings;
      repeatCurrent: number;
      repeatTotal: number;
      silentMissingVoice: boolean;
    }
  ): Promise<boolean> {
    const utteranceId = `tts_${Date.now()}_${ctx.token}_${ctx.repeatCurrent}`;
    const safeRate = Math.min(1.5, Math.max(0.5, ctx.effectiveSettings.rate));
    const safeVolume = Math.min(1, Math.max(0, ctx.effectiveSettings.volume));

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean, errorMsg?: string) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(safetyTimer);
        if (this.pendingNativeTts?.id === utteranceId) {
          this.pendingNativeTts = null;
        }
        if (!ok && errorMsg && !ctx.silentMissingVoice && this.playbackToken === ctx.token) {
          this.state = {
            ...this.state,
            lastError: errorMsg,
          };
          this.emit();
        }
        resolve(ok);
      };

      const safetyTimer = window.setTimeout(() => {
        finish(false);
      }, 12000);

      this.pendingNativeTts = {
        id: utteranceId,
        onDone: (ok) => {
          finish(
            ok,
            ok
              ? undefined
              : 'No se pudo reproducir la voz pt-BR en Android. Verifica el volumen multimedia y que tengas instalado el paquete de voz Português (Brasil) en Ajustes → Texto a voz.'
          );
        },
      };

      this.state = {
        ...this.state,
        isSupported: true,
        isSpeaking: true,
        activeText: text,
        activeId: ctx.id ?? text,
        repeatCurrent: ctx.repeatCurrent,
        repeatTotal: ctx.repeatTotal,
        lastError: null,
        lastPlayedMode: 'native-android-tts',
      };
      this.emit();

      try {
        const started = androidTts.speak(text, safeRate, safeVolume, utteranceId);
        if (!started) {
          finish(
            false,
            'El motor de voz de Android no pudo iniciar. Revisa que tengas instalado Português (Brasil) en Ajustes → Texto a voz.'
          );
        }
      } catch {
        finish(
          false,
          'Error al usar la voz nativa de Android. Revisa los ajustes de Texto a voz de tu teléfono.'
        );
      }
    });
  }

  private speakWithSpeechSynthesisOnce(
    text: string,
    ctx: {
      token: number;
      id?: string;
      effectiveSettings: AudioSettings;
      repeatCurrent: number;
      repeatTotal: number;
      silentMissingVoice: boolean;
    }
  ): Promise<boolean> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.state = {
        ...this.state,
        isSpeaking: false,
        activeText: null,
        activeId: null,
        repeatCurrent: 0,
        repeatTotal: 0,
        lastError: ctx.silentMissingVoice
          ? this.state.lastError
          : 'El audio nativo no está disponible en esta versión del APK. Instala el último APK compilado en GitHub Actions para activar la voz en portugués (pt-BR).',
      };
      this.emit();
      return Promise.resolve(false);
    }

    this.refreshVoices();
    const allVoices = window.speechSynthesis.getVoices() || [];

    const selectedVoice =
      allVoices.find((v) => v.voiceURI === ctx.effectiveSettings.preferredVoiceURI) ||
      allVoices.find((v) => v.lang.toLowerCase().replace('_', '-') === 'pt-br') ||
      allVoices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith('pt-br')) ||
      allVoices.find((v) => v.lang.toLowerCase().startsWith('pt'));

    if (!selectedVoice && allVoices.length > 0) {
      this.state = {
        ...this.state,
        isSpeaking: false,
        activeText: null,
        activeId: null,
        repeatCurrent: 0,
        repeatTotal: 0,
        lastError: ctx.silentMissingVoice
          ? this.state.lastError
          : 'No hay una voz en portugués brasileño (pt-BR) instalada en tu sistema. Instala el paquete de idioma Português (Brasil) en tu sistema operativo o navegador, o consulta la guía fonética incluida.',
      };
      this.emit();
      return Promise.resolve(false);
    }

    if (allVoices.length === 0) {
      if (!ctx.silentMissingVoice) {
        this.state = {
          ...this.state,
          lastError:
            'No se detectaron voces pt-BR instaladas en el navegador actual. Si no escuchas audio, revisa la configuración de voces pt-BR de tu dispositivo o usa la guía fonética.',
        };
      }
    } else {
      this.state = { ...this.state, lastError: null };
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(safetyTimer);
        resolve(ok);
      };

      const safetyTimer = window.setTimeout(() => {
        finish(false);
      }, 8000);

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = selectedVoice?.lang || 'pt-BR';
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
        utterance.rate = Math.min(1.5, Math.max(0.5, ctx.effectiveSettings.rate));
        utterance.volume = Math.min(1, Math.max(0, ctx.effectiveSettings.volume));

        this.state = {
          ...this.state,
          isSpeaking: true,
          activeText: text,
          activeId: ctx.id ?? text,
          repeatCurrent: ctx.repeatCurrent,
          repeatTotal: ctx.repeatTotal,
          lastPlayedMode: 'web-speech',
        };
        this.emit();

        utterance.onend = () => {
          finish(true);
        };
        utterance.onerror = () => {
          if (!ctx.silentMissingVoice && this.playbackToken === ctx.token) {
            this.state = {
              ...this.state,
              lastError:
                'No fue posible reproducir el audio pt-BR en este entorno. Revisa si tu navegador tiene instalada una voz en portugués de Brasil.',
            };
          }
          finish(false);
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        if (!ctx.silentMissingVoice) {
          this.state = {
            ...this.state,
            lastError: 'Error al iniciar la síntesis de voz pt-BR.',
          };
        }
        finish(false);
      }
    });
  }

  public repeat(): Promise<boolean> {
    if (!this.lastRequest) {
      return Promise.resolve(false);
    }
    return this.speak(this.lastRequest.text, {
      id: this.lastRequest.id,
      audioUrl: this.lastRequest.audioUrl,
      settings: this.lastRequest.settings,
    });
  }
}

export const audioEngine = new PortugueseAudioEngine();
