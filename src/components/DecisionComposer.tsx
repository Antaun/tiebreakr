import { useState, type FormEvent } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import { STARTER_EXAMPLES, type StarterExample } from '../utils/storage';

interface DecisionComposerProps {
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (payload: {
    prompt: string;
    options: string[];
    context: string;
  }) => void;
}

export function DecisionComposer({
  isSubmitting,
  error,
  onSubmit,
}: DecisionComposerProps) {
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [context, setContext] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const handleApplyExample = (example: StarterExample) => {
    setPrompt(example.prompt);
    setOptions([...example.options]);
    setContext(example.context);
    setShowDetails(false);
  };

  const handleOptionChange = (index: number, value: string) => {
    setOptions((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleAddOption = () => {
    if (options.length >= 4) return;
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isSubmitting) return;
    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    onSubmit({
      prompt: prompt.trim(),
      options: cleanedOptions,
      context: context.trim(),
    });
  };

  const filledOptionCount = options.filter((o) => o.trim()).length;
  const hasExtras = filledOptionCount > 0 || context.trim().length > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <div className="max-w-2xl space-y-2.5">
        <h1 className="font-display text-[1.9rem] sm:text-[2.5rem] font-bold tracking-[-0.03em] text-[#1E1B2E] dark:text-[#FAF9F6] leading-[1.12]">
          What are you stuck on?
        </h1>
        <p className="text-[15px] text-[#1E1B2E]/68 dark:text-[#FAF9F6]/70 leading-relaxed">
          Describe your choice in plain language. Tiebreakr weighs the pros and cons, scores the trade-offs, and maps the risks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Single focused composer card */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white dark:bg-[#262238] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 rounded-3xl overflow-hidden"
        >
          <div className="p-5 sm:p-6">
            <label htmlFor="decision-prompt" className="sr-only">
              What decision are you trying to make?
            </label>
            <textarea
              id="decision-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Should I accept the startup offer or stay at my current job?"
              disabled={isSubmitting}
              className="w-full bg-transparent text-base sm:text-[17px] text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/38 dark:placeholder:text-[#FAF9F6]/38 focus:outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Progressive disclosure for optional options & constraints */}
          <div className="border-t border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10 px-5 sm:px-6 py-2">
            <button
              type="button"
              onClick={() => setShowDetails((prev) => !prev)}
              aria-expanded={showDetails}
              className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left text-xs font-semibold text-[#1E1B2E]/68 dark:text-[#FAF9F6]/68 hover:text-[#1E1B2E] dark:hover:text-[#FAF9F6] transition-colors"
            >
              <span>
                {hasExtras
                  ? `Options & constraints added${filledOptionCount > 0 ? ` (${filledOptionCount} options)` : ''}`
                  : 'Add specific options or priorities (optional)'}
              </span>
              <ChevronDown
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  showDetails ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {showDetails && (
              <div className="pt-2 pb-4 space-y-5">
                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62">
                    Options to compare
                  </span>
                  {options.map((opt, idx) => (
                    <div key={idx} className="relative flex items-center">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                        disabled={isSubmitting}
                        className="w-full min-h-[44px] rounded-2xl border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-2.5 pr-11 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] transition-colors"
                      />
                      {options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          aria-label={`Remove option ${idx + 1}`}
                          className="absolute right-0.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1E1B2E]/45 hover:text-[#1E1B2E] dark:text-[#FAF9F6]/50 dark:hover:text-[#FAF9F6]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}

                  {options.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddOption}
                      disabled={isSubmitting}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-2 -ml-2 text-xs font-semibold text-[#5235D6] dark:text-[#B8AAFF] hover:bg-[#6C4DF6]/10 rounded-xl transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add another option</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="decision-context"
                    className="block text-xs font-semibold text-[#1E1B2E]/62 dark:text-[#FAF9F6]/62"
                  >
                    What matters most?
                  </label>
                  <input
                    id="decision-context"
                    type="text"
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="e.g., 2-year horizon, $35k budget, low stress"
                    disabled={isSubmitting}
                    className="w-full min-h-[44px] rounded-2xl border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 bg-[#FAF9F6] dark:bg-[#1E1B2E] px-4 py-2.5 text-sm text-[#1E1B2E] dark:text-[#FAF9F6] placeholder:text-[#1E1B2E]/40 dark:placeholder:text-[#FAF9F6]/40 focus:outline-none focus:border-[#6C4DF6] transition-colors"
                  />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="border-t border-[#FF6B5E]/25 px-5 sm:px-6 py-4 bg-[#FF6B5E]/10 text-sm text-[#9A271E] dark:text-[#FFB3AC] leading-relaxed"
            >
              {error}
            </div>
          )}

          <div className="p-5 sm:p-6 pt-3 sm:pt-4">
            <button
              type="submit"
              disabled={!prompt.trim() || isSubmitting}
              className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] disabled:bg-[#1E1B2E]/10 dark:disabled:bg-[#FAF9F6]/10 disabled:text-[#1E1B2E]/40 dark:disabled:text-[#FAF9F6]/40 rounded-2xl active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4DF6] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#262238]"
            >
              <span>{isSubmitting ? 'Weighing options...' : 'Break the tie'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Quiet, scannable example list — separated by hairline dividers, zero card clutter */}
        <section className="lg:col-span-5 space-y-2">
          <h2 className="text-xs font-semibold text-[#1E1B2E]/58 dark:text-[#FAF9F6]/60 px-1">
            Or try an example
          </h2>

          <div className="divide-y divide-[#1E1B2E]/10 dark:divide-[#FAF9F6]/12 border-t border-b border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12">
            {STARTER_EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                onClick={() => handleApplyExample(example)}
                className="w-full py-4 px-1 text-left flex items-center justify-between gap-4 hover:text-[#5235D6] dark:hover:text-[#B8AAFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C4DF6] rounded-lg"
              >
                <span className="text-sm font-medium text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug">
                  {example.prompt}
                </span>
                <ChevronRight
                  className="w-4 h-4 text-[#1E1B2E]/35 dark:text-[#FAF9F6]/40 shrink-0"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
