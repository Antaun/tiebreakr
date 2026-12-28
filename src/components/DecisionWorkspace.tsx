import { useMemo, useState, type FormEvent } from 'react';
import { Check, Loader2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import type {
  AnalysisView,
  DecisionRecord,
  ImpactLevel,
  SwotMatrix,
} from '../types/decision';
import { computeOptionTallies, getLeadingOption } from '../utils/scoring';
import { BottomSheet } from './BottomSheet';
import { ComparisonTableView } from './ComparisonTableView';
import { ProsConsView } from './ProsConsView';
import { SwotView } from './SwotView';

interface DecisionWorkspaceProps {
  decision: DecisionRecord;
  activeView: AnalysisView;
  isRefining: boolean;
  expandingKey: string | null;
  isEvaluatingCriterion: boolean;
  actionError: string | null;
  onDismissError: () => void;
  onChangeView: (view: AnalysisView) => void;
  onSelectChosen: (optionId: string) => void;
  onTogglePoint: (optionId: string, kind: 'pros' | 'cons', pointId: string) => void;
  onUpdatePointWeight: (
    optionId: string,
    kind: 'pros' | 'cons',
    pointId: string,
    weight: number
  ) => void;
  onAddCustomPoint: (
    optionId: string,
    kind: 'pros' | 'cons',
    title: string,
    detail: string,
    weight: number
  ) => void;
  onRemovePoint: (optionId: string, kind: 'pros' | 'cons', pointId: string) => void;
  onExpandWithAi: (optionId: string, kind: 'pros' | 'cons') => void;
  onUpdateCriterionWeight: (criterionId: string, weight: number) => void;
  onUpdateCellRating: (criterionId: string, optionId: string, rating: number) => void;
  onRemoveCriterion: (criterionId: string) => void;
  onAddCriterionWithAi: (name: string, description: string) => Promise<void>;
  onAddSwotItem: (
    optionId: string,
    quadrant: keyof SwotMatrix,
    point: string,
    detail: string,
    impact: ImpactLevel
  ) => void;
  onRefineWithAi: (refinementPrompt: string) => Promise<void>;
}

const VIEW_TABS: Array<{ id: AnalysisView; label: string }> = [
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'comparison', label: 'Table' },
  { id: 'swot', label: 'SWOT' },
];

