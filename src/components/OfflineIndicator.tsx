import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+92px)] md:bottom-4 left-4 right-4 sm:right-auto z-50 max-w-md rounded-2xl bg-[#1E1B2E] dark:bg-[#FAF9F6] text-[#FAF9F6] dark:text-[#1E1B2E] px-4 py-2.5 shadow-lg border border-[#FAF9F6]/12 dark:border-[#1E1B2E]/12 flex items-center gap-2.5 text-xs font-medium"
    >
      <WifiOff className="w-4 h-4 text-[#FF6B5E] dark:text-[#B8342A] shrink-0" aria-hidden="true" />
      <span>
        You&apos;re offline — saved decisions remain available. Reconnect for new AI analyses.
      </span>
    </div>
  );
}
