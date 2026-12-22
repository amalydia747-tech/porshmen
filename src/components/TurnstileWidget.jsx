import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY || '0x4AAAAAAG8vd6MOWh7YtZxE';

let turnstileScriptPromise = null;

function loadTurnstileScript() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileScriptPromise) return turnstileScriptPromise;

  turnstileScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
    if (existing) {
      const check = () => (window.turnstile ? resolve(window.turnstile) : setTimeout(check, 60));
      check();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const check = () => (window.turnstile ? resolve(window.turnstile) : setTimeout(check, 60));
      check();
    };
    script.onerror = () => {
      turnstileScriptPromise = null;
      resolve(null);
    };
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

/**
 * Server-side Turnstile verification helper via Supabase Edge Function `verify-turnstile`.
 */
export async function verifyTurnstileToken(token, action) {
  if (!supabase) return { ok: true };
  if (!token) {
    return {
      ok: false,
      message: 'Please wait a moment for the security check to finish, then try again.',
    };
  }
  try {
    const { data, error } = await supabase.functions.invoke('verify-turnstile', {
      body: { token, action },
    });
    if (error || !data?.ok) {
      return {
        ok: false,
        message: data?.error || 'Security check expired. Please try again.',
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: 'Could not verify security check. Please try again.' };
  }
}

/**
 * Explicit-render Cloudflare Turnstile widget with automatic single-use token reset
 * and clean retry fallback if a slow network interrupts loading.
 */
export default function TurnstileWidget({
  action = 'review',
  theme = 'light',
  size = 'flexible',
  resetSignal = 0,
  onVerify,
  onExpire,
  className = '',
}) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const callbacksRef = useRef({ onVerify, onExpire });
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    callbacksRef.current = { onVerify, onExpire };
  }, [onVerify, onExpire]);

  useEffect(() => {
    let active = true;
    setLoadFailed(false);
    callbacksRef.current.onVerify?.('');

    loadTurnstileScript().then((turnstile) => {
      if (!active) return;
      if (!turnstile || !containerRef.current) {
        setLoadFailed(true);
        return;
      }
      if (widgetIdRef.current !== null) {
        try {
          turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
      widgetIdRef.current = turnstile.render(containerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action,
        theme,
        size,
        callback: (token) => {
          setLoadFailed(false);
          callbacksRef.current.onVerify?.(token);
        },
        'expired-callback': () => {
          callbacksRef.current.onVerify?.('');
          callbacksRef.current.onExpire?.();
        },
        'error-callback': () => {
          setLoadFailed(true);
          callbacksRef.current.onVerify?.('');
        },
      });
    });

    return () => {
      active = false;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };
  }, [action, theme, size, retryCount]);

  // Reset single-use token after every submission attempt
  useEffect(() => {
    if (resetSignal > 0 && widgetIdRef.current !== null && window.turnstile) {
      callbacksRef.current.onVerify?.('');
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore
      }
    }
  }, [resetSignal]);

  return (
    <div className={className}>
      <div ref={containerRef} className="min-h-[65px]" />
      {loadFailed && (
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-amber-500">
          <span>Security check didn&apos;t load.</span>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="underline font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
