'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { KitchenFallback } from './kitchen-fallback';

/**
 * Monitors browser network connectivity (`online` / `offline` events + `navigator.onLine`)
 * and registers `/sw.js` so offline reloads or route changes seamlessly display the
 * CHEF-OS Offline / 404 Kitchen Fallback page.
 */
export function OfflineGuard({ children }: { children: React.ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissedOffline, setDismissedOffline] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register lightweight navigation-only offline service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Non-fatal in environments where SW is restricted
      });
    }

    const syncStatus = () => {
      const offline = !navigator.onLine;
      setIsOffline(offline);
      if (!offline) setDismissedOffline(false);
    };

    syncStatus();
    window.addEventListener('offline', syncStatus);
    window.addEventListener('online', syncStatus);

    return () => {
      window.removeEventListener('offline', syncStatus);
      window.removeEventListener('online', syncStatus);
    };
  }, []);

  const handleRetry = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }
    try {
      await fetch('/', { method: 'HEAD', cache: 'no-store' });
      setIsOffline(false);
      setDismissedOffline(false);
      return true;
    } catch {
      return false;
    }
  }, []);

  if (isOffline && !dismissedOffline) {
    return (
      <div className="fixed inset-0 z-[200] overflow-y-auto bg-[var(--bg-canvas)]">
        <KitchenFallback
          mode="offline"
          onRetry={handleRetry}
          onContinueCached={() => setDismissedOffline(true)}
        />
      </div>
    );
  }

  return (
    <>
      {isOffline && dismissedOffline && (
        <div
          role="status"
          className="sticky top-0 z-[150] flex items-center justify-center gap-3 bg-[var(--signal)] px-4 py-2 text-xs font-bold text-white shadow"
        >
          <span>Offline mode — viewing cached screen.</span>
          <button
            type="button"
            onClick={() => setDismissedOffline(false)}
            className="underline underline-offset-2 hover:opacity-90"
          >
            Show offline kitchen card
          </button>
        </div>
      )}
      {children}
    </>
  );
}

