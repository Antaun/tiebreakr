import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2, Minus, Plus } from 'lucide-react';
import { IconCons, IconDelete, IconPros } from '../brand/TiebreakrIcons';
import type { DecisionOption, DecisionPoint } from '../types/decision';
import type { OptionTally } from '../utils/scoring';
import { BottomSheet } from './BottomSheet';

interface ProsConsViewProps {
  options: DecisionOption[];
  tallies: OptionTally[];
  chosenOptionId: string | null;
  expandingKey: string | null;
  onSelectChosen: (optionId: string) => void;
  onTogglePoint: (optionId: string, kind: 'pros' | 'cons', pointId: string) => void;
  onUpdateWeight: (optionId: string, kind: 'pros' | 'cons', pointId: string, weight: number) => void;
  onAddCustomPoint: (
    optionId: string,
    kind: 'pros' | 'cons',
    title: string,
    detail: string,
    weight: number
  ) => void;
  onRemovePoint: (optionId: string, kind: 'pros' | 'cons', pointId: string) => void;
  onExpandWithAi: (optionId: string, kind: 'pros' | 'cons') => void;
}

interface AddPointDraft {
  optionId: string;
  optionName: string;
  kind: 'pros' | 'cons';
}

export function ProsConsView({
  options,
  tallies,
  chosenOptionId,
  expandingKey,
  onSelectChosen,
  onTogglePoint,
  onUpdateWeight,
  onAddCustomPoint,
  onRemovePoint,
  onExpandWithAi,
}: ProsConsViewProps) {
  const [mobileOptionId, setMobileOptionId] = useState<string>(options[0]?.id ?? '');
  const [addingDraft, setAddingDraft] = useState<AddPointDraft | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDetail, setDraftDetail] = useState('');
  const [draftWeight, setDraftWeight] = useState(3);

  useEffect(() => {
    if (!options.some((o) => o.id === mobileOptionId) && options[0]) {
      setMobileOptionId(options[0].id);
    }
  }, [options, mobileOptionId]);

  const openAddSheet = (option: DecisionOption, kind: 'pros' | 'cons') => {
    setAddingDraft({ optionId: option.id, optionName: option.name, kind });
    setDraftTitle('');
    setDraftDetail('');
    setDraftWeight(3);
  };

  const handleSaveCustom = (e: FormEvent) => {
    e.preventDefault();
    if (!addingDraft || !draftTitle.trim()) return;
    onAddCustomPoint(
      addingDraft.optionId,
      addingDraft.kind,
      draftTitle.trim(),
      draftDetail.trim(),
      draftWeight
    );
    setAddingDraft(null);
    setDraftTitle('');
    setDraftDetail('');
  };

  const renderPointRow = (
    optionId: string,
    kind: 'pros' | 'cons',
    point: DecisionPoint
  ) => {
    const isPro = kind === 'pros';
    return (
      <li
        key={point.id}
        className={`py-3.5 first:pt-3 last:pb-0 transition-opacity ${
          point.active ? 'opacity-100' : 'opacity-45'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {/* 44x44 hitbox aligned cleanly with the row */}
          <button
            type="button"
            role="checkbox"
            aria-checked={point.active}
            aria-label={`Include ${point.title} in score`}
            onClick={() => onTogglePoint(optionId, kind, point.id)}
            className="min-h-[44px] min-w-[44px] -ml-3 -mt-2.5 flex items-center justify-center shrink-0 rounded-xl active:scale-95 transition-transform"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                point.active
                  ? 'bg-[#6C4DF6] border-[#6C4DF6] text-white'
                  : 'border-[#1E1B2E]/25 dark:border-[#FAF9F6]/25 bg-transparent'
              }`}
            >
              {point.active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
            </span>
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <span
                className={`text-sm font-semibold leading-snug ${
                  point.active
                    ? 'text-[#1E1B2E] dark:text-[#FAF9F6]'
                    : 'line-through text-[#1E1B2E]/50 dark:text-[#FAF9F6]/50'
                }`}
              >
                {point.title}
              </span>

              {/* Lightweight unboxed inline weight control */}
              <div
                className="inline-flex items-center -mr-2.5 -mt-2 shrink-0"
                aria-label={`Importance ${point.weight} out of 5`}
              >
                <button
                  type="button"
                  disabled={!point.active || point.weight <= 1}
                  onClick={() => onUpdateWeight(optionId, kind, point.id, point.weight - 1)}
                  aria-label={`Decrease importance for ${point.title}`}
                  className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1E1B2E]/45 dark:text-[#FAF9F6]/45 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6] disabled:opacity-20 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span
                  className={`w-6 text-center text-xs font-mono font-semibold tabular-nums select-none ${
                    isPro
                      ? 'text-[#5235D6] dark:text-[#B8AAFF]'
                      : 'text-[#B8342A] dark:text-[#FF948A]'
                  }`}
                >
                  {isPro ? '+' : '−'}
                  {point.weight}
                </span>
                <button
                  type="button"
                  disabled={!point.active || point.weight >= 5}
                  onClick={() => onUpdateWeight(optionId, kind, point.id, point.weight + 1)}
                  aria-label={`Increase importance for ${point.title}`}
                  className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1E1B2E]/45 dark:text-[#FAF9F6]/45 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6] disabled:opacity-20 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {point.isCustom && (
                  <button
                    type="button"
                    onClick={() => onRemovePoint(optionId, kind, point.id)}
                    aria-label={`Remove ${point.title}`}
                    className="min-h-[40px] min-w-[36px] flex items-center justify-center rounded-lg text-[#1E1B2E]/40 hover:text-[#B8342A] dark:text-[#FAF9F6]/45 dark:hover:text-[#FF948A] transition-colors"
                  >
                    <IconDelete size={15} />
                  </button>
                )}
              </div>
            </div>

            {point.detail && (
              <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed pr-1">
                {point.detail}
              </p>
            )}
          </div>
        </div>
      </li>
    );
  };

  const renderSection = (option: DecisionOption, kind: 'pros' | 'cons') => {
    const isPro = kind === 'pros';
    const items = isPro ? option.pros : option.cons;
    const activeSum = items.filter((i) => i.active).reduce((acc, i) => acc + i.weight, 0);
    const isExpanding = expandingKey === `${option.id}:${kind}`;

    return (
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`shrink-0 ${
                isPro
                  ? 'text-[#5235D6] dark:text-[#B8AAFF]'
                  : 'text-[#B8342A] dark:text-[#FF948A]'
              }`}
              aria-hidden="true"
            >
              {isPro ? <IconPros size={16} /> : <IconCons size={16} />}
            </span>
            <h4
              className={`text-sm font-bold ${
                isPro
                  ? 'text-[#5235D6] dark:text-[#B8AAFF]'
                  : 'text-[#B8342A] dark:text-[#FF948A]'
              }`}
            >
              {isPro ? 'Pros' : 'Cons'}
            </h4>
            <span className="text-xs font-mono tabular-nums text-[#1E1B2E]/55 dark:text-[#FAF9F6]/58 whitespace-nowrap">
              {isPro ? '+' : '−'}
              {activeSum}
            </span>
          </div>

          <div className="flex items-center gap-1 -mr-2 shrink-0">
            <button
              type="button"
              onClick={() => openAddSheet(option, kind)}
              className="min-h-[44px] px-2.5 text-xs font-semibold text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6] rounded-xl transition-colors whitespace-nowrap"
            >
              + Add
            </button>
            <button
              type="button"
              disabled={isExpanding}
              onClick={() => onExpandWithAi(option.id, kind)}
              className="min-h-[44px] px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5235D6] dark:text-[#B8AAFF] hover:bg-[#6C4DF6]/10 rounded-xl disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {isExpanding ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                  <span>Adding...</span>
                </>
              ) : (
                <span>More ideas</span>
              )}
            </button>
          </div>
        </div>

        <ul className="divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10" role="list">
          {items.map((point) => renderPointRow(option.id, kind, point))}
        </ul>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Mobile option switcher */}
      <div className="xl:hidden">
        <div
          role="tablist"
          aria-label="Choose option to inspect"
          className={
            options.length === 2
              ? 'grid grid-cols-2 gap-1 p-1 bg-[#1E1B2E]/7 dark:bg-[#171424] rounded-2xl'
              : 'flex items-stretch gap-1 p-1 bg-[#1E1B2E]/7 dark:bg-[#171424] rounded-2xl overflow-x-auto'
          }
        >
          {options.map((opt) => {
            const active = opt.id === mobileOptionId;
            const tally = tallies.find((t) => t.optionId === opt.id);
            const net = tally?.netProsCons ?? 0;

            return (
              <button
                key={opt.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMobileOptionId(opt.id)}
                className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl transition-all flex flex-col items-center justify-center gap-0.5 text-center ${
                  options.length > 2 ? 'shrink-0 min-w-[130px]' : ''
                } ${
                  active
                    ? 'bg-white dark:bg-[#312B4A] text-[#1E1B2E] dark:text-[#FAF9F6] shadow-xs'
                    : 'text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6]'
                }`}
              >
                <span className="leading-tight break-words">{opt.name}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-70">
                  {net > 0 ? `+${net}` : net} net
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Option cards */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          options.length === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'
        }`}
      >
        {options.map((option) => {
          const tally = tallies.find((t) => t.optionId === option.id);
          const isChosen = chosenOptionId === option.id;
          const proSum = tally?.proWeightSum ?? 0;
          const conSum = tally?.conWeightSum ?? 0;
          const net = tally?.netProsCons ?? 0;
          const totalPts = proSum + conSum;
          const proShare = totalPts > 0 ? Math.round((proSum / totalPts) * 100) : 50;
          const isVisibleMobile = option.id === mobileOptionId;

          return (
            <section
              key={option.id}
              className={`${
                isVisibleMobile ? 'block' : 'hidden xl:block'
              } rounded-3xl bg-white dark:bg-[#262238] border transition-colors overflow-hidden ${
                isChosen
                  ? 'border-[#FF6B5E] ring-1 ring-[#FF6B5E]/35'
                  : 'border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12'
              }`}
            >
              <div className="p-5 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug break-words">
                      {option.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono tabular-nums text-[#1E1B2E]/62 dark:text-[#FAF9F6]/64">
                      <span
                        className={
                          net > 0
                            ? 'text-[#5235D6] dark:text-[#B8AAFF] font-semibold'
                            : net < 0
                            ? 'text-[#B8342A] dark:text-[#FF948A] font-semibold'
                            : ''
                        }
                      >
                        {net > 0 ? `+${net}` : net} net
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        +{proSum} pros / −{conSum} cons
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectChosen(option.id)}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 text-xs font-semibold rounded-2xl border active:scale-[0.98] transition-all whitespace-nowrap shrink-0 ${
                      isChosen
                        ? 'bg-[#FF6B5E] border-[#FF6B5E] text-[#1E1B2E]'
                        : 'bg-[#FAF9F6] dark:bg-[#1E1B2E] border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 text-[#1E1B2E] dark:text-[#FAF9F6] hover:border-[#6C4DF6]'
                    }`}
                  >
                    {isChosen && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    <span>{isChosen ? 'Picked' : 'Pick'}</span>
                  </button>
                </div>

                {/* Clean 4px balance bar (Violet pros vs Coral cons) */}
                <div
                  className="h-1.5 w-full rounded-full bg-[#FF6B5E]/30 dark:bg-[#FF6B5E]/25 overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[#6C4DF6] dark:bg-[#9A85FF] transition-[width] duration-300"
                    style={{ width: `${proShare}%` }}
                  />
                </div>

                {option.tagline && (
                  <p className="text-sm text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed">
                    {option.tagline}
                  </p>
                )}
              </div>

              <div className="divide-y divide-[#1E1B2E]/8 dark:divide-[#FAF9F6]/10">
                {renderSection(option, 'pros')}
                {renderSection(option, 'cons')}
              </div>
            </section>
          );
        })}
      </div>

      <BottomSheet
        open={addingDraft !== null}
        title={addingDraft?.kind === 'pros' ? 'Add a pro' : 'Add a con'}
        subtitle={addingDraft ? `For ${addingDraft.optionName}` : undefined}
        onClose={() => setAddingDraft(null)}
      >
        <form onSubmit={handleSaveCustom} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="custom-point-title"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Point
            </label>
            <input
              id="custom-point-title"
              type="text"
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder={
                addingDraft?.kind === 'pros'
                  ? 'e.g., Shorter daily commute'
                  : 'e.g., Higher upfront cost'
              }
              className="w-full h-12 rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="custom-point-detail"
              className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72"
            >
              Notes (optional)
            </label>
            <textarea
              id="custom-point-detail"
              rows={2}
              value={draftDetail}
              onChange={(e) => setDraftDetail(e.target.value)}
              placeholder="Why does this matter?"
              className="w-full rounded-2xl border border-[#1E1B2E]/14 dark:border-[#FAF9F6]/16 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-3 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] resize-none leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#1E1B2E]/72 dark:text-[#FAF9F6]/72">
              Importance (1–5)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setDraftWeight(w)}
                  className={`min-h-[44px] rounded-2xl font-mono text-sm font-semibold tabular-nums transition-all ${
                    draftWeight === w
                      ? 'bg-[#6C4DF6] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#1E1B2E] border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 text-[#1E1B2E] dark:text-[#FAF9F6]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!draftTitle.trim()}
            className="w-full h-12 rounded-2xl text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] disabled:opacity-40 active:scale-[0.98] transition-all"
          >
            Save {addingDraft?.kind === 'pros' ? 'pro' : 'con'}
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
