import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, MessageSquare, Play, Users } from 'lucide-react';
import { MINI_STORIES, MiniStory } from '../../data/stories';
import type { CefrLevel } from '../../types/learning';
import { playTapHaptic } from '../../utils/soundHaptics';

interface StoriesHubViewProps {
  completedStoryIds: string[];
  onStartStory: (story: MiniStory) => void;
}

const LEVEL_FILTERS: Array<'Todos' | CefrLevel> = ['Todos', 'A1', 'A2', 'B1', 'B2', 'C1'];
const MODE_FILTERS: Array<{ id: 'todos' | 'historia' | 'roleplay'; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'roleplay', label: 'Roleplays' },
  { id: 'historia', label: 'Historias' },
];

const LEVEL_BADGE_STYLE: Record<CefrLevel, string> = {
  A1: 'bg-violet-500/14 text-violet-200 border-violet-400/30',
  A2: 'bg-violet-500/14 text-violet-200 border-violet-400/30',
  B1: 'bg-violet-500/14 text-violet-200 border-violet-400/30',
  B2: 'bg-violet-500/14 text-violet-200 border-violet-400/30',
  C1: 'bg-amber-500/16 text-amber-300 border-amber-400/35',
};

export function StoriesHubView({ completedStoryIds, onStartStory }: StoriesHubViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<'Todos' | CefrLevel>('Todos');
  const [selectedMode, setSelectedMode] = useState<'todos' | 'historia' | 'roleplay'>('todos');

  const completedSet = useMemo(() => new Set(completedStoryIds), [completedStoryIds]);

  const filteredStories = useMemo(() => {
    return MINI_STORIES.filter((s) => {
      if (selectedLevel !== 'Todos' && s.cefrLevel !== selectedLevel) return false;
      if (selectedMode !== 'todos' && s.mode !== selectedMode) return false;
      return true;
    });
  }, [selectedLevel, selectedMode]);

  const completedCount = MINI_STORIES.filter((s) => completedSet.has(s.id)).length;

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6 animate-section-enter" data-testid="stories-hub-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
            Conversar · A1 a C1
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-0.5">
            Conversaciones y roleplays
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Escenas con 3 y 4 voces entre portugués real de la calle y registro formal.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-2xl bg-[#13161D] border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
          <span className="font-mono-tabular">
            {completedCount}/{MINI_STORIES.length}
          </span>
          <span className="text-slate-400">completadas</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filtrar por nivel MCER">
          {LEVEL_FILTERS.map((lvl) => {
            const active = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playTapHaptic();
                  setSelectedLevel(lvl);
                }}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-violet-600/28 border-violet-400/50 text-white'
                    : 'bg-[#13161D] border-white/10 text-slate-400 hover:text-white hover:bg-[#191D26]'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Filtrar por formato">
          {MODE_FILTERS.map((mf) => {
            const active = selectedMode === mf.id;
            return (
              <button
                key={mf.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playTapHaptic();
                  setSelectedMode(mf.id);
                }}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-white/12 border-white/25 text-white'
                    : 'bg-[#13161D] border-white/10 text-slate-400 hover:text-white hover:bg-[#191D26]'
                }`}
              >
                {mf.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Story cards grid */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        {filteredStories.map((story) => {
          const isDone = completedSet.has(story.id);
          return (
            <button
              key={story.id}
              type="button"
              data-testid={`story-card-${story.id}`}
              onClick={() => {
                playTapHaptic();
                onStartStory(story);
              }}
              className={`duo-tactile-btn group text-left rounded-2xl p-4 border border-b-4 transition-all flex flex-col justify-between gap-3 ${
                isDone
                  ? 'bg-[#13161D] border-sky-400/35 border-b-sky-900 hover:border-sky-400/55'
                  : 'bg-[#13161D] border-white/10 border-b-black hover:border-violet-400/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-lg border text-[11px] font-bold ${LEVEL_BADGE_STYLE[story.cefrLevel]}`}
                    >
                      {story.cefrLevel}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/[0.05] text-[11px] font-medium text-slate-300">
                      <MessageSquare className="w-3 h-3 text-slate-400" aria-hidden="true" />
                      {story.mode === 'roleplay' ? 'Roleplay' : 'Historia'}
                    </span>
                  </div>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" aria-label="Completada" />
                  )}
                </div>

                <div>
                  <h2 className="text-base font-semibold text-white group-hover:text-violet-200 transition-colors">
                    {story.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{story.ptTitle}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                  {story.summaryEs}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {story.characters.length} voces
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    {story.estimatedMinutes}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-300 group-hover:text-white">
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{isDone ? 'Repetir' : 'Abrir'}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filteredStories.length === 0 && (
        <div className="rounded-2xl bg-[#13161D] border border-white/10 p-8 text-center text-sm text-slate-300">
          No hay conversaciones para ese filtro todavía. Prueba otro nivel o selecciona «Todos».
        </div>
      )}
    </div>
  );
}
