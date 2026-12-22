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
      <div className="rounded-3xl bg-[#0B0B0E]/96 backdrop-blur-xl text-white border border-[#D4AF37]/45 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.72)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F6E2A5] flex items-center justify-center flex-shrink-0">
              <Cookie className="w-4 h-4" />
            </div>
            <div>
              <p className="font-royal text-sm font-semibold text-[#F6E2A5]">Cookies &amp; Privacy</p>
              <p className="text-[10.5px] text-white/55">Porshmens Perfume · Kumasi, Ghana</p>
            </div>
          </div>
          <button
            onClick={() => {
              setVisible(false);
              onCloseForce?.();
            }}
            aria-label="Close cookie banner"
            className="text-white/50 hover:text-white cursor-pointer p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-white/75 leading-relaxed">
          We use essential cookies to keep your luxury bag, currency (GHS/USD/GBP), and Paystack
          checkout working smoothly. Read our{' '}
          <button
            onClick={() => {
              setVisible(false);
              onCloseForce?.();
              onNavigate?.('/privacy');
            }}
            className="text-[#F6E2A5] underline underline-offset-2 cursor-pointer font-semibold"
          >
            Privacy Policy
          </button>
          .
        </p>

        {customize && (
          <div className="space-y-2 pt-1">
            <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  Essential Store Cookies
                </p>
                <p className="text-[10.5px] text-white/55">Bag, checkout &amp; security (always on)</p>
              </div>
              <span className="rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10px] font-bold">
                Required
              </span>
            </div>

            <label className="rounded-2xl bg-white/[0.05] border border-white/10 p-3 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold">Experience Preferences</p>
                <p className="text-[10.5px] text-white/55">Remembers currency &amp; soundscape choices</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.preferences}
                onChange={(e) => setPrefs((p) => ({ ...p, preferences: e.target.checked }))}
                className="accent-[#D4AF37] w-4 h-4"
              />
            </label>

            <label className="rounded-2xl bg-white/[0.05] border border-white/10 p-3 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-semibold">Analytics &amp; Discovery</p>
                <p className="text-[10.5px] text-white/55">Helps us stock your favorite scents</p>
              </div>
              <input
                type="checkbox"
                checked={prefs.analytics}
                onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))}
                className="accent-[#D4AF37] w-4 h-4"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {!customize ? (
            <>
              <button
                onClick={() => saveChoice({ essential: true, preferences: true, analytics: true })}
                className="flex-1 rounded-full bg-gold-gradient text-[#050505] py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Accept All
              </button>
              <button
                onClick={() => saveChoice({ essential: true, preferences: false, analytics: false })}
                className="rounded-full border border-white/20 hover:border-white/45 text-white py-2.5 px-3.5 text-xs font-semibold cursor-pointer"
              >
                Essential Only
              </button>
              <button
                onClick={() => setCustomize(true)}
                className="w-full text-center text-[11px] text-[#F6E2A5] hover:underline pt-0.5 cursor-pointer"
              >
                Customize Cookie Settings
              </button>
            </>
          ) : (
            <button
              onClick={() => saveChoice(prefs)}
              className="w-full rounded-full bg-gold-gradient text-[#050505] py-2.5 px-4 text-xs font-bold cursor-pointer"
            >
              Save My Preferences
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
