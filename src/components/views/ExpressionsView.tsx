import { useMemo, useState } from 'react';
import { EVERYDAY_EXPRESSIONS } from '../../data/expressions';
import { ExpressionRegister, UserLibraryState } from '../../types/learning';
import { AudioStatusSnapshot } from '../../utils/audio';
import { getExpressionVisualKey } from '../../utils/practiceVisuals';
import { FavoriteButton, GlassCard, SpeakButton } from '../GlassCard';
import { VisualIllustration } from '../VisualIllustration';

interface ExpressionsViewProps {
  audioState: AudioStatusSnapshot;
  library: UserLibraryState;
  onToggleSaveExpression: (expId: string) => void;
}

export function ExpressionsView({
  audioState,
  library,
  onToggleSaveExpression,
}: ExpressionsViewProps) {
  const situations = useMemo(
    () => Array.from(new Set(EVERYDAY_EXPRESSIONS.map((e) => e.situation))),
    []
  );

  const [selectedSituation, setSelectedSituation] = useState<string>('ALL');
  const [selectedRegister, setSelectedRegister] = useState<ExpressionRegister | 'ALL'>('ALL');

  const visibleExpressions = useMemo(() => {
    return EVERYDAY_EXPRESSIONS.filter((exp) => {
      if (selectedSituation !== 'ALL' && exp.situation !== selectedSituation) return false;
      if (selectedRegister !== 'ALL' && exp.register !== selectedRegister) return false;
      return true;
    });
  }, [selectedSituation, selectedRegister]);

  return (
    <div className="space-y-6 animate-section-enter">
      <div>
        <p className="text-xs text-purple-300 font-medium">
          Uso real · Formal, informal y regional brasileño
        </p>
        <h1 className="font-display text-3xl font-semibold text-purple-50 mt-1">
          Expresiones cotidianas
        </h1>
        <p className="text-sm text-purple-200/85 mt-1 max-w-3xl">
          Frases listas para usar en situaciones diarias, indicando si corresponden a un trato formal, neutro, coloquial o regional.
        </p>
      </div>

      {/* Filters */}
      <GlassCard className="p-4 sm:p-5">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="exp-situation" className="block text-xs text-purple-300 mb-1.5">
              Situación
            </label>
            <select
              id="exp-situation"
              value={selectedSituation}
              onChange={(e) => setSelectedSituation(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todas las situaciones ({EVERYDAY_EXPRESSIONS.length})</option>
              {situations.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exp-register" className="block text-xs text-purple-300 mb-1.5">
              Registro
            </label>
            <select
              id="exp-register"
              value={selectedRegister}
              onChange={(e) => setSelectedRegister(e.target.value as ExpressionRegister | 'ALL')}
              className="w-full h-11 px-3.5 rounded-xl bg-[#180F30] border border-purple-300/20 text-sm text-purple-50 focus:outline-none focus:border-purple-300/50"
            >
              <option value="ALL">Todos los registros</option>
              <option value="Formal">Formal</option>
              <option value="Neutro">Neutro</option>
              <option value="Informal">Informal</option>
              <option value="Coloquial brasileño">Coloquial brasileño</option>
              <option value="Regional">Regional</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {visibleExpressions.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <p className="text-base text-purple-100">No hay expresiones con esa combinación.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedSituation('ALL');
              setSelectedRegister('ALL');
            }}
            className="mt-3 text-sm font-medium text-purple-300 hover:text-purple-100"
          >
            Mostrar todas
          </button>
        </GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {visibleExpressions.map((exp) => {
            const isSaved = library.expressions.includes(exp.id);
            return (
              <GlassCard key={exp.id} interactive className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-purple-300 font-medium">
                        {exp.situation} · {exp.register}
                      </p>
                      <h2 className="font-display text-xl font-semibold text-purple-50 mt-1">
                        {exp.pt}
                      </h2>
                      <p className="text-sm text-purple-200 mt-1">{exp.es}</p>
                    </div>
                    <VisualIllustration
                      visualKey={getExpressionVisualKey(exp.situation, exp.id)}
                      label={exp.situation}
                      className="w-11 h-11 shrink-0"
                    />
                  </div>

                  <p className="text-xs sm:text-sm text-purple-100/85 mt-3 leading-relaxed">
                    {exp.usageNote}
                  </p>
                  {exp.regionNote && (
                    <p className="text-xs text-amber-200/95 mt-2">{exp.regionNote}</p>
                  )}

                  <div className="mt-3 p-3.5 rounded-xl bg-white/5 border border-purple-300/12">
                    <p className="text-sm font-medium text-purple-50">{exp.examplePt}</p>
                    <p className="text-xs text-purple-200/85 mt-0.5">{exp.exampleEs}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-purple-300/10">
                  <div className="flex items-center gap-2">
                    <SpeakButton
                      text={exp.pt}
                      id={`exp_main_${exp.id}`}
                      audioState={audioState}
                      label="Frase"
                    />
                    <SpeakButton
                      text={exp.examplePt}
                      id={`exp_ex_${exp.id}`}
                      audioState={audioState}
                      label="Ejemplo"
                    />
                  </div>
                  <FavoriteButton
                    saved={isSaved}
                    onToggle={() => onToggleSaveExpression(exp.id)}
                    itemLabel={exp.pt}
                    compact
                  />
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
