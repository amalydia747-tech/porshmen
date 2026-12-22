import {
  browserSupportsWebAuthn,
  startRegistration,
  startAuthentication,
} from '@simplewebauthn/browser';
import { supabase } from '../lib/supabase';

const LOCAL_PASSKEY_FLAG = 'porshmens_device_passkey_id';

export function isBiometricSupported() {
  try {
    return typeof window !== 'undefined' && browserSupportsWebAuthn();
  } catch {
    return false;
  }
}

export function getBiometricLabel() {
  if (typeof navigator === 'undefined') return 'Face ID / Fingerprint';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad/i.test(ua)) return 'Face ID / Touch ID';
  if (/Android/i.test(ua)) return 'Fingerprint / Face Unlock';
  if (/Macintosh/i.test(ua)) return 'Touch ID';
  if (/Windows/i.test(ua)) return 'Windows Hello';
  return 'Face ID / Fingerprint';
}

export function hasLocalDevicePasskey() {
  try {
    return Boolean(localStorage.getItem(LOCAL_PASSKEY_FLAG));
  } catch {
    return false;
  }
}

/**
 * Registers this phone/computer's Face ID / Fingerprint as a passwordless Passkey
 * for the currently signed-in admin.
 */
export async function registerAdminBiometric() {
  if (!supabase || !isBiometricSupported()) {
    return { ok: false, message: 'Face ID / Fingerprint sign-in is not supported on this browser.' };
  }

  try {
    const { data: sessData } = await supabase.auth.getSession();
    const accessToken = sessData?.session?.access_token;
    if (!accessToken) {
      return { ok: false, message: 'Please sign in first.' };
    }

    const { data: optData, error: optErr } = await supabase.functions.invoke('admin-passkey', {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { action: 'register_options' },
    });

    if (optErr || !optData?.ok || !optData?.options) {
      return { ok: false, message: optData?.error || optErr?.message || 'Could not start Face ID setup.' };
    }

    const attResp = await startRegistration({ optionsJSON: optData.options });

    const deviceLabel = /iPhone/i.test(navigator.userAgent)
      ? 'iPhone Face ID'
      : /iPad/i.test(navigator.userAgent)
        ? 'iPad Biometrics'
        : /Android/i.test(navigator.userAgent)
          ? 'Android Fingerprint'
          : /Macintosh/i.test(navigator.userAgent)
            ? 'Mac Touch ID'
            : 'Windows Hello / PC';

    const { data: verData, error: verErr } = await supabase.functions.invoke('admin-passkey', {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: {
        action: 'register_verify',
        response: attResp,
        deviceLabel,
      },
    });

    if (verErr || !verData?.ok) {
      return { ok: false, message: verData?.error || verErr?.message || 'Could not save Face ID.' };
    }

    try {
      localStorage.setItem(LOCAL_PASSKEY_FLAG, verData.credentialId || '1');
    } catch {
      // ignore storage errors
    }

    return { ok: true, deviceLabel };
  } catch (err) {
    if (err?.name === 'NotAllowedError') {
      return { ok: false, message: 'Face ID / Fingerprint prompt was cancelled.' };
    }
    if (err?.name === 'InvalidStateError') {
      try {
        localStorage.setItem(LOCAL_PASSKEY_FLAG, '1');
      } catch {
        // ignore
      }
      return { ok: true, deviceLabel: getBiometricLabel(), alreadyRegistered: true };
    }
    return { ok: false, message: err?.message || 'Could not set up Face ID / Fingerprint.' };
  }
}

/**
 * 1-Tap Face ID / Fingerprint Login (no email, no password!).
 * Verifies hardware biometric signature on the server and signs into Supabase Auth.
 */
export async function loginWithAdminBiometric() {
  if (!supabase || !isBiometricSupported()) {
    return { ok: false, message: 'Face ID / Fingerprint is not supported on this browser.' };
  }

  try {
    const { data: optData, error: optErr } = await supabase.functions.invoke('admin-passkey', {
      body: { action: 'login_options' },
    });

    if (optErr || !optData?.ok || !optData?.options) {
      return {
        ok: false,
        message:
          optData?.error ||
          'Sign in with your password once first, then tap "Turn On Face ID / Fingerprint" inside.',
      };
    }

    const assertion = await startAuthentication({ optionsJSON: optData.options });

    const { data: verData, error: verErr } = await supabase.functions.invoke('admin-passkey', {
      body: {
        action: 'login_verify',
        challenge: optData.options.challenge,
        response: assertion,
      },
    });

    if (verErr || !verData?.ok || !verData?.token_hash) {
      return { ok: false, message: verData?.error || verErr?.message || 'Biometric sign-in failed.' };
    }

    const { error: otpErr } = await supabase.auth.verifyOtp({
      token_hash: verData.token_hash,
      type: 'magiclink',
    });

    if (otpErr) {
      return { ok: false, message: otpErr.message || 'Could not open your session. Use password sign-in.' };
    }

    return { ok: true, email: verData.email };
  } catch (err) {
    if (err?.name === 'NotAllowedError') {
      return { ok: false, message: 'Face ID / Fingerprint cancelled — tap again or use your password.' };
    }
    return { ok: false, message: err?.message || 'Could not sign in with Face ID / Fingerprint.' };
  }
}
