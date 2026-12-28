import { useEffect, useState, type JSX } from 'react';
import { Check, ChevronLeft, Moon, Sun } from 'lucide-react';
import { TiebreakrLogoHorizontal } from './brand/TiebreakrBrand';
import { TiebreakrEmptyState } from './brand/TiebreakrEmptyState';
import {
  IconComparisonTable,
  IconHistory,
  IconNewDecision,
  IconShare,
  type TiebreakrIconProps,
} from './brand/TiebreakrIcons';
import { AnalysisSkeleton } from './components/AnalysisSkeleton';
import { BrandSystemPreview } from './components/BrandSystemPreview';
import { DecisionComposer } from './components/DecisionComposer';
import { DecisionWorkspace } from './components/DecisionWorkspace';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SavedView } from './components/SavedView';
import {
  analyzeDecisionApi,
  evaluateCriterionApi,
  expandPointsApi,
} from './services/api';
import type {
  AnalysisView,
  DecisionRecord,
  ImpactLevel,
  RatingLabel,
  SwotMatrix,
} from './types/decision';
import { formatDecisionAsMarkdown } from './utils/scoring';
import {
  loadDecisions,
  loadTheme,
  saveDecisions,
  saveTheme,
  type ThemeMode,
} from './utils/storage';

const RATING_LABELS: RatingLabel[] = ['Weak', 'Fair', 'Moderate', 'Strong', 'Standout'];

type AppTab = 'new' | 'workspace' | 'history';

