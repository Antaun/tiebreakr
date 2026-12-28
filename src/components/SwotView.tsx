import { useEffect, useState, type FormEvent, type JSX } from 'react';
import { Plus } from 'lucide-react';
import {
  IconOpportunities,
  IconStrengths,
  IconThreats,
  IconWeaknesses,
  type TiebreakrIconProps,
} from '../brand/TiebreakrIcons';
import type { DecisionOption, ImpactLevel, SwotMatrix } from '../types/decision';
import { BottomSheet } from './BottomSheet';

interface SwotViewProps {
  options: DecisionOption[];
  onAddSwotItem: (
    optionId: string,
    quadrant: keyof SwotMatrix,
    point: string,
    detail: string,
    impact: ImpactLevel
  ) => void;
}

const QUADRANTS: Array<{
  key: keyof SwotMatrix;
  title: string;
  headingClass: string;
  Icon: (props: TiebreakrIconProps) => JSX.Element;
}> = [
  {
    key: 'strengths',
    title: 'Strengths',
    headingClass: 'text-[#5235D6] dark:text-[#B8AAFF]',
    Icon: IconStrengths,
  },
  {
    key: 'weaknesses',
    title: 'Weaknesses',
    headingClass: 'text-[#B8342A] dark:text-[#FF948A]',
    Icon: IconWeaknesses,
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    headingClass: 'text-[#1E1B2E] dark:text-[#FAF9F6]',
    Icon: IconOpportunities,
  },
  {
    key: 'threats',
    title: 'Threats',
    headingClass: 'text-[#9A4E16] dark:text-[#F6B882]',
    Icon: IconThreats,
  },
];

const IMPACT_TEXT_CLASS: Record<ImpactLevel, string> = {
  High: 'text-[#1E1B2E] dark:text-[#FAF9F6] font-semibold',
  Medium: 'text-[#1E1B2E]/65 dark:text-[#FAF9F6]/68',
  Low: 'text-[#1E1B2E]/48 dark:text-[#FAF9F6]/50',
};

