import React, { useEffect, useState } from 'react';
import { Cookie, X, Check, Shield } from 'lucide-react';

const CONSENT_KEY = 'porshmens_cookie_consent_v1';

export default function CookieConsentBanner({ forceOpen = false, onCloseForce, onNavigate }) {
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [prefs, setPrefs] = useState({
    essential: true,
    preferences: true,
    analytics: true,
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setPrefs({ essential: true, preferences: Boolean(parsed.preferences), analytics: Boolean(parsed.analytics) });
      } else {
        const t = setTimeout(() => setVisible(true), 1800);
        return () => clearTimeout(t);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      setCustomize(true);
    }
  }, [forceOpen]);

  const saveChoice = (nextPrefs) => {
    try {
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ ...nextPrefs, essential: true, updatedAt: new Date().toISOString() })
      );
    } catch {}
    setPrefs({ ...nextPrefs, essential: true });
    setVisible(false);
    setCustomize(false);
    onCloseForce?.();
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-md z-[90]">
      <div className="rounded-3xl bg-white text-[#1F1218] border-2 border-neutral-200 border-t-4 border-t-[#E83E8C] p-5 shadow-[0_20px_50px_rgba(232,62,140,0.22)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-neutral-50 border border-neutral-200 text-[#E83E8C] flex items-center justify-center flex-shrink-0">
              <Cookie className="w-4 h-4" />
            </div>
            <div>
              <p className="font-royal text-sm font-bold text-[#1F1218]">Cookies &amp; Privacy</p>
              <p className="text-[10.5px] text-[#64505A]">Porshmens Perfume · Kumasi, Ghana</p>
            </div>
          </div>
          <button
            onClick={() => {
              setVisible(false);
              onCloseForce?.();
            }}
            aria-label="Close cookie banner"
            className="text-[#64505A] hover:text-[#EF232A] cursor-pointer p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#64505A] leading-relaxed">
          We use essential cookies to keep your shopping bag, currency (GHS/USD/GBP), and Paystack
          checkout working smoothly. Read our{' '}
          <button
            onClick={() => {
              setVisible(false);
              onCloseForce?.();
              onNavigate?.('/privacy');
            }}
            className="text-[#B81D65] underline underline-offset-2 cursor-pointer font-bold"
          >
            Privacy Policy
          </button>
          .
        </p>

        {customize && (
          <div className="space-y-2 pt-1">
            <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#1F1218] flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#E83E8C]" />
                  Needed to Shop
                </p>
                <p className="text-[10.5px] text-[#64505A]">Keeps your bag &amp; checkout working (always on)</p>
              </div>
              <span className="rounded-full bg-[#E83E8C] text-white px-2.5 py-0.5 text-[10px] font-bold">
                Required
              </span>
            </div>

            <label className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-[#1F1218]">Saved Choices</p>
                <p className="text-[10.5px] text-[#64505A]">Remembers your currency &amp; sound setting</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.preferences}
                onChange={(e) => setPrefs((p) => ({ ...p, preferences: e.target.checked }))}
                className="accent-[#E83E8C] w-4 h-4"
              />
            </label>

            <label className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-[#1F1218]">Popular Items</p>
                <p className="text-[10.5px] text-[#64505A]">Helps us stock scents customers love most</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                className="accent-[#E83E8C] w-4 h-4"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {!customize ? (
            <>
              <button
                onClick={() => saveChoice({ essential: true, preferences: true, analytics: true })}
                className="flex-1 rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Accept All
              </button>
              <button
                onClick={() => saveChoice({ essential: true, preferences: false, analytics: false })}
                className="rounded-full border border-neutral-200 bg-neutral-50 hover:border-[#E83E8C] text-[#B81D65] py-2.5 px-3.5 text-xs font-bold cursor-pointer"
              >
                Essential Only
              </button>
              <button
                onClick={() => setCustomize(true)}
                className="w-full text-center text-[11px] font-semibold text-[#B81D65] hover:underline pt-0.5 cursor-pointer"
              >
                Customize Cookie Settings
              </button>
            </>
          ) : (
            <button
              onClick={() => saveChoice(prefs)}
              className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-2.5 px-4 text-xs font-bold cursor-pointer"
            >
              Save My Preferences
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
