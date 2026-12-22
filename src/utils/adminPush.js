import { supabase } from '../lib/supabase';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export function isIosBrowserNotInstalled() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
  return isIos && !isStandalone;
}

export async function getActivePushSubscription() {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function enableBackgroundPush(userEmail = '') {
  if (!isPushSupported() || !supabase) {
    return {
      ok: false,
      message: isIosBrowserNotInstalled()
        ? 'On iPhone, tap Share → Add to Home Screen first, then open Porshmens Studio from your Home Screen to turn on alerts.'
        : 'This browser does not support background phone notifications.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      message: 'Notifications were blocked. Please allow notifications in your phone or browser settings.',
    };
  }

  const { data: keyData, error: keyErr } = await supabase.functions.invoke('admin-push-notifications', {
    body: { action: 'vapid_public_key' },
  });
  if (keyErr || !keyData?.publicKey) {
    return { ok: false, message: 'Could not turn on background alerts right now. Please try again.' };
  }

  let reg = await navigator.serviceWorker.getRegistration('/sw.js');
  if (!reg) {
    reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }
  await navigator.serviceWorker.ready;

  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
    });
  }

  const json = sub.toJSON();
  const endpoint = json.endpoint || '';
  const p256dh = json.keys?.p256dh || '';
  const auth = json.keys?.auth || '';

  if (!endpoint || !p256dh || !auth) {
    return { ok: false, message: 'Could not register this device for alerts.' };
  }

  const deviceLabel = /Android/i.test(navigator.userAgent)
    ? 'Android Phone'
    : /iPhone|iPad/i.test(navigator.userAgent)
      ? 'iPhone / iPad'
      : 'Computer Browser';

  const { error: saveErr } = await supabase.from('porshmens_push_subscriptions').upsert(
    {
      endpoint,
      p256dh,
      auth,
      user_email: userEmail || '',
      device_label: deviceLabel,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  );

  if (saveErr) {
    return { ok: false, message: saveErr.message };
  }

  // Send immediate confirmation push so the owner sees it work right away!
  supabase.functions
    .invoke('admin-push-notifications', {
      body: {
        action: 'test',
        endpoint,
        title: 'Porshmens Studio Alerts Active',
        body: 'You will now get instant notifications here whenever a new order or review arrives.',
        target_tab: 'orders',
      },
    })
    .catch(() => {});

  return { ok: true, endpoint, deviceLabel };
}

export async function disableBackgroundPush() {
  if (!isPushSupported() || !supabase) return { ok: true };
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      const endpoint = sub.endpoint;
      await sub.unsubscribe();
      await supabase.from('porshmens_push_subscriptions').delete().eq('endpoint', endpoint);
    }
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.001, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.38);
    });
  } catch {
    // autoplay blocked before user interaction — ignore cleanly
  }
}

export function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}
