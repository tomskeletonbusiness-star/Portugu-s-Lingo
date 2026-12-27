import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileDown,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  CURRENT_APP_VERSION,
  CURRENT_SCHEMA_VERSION,
  parseAndMigrateBackup,
} from '../../storage/migrations';
import { repairOfflineAppCache } from '../../storage/indexedDb';
import {
  AppProgressDatabase,
  AudioSettings,
  MasterySettings,
} from '../../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../../utils/audio';
import { playTapHaptic } from '../../utils/soundHaptics';
import {
  DEFAULT_MOBILE_FRAMING,
  MobileFramingConfig,
  MobileFramingMode,
  MobileScalePreset,
  getMobileFramingLabel,
  getMobileScaleLabel,
} from '../../utils/mobileFrame';
import {
  downloadJsonBackup,
  downloadOfflineAppWithProgress,
} from '../../utils/offlineBundle';
import { CloudSyncControllerProps, CloudSyncPanel } from '../CloudSyncPanel';
import { GlassCard } from '../GlassCard';

interface SettingsViewProps {
  db: AppProgressDatabase;
  storageBackend: 'indexeddb' | 'local-fallback';
  audioState: AudioStatusSnapshot;
  cloudSyncProps: CloudSyncControllerProps;
  mobileFraming?: MobileFramingConfig;
  isPhoneMode?: boolean;
  onUpdateMobileFraming?: (patch: Partial<MobileFramingConfig>) => void;
  onRecordBackupRestored?: () => void;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  onUpdateMasterySettings: (patch: Partial<MasterySettings>) => void;
  onToggleReducedMotion: () => void;
  onImportDatabase: (nextDb: AppProgressDatabase) => void;
}