export function SwotView({ options, onAddSwotItem }: SwotViewProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string>(options[0]?.id ?? '');
  const [highImpactOnly, setHighImpactOnly] = useState(false);
  const [addingQuadrant, setAddingQuadrant] = useState<keyof SwotMatrix | null>(null);
  const [draftPoint, setDraftPoint] = useState('');
  const [draftDetail, setDraftDetail] = useState('');
  const [draftImpact, setDraftImpact] = useState<ImpactLevel>('High');

  useEffect(() => {
    if (!options.some((o) => o.id === selectedOptionId) && options[0]) {
      setSelectedOptionId(options[0].id);
    }
  }, [options, selectedOptionId]);

  const activeOption = options.find((o) => o.id === selectedOptionId) ?? options[0];
  if (!activeOption) return null;

  const activeQuadMeta = addingQuadrant
    ? QUADRANTS.find((q) => q.key === addingQuadrant)
    : null;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!addingQuadrant || !draftPoint.trim()) return;
    onAddSwotItem(
      activeOption.id,
      addingQuadrant,
      draftPoint.trim(),
      draftDetail.trim(),
      draftImpact
    );
    setAddingQuadrant(null);
    setDraftPoint('');
    setDraftDetail('');
    setDraftImpact('High');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Inspect SWOT by option"
          className={
            options.length === 2
              ? 'grid grid-cols-2 sm:inline-flex gap-1 p-1 bg-[#1E1B2E]/7 dark:bg-[#171424] rounded-2xl'
              : 'flex items-stretch gap-1 p-1 bg-[#1E1B2E]/7 dark:bg-[#171424] rounded-2xl overflow-x-auto'
          }
        >
          {options.map((opt) => {
            const active = opt.id === activeOption.id;
            return (
              <button
                key={opt.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setSelectedOptionId(opt.id);
                  setAddingQuadrant(null);
                }}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl transition-all text-center leading-tight ${
                  options.length > 2 ? 'shrink-0' : ''
                } ${
                  active
                    ? 'bg-white dark:bg-[#312B4A] text-[#1E1B2E] dark:text-[#FAF9F6] shadow-xs'
                    : 'text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
                }`}
              >
                {opt.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={highImpactOnly}
          onClick={() => setHighImpactOnly((prev) => !prev)}
          className={`min-h-[44px] px-4 text-xs font-semibold rounded-2xl border transition-all whitespace-nowrap self-start sm:self-auto ${
            highImpactOnly
              ? 'bg-[#1E1B2E] dark:bg-[#FAF9F6] text-[#FAF9F6] dark:text-[#1E1B2E] border-[#1E1B2E] dark:border-[#FAF9F6]'
              : 'bg-white dark:bg-[#262238] text-[#1E1B2E] dark:text-[#FAF9F6] border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 hover:border-[#6C4DF6]'
          }`}
        >
          {highImpactOnly ? 'Showing high impact' : 'High impact only'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUADRANTS.map((quad) => {
          const allItems = activeOption.swot[quad.key];
          const visibleItems = highImpactOnly
            ? allItems.filter((item) => item.impact === 'High')
            : allItems;

          return (
            <section
              key={quad.key}
              className="rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 p-5 flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={quad.headingClass} aria-hidden="true">
                    <quad.Icon size={17} />
                  </span>
                  <h3 className={`font-display text-base font-bold ${quad.headingClass}`}>
                    {quad.title}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-[#1E1B2E]/50 dark:text-[#FAF9F6]/52">
                    {visibleItems.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAddingQuadrant(quad.key);
                    setDraftPoint('');
                    setDraftDetail('');
                    setDraftImpact('High');
                  }}
                  className="min-h-[44px] -mr-2 inline-flex items-center justify-center gap-1 px-2.5 text-xs font-semibold text-[#5235D6] dark:text-[#B8AAFF] hover:bg-[#6C4DF6]/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              {visibleItems.length === 0 ? (
                <p className="py-5 text-sm text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62 leading-relaxed">
                  No high-impact {quad.title.toLowerCase()} listed.
                </p>
              ) : (
                <ul
                  className="divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10 flex-1"
                  role="list"
                >
                  {visibleItems.map((item) => (
                    <li key={item.id} className="py-3.5 first:pt-3 last:pb-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                          {item.point}
                        </span>
                        <span
                          className={`text-xs whitespace-nowrap shrink-0 ${IMPACT_TEXT_CLASS[item.impact]}`}
                        >
                          {item.impact}
                        </span>
                      </div>
                      {item.detail && (
                        <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed">
                          {item.detail}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      <BottomSheet
        open={addingQuadrant !== null}
        title={activeQuadMeta ? `Add to ${activeQuadMeta.title}` : 'Add factor'}
        subtitle={`For ${activeOption.name}`}
        onClose={() => setAddingQuadrant(null)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="swot-point-input"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Point
            </label>
            <input
              id="swot-point-input"
              type="text"
              autoFocus
              value={draftPoint}
              onChange={(e) => setDraftPoint(e.target.value)}
              placeholder="Concise point"
              className="w-full h-12 rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="swot-detail-input"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Notes (optional)
            </label>
            <textarea
              id="swot-detail-input"
              rows={2}
              value={draftDetail}
              onChange={(e) => setDraftDetail(e.target.value)}
              placeholder="How could this affect your outcome?"
              className="w-full rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-3 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72">
              Impact
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['High', 'Medium', 'Low'] as ImpactLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDraftImpact(level)}
                  className={`min-h-[44px] rounded-2xl text-xs font-semibold transition-all ${
                    draftImpact === level
                      ? 'bg-[#6C4DF6] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#1E1B2E] border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 text-[#1E1B2E] dark:text-[#FAF9F6]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!draftPoint.trim()}
            className="w-full h-12 rounded-2xl text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            Save
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
