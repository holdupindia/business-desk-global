'use client';

import { useEffect, useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'bdg_pwa_prompt_dismissed_at';
const DISMISS_DAYS = 7;
const SHOW_DELAY_MS = 6000;

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Skip if already installed as standalone PWA
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    // Skip if recently dismissed
    const dismissedAt = localStorage.getItem(DISMISS_KEY);
    if (dismissedAt) {
      const daysSince = (Date.now() - Number(dismissedAt)) / (1000 * 60 * 60 * 24);
      if (daysSince < DISMISS_DAYS) return;
    }

    const ua = window.navigator.userAgent;
    const iosDevice = /iPhone|iPad|iPod/i.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);

    let timer: ReturnType<typeof setTimeout> | null = null;

    if (iosDevice && isSafari) {
      setIsIOS(true);
      timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS);
    };

    const handleAppInstalled = () => {
      setVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!visible || (!deferredPrompt && !isIOS)) return null;

  return (
    <div
      role="dialog"
      aria-label="Install Business Desk Global App"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[360px] z-50 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="bg-neutral-950 text-white border border-neutral-800 rounded-2xl shadow-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#800974] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-white">
                Install Business Desk Global
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Get instant access &amp; breaking market alerts from your home screen.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close install prompt"
            className="text-neutral-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <div className="mt-3 pt-3 border-t border-neutral-800 flex items-center gap-2 text-xs text-neutral-300">
            <span>Tap</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-neutral-800 text-white font-medium">
              <Share className="w-3.5 h-3.5 text-[#a825b4]" /> Share
            </span>
            <span>then</span>
            <span className="px-2 py-0.5 rounded bg-neutral-800 text-white font-medium">
              Add to Home Screen
            </span>
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 text-xs font-medium text-neutral-400 hover:text-white transition"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#800974] hover:bg-[#860092] text-white text-xs font-bold rounded-lg transition shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