export function SettingsView({
  db,
  storageBackend,
  audioState,
  cloudSyncProps,
  mobileFraming = DEFAULT_MOBILE_FRAMING,
  isPhoneMode = false,
  onUpdateMobileFraming,
  onRecordBackupRestored,
  onUpdateAudioSettings,
  onUpdateMasterySettings,
  onToggleReducedMotion,
  onImportDatabase,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  const { audioSettings, masterySettings, reducedMotion } = db.library;

  const handleDownloadOfflinePackage = async () => {
    setDownloadingOffline(true);
    const res = await downloadOfflineAppWithProgress(db);
    setDownloadingOffline(false);
    if (res.ok) {
      setStatusMessage({
        type: 'ok',
        text: `Aplicación offline descargada (${res.filename}) con todo tu progreso actual incluido.`,
      });
    } else {
      setStatusMessage({ type: 'error', text: res.error });
    }
  };

  const handleExportBackup = () => {
    const filename = downloadJsonBackup(db);
    setStatusMessage({
      type: 'ok',
      text: `Copia de seguridad descargada (${filename}) en formato JSON.`,
    });
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseAndMigrateBackup(text);
      if (!parsed.ok) {
        setStatusMessage({ type: 'error', text: parsed.error });
        return;
      }
      onImportDatabase(parsed.database);
      onRecordBackupRestored?.();
      setStatusMessage({
        type: 'ok',
        text: `Copia de seguridad restaurada y migrada desde esquema v${parsed.previousVersion} a v${CURRENT_SCHEMA_VERSION} sin pérdida de datos.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'No se pudo leer el archivo seleccionado.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleRepairCache = async () => {
    const res = await repairOfflineAppCache();
    setStatusMessage({ type: res.ok ? 'ok' : 'error', text: res.message });
  };

  return (
    <div className="space-y-6 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Ajustes, sincronización PC ↔ Teléfono y mantenimiento sin pérdidas
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">Configuración</h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
          Conecta tu cuenta para sincronizar PC y teléfono (online u offline), consulta el registro de guardado, busca actualizaciones y ajusta criterios o audio.
        </p>
      </div>

      {statusMessage && (
        <GlassCard
          className={`p-4 flex items-center gap-3 border ${
            statusMessage.type === 'ok'
              ? 'border-blue-400/50 bg-blue-500/15 text-blue-50'
              : 'border-red-400/50 bg-red-500/15 text-red-50'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="text-sm">{statusMessage.text}</p>
        </GlassCard>
      )}

      <CloudSyncPanel {...cloudSyncProps} />

      {/* Mobile Framing & Duolingo Scale Settings */}
      <GlassCard className="p-6 space-y-5" data-testid="settings-mobile-framing-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-300" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-purple-50">
              Modo teléfono y encuadre (Estilo Duolingo)
            </h2>
          </div>
          <span className="text-xs font-mono-tabular text-purple-300">
            Activo: {isPhoneMode ? 'Encuadre móvil' : 'Pantalla amplia'} · {getMobileScaleLabel(mobileFraming.scale)}
          </span>
        </div>

        <p className="text-sm text-purple-200/85 leading-relaxed">
          Ajusta la proporción visual de textos, tarjetas y botones para que en teléfono se vea equilibrado como Duolingo, sin bloques sobredimensionados. Se guarda por dispositivo para no afectar la vista amplia en PC.
        </p>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-purple-200">Modo de encuadre</p>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'auto' as MobileFramingMode,
                  title: 'Automático',
                  desc: 'Duolingo en teléfono (< 768 px) y vista completa en PC.',
                },
                {
                  id: 'phone' as MobileFramingMode,
                  title: 'Teléfono (Duolingo)',
                  desc: 'Encuadre compacto vertical (máx. 430 px en PC) y botones táctiles.',
                },
                {
                  id: 'desktop' as MobileFramingMode,
                  title: 'Pantalla completa',
                  desc: 'Desactiva la compresión móvil y muestra la vista amplia.',
                },
              ] as const
            ).map((opt) => {
              const active = mobileFraming.mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateMobileFraming?.({ mode: opt.id })}
                  aria-pressed={active}
                  data-testid={`framing-mode-${opt.id}`}
                  className={`duo-tactile-btn text-left p-3.5 rounded-2xl border transition-colors ${
                    active
                      ? 'bg-purple-500/26 border-purple-300/60 border-b-purple-500 text-purple-50'
                      : 'bg-white/5 hover:bg-white/9 border-purple-300/18 border-b-purple-300/28 text-purple-200'
                  }`}
                >
                  <p className="text-sm font-semibold">{opt.title}</p>
                  <p className="text-xs text-purple-200/80 mt-1 leading-snug">{opt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <p className="text-xs font-semibold text-purple-200">
            Escala proporcional en modo teléfono
          </p>
          <div className="grid grid-cols-3 gap-2 duo-grid-3">
            {(
              [
                { id: 'compact' as MobileScalePreset, label: 'Compacto', px: '14 px · Duolingo' },
                { id: 'balanced' as MobileScalePreset, label: 'Equilibrado', px: '15 px · Medio' },
                { id: 'comfortable' as MobileScalePreset, label: 'Cómodo', px: '16 px · Amplio' },
              ] as const
            ).map((preset) => {
              const active = mobileFraming.scale === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateMobileFraming?.({ scale: preset.id })}
                  aria-pressed={active}
                  data-testid={`framing-scale-${preset.id}`}
                  className={`duo-tactile-btn px-2.5 py-2.5 rounded-xl border text-center transition-colors min-h-[48px] ${
                    active
                      ? 'bg-purple-500/28 border-purple-300/60 border-b-purple-500 text-purple-50'
                      : 'bg-white/5 hover:bg-white/9 border-purple-300/18 border-b-purple-300/28 text-purple-200'
                  }`}
                >
                  <span className="block text-xs font-semibold">{preset.label}</span>
                  <span className="block text-[11px] text-purple-300/85 mt-0.5 font-mono-tabular">
                    {preset.px}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </GlassCard>

      {/* Evaluation & Mastery Rules */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-purple-300" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-purple-50">
            Criterios de aprobación y dominio
          </h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cfg-pass-threshold" className="block text-xs text-purple-300 mb-1.5">
              Porcentaje mínimo para aprobar ({masterySettings.passThresholdPercent}%)
            </label>
            <input
              id="cfg-pass-threshold"
              type="range"
              min={50}
              max={100}
              step={5}
              value={masterySettings.passThresholdPercent}
              onChange={(e) =>
                onUpdateMasterySettings({ passThresholdPercent: Number(e.target.value) })
              }
              className="w-full accent-purple-400"
            />
          </div>

          <div>
            <label htmlFor="cfg-mastery-streak" className="block text-xs text-purple-300 mb-1.5">
              Aciertos seguidos para dominar palabra ({masterySettings.masteryCorrectStreak})
            </label>
            <input
              id="cfg-mastery-streak"
              type="range"
              min={1}
              max={5}
              step={1}
              value={masterySettings.masteryCorrectStreak}
              onChange={(e) =>
                onUpdateMasterySettings({ masteryCorrectStreak: Number(e.target.value) })
              }
              className="w-full accent-purple-400"
            />
          </div>

          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/4 border border-purple-300/14">
            <div>
              <p className="text-sm font-medium text-purple-50">Tolerancia de tildes</p>
              <p className="text-xs text-purple-300/85">
                Acepta respuestas manuales sin tildes exactas
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={masterySettings.accentToleranceInManual}
              onClick={() =>
                onUpdateMasterySettings({
                  accentToleranceInManual: !masterySettings.accentToleranceInManual,
                })
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                masterySettings.accentToleranceInManual
                  ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                  : 'bg-white/6 border-purple-300/20 text-purple-200'
              }`}
            >
              {masterySettings.accentToleranceInManual ? 'Activada' : 'Estricta'}
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Audio & Motion */}
      <div className="grid lg:grid-cols-2 gap-6">
        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-purple-300" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-purple-50">
                Audio portugués (pt-BR)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void audioEngine.speak('Olá! Tudo bem com você?', { id: 'cfg_test' })}
              className="px-3 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/35 border border-purple-300/35 text-xs font-medium text-purple-50"
            >
              Probar voz
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="cfg-audio-rate" className="block text-xs text-purple-300 mb-1">
                Velocidad de lectura ({audioSettings.rate.toFixed(2)}x)
              </label>
              <input
                id="cfg-audio-rate"
                type="range"
                min={0.6}
                max={1.35}
                step={0.05}
                value={audioSettings.rate}
                onChange={(e) => onUpdateAudioSettings({ rate: Number(e.target.value) })}
                className="w-full accent-purple-400"
              />
            </div>

            <div>
              <label htmlFor="cfg-audio-voice" className="block text-xs text-purple-300 mb-1">
                Voz brasileña del sistema ({audioState.ptVoices.length} detectadas)
              </label>
              <select
                id="cfg-audio-voice"
                value={audioSettings.preferredVoiceURI}
                onChange={(e) => onUpdateAudioSettings({ preferredVoiceURI: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50"
              >
                <option value="">Selección automática pt-BR</option>
                {audioState.ptVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-purple-300/12 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-purple-100">
                    Repetir audio al responder
                  </p>
                  <p className="text-[11px] text-purple-300/80">
                    Pronuncia la palabra o frase en portugués al comprobar (aciertes o falles).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioSettings.autoSpeakOnAnswer}
                  onClick={() =>
                    onUpdateAudioSettings({ autoSpeakOnAnswer: !audioSettings.autoSpeakOnAnswer })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 ${
                    audioSettings.autoSpeakOnAnswer
                      ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                      : 'bg-white/6 border-purple-300/20 text-purple-200'
                  }`}
                >
                  {audioSettings.autoSpeakOnAnswer ? 'Activado' : 'Desactivado'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-purple-100">
                    Modo inteligente (3× en fallos repetidos)
                  </p>
                  <p className="text-[11px] text-purple-300/80">
                    Detecta palabras falladas 2 o más veces y las repite 3 veces automáticamente.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioSettings.smartRepeatMode}
                  onClick={() =>
                    onUpdateAudioSettings({ smartRepeatMode: !audioSettings.smartRepeatMode })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 ${
                    audioSettings.smartRepeatMode
                      ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                      : 'bg-white/6 border-purple-300/20 text-purple-200'
                  }`}
                >
                  {audioSettings.smartRepeatMode ? 'Activado (3×)' : 'Desactivado (1×)'}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-purple-100">
                    Sonidos y vibración (hápticos)
                  </p>
                  <p className="text-[11px] text-purple-300/80">
                    Tonos cortos y suaves al tocar fichas y comprobar respuestas (acierto, parcial o error).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  data-testid="toggle-sound-haptics"
                  aria-checked={audioSettings.soundEffectsEnabled !== false}
                  onClick={() => {
                    const nextEnabled = audioSettings.soundEffectsEnabled === false;
                    onUpdateAudioSettings({ soundEffectsEnabled: nextEnabled });
                    if (nextEnabled) {
                      playTapHaptic({ enabled: true, volume: audioSettings.volume });
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 ${
                    audioSettings.soundEffectsEnabled !== false
                      ? 'bg-purple-500/35 border-purple-300/50 text-purple-50'
                      : 'bg-white/6 border-purple-300/20 text-purple-200'
                  }`}
                >
                  {audioSettings.soundEffectsEnabled !== false ? 'Activado' : 'Desactivado'}
                </button>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-300" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-purple-50">
              Accesibilidad y animaciones
            </h2>
          </div>
          <p className="text-sm text-purple-200/85">
            Si prefieres sesiones largas sin movimientos o reflejos visuales, desactiva las animaciones de transición y retroalimentación.
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            onClick={onToggleReducedMotion}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/6 hover:bg-white/10 border border-purple-300/20 text-sm font-medium text-purple-50"
          >
            <span>Reducir animaciones de interfaz</span>
            <span className="font-mono-tabular text-purple-200">
              {reducedMotion ? 'Activado' : 'Desactivado'}
            </span>
          </button>
        </GlassCard>
      </div>

      {/* Backup, Restore & Non-destructive Repair */}
      <GlassCard className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-purple-300" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-purple-50">
              Copias de seguridad y mantenimiento local
            </h2>
          </div>
          <span className="text-xs font-mono-tabular text-purple-300">
            App v{CURRENT_APP_VERSION} · Esquema v{CURRENT_SCHEMA_VERSION} · Motor:{' '}
            {storageBackend === 'indexeddb' ? 'IndexedDB' : 'Almacenamiento local'}
          </span>
        </div>

        <p className="text-sm text-purple-200/85 leading-relaxed">
          Tus evaluaciones, progreso por categoría, biblioteca, colecciones y notas se guardan separados del código de la aplicación. Exporta copias periódicas si vas a cambiar de equipo o navegador.
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          <button
            type="button"
            disabled={downloadingOffline}
            onClick={handleDownloadOfflinePackage}
            data-testid="settings-download-offline-html"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 disabled:opacity-60 text-white text-sm font-semibold"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {downloadingOffline
                ? 'Generando app offline...'
                : 'Descargar app offline con tu progreso (.html)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-purple-300/28 text-purple-50 text-sm font-semibold"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Exportar copia (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-purple-300/22 text-purple-50 text-sm font-medium"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Restaurar copia (.json)</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleRepairCache}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-purple-300/18 text-purple-200 text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Actualizar / reparar caché sin perder progreso</span>
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
