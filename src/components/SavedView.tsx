import { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { TiebreakrEmptyState } from '../brand/TiebreakrEmptyState';
import { IconDelete, IconNewDecision } from '../brand/TiebreakrIcons';
import type { DecisionRecord } from '../types/decision';
import { formatRelativeDate } from '../utils/storage';

interface SavedViewProps {
  decisions: DecisionRecord[];
  activeDecisionId: string | null;
  onSelectDecision: (id: string) => void;
  onDeleteDecision: (id: string) => void;
  onNewDecision: () => void;
  onOpenBrandKit: () => void;
}

export function SavedView({
  decisions,
  activeDecisionId,
  onSelectDecision,
  onDeleteDecision,
  onNewDecision,
  onOpenBrandKit,
}: SavedViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return decisions;
    return decisions.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.prompt.toLowerCase().includes(q) ||
        d.options.some((o) => o.name.toLowerCase().includes(q))
    );
  }, [decisions, query]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#1E1B2E] dark:text-[#FAF9F6] leading-tight">
            History
          </h1>
          {decisions.length > 0 && (
            <p className="mt-1 text-xs text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62">
              <span className="font-mono tabular-nums">{decisions.length}</span>{' '}
              {decisions.length === 1 ? 'saved decision' : 'saved decisions'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onNewDecision}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] rounded-2xl active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          <IconNewDecision size={17} aria-hidden="true" />
          <span>New</span>
        </button>
      </div>

      {decisions.length > 3 && (
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#1E1B2E]/45 dark:text-[#FAF9F6]/45 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decisions..."
            aria-label="Search saved decisions"
            className="w-full h-12 pl-11 pr-4 text-sm bg-white dark:bg-[#262238] border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 rounded-2xl text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] transition-colors"
          />
        </div>
      )}

      {decisions.length === 0 ? (
        <div className="py-12 text-center space-y-5">
          <div className="flex justify-center">
            <TiebreakrEmptyState variant="light" width={210} className="dark:hidden" />
            <TiebreakrEmptyState variant="dark" width={210} className="hidden dark:block" />
          </div>
          <div className="space-y-1.5 max-w-sm mx-auto">
            <h2 className="font-display text-lg font-bold text-[#1E1B2E] dark:text-[#FAF9F6]">
              No decisions yet
            </h2>
            <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed">
              Decisions you weigh are saved here on this device so you can revisit them anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewDecision}
            className="h-12 inline-flex items-center justify-center gap-2 px-6 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] rounded-2xl active:scale-[0.98] transition-all"
          >
            <IconNewDecision size={18} aria-hidden="true" />
            <span>Start a decision</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62">
          No saved decisions match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 overflow-hidden divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10">
          {filtered.map((decision) => {
            const isActive = decision.id === activeDecisionId;
            const chosenOption = decision.chosenOptionId
              ? decision.options.find((o) => o.id === decision.chosenOptionId)
              : null;

            return (
              <div
                key={decision.id}
                className={`flex items-center gap-2 pr-3 transition-colors ${
                  isActive
                    ? 'bg-[#6C4DF6]/[0.05] dark:bg-[#6C4DF6]/[0.12]'
                    : 'hover:bg-[#6C4DF6]/[0.025] dark:hover:bg-[#FAF9F6]/[0.025]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectDecision(decision.id)}
                  className="flex-1 min-w-0 p-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6C4DF6]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-sm sm:text-[15px] font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                      {decision.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#1E1B2E]/60 dark:text-[#FAF9F6]/62">
                      <span className="font-mono tabular-nums">
                        {decision.options.length} options
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeDate(decision.updatedAt)}</span>
                      {chosenOption && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#B8342A] dark:text-[#FF948A]">
                            Picked {chosenOption.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <ChevronRight
                    className="w-4 h-4 text-[#1E1B2E]/35 dark:text-[#FAF9F6]/40 shrink-0"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteDecision(decision.id)}
                  aria-label={`Delete ${decision.title}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-2xl text-[#1E1B2E]/40 hover:text-[#B8342A] dark:text-[#FAF9F6]/45 dark:hover:text-[#FF948A] transition-colors shrink-0"
                >
                  <IconDelete size={17} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiet secondary access to Tiebreakr brand assets */}
      <div className="pt-4 border-t border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10 flex items-center justify-between text-xs text-[#1E1B2E]/55 dark:text-[#FAF9F6]/55">
        <span>Tiebreakr · Stored locally on this device</span>
        <button
          type="button"
          onClick={onOpenBrandKit}
          className="min-h-[44px] px-2 -mr-2 font-semibold text-[#5235D6] dark:text-[#B8AAFF] hover:underline"
        >
          Brand kit
        </button>
      </div>
    </div>
  );
}
