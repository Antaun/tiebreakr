import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({
  open,
  title,
  subtitle,
  onClose,
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bottom-sheet-title"
    >
      <div
        className="fixed inset-0 bg-[#1E1B2E]/55 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full md:max-w-lg bg-white dark:bg-[#262238] border-t md:border border-[#1E1B2E]/12 dark:border-[#FAF9F6]/14 rounded-t-3xl md:rounded-3xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-[#1E1B2E]/20 dark:bg-[#FAF9F6]/20" aria-hidden="true" />
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-4 border-b border-[#1E1B2E]/8 dark:border-[#FAF9F6]/10 shrink-0">
          <div className="min-w-0">
            <h2
              id="bottom-sheet-title"
              className="font-display text-lg font-bold text-[#1E1B2E] dark:text-[#FAF9F6] leading-snug"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#1E1B2E]/65 dark:text-[#FAF9F6]/65 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sheet"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#1E1B2E]/60 hover:text-[#1E1B2E] dark:text-[#FAF9F6]/65 dark:hover:text-[#FAF9F6] hover:bg-[#1E1B2E]/6 dark:hover:bg-[#FAF9F6]/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
