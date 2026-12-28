import { useState } from 'react';
import { Download, PlusSquare, Share } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install Tiebreakr app"
        className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] active:scale-[0.98] rounded-2xl transition-all whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install Tiebreakr on iPhone or iPad"
          className="min-h-[44px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] active:scale-[0.98] rounded-2xl transition-all whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Install</span>
        </button>

        <BottomSheet
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install Tiebreakr"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-[#1E1B2E] border border-[#1E1B2E]/10 dark:border-[#FAF9F6]/12 p-3.5">
              <img
                src="/icons/apple-touch-icon.png"
                alt="Tiebreakr app icon"
                width={48}
                height={48}
                className="w-12 h-12 rounded-[11px] shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[#1E1B2E] dark:text-[#FAF9F6]">
                  Tiebreakr
                </p>
                <p className="text-xs text-[#1E1B2E]/65 dark:text-[#FAF9F6]/65">
                  Add to your Home Screen for full-screen access and offline history.
                </p>
              </div>
            </div>

            <ol className="space-y-3 text-sm text-[#1E1B2E]/85 dark:text-[#FAF9F6]/85">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C4DF6]/12 dark:bg-[#6C4DF6]/25 text-[#5235D6] dark:text-[#B8AAFF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span className="leading-relaxed">
                  Tap the <strong className="font-semibold text-[#1E1B2E] dark:text-[#FAF9F6]">Share</strong>{' '}
                  <Share className="inline w-3.5 h-3.5 -mt-0.5 text-[#5235D6] dark:text-[#B8AAFF]" aria-hidden="true" />{' '}
                  button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C4DF6]/12 dark:bg-[#6C4DF6]/25 text-[#5235D6] dark:text-[#B8AAFF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="leading-relaxed">
                  Scroll down and tap <strong className="font-semibold text-[#1E1B2E] dark:text-[#FAF9F6]">Add to Home Screen</strong>{' '}
                  <PlusSquare className="inline w-3.5 h-3.5 -mt-0.5 text-[#5235D6] dark:text-[#B8AAFF]" aria-hidden="true" />.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#6C4DF6]/12 dark:bg-[#6C4DF6]/25 text-[#5235D6] dark:text-[#B8AAFF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span className="leading-relaxed">
                  Tap <strong className="font-semibold text-[#1E1B2E] dark:text-[#FAF9F6]">Add</strong> in the top-right corner.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full h-11 rounded-2xl text-sm font-semibold text-white bg-[#6C4DF6] hover:bg-[#5B3CE8] active:scale-[0.98] transition-all"
            >
              Got it
            </button>
          </div>
        </BottomSheet>
      </>
    );
  }

  return null;
}