export function DecisionWorkspace({
  decision,
  activeView,
  isRefining,
  expandingKey,
  isEvaluatingCriterion,
  actionError,
  onDismissError,
  onChangeView,
  onSelectChosen,
  onTogglePoint,
  onUpdatePointWeight,
  onAddCustomPoint,
  onRemovePoint,
  onExpandWithAi,
  onUpdateCriterionWeight,
  onUpdateCellRating,
  onRemoveCriterion,
  onAddCriterionWithAi,
  onAddSwotItem,
  onRefineWithAi,
}: DecisionWorkspaceProps) {
  const [refineSheetOpen, setRefineSheetOpen] = useState(false);
  const [refinementInput, setRefinementInput] = useState('');

  const tallies = useMemo(
    () => computeOptionTallies(decision.options, decision.comparisonCriteria),
    [decision.options, decision.comparisonCriteria]
  );

  const activeStanding = useMemo(
    () => getLeadingOption(tallies, activeView === 'comparison' ? 'comparison' : 'pros-cons'),
    [tallies, activeView]
  );

  const chosenOption = decision.chosenOptionId
    ? decision.options.find((o) => o.id === decision.chosenOptionId)
    : null;

  const handleRefineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = refinementInput.trim();
    if (!text || isRefining) return;
    await onRefineWithAi(text);
    setRefinementInput('');
    setRefineSheetOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Decision Title + Single Calm Verdict Line */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#1E1B2E] dark:text-[#FAF9F6] leading-tight">
              {decision.title}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#1E1B2E]/70 dark:text-[#FAF9F6]/72 leading-relaxed">
              {decision.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#1E1B2E]/62 dark:text-[#FAF9F6]/64 pt-0.5">
              <span>
                {activeStanding.isTie
                  ? 'Currently tied'
                  : `Leading: ${activeStanding.leader?.optionName ?? '—'}`}
              </span>
              {chosenOption && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#B8342A] dark:text-[#FF948A]">
                    Your pick: {chosenOption.name}
                  </span>
                </>
              )}
              {decision.context && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{decision.context}</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRefineSheetOpen(true)}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 text-xs font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] bg-white dark:bg-[#262238] border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 hover:border-[#6C4DF6] rounded-2xl active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start"
          >
            <SlidersHorizontal
              className="w-4 h-4 shrink-0 text-[#5235D6] dark:text-[#B8AAFF]"
              aria-hidden="true"
            />
            <span>What if...</span>
          </button>
        </div>

        {/* Core trade-off as quiet editorial callout — no card grid bloat */}
        <p className="text-sm text-[#1E1B2E]/82 dark:text-[#FAF9F6]/82 leading-relaxed py-3 border-y border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10">
          <span className="font-semibold text-[#5235D6] dark:text-[#B8AAFF]">Key trade-off: </span>
          {decision.keyTension}
        </p>
      </section>

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FF6B5E]/35 bg-[#FF6B5E]/10 px-4 py-3 flex items-center justify-between gap-4 text-sm text-[#9A271E] dark:text-[#FFB3AC]"
        >
          <span className="leading-relaxed">{actionError}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="min-h-[44px] px-3 text-xs font-semibold underline whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Single Primary Framework Switcher */}
      <div
        role="tablist"
        aria-label="Analysis view"
        className="w-full sm:w-auto grid grid-cols-3 sm:inline-grid p-1 bg-[#1E1B2E]/7 dark:bg-[#171424] rounded-2xl"
      >
        {VIEW_TABS.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onChangeView(tab.id)}
              className={`min-h-[44px] px-4 sm:px-6 text-xs sm:text-sm font-semibold rounded-xl transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-[#312B4A] text-[#1E1B2E] dark:text-[#FAF9F6] shadow-xs'
                  : 'text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Analysis View */}
      <div>
        {activeView === 'pros-cons' && (
          <ProsConsView
            options={decision.options}
            tallies={tallies}
            chosenOptionId={decision.chosenOptionId}
            expandingKey={expandingKey}
            onSelectChosen={onSelectChosen}
            onTogglePoint={onTogglePoint}
            onUpdateWeight={onUpdatePointWeight}
            onAddCustomPoint={onAddCustomPoint}
            onRemovePoint={onRemovePoint}
            onExpandWithAi={onExpandWithAi}
          />
        )}

        {activeView === 'comparison' && (
          <ComparisonTableView
            options={decision.options}
            criteria={decision.comparisonCriteria}
            tallies={tallies}
            isEvaluatingCriterion={isEvaluatingCriterion}
            onUpdateCriterionWeight={onUpdateCriterionWeight}
            onUpdateCellRating={onUpdateCellRating}
            onRemoveCriterion={onRemoveCriterion}
            onAddCriterionWithAi={onAddCriterionWithAi}
          />
        )}

        {activeView === 'swot' && (
          <SwotView options={decision.options} onAddSwotItem={onAddSwotItem} />
        )}
      </div>

      {/* Concise Tiebreakr Guidance */}
      {decision.guidance.length > 0 && (
        <section className="space-y-3 pt-4">
          <h2 className="font-display text-lg font-bold text-[#1E1B2E] dark:text-[#FAF9F6]">
            How to decide
          </h2>

          <div className="divide-y divide-[#1E1B2E]/10 dark:divide-[#FAF9F6]/12 border-t border-b border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12">
            {decision.guidance.map((item, idx) => {
              const targetOption = decision.options.find(
                (o) => o.id === item.recommendedOptionId
              );
              const isChosen = targetOption && decision.chosenOptionId === targetOption.id;

              return (
                <div
                  key={idx}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    {targetOption && (
                      <div className="text-xs font-semibold text-[#5235D6] dark:text-[#B8AAFF]">
                        Choose {targetOption.name}
                      </div>
                    )}
                    <div className="text-sm font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                      {item.condition}
                    </div>
                    <p className="text-sm text-[#1E1B2E]/70 dark:text-[#FAF9F6]/72 leading-relaxed">
                      {item.reasoning}
                    </p>
                  </div>

                  {targetOption && (
                    <button
                      type="button"
                      onClick={() => onSelectChosen(targetOption.id)}
                      className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 text-xs font-semibold rounded-2xl border active:scale-[0.98] transition-all whitespace-nowrap shrink-0 self-start sm:self-center ${
                        isChosen
                          ? 'bg-[#FF6B5E] border-[#FF6B5E] text-[#1E1B2E]'
                          : 'bg-white dark:bg-[#262238] border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 text-[#1E1B2E] dark:text-[#FAF9F6] hover:border-[#6C4DF6]'
                      }`}
                    >
                      {isChosen && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                      <span>{isChosen ? 'Picked' : 'Pick this'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {decision.refinementHistory.length > 0 && (
        <p className="text-xs text-[#1E1B2E]/60 dark:text-[#FAF9F6]/60 leading-relaxed">
          What-ifs applied: {decision.refinementHistory.join(' · ')}
        </p>
      )}

      <BottomSheet
        open={refineSheetOpen}
        title="Test a what-if"
        subtitle="Updates Pros & Cons, Table, and SWOT together"
        onClose={() => {
          if (!isRefining) setRefineSheetOpen(false);
        }}
      >
        <form onSubmit={handleRefineSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="what-if-input"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              What changed?
            </label>
            <textarea
              id="what-if-input"
              rows={3}
              autoFocus
              value={refinementInput}
              onChange={(e) => setRefinementInput(e.target.value)}
              placeholder="e.g., What if my budget increases by 20%, or work-life balance matters most?"
              disabled={isRefining}
              className="w-full rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-3 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] resize-none leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={!refinementInput.trim() || isRefining}
            className="w-full h-12 rounded-2xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            {isRefining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Update analysis</span>
              </>
            )}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
