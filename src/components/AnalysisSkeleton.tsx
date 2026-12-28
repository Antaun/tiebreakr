import { TiebreakrLoader } from '../brand/TiebreakrLoader';
import type { AnalysisView } from '../types/decision';

interface AnalysisSkeletonProps {
  view: AnalysisView;
  promptPreview: string;
}

export function AnalysisSkeleton({ view, promptPreview }: AnalysisSkeletonProps) {
  return (
    <div
      className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex items-center gap-4">
        <div className="shrink-0">
          <TiebreakrLoader size={52} variant="light" className="dark:hidden" />
          <TiebreakrLoader size={52} variant="dark" className="hidden dark:block" />
        </div>
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="text-xs font-semibold text-[#5235D6] dark:text-[#B8AAFF]">
            Weighing your options...
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1E1B2E] dark:text-[#FAF9F6] max-w-3xl leading-snug">
            {promptPreview}
          </h1>
        </div>
      </div>

      <div className="h-px bg-[#1E1B2E]/8 dark:bg-[#FAF9F6]/10" />

      {view === 'comparison' ? (
        <div className="space-y-4">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="p-5 rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 space-y-3"
            >
              <div className="h-4 w-36 rounded-full bg-[#1E1B2E]/10 dark:bg-[#FAF9F6]/12 animate-pulse" />
              <div className="h-10 rounded-2xl bg-[#1E1B2E]/6 dark:bg-[#FAF9F6]/8 animate-pulse" />
              <div className="h-10 rounded-2xl bg-[#1E1B2E]/6 dark:bg-[#FAF9F6]/8 animate-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {[0, 1].map((col) => (
            <div
              key={col}
              className="rounded-3xl bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 p-5 space-y-4"
            >
              <div className="h-6 w-40 rounded-full bg-[#1E1B2E]/10 dark:bg-[#FAF9F6]/12 animate-pulse" />
              <div className="h-1.5 w-full rounded-full bg-[#1E1B2E]/8 dark:bg-[#FAF9F6]/10 animate-pulse" />
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="space-y-2 pt-3 border-t border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10"
                >
                  <div className="h-4 w-48 rounded-full bg-[#1E1B2E]/10 dark:bg-[#FAF9F6]/12 animate-pulse" />
                  <div className="h-3 w-full rounded-full bg-[#1E1B2E]/6 dark:bg-[#FAF9F6]/8 animate-pulse" />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
