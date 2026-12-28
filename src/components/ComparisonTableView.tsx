import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDownWideNarrow, Loader2, Minus, Plus } from 'lucide-react';
import { IconDelete } from '../brand/TiebreakrIcons';
import type { ComparisonCriterion, DecisionOption, RatingLabel } from '../types/decision';
import type { OptionTally } from '../utils/scoring';
import { BottomSheet } from './BottomSheet';

interface ComparisonTableViewProps {
  options: DecisionOption[];
  criteria: ComparisonCriterion[];
  tallies: OptionTally[];
  isEvaluatingCriterion: boolean;
  onUpdateCriterionWeight: (criterionId: string, weight: number) => void;
  onUpdateCellRating: (criterionId: string, optionId: string, rating: number) => void;
  onRemoveCriterion: (criterionId: string) => void;
  onAddCriterionWithAi: (name: string, description: string) => Promise<void>;
}

const RATING_TEXT_CLASS: Record<RatingLabel, string> = {
  Standout: 'text-[#5235D6] dark:text-[#B8AAFF]',
  Strong: 'text-[#5235D6] dark:text-[#B8AAFF]',
  Moderate: 'text-[#1E1B2E]/72 dark:text-[#FAF9F6]/75',
  Fair: 'text-[#9A4E16] dark:text-[#F6B882]',
  Weak: 'text-[#B8342A] dark:text-[#FF948A]',
};