export default function App() {
  const [showBrandPreview, setShowBrandPreview] = useState(false);
  const [decisions, setDecisions] = useState<DecisionRecord[]>(() => loadDecisions());
  const [activeDecisionId, setActiveDecisionId] = useState<string | null>(() => {
    const initial = loadDecisions();
    return initial[0]?.id ?? null;
  });
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const initial = loadDecisions();
    return initial.length > 0 ? 'workspace' : 'new';
  });
  const [analysisView, setAnalysisView] = useState<AnalysisView>('pros-cons');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);

  const [isRefining, setIsRefining] = useState(false);
  const [expandingKey, setExpandingKey] = useState<string | null>(null);
  const [isEvaluatingCriterion, setIsEvaluatingCriterion] = useState(false);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    saveDecisions(decisions);
  }, [decisions]);

  useEffect(() => {
    saveTheme(theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const activeDecision =
    decisions.find((d) => d.id === activeDecisionId) ?? decisions[0] ?? null;

  const updateActiveDecision = (updater: (record: DecisionRecord) => DecisionRecord) => {
    if (!activeDecision) return;
    const targetId = activeDecision.id;
    setDecisions((prev) =>
      prev.map((item) =>
        item.id === targetId
          ? { ...updater(item), updatedAt: new Date().toISOString() }
          : item
      )
    );
  };

  const handleAnalyzeNew = async (payload: {
    prompt: string;
    options: string[];
    context: string;
  }) => {
    setComposerError(null);
    setWorkspaceError(null);
    setPendingPrompt(payload.prompt);
    setIsAnalyzing(true);

    try {
      const result = await analyzeDecisionApi({
        prompt: payload.prompt,
        options: payload.options.length > 0 ? payload.options : undefined,
        context: payload.context || undefined,
      });

      const now = new Date().toISOString();
      const newRecord: DecisionRecord = {
        id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        prompt: payload.prompt,
        context: payload.context,
        title: result.title,
        summary: result.summary,
        keyTension: result.keyTension,
        options: result.options,
        comparisonCriteria: result.comparisonCriteria,
        guidance: result.guidance,
        refinementHistory: [],
        chosenOptionId: null,
        createdAt: now,
        updatedAt: now,
      };

      setDecisions((prev) => [newRecord, ...prev]);
      setActiveDecisionId(newRecord.id);
      setAnalysisView('pros-cons');
      setActiveTab('workspace');
    } catch (err) {
      setComposerError(
        err instanceof Error ? err.message : 'Unable to analyze this decision right now.'
      );
      setActiveTab('new');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRefine = async (refinementPrompt: string) => {
    if (!activeDecision) return;
    setWorkspaceError(null);
    setIsRefining(true);

    try {
      const result = await analyzeDecisionApi({
        prompt: activeDecision.prompt,
        options: activeDecision.options.map((o) => o.name),
        context: activeDecision.context,
        refinement: refinementPrompt,
        previousDecision: {
          title: activeDecision.title,
          prompt: activeDecision.prompt,
          context: activeDecision.context,
          options: activeDecision.options.map((o) => ({ id: o.id, name: o.name })),
        },
      });

      updateActiveDecision((prev) => ({
        ...prev,
        title: result.title,
        summary: result.summary,
        keyTension: result.keyTension,
        options: result.options,
        comparisonCriteria: result.comparisonCriteria,
        guidance: result.guidance,
        refinementHistory: [...prev.refinementHistory, refinementPrompt],
      }));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Could not re-evaluate with that constraint.'
      );
    } finally {
      setIsRefining(false);
    }
  };

  const handleSelectChosen = (optionId: string) => {
    updateActiveDecision((prev) => ({
      ...prev,
      chosenOptionId: prev.chosenOptionId === optionId ? null : optionId,
    }));
  };

  const handleTogglePoint = (optionId: string, kind: 'pros' | 'cons', pointId: string) => {
    updateActiveDecision((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id !== optionId
          ? opt
          : {
              ...opt,
              [kind]: opt[kind].map((pt) =>
                pt.id === pointId ? { ...pt, active: !pt.active } : pt
              ),
            }
      ),
    }));
  };

  const handleUpdatePointWeight = (
    optionId: string,
    kind: 'pros' | 'cons',
    pointId: string,
    weight: number
  ) => {
    const safeWeight = Math.max(1, Math.min(5, weight));
    updateActiveDecision((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id !== optionId
          ? opt
          : {
              ...opt,
              [kind]: opt[kind].map((pt) =>
                pt.id === pointId ? { ...pt, weight: safeWeight } : pt
              ),
            }
      ),
    }));
  };

  const handleAddCustomPoint = (
    optionId: string,
    kind: 'pros' | 'cons',
    title: string,
    detail: string,
    weight: number
  ) => {
    updateActiveDecision((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id !== optionId
          ? opt
          : {
              ...opt,
              [kind]: [
                ...opt[kind],
                {
                  id: `custom-${kind}-${Date.now()}`,
                  title,
                  detail,
                  weight,
                  active: true,
                  isCustom: true,
                },
              ],
            }
      ),
    }));
  };

  const handleRemovePoint = (optionId: string, kind: 'pros' | 'cons', pointId: string) => {
    updateActiveDecision((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id !== optionId
          ? opt
          : {
              ...opt,
              [kind]: opt[kind].filter((pt) => pt.id !== pointId),
            }
      ),
    }));
  };

  const handleExpandWithAi = async (optionId: string, kind: 'pros' | 'cons') => {
    if (!activeDecision) return;
    const targetOption = activeDecision.options.find((o) => o.id === optionId);
    if (!targetOption) return;

    setWorkspaceError(null);
    const key = `${optionId}:${kind}`;
    setExpandingKey(key);

    try {
      const newPoints = await expandPointsApi({
        decisionTitle: activeDecision.title,
        context: activeDecision.context,
        optionName: targetOption.name,
        otherOptionNames: activeDecision.options
          .filter((o) => o.id !== optionId)
          .map((o) => o.name),
        kind,
        existingTitles: targetOption[kind].map((p) => p.title),
      });

      updateActiveDecision((prev) => ({
        ...prev,
        options: prev.options.map((opt) =>
          opt.id !== optionId ? opt : { ...opt, [kind]: [...opt[kind], ...newPoints] }
        ),
      }));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Unable to generate additional points.'
      );
    } finally {
      setExpandingKey(null);
    }
  };

  const handleUpdateCriterionWeight = (criterionId: string, weight: number) => {
    const safeWeight = Math.max(1, Math.min(5, weight));
    updateActiveDecision((prev) => ({
      ...prev,
      comparisonCriteria: prev.comparisonCriteria.map((c) =>
        c.id === criterionId ? { ...c, weight: safeWeight } : c
      ),
    }));
  };

  const handleUpdateCellRating = (criterionId: string, optionId: string, rating: number) => {
    const safeRating = Math.max(1, Math.min(5, rating));
    const label = RATING_LABELS[safeRating - 1];
    updateActiveDecision((prev) => ({
      ...prev,
      comparisonCriteria: prev.comparisonCriteria.map((c) =>
        c.id !== criterionId
          ? c
          : {
              ...c,
              evaluations: c.evaluations.map((ev) =>
                ev.optionId === optionId ? { ...ev, rating: safeRating, label } : ev
              ),
            }
      ),
    }));
  };

  const handleRemoveCriterion = (criterionId: string) => {
    updateActiveDecision((prev) => ({
      ...prev,
      comparisonCriteria: prev.comparisonCriteria.filter((c) => c.id !== criterionId),
    }));
  };

  const handleAddCriterionWithAi = async (name: string, description: string) => {
    if (!activeDecision) return;
    setWorkspaceError(null);
    setIsEvaluatingCriterion(true);

    try {
      const criterion = await evaluateCriterionApi({
        decisionTitle: activeDecision.title,
        context: activeDecision.context,
        criterionName: name,
        criterionDescription: description || undefined,
        options: activeDecision.options.map((o) => ({
          id: o.id,
          name: o.name,
          tagline: o.tagline,
        })),
      });

      updateActiveDecision((prev) => ({
        ...prev,
        comparisonCriteria: [...prev.comparisonCriteria, criterion],
      }));
    } catch (err) {
      setWorkspaceError(
        err instanceof Error ? err.message : 'Failed to score the custom criterion.'
      );
    } finally {
      setIsEvaluatingCriterion(false);
    }
  };

  const handleAddSwotItem = (
    optionId: string,
    quadrant: keyof SwotMatrix,
    point: string,
    detail: string,
    impact: ImpactLevel
  ) => {
    updateActiveDecision((prev) => ({
      ...prev,
      options: prev.options.map((opt) =>
        opt.id !== optionId
          ? opt
          : {
              ...opt,
              swot: {
                ...opt.swot,
                [quadrant]: [
                  ...opt.swot[quadrant],
                  {
                    id: `swot-custom-${Date.now()}`,
                    point,
                    detail,
                    impact,
                  },
                ],
              },
            }
      ),
    }));
  };

  const handleDeleteDecision = (id: string) => {
    setDecisions((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (activeDecisionId === id) {
        setActiveDecisionId(next[0]?.id ?? null);
        if (next.length === 0 && activeTab === 'workspace') {
          setActiveTab('new');
        }
      }
      return next;
    });
  };

  const handleCopyBrief = async () => {
    if (!activeDecision) return;
    try {
      const markdown = formatDecisionAsMarkdown(activeDecision);
      await navigator.clipboard.writeText(markdown);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      setWorkspaceError('Could not copy to clipboard in this browser context.');
    }
  };

  const handleOpenDecision = (id: string) => {
    setWorkspaceError(null);
    setActiveDecisionId(id);
    setActiveTab('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabSelect = (tab: AppTab) => {
    setComposerError(null);
    setWorkspaceError(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const NAV_ITEMS: Array<{
    id: AppTab;
    label: string;
    icon: (props: TiebreakrIconProps) => JSX.Element;
  }> = [
    { id: 'new', label: 'New', icon: IconNewDecision },
    { id: 'workspace', label: 'Compare', icon: IconComparisonTable },
    { id: 'history', label: 'History', icon: IconHistory },
  ];

  const showMobileBack = activeTab === 'workspace' && Boolean(activeDecision) && !isAnalyzing;
  const activeTabIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab)
  );

  if (showBrandPreview) {
    return <BrandSystemPreview onOpenApp={() => setShowBrandPreview(false)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#1E1B2E] text-[#1E1B2E] dark:text-[#FAF9F6]">
      {/* Calm 3-Zone Top App Bar */}
      <header className="sticky top-0 z-30 h-[52px] md:h-14 backdrop-blur-xl bg-[#FAF9F6]/88 dark:bg-[#1E1B2E]/88 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand / Mobile Back */}
          <div className="flex items-center min-w-0 shrink-0">
            {showMobileBack && (
              <button
                type="button"
                onClick={() => handleTabSelect('history')}
                aria-label="Back to history"
                className="md:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#1E1B2E]/80 dark:text-[#FAF9F6]/80 hover:bg-[#1E1B2E]/6 dark:hover:bg-[#FAF9F6]/10 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleTabSelect('new')}
              aria-label="Tiebreakr home"
              className={`${
                showMobileBack ? 'hidden md:inline-flex' : 'inline-flex'
              } items-center min-h-[44px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4DF6] rounded-lg`}
            >
              <TiebreakrLogoHorizontal
                variant={theme === 'dark' ? 'dark' : 'light'}
                height={28}
                className="shrink-0"
              />
            </button>
          </div>

          {/* Zone 2: Mobile title or Desktop 3-link nav */}
          <div className="flex-1 min-w-0 h-full flex items-center justify-center">
            {showMobileBack && activeDecision && (
              <span className="md:hidden text-sm font-semibold text-[#1E1B2E] dark:text-[#FAF9F6] truncate px-1">
                {activeDecision.title}
              </span>
            )}

            <nav
              aria-label="Main navigation"
              className="hidden md:flex items-center h-full gap-8"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabSelect(item.id)}
                    className={`h-full inline-flex items-center text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                      isActive
                        ? 'text-[#1E1B2E] dark:text-[#FAF9F6] border-[#6C4DF6]'
                        : 'text-[#1E1B2E]/55 dark:text-[#FAF9F6]/58 border-transparent hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Zone 3: Minimal contextual actions */}
          <div className="flex items-center gap-1 shrink-0">
            {activeTab === 'workspace' && activeDecision && !isAnalyzing && (
              <button
                type="button"
                onClick={handleCopyBrief}
                aria-label="Copy decision summary"
                className="min-h-[44px] min-w-[44px] md:px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1E1B2E]/80 dark:text-[#FAF9F6]/85 hover:bg-[#1E1B2E]/6 dark:hover:bg-[#FAF9F6]/10 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                {copiedBrief ? (
                  <>
                    <Check
                      className="w-4 h-4 text-[#5235D6] dark:text-[#B8AAFF]"
                      aria-hidden="true"
                    />
                    <span className="hidden md:inline">Copied</span>
                  </>
                ) : (
                  <>
                    <IconShare size={17} aria-hidden="true" />
                    <span className="hidden md:inline">Share</span>
                  </>
                )}
              </button>
            )}

            <PWAInstallButton />

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#1E1B2E]/70 dark:text-[#FAF9F6]/75 hover:bg-[#1E1B2E]/6 dark:hover:bg-[#FAF9F6]/10 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable App Viewport */}
      <main className="flex-1 pb-28 md:pb-14">
        {isAnalyzing ? (
          <AnalysisSkeleton view="pros-cons" promptPreview={pendingPrompt} />
        ) : activeTab === 'new' ? (
          <DecisionComposer
            isSubmitting={isAnalyzing}
            error={composerError}
            onSubmit={handleAnalyzeNew}
          />
        ) : activeTab === 'history' ? (
          <SavedView
            decisions={decisions}
            activeDecisionId={activeDecision?.id ?? null}
            onSelectDecision={handleOpenDecision}
            onDeleteDecision={handleDeleteDecision}
            onNewDecision={() => handleTabSelect('new')}
            onOpenBrandKit={() => setShowBrandPreview(true)}
          />
        ) : activeDecision ? (
          <DecisionWorkspace
            decision={activeDecision}
            activeView={analysisView}
            isRefining={isRefining}
            expandingKey={expandingKey}
            isEvaluatingCriterion={isEvaluatingCriterion}
            actionError={workspaceError}
            onDismissError={() => setWorkspaceError(null)}
            onChangeView={setAnalysisView}
            onSelectChosen={handleSelectChosen}
            onTogglePoint={handleTogglePoint}
            onUpdatePointWeight={handleUpdatePointWeight}
            onAddCustomPoint={handleAddCustomPoint}
            onRemovePoint={handleRemovePoint}
            onExpandWithAi={handleExpandWithAi}
            onUpdateCriterionWeight={handleUpdateCriterionWeight}
            onUpdateCellRating={handleUpdateCellRating}
            onRemoveCriterion={handleRemoveCriterion}
            onAddCriterionWithAi={handleAddCriterionWithAi}
            onAddSwotItem={handleAddSwotItem}
            onRefineWithAi={handleRefine}
          />
        ) : (
          <div className="max-w-md mx-auto px-4 sm:px-6 py-16 text-center space-y-6">
            <div className="flex justify-center">
              <TiebreakrEmptyState variant="light" width={200} className="dark:hidden" />
              <TiebreakrEmptyState variant="dark" width={200} className="hidden dark:block" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-bold text-[#1E1B2E] dark:text-[#FAF9F6]">
                No decision open yet
              </h2>
              <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/68 leading-relaxed">
                Start with a question you&apos;re weighing to see pros and cons, a side-by-side table, and SWOT.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleTabSelect('new')}
              className="h-12 px-6 rounded-2xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] active:scale-[0.98] transition-all"
            >
              <IconNewDecision size={18} aria-hidden="true" />
              <span>Start a decision</span>
            </button>
          </div>
        )}
      </main>

      {/* Airy 3-Tab Liquid-Glass Floating Pill Navigation (Mobile < md) */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 pointer-events-none px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] flex justify-center"
      >
        <div
          className="pointer-events-auto relative w-full max-w-[300px] rounded-full p-1.5 backdrop-blur-2xl backdrop-saturate-[180%] bg-white/64 dark:bg-[#262238]/66 border border-white/80 dark:border-white/18 shadow-[0_14px_38px_-6px_rgba(30,27,46,0.2),0_2px_10px_rgba(30,27,46,0.08),inset_0_1px_0_rgba(255,255,255,0.92),inset_0_-1px_0_rgba(30,27,46,0.06)] dark:shadow-[0_16px_42px_-6px_rgba(0,0,0,0.6),0_2px_12px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.24),inset_0_-1px_0_rgba(0,0,0,0.35)] before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-b before:from-white/75 before:via-white/15 before:to-transparent dark:before:from-white/16 dark:before:via-white/4 dark:before:to-transparent"
        >
          <div className="relative grid grid-cols-3 items-center">
            {/* Sliding Liquid-Glass Active Lens */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-1/3 p-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
            >
              <div className="w-full h-full rounded-full bg-white/88 dark:bg-white/15 border border-white/95 dark:border-white/22 shadow-[0_2px_10px_rgba(108,77,246,0.15),inset_0_1px_0_rgba(255,255,255,1)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.26)]" />
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative z-10 flex flex-col items-center justify-center h-[52px] rounded-full px-2 transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4DF6] ${
                    isActive
                      ? 'text-[#5235D6] dark:text-[#C4B8FF]'
                      : 'text-[#1E1B2E]/65 dark:text-[#FAF9F6]/68 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
                  }`}
                >
                  <Icon
                    size={20}
                    strokeWidth={isActive ? 2.15 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="mt-1 text-[11px] font-semibold tracking-tight leading-none whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
