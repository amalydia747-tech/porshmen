import { supabase, isSupabaseConfigured } from '../lib/supabase';

const SENT_CACHE = new Map();
const DEDUPE_MS = 5 * 60 * 1000; // Max 1 developer alert per identical error every 5 minutes

export function friendlyErrorMessage(err, fallback = 'Something went wrong. Please try again or reach us on WhatsApp.') {
  const raw = String(err?.message || err || '').toLowerCase();
  if (!raw) return fallback;
  if (raw.includes('failed to fetch') || raw.includes('network') || raw.includes('load failed')) {
    return 'Weak internet connection right now. Please check your data and try again.';
  }
  if (raw.includes('permission denied') || raw.includes('42501') || raw.includes('pgrst') || raw.includes('jwt')) {
    return fallback;
  }
  if (raw.includes('timeout') || raw.includes('timed out')) {
    return 'That took a bit too long. Please try once more.';
  }
  if (raw.includes('declined') || raw.includes('cancelled') || raw.includes('insufficient')) {
    return String(err?.message || err);
  }
  return fallback;
}

export function reportDevError(source, error, context = {}) {
  try {
    const message = String(error?.message || error || 'Unknown error').slice(0, 600);
    const stack = String(error?.stack || '').slice(0, 1500);
    const key = `${source}:${message.slice(0, 120)}`;
    const now = Date.now();
    const lastSent = SENT_CACHE.get(key) || 0;
    if (now - lastSent < DEDUPE_MS) return;
    SENT_CACHE.set(key, now);

    // Avoid firing developer alerts from localhost dev noise
    if (typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      console.warn('[DevErrorMonitor localhost]', source, message, context);
      return;
    }

    if (!isSupabaseConfigured || !supabase) return;

    supabase.functions
      .invoke('notify-porshmens-order', {
        body: {
          event_type: 'dev_error',
          site: 'porshmensperfume.com',
          source,
          message,
          stack,
          url: typeof window !== 'undefined' ? window.location.href : '',
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
          context,
          timestamp: new Date().toISOString(),
        },
      })
      .catch(() => {});
  } catch {
    // Never let error reporting itself crash the app
  }
}

function isTransientBrowserNoise(rawMsg) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = String(rawMsg || '').toLowerCase().trim();
  if (!msg) return true;
  return (
    msg === 'load failed' ||
    msg === 'failed to fetch' ||
    msg === 'script error.' ||
    msg.includes('aborterror') ||
    msg.includes('the user aborted a request') ||
    msg.includes('networkerror when attempting to fetch') ||
    msg.includes('the internet connection appears to be offline') ||
    msg.includes('network request failed') ||
    msg.includes('resizeobserver loop') ||
    msg.includes('load failed')
  );
}

let installed = false;
export function installGlobalErrorMonitor() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  window.addEventListener('error', (event) => {
    if (!event?.message || isTransientBrowserNoise(event.message)) return;
    reportDevError('window.onerror', event.error || event.message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const msg = String(reason?.message || reason || '');
    if (isTransientBrowserNoise(msg)) return;
    reportDevError('unhandledrejection', reason);
  });
}