export function ComparisonTableView({
  options,
  criteria,
  tallies,
  isEvaluatingCriterion,
  onUpdateCriterionWeight,
  onUpdateCellRating,
  onRemoveCriterion,
  onAddCriterionWithAi,
}: ComparisonTableViewProps) {
  const [sortByWeight, setSortByWeight] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const displayedCriteria = useMemo(() => {
    if (!sortByWeight) return criteria;
    return [...criteria].sort((a, b) => b.weight - a.weight);
  }, [criteria, sortByWeight]);

  const maxWeightedScore = useMemo(
    () => Math.max(...tallies.map((t) => t.tableWeightedScore), 0),
    [tallies]
  );

  const handleAddCriterion = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || isEvaluatingCriterion) return;
    await onAddCriterionWithAi(newName.trim(), newDesc.trim());
    setNewName('');
    setNewDesc('');
    setSheetOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => setSortByWeight((prev) => !prev)}
          className={`min-h-[44px] inline-flex items-center gap-2 px-4 text-xs font-semibold rounded-2xl border active:scale-[0.98] transition-all whitespace-nowrap ${
            sortByWeight
              ? 'bg-[#1E1B2E] dark:bg-[#FAF9F6] text-[#FAF9F6] dark:text-[#1E1B2E] border-[#1E1B2E] dark:border-[#FAF9F6]'
              : 'bg-white dark:bg-[#262238] text-[#1E1B2E] dark:text-[#FAF9F6] border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 hover:border-[#6C4DF6]'
          }`}
        >
          <ArrowDownWideNarrow className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{sortByWeight ? 'Sorted by weight' : 'Sort by weight'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-4 text-xs font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] rounded-2xl active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add criterion</span>
        </button>
      </div>

      {/* MOBILE LAYOUT (< md) */}
      <div className="md:hidden space-y-4">
        <div className="rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 p-5 space-y-3.5">
          <div className="text-xs font-semibold text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62">
            Overall score
          </div>

          <div className="space-y-3.5">
            {options.map((opt) => {
              const tally = tallies.find((t) => t.optionId === opt.id);
              const score = tally?.tableWeightedScore ?? 0;
              const pct = tally?.tablePercent ?? 0;
              const isTop = score > 0 && score === maxWeightedScore;

              return (
                <div key={opt.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-sm font-bold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                        {opt.name}
                      </span>
                      {isTop && (
                        <span className="text-xs font-semibold text-[#B8342A] dark:text-[#FF948A]">
                          · Leading
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 whitespace-nowrap">
                      {score.toFixed(1)} / 5
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#1E1B2E]/8 dark:bg-[#1E1B2E] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        isTop ? 'bg-[#FF6B5E]' : 'bg-[#6C4DF6]/65'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {displayedCriteria.map((criterion) => (
          <section
            key={criterion.id}
            className="rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 overflow-hidden"
          >
            <div className="p-5 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-display text-base font-bold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                    {criterion.name}
                  </h3>
                  {criterion.isCustom && (
                    <button
                      type="button"
                      onClick={() => onRemoveCriterion(criterion.id)}
                      aria-label={`Remove ${criterion.name}`}
                      className="min-h-[44px] min-w-[44px] -my-2 flex items-center justify-center rounded-xl text-[#1E1B2E]/45 hover:text-[#B8342A] dark:text-[#FAF9F6]/50 dark:hover:text-[#FF948A] shrink-0"
                    >
                      <IconDelete size={16} />
                    </button>
                  )}
                </div>
                {criterion.description && (
                  <p className="text-xs text-[#1E1B2E]/62 dark:text-[#FAF9F6]/64 leading-relaxed">
                    {criterion.description}
                  </p>
                )}
              </div>

              <div className="inline-flex items-center -mr-2 -mt-1 shrink-0">
                <button
                  type="button"
                  disabled={criterion.weight <= 1}
                  onClick={() => onUpdateCriterionWeight(criterion.id, criterion.weight - 1)}
                  aria-label={`Decrease importance for ${criterion.name}`}
                  className="min-h-[44px] min-w-[38px] flex items-center justify-center text-[#1E1B2E]/55 dark:text-[#FAF9F6]/55 disabled:opacity-25"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-1 text-xs font-mono font-semibold tabular-nums text-[#1E1B2E] dark:text-[#FAF9F6]">
                  {criterion.weight}×
                </span>
                <button
                  type="button"
                  disabled={criterion.weight >= 5}
                  onClick={() => onUpdateCriterionWeight(criterion.id, criterion.weight + 1)}
                  aria-label={`Increase importance for ${criterion.name}`}
                  className="min-h-[44px] min-w-[38px] flex items-center justify-center text-[#1E1B2E]/55 dark:text-[#FAF9F6]/55 disabled:opacity-25"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10">
              {options.map((opt) => {
                const ev = criterion.evaluations.find((e) => e.optionId === opt.id);
                if (!ev) return null;

                return (
                  <div key={opt.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <span className="text-sm font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                        {opt.name}
                      </span>
                      <span
                        className={`text-xs font-semibold whitespace-nowrap ${RATING_TEXT_CLASS[ev.label]}`}
                      >
                        {ev.label} · {ev.rating}/5
                      </span>
                    </div>

                    <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed">
                      {ev.assessment}
                    </p>

                    <div
                      className="grid grid-cols-5 gap-1.5"
                      role="group"
                      aria-label={`Score ${opt.name} on ${criterion.name}`}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onUpdateCellRating(criterion.id, opt.id, n)}
                          className={`min-h-[44px] rounded-xl text-xs font-mono font-semibold tabular-nums transition-all ${
                            ev.rating === n
                              ? 'bg-[#6C4DF6] text-white'
                              : 'bg-[#FAF9F6] dark:bg-[#1E1B2E] text-[#1E1B2E]/65 dark:text-[#FAF9F6]/65'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* DESKTOP LAYOUT (md+) */}
      <div className="hidden md:block rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 bg-[#FAF9F6]/70 dark:bg-[#1E1B2E]/50">
                <th className="py-4 px-5 text-xs font-semibold text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62 min-w-[200px]">
                  Criterion
                </th>
                <th className="py-4 px-5 text-xs font-semibold text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62 whitespace-nowrap">
                  Weight
                </th>
                {options.map((opt) => (
                  <th
                    key={opt.id}
                    className="py-4 px-5 text-[#1E1B2E] dark:text-[#FAF9F6] min-w-[220px]"
                  >
                    <div className="font-display text-base font-bold leading-snug">
                      {opt.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10">
              {displayedCriteria.map((criterion) => (
                <tr
                  key={criterion.id}
                  className="hover:bg-[#6C4DF6]/[0.02] dark:hover:bg-[#FAF9F6]/[0.02] transition-colors align-top"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                          {criterion.name}
                        </div>
                        {criterion.description && (
                          <p className="text-xs text-[#1E1B2E]/62 dark:text-[#FAF9F6]/64 leading-relaxed">
                            {criterion.description}
                          </p>
                        )}
                      </div>
                      {criterion.isCustom && (
                        <button
                          type="button"
                          onClick={() => onRemoveCriterion(criterion.id)}
                          aria-label={`Remove ${criterion.name}`}
                          className="p-2 -mr-2 -mt-1 rounded-xl text-[#1E1B2E]/45 hover:text-[#B8342A] dark:text-[#FAF9F6]/50 dark:hover:text-[#FF948A] shrink-0"
                        >
                          <IconDelete size={15} />
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="inline-flex items-center -ml-2">
                      <button
                        type="button"
                        disabled={criterion.weight <= 1}
                        onClick={() =>
                          onUpdateCriterionWeight(criterion.id, criterion.weight - 1)
                        }
                        aria-label={`Decrease importance for ${criterion.name}`}
                        className="min-h-[36px] min-w-[34px] flex items-center justify-center rounded-lg text-[#1E1B2E]/55 hover:text-[#1E1B2E] dark:text-[#FAF9F6]/55 dark:hover:text-[#FAF9F6] disabled:opacity-25"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-mono font-semibold tabular-nums text-[#1E1B2E] dark:text-[#FAF9F6]">
                        {criterion.weight}×
                      </span>
                      <button
                        type="button"
                        disabled={criterion.weight >= 5}
                        onClick={() =>
                          onUpdateCriterionWeight(criterion.id, criterion.weight + 1)
                        }
                        aria-label={`Increase importance for ${criterion.name}`}
                        className="min-h-[36px] min-w-[34px] flex items-center justify-center rounded-lg text-[#1E1B2E]/55 hover:text-[#1E1B2E] dark:text-[#FAF9F6]/55 dark:hover:text-[#FAF9F6] disabled:opacity-25"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  {options.map((opt) => {
                    const ev = criterion.evaluations.find((e) => e.optionId === opt.id);
                    if (!ev) {
                      return (
                        <td
                          key={opt.id}
                          className="py-4 px-5 text-sm text-[#1E1B2E]/40 dark:text-[#FAF9F6]/40"
                        >
                          —
                        </td>
                      );
                    }

                    return (
                      <td key={opt.id} className="py-4 px-5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${RATING_TEXT_CLASS[ev.label]}`}
                          >
                            {ev.label}
                          </span>

                          <div
                            className="inline-flex items-center gap-0.5 shrink-0"
                            role="group"
                            aria-label={`Score ${opt.name} on ${criterion.name}`}
                          >
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => onUpdateCellRating(criterion.id, opt.id, n)}
                                title={`Set score to ${n}/5`}
                                className={`w-7 h-7 text-xs font-mono tabular-nums rounded-lg transition-colors ${
                                  ev.rating === n
                                    ? 'bg-[#6C4DF6] text-white font-semibold'
                                    : 'text-[#1E1B2E]/48 dark:text-[#FAF9F6]/48 hover:bg-[#1E1B2E]/8 dark:hover:bg-[#FAF9F6]/10 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-[#1E1B2E]/74 dark:text-[#FAF9F6]/74 leading-relaxed">
                          {ev.assessment}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 bg-[#FAF9F6]/70 dark:bg-[#1E1B2E]/50">
                <td className="py-4 px-5 text-xs font-bold text-[#1E1B2E] dark:text-[#FAF9F6]">
                  Overall score
                </td>
                <td className="py-4 px-5" />
                {options.map((opt) => {
                  const tally = tallies.find((t) => t.optionId === opt.id);
                  const score = tally?.tableWeightedScore ?? 0;
                  const isTop = score > 0 && score === maxWeightedScore;

                  return (
                    <td key={opt.id} className="py-4 px-5">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span
                          className={`font-mono text-base font-bold tabular-nums whitespace-nowrap ${
                            isTop
                              ? 'text-[#1E1B2E] dark:text-[#FAF9F6]'
                              : 'text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62'
                          }`}
                        >
                          {score.toFixed(1)} / 5
                        </span>
                        {isTop && (
                          <span className="text-xs font-semibold text-[#B8342A] dark:text-[#FF948A] whitespace-nowrap">
                            · Leading
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <BottomSheet
        open={sheetOpen}
        title="Add a criterion"
        subtitle="Scores every option on this factor automatically"
        onClose={() => {
          if (!isEvaluatingCriterion) setSheetOpen(false);
        }}
      >
        <form onSubmit={handleAddCriterion} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="criterion-name-input"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Criterion
            </label>
            <input
              id="criterion-name-input"
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Tax impact, Resale value, Ramp-up time"
              disabled={isEvaluatingCriterion}
              className="w-full h-12 rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="criterion-desc-input"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Details (optional)
            </label>
            <textarea
              id="criterion-desc-input"
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="e.g., Total cost over the first 3 years"
              disabled={isEvaluatingCriterion}
              className="w-full rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-3 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] resize-none leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={!newName.trim() || isEvaluatingCriterion}
            className="w-full h-12 rounded-2xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            {isEvaluatingCriterion ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Scoring options...</span>
              </>
            ) : (
              <span>Score options</span>
            )}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
