import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  StickyNote,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ComparisonRule, ExpressionItem, VerbEntry } from '../types/learning';
import { AudioStatusSnapshot, audioEngine } from '../utils/audio';
import { getRuleVisualKey } from '../utils/practiceVisuals';
import { trueShuffle } from '../utils/random';
import { getShortcutDigitLabel } from '../utils/sentenceOrderState';
import { playAnswerOutcomeFeedback, playTapHaptic } from '../utils/soundHaptics';
import { GlassCard, SpeakButton } from './GlassCard';
import { VisualIllustration } from './VisualIllustration';

interface SavedRuleCardProps {
  rule: ComparisonRule;
  audioState: AudioStatusSnapshot;
  isCompleted: boolean;
  defaultExpanded: boolean;
  personalNote?: string;
  onToggleCompleted?: (ruleId: string, forceComplete?: boolean) => void;
  onRemove: (ruleId: string) => void;
}

export function SavedRuleCard({
  rule,
  audioState,
  isCompleted,
  defaultExpanded,
  personalNote,
  onToggleCompleted,
  onRemove,
}: SavedRuleCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [chosenOpt, setChosenOpt] = useState<string | null>(null);

  const exerciseOptions = useMemo(() => {
    if (!rule.exercise) return [];
    const base = rule.exercise.options.map((text, origIdx) => ({ text, origIdx }));
    return trueShuffle(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rule.id, shuffleSeed]);

  const correctText = rule.exercise ? rule.exercise.options[rule.exercise.correctIndex] : '';
  const isRight = chosenOpt !== null && chosenOpt === correctText;

  return (
    <GlassCard
      data-testid={`saved-rule-card-${rule.id}`}
      data-saved-rule-card="true"
      className="p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-purple-300 font-medium">
            {rule.groupTitle} · {rule.reliabilityLabel}
            {isCompleted ? ' · Dominada' : ' · Por practicar'}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-purple-50 mt-1">
            {rule.title}
          </h3>
          <p className="font-mono-tabular text-sm text-purple-200 mt-1.5">{rule.pattern}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onToggleCompleted && (
            <button
              type="button"
              onClick={() => {
                playTapHaptic();
                onToggleCompleted(rule.id);
              }}
              aria-pressed={isCompleted}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium transition-colors ${
                isCompleted
                  ? 'bg-blue-500/25 border-blue-400/50 text-blue-50'
                  : 'bg-white/5 border-purple-300/16 text-purple-200 hover:bg-white/10'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCompleted ? 'Dominada' : 'Marcar practicada'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              onRemove(rule.id);
            }}
            aria-label={`Quitar regla ${rule.title}`}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200 hover:border-rose-300/40"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              setExpanded((v) => !v);
            }}
            aria-expanded={expanded}
            aria-label={expanded ? `Contraer ${rule.title}` : `Expandir ${rule.title}`}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-200 hover:bg-white/10"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 pt-5 border-t border-purple-300/14 space-y-5">
          <div>
            <h4 className="text-xs font-semibold text-purple-300 mb-1.5">
              Explicación y fundamento
            </h4>
            <p className="text-sm sm:text-base text-purple-100/95 leading-relaxed">
              {rule.explanation}
            </p>
          </div>

          {personalNote && (
            <div className="p-3.5 rounded-xl bg-purple-500/14 border border-purple-300/25">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-200">
                <StickyNote className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tu nota personal</span>
              </p>
              <p className="text-sm text-purple-50 mt-1">{personalNote}</p>
            </div>
          )}

          {rule.examples.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-purple-300 mb-2.5">
                Ejemplos de vocabulario
              </h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {rule.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-white/4 border border-purple-300/14 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-purple-200">
                        {ex.es} → <span className="text-purple-50 font-semibold">{ex.pt}</span>
                      </p>
                      {ex.note && (
                        <p className="text-xs text-purple-300/85 mt-1 leading-snug">{ex.note}</p>
                      )}
                    </div>
                    <SpeakButton
                      text={ex.pt}
                      id={`lib_rule_ex_${rule.id}_${i}`}
                      audioState={audioState}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {rule.sentences.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-purple-300 mb-2.5">
                Oraciones en contexto
              </h4>
              <div className="grid md:grid-cols-2 gap-3">
                {rule.sentences.map((sen, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-purple-500/10 border border-purple-300/20 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-medium text-purple-50">{sen.pt}</p>
                      <p className="text-xs sm:text-sm text-purple-200/85 mt-0.5">{sen.es}</p>
                    </div>
                    <SpeakButton
                      text={sen.pt}
                      id={`lib_rule_sen_${rule.id}_${i}`}
                      audioState={audioState}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {rule.exceptions.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-400/10 border border-amber-300/22">
              <h4 className="text-xs font-semibold text-amber-200 mb-1.5">
                Excepciones y matices reales
              </h4>
              <ul className="space-y-1">
                {rule.exceptions.map((exc, i) => (
                  <li key={i} className="text-sm text-amber-50/90 leading-relaxed">
                    {exc}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {rule.exercise && (
            <div
              className={`p-4 rounded-2xl border transition-colors ${
                chosenOpt === null
                  ? 'bg-white/4 border-purple-300/16'
                  : isRight
                    ? 'feedback-correct'
                    : 'feedback-incorrect'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs text-purple-300 font-medium">
                      Práctica rápida de esta regla
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        playTapHaptic();
                        setChosenOpt(null);
                        setShuffleSeed((s) => s + 1);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-purple-200/85 hover:text-purple-50"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Mezclar</span>
                    </button>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-purple-50 mt-1">
                    {rule.exercise.prompt}
                  </p>
                </div>
                <div className="p-1.5 rounded-xl bg-white/5 border border-purple-300/18 shrink-0">
                  <VisualIllustration
                    visualKey={getRuleVisualKey(rule.id)}
                    label={rule.title}
                    className="w-12 h-12 sm:w-14 sm:h-14"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
                {exerciseOptions.map((opt, idx) => {
                  const answered = chosenOpt !== null;
                  const isChosen = chosenOpt === opt.text;
                  const isCorrect = opt.text === correctText;
                  const shortcut = getShortcutDigitLabel(idx);
                  let style =
                    'bg-white/5 border-purple-300/18 text-purple-100 hover:bg-white/10';
                  if (answered && isCorrect) {
                    style =
                      'option-feedback-correct bg-blue-500/25 border-blue-400/65 text-blue-50';
                  } else if (answered && isChosen && !isCorrect) {
                    style =
                      'option-feedback-incorrect bg-red-500/25 border-red-400/65 text-red-100';
                  }
                  return (
                    <button
                      key={`${opt.text}-${shuffleSeed}`}
                      type="button"
                      onClick={(e) => {
                        if (e.detail > 0) e.currentTarget.blur();
                        setChosenOpt(opt.text);
                        const ok = opt.text === correctText;
                        playAnswerOutcomeFeedback(ok ? 'correct' : 'incorrect');
                        if (ok && onToggleCompleted) {
                          onToggleCompleted(rule.id, true);
                        }
                        const spoken = rule.sentences[0]?.pt ?? rule.examples[0]?.pt;
                        if (spoken) {
                          void audioEngine.speak(spoken, {
                            id: `lib_rule_q_${rule.id}`,
                            silentMissingVoice: true,
                          });
                        }
                      }}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-sm font-medium text-left transition-colors flex items-center gap-2 ${style}`}
                    >
                      {shortcut && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded bg-black/30 text-[11px] font-mono-tabular text-purple-200 border border-purple-300/20 shrink-0">
                          {shortcut}
                        </span>
                      )}
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {chosenOpt !== null && (
                <div className="mt-3 p-3 rounded-xl bg-black/25 border border-purple-300/18 flex items-start gap-2 text-xs sm:text-sm text-purple-100">
                  {isRight ? (
                    <CheckCircle2
                      className="feedback-icon-pop w-4 h-4 text-sky-300 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="feedback-icon-pop w-4 h-4 text-red-300 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <p>
                    <span className="font-semibold">
                      {isRight ? 'Correcto: ' : 'Incorrecto: '}
                    </span>
                    {rule.exercise.explanation}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}

const TENSE_TABS: { id: keyof VerbEntry['conjugations']; label: string }[] = [
  { id: 'presente', label: 'Presente' },
  { id: 'preteritoPerfeito', label: 'Pret. perfeito' },
  { id: 'preteritoImperfeito', label: 'Imperfeito' },
  { id: 'futuro', label: 'Futuro' },
  { id: 'imperativo', label: 'Imperativo' },
];

interface SavedVerbCardProps {
  verb: VerbEntry;
  audioState: AudioStatusSnapshot;
  defaultExpanded: boolean;
  personalNote?: string;
  onRemove: (verbId: string) => void;
}

export function SavedVerbCard({
  verb,
  audioState,
  defaultExpanded,
  personalNote,
  onRemove,
}: SavedVerbCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [tense, setTense] = useState<keyof VerbEntry['conjugations']>('presente');
  const rows = verb.conjugations[tense] ?? [];

  return (
    <GlassCard data-testid={`saved-verb-card-${verb.id}`} className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-purple-300">
            {verb.group} · {verb.regularity}
          </p>
          <h3 className="font-display text-xl font-semibold text-purple-50 mt-0.5">
            {verb.infinitive}
          </h3>
          <p className="text-sm text-purple-200">{verb.es}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SpeakButton
            text={verb.infinitive}
            id={`lib_verb_${verb.id}`}
            audioState={audioState}
            compact
          />
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              onRemove(verb.id);
            }}
            aria-label={`Quitar verbo ${verb.infinitive}`}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200 hover:border-rose-300/40"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              setExpanded((v) => !v);
            }}
            aria-expanded={expanded}
            aria-label={expanded ? `Contraer ${verb.infinitive}` : `Expandir ${verb.infinitive}`}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-200 hover:bg-white/10"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="pt-4 border-t border-purple-300/14 space-y-4">
          <div className="space-y-1 text-sm text-purple-100/95">
            <p>{verb.meaningNote}</p>
            <p className="text-xs text-purple-300">
              Pronunciación: {verb.pronunciationTip} · Gerundio:{' '}
              <span className="font-semibold text-purple-100">{verb.gerund}</span> · Participio:{' '}
              <span className="font-semibold text-purple-100">{verb.pastParticiple}</span>
            </p>
          </div>

          {personalNote && (
            <div className="p-3 rounded-xl bg-purple-500/14 border border-purple-300/25">
              <p className="text-xs font-semibold text-purple-200">Tu nota personal</p>
              <p className="text-sm text-purple-50 mt-0.5">{personalNote}</p>
            </div>
          )}

          <div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {TENSE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTense(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    tense === t.id
                      ? 'bg-purple-500/32 text-purple-50 border border-purple-300/40'
                      : 'bg-white/5 text-purple-200 border border-transparent hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {rows.map((r) => (
                <div
                  key={`${tense}-${r.pronoun}`}
                  className="p-2.5 rounded-xl bg-white/4 border border-purple-300/14 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-purple-300">{r.pronoun}</p>
                    <p className="text-sm font-semibold text-purple-50 truncate">{r.form}</p>
                  </div>
                  <SpeakButton
                    text={`${r.pronoun} ${r.form}`}
                    id={`lib_vconj_${verb.id}_${tense}_${r.pronoun}`}
                    audioState={audioState}
                    compact
                  />
                </div>
              ))}
            </div>
          </div>

          {verb.examples.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-purple-300">Ejemplos en contexto</h4>
              <div className="grid md:grid-cols-2 gap-2.5">
                {verb.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-purple-500/10 border border-purple-300/18 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] text-purple-300">{ex.tense}</p>
                      <p className="text-sm font-medium text-purple-50">{ex.pt}</p>
                      <p className="text-xs text-purple-200/85">{ex.es}</p>
                    </div>
                    <SpeakButton
                      text={ex.pt}
                      id={`lib_vex_${verb.id}_${i}`}
                      audioState={audioState}
                      compact
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}

interface SavedExpressionCardProps {
  exp: ExpressionItem;
  audioState: AudioStatusSnapshot;
  personalNote?: string;
  onRemove: (expId: string) => void;
}

export function SavedExpressionCard({
  exp,
  audioState,
  personalNote,
  onRemove,
}: SavedExpressionCardProps) {
  return (
    <GlassCard className="p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-purple-300">
            {exp.situation} · {exp.register}
            {exp.regionNote ? ` · ${exp.regionNote}` : ''}
          </p>
          <p className="text-lg font-semibold text-purple-50 mt-0.5">{exp.pt}</p>
          <p className="text-sm text-purple-200">{exp.es}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SpeakButton
            text={exp.pt}
            id={`lib_exp_${exp.id}`}
            audioState={audioState}
            compact
          />
          <button
            type="button"
            onClick={() => {
              playTapHaptic();
              onRemove(exp.id);
            }}
            aria-label={`Quitar expresión "${exp.pt}"`}
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl bg-white/5 border border-purple-300/15 text-purple-300 hover:text-rose-200 hover:border-rose-300/40"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">{exp.usageNote}</p>

      <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-300/18 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-purple-50">{exp.examplePt}</p>
          <p className="text-xs text-purple-200/85 mt-0.5">{exp.exampleEs}</p>
        </div>
        <SpeakButton
          text={exp.examplePt}
          id={`lib_exp_ex_${exp.id}`}
          audioState={audioState}
          compact
        />
      </div>

      {personalNote && (
        <div className="p-2.5 rounded-xl bg-purple-500/14 border border-purple-300/25">
          <p className="text-xs text-purple-200 font-medium">Tu nota personal:</p>
          <p className="text-sm text-purple-50 mt-0.5">{personalNote}</p>
        </div>
      )}
    </GlassCard>
  );
}
