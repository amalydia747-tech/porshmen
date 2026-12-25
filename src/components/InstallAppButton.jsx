import React, { useEffect, useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X, Check } from 'lucide-react';

/**
 * Dual-PWA Install Button for both:
 *  - mode="store": installs Porshmens Perfume (/) with obsidian & gold PP icon
 *  - mode="admin": installs ONLY Porshmens Studio (/admin) with white & gold Studio icon
 */
export default function InstallAppButton({
  mode = 'store',
  variant = 'pill', // 'pill' | 'sidebar' | 'banner'
  className = '',
}) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  const isAdmin = mode === 'admin';
  const appName = isAdmin ? 'Porshmens Studio (Admin)' : 'Porshmens Perfume';
  const iconSrc = isAdmin ? '/icons/admin-icon-192.png' : '/icons/store-icon-192.png';

  const isIos =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent || '');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true;
    setIsStandalone(Boolean(checkStandalone));

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Hide cleanly when already launched as an installed standalone app
  if (isStandalone && !installedNow) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setInstalledNow(true);
          setDeferredPrompt(null);
        }
      } catch {}
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {installedNow ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] text-white px-3 py-1.5 text-[11px] font-bold">
          <Check className="w-3.5 h-3.5" />
          App Installed
        </span>
      ) : variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center justify-between cursor-pointer bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60 hover:brightness-110 transition-all ${className}`}
        >
          <span className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#D4AF37]" />
            Install Admin App
          </span>
          <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11.5px] font-bold cursor-pointer transition-all ${
            isAdmin
              ? 'bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60'
              : 'bg-[#E83E8C] hover:bg-[#D12A76] text-white shadow-[0_8px_20px_rgba(232,62,140,0.25)]'
          } ${className}`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isAdmin ? 'Install Admin App' : 'Install App'}</span>
        </button>
      )}

      {/* Clean iOS Safari / Manual Browser Install Guide Modal */}
      {showGuide && (
        <div
          onClick={() => setShowGuide(false)}
          className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-white text-[#111114] border border-[#D4AF37]/50 p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={iconSrc}
                  alt={appName}
                  className="w-12 h-12 rounded-2xl border border-black/10 shadow-md"
                />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B88B24]">
                    {isAdmin ? 'Admin-Only App' : 'Standalone Store App'}
                  </p>
                  <h3 className="font-royal text-lg font-bold leading-tight">{appName}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="space-y-3 text-xs text-black/80">
                <li className="flex items-start gap-2.5 rounded-2xl bg-[#F8F8FA] p-3">
                  <span className="w-6 h-6 rounded-full bg-[#111114] text-[#F6E2A5] font-bold flex items-center justify-center flex-shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon <Share className="w-3.5 h-3.5 inline text-[#B88B24]" /> at the bottom of Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl bg-[#F8F8FA] p-3">
                  <span className="w-6 h-6 rounded-full bg-[#111114] text-[#F6E2A5] font-bold flex items-center justify-center flex-shrink-0">
                    2
                  </span>
                  <span>
                    Scroll and tap <strong>Add to Home Screen</strong> <PlusSquare className="w-3.5 h-3.5 inline text-[#B88B24]" />, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-xs text-black/80">
                <li className="flex items-start gap-2.5 rounded-2xl bg-[#F8F8FA] p-3">
                  <span className="w-6 h-6 rounded-full bg-[#111114] text-[#F6E2A5] font-bold flex items-center justify-center flex-shrink-0">
                    1
                  </span>
                  <span>
                    Open your browser menu (<strong>⋮</strong> in Chrome/Edge) or look for the <strong>Install</strong> icon in the address bar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-2xl bg-[#F8F8FA] p-3">
                  <span className="w-6 h-6 rounded-full bg-[#111114] text-[#F6E2A5] font-bold flex items-center justify-center flex-shrink-0">
                    2
                  </span>
                  <span>
                    Tap <strong>Install app</strong> / <strong>Add to Home screen</strong> to launch{' '}
                    <strong>{isAdmin ? 'only Porshmens Studio (/admin)' : 'Porshmens Perfume'}</strong> full-screen.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-full bg-[#111114] text-[#F6E2A5] py-3 text-xs font-bold cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
