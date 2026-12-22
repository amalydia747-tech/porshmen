/**
 * Cloudinary Unsigned Browser Upload, Free AI Studio Transforms & Limit Guard Helpers
 * Keeps Porshmens Perfume media isolated from shared Supabase/Cloudflare quotas.
 */

export function resolveCloudinaryConfig(settings = {}) {
  const cloudName = String(
    settings?.cloudinary_cloud_name || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
  ).trim();
  const uploadPreset = String(
    settings?.cloudinary_upload_preset || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''
  ).trim();

  return {
    cloudName,
    uploadPreset,
    enabled: Boolean(cloudName && uploadPreset),
  };
}

export function isCloudinaryUrl(url = '') {
  return Boolean(url && url.includes('res.cloudinary.com') && url.includes('/upload/'));
}

/**
 * Strip any existing Cloudinary transformation segment so we always apply AI transforms
 * cleanly onto the original asset without stacking redundant filters.
 */
export function getCloudinaryBaseUrl(url = '') {
  if (!isCloudinaryUrl(url)) return url;
  // Match everything between `/upload/` and `/v<digits>/`
  const versioned = url.replace(/\/upload\/(?:[^/]+\/)*(v\d+\/)/, '/upload/$1');
  if (versioned !== url) return versioned;
  return url;
}

/**
 * Inject automatic format & quality transforms (`f_auto,q_auto` for images, `q_auto,vc_auto` for videos)
 * so Ghana mobile shoppers get ultra-fast WebP/AVIF & compressed streams automatically.
 */
export function optimizeCloudinaryUrl(secureUrl, resourceType = 'image') {
  if (!isCloudinaryUrl(secureUrl)) return secureUrl;
  if (secureUrl.endsWith('.svg')) return secureUrl;
  const base = getCloudinaryBaseUrl(secureUrl);
  const transform = resourceType === 'video' ? 'q_auto,vc_auto' : 'f_auto,q_auto';
  return base.replace('/upload/', `/upload/${transform}/`);
}

/**
 * Verified Cloudinary Free AI Studio presets (tested HTTP 200 on g4lsk9su)
 */
export const CLOUDINARY_AI_PRESETS = [
  {
    id: 'enhance',
    label: 'AI Enhance',
    shortDesc: 'Brighten lighting, enrich gold & sharpen bottle label',
    transform: 'e_improve:outdoor,e_sharpen:80,f_auto,q_auto',
    creditNote: 'Low credit',
  },
  {
    id: 'upscale',
    label: 'AI HD Upscale',
    shortDesc: 'Turn blurry phone or Pinterest pics into crisp HD',
    transform: 'e_upscale,f_auto,q_auto',
    creditNote: 'Gen AI',
  },
  {
    id: 'dropshadow',
    label: 'AI 3D Shadow',
    shortDesc: 'Add realistic luxury studio shadow under transparent cutouts',
    transform: 'e_dropshadow:azimuth_210;elevation_30;spread_30,f_auto,q_auto',
    creditNote: 'Gen AI',
  },
  {
    id: 'cutout',
    label: 'Cloud AI Cut BG',
    shortDesc: 'Cloudinary neural background removal (saves transparent PNG/WebP)',
    transform: 'e_background_removal,f_auto,q_auto',
    creditNote: 'AI Cutout',
  },
  {
    id: 'marble_stage',
    label: 'AI Marble Stage',
    shortDesc: 'Place bottle on obsidian marble pedestal with warm gold spotlight',
    transform:
      'e_gen_background_replace:prompt_luxury%20black%20marble%20pedestal%20with%20warm%20gold%20spotlight,f_auto,q_auto',
    creditNote: 'Gen AI',
  },
  {
    id: 'restore',
    label: 'AI Restore',
    shortDesc: 'Remove compression artifacts & noise from WhatsApp images',
    transform: 'e_gen_restore,f_auto,q_auto',
    creditNote: 'Gen AI',
  },
];

export function buildCloudinaryAiUrl(url, transform) {
  if (!isCloudinaryUrl(url)) return '';
  const base = getCloudinaryBaseUrl(url);
  return base.replace('/upload/', `/upload/${transform}/`);
}

/**
 * Verify a Cloudinary AI transformation URL before saving it to the database.
 * Catches quota/limit errors (HTTP 420, 429, 402) so we NEVER save a broken product photo
 * and immediately alert the admin!
 */
export async function applyCloudinaryAiTransform(url, presetId) {
  if (!isCloudinaryUrl(url)) {
    throw new Error('Upload or pick a Cloudinary-hosted photo first to use Cloudinary AI.');
  }
  const preset = CLOUDINARY_AI_PRESETS.find((p) => p.id === presetId);
  if (!preset) throw new Error('Unknown Cloudinary AI preset.');

  const aiUrl = buildCloudinaryAiUrl(url, preset.transform);

  const res = await fetch(aiUrl, { method: 'HEAD' });
  const cldError = res.headers.get('x-cld-error') || '';

  if (res.status === 420 || res.status === 429 || res.status === 402 || /limit|quota|credit/i.test(cldError)) {
    const err = new Error(
      `Cloudinary Free AI limit reached (${cldError || `HTTP ${res.status}`}). Your original photo is untouched — use the unlimited Free Browser "AI Remove BG" until your monthly credits reset.`
    );
    err.isLimitError = true;
    throw err;
  }

  if (!res.ok) {
    throw new Error(
      `Cloudinary AI could not process this photo (${cldError || `HTTP ${res.status}`}). Try another transform or use Browser AI Remove BG.`
    );
  }

  return { aiUrl, preset };
}

/**
 * Derive an instant crisp poster image URL from any Cloudinary video URL
 * (grabs frame at 0.8s, 540px wide, auto-optimized JPG).
 */
export function getCloudinaryVideoPoster(videoUrl) {
  if (!videoUrl || !videoUrl.includes('res.cloudinary.com') || !videoUrl.includes('/video/upload/')) {
    return '';
  }
  const withTransform = videoUrl.replace(
    /\/video\/upload\/(?:[^/]+\/)?/,
    '/video/upload/so_0.8,w_540,f_jpg,q_auto/'
  );
  return withTransform.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, '.jpg$2');
}

/**
 * Upload an image or video directly to Cloudinary via Unsigned Upload Preset.
 * No API Secret is ever required or exposed in the browser.
 */
export async function uploadToCloudinary(file, { cloudName, uploadPreset, folder = 'flacons' }) {
  const cleanCloud = String(cloudName || '').trim();
  const cleanPreset = String(uploadPreset || '').trim();
  if (!cleanCloud || !cleanPreset) {
    throw new Error('Cloudinary Cloud Name and Unsigned Upload Preset are required.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', cleanPreset);
  formData.append('folder', `porshmens/${folder}`);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cleanCloud)}/auto/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (res.status === 420 || res.status === 429 || res.status === 402) {
    const err = new Error(
      `Cloudinary monthly limit reached (${data?.error?.message || `HTTP ${res.status}`}). Check your Cloudinary Usage Monitor.`
    );
    err.isLimitError = true;
    throw err;
  }
  if (!res.ok || !data?.secure_url) {
    const apiMsg = data?.error?.message || `HTTP ${res.status}`;
    if (/preset/i.test(apiMsg)) {
      throw new Error(`Cloudinary preset error: ${apiMsg}. Make sure Signing Mode is set to "Unsigned".`);
    }
    throw new Error(`Cloudinary upload failed: ${apiMsg}`);
  }

  const resourceType = data.resource_type || (file.type?.startsWith('video/') ? 'video' : 'image');
  const optimizedUrl = optimizeCloudinaryUrl(data.secure_url, resourceType);

  return {
    publicUrl: optimizedUrl,
    rawUrl: data.secure_url,
    publicId: data.public_id || '',
    resourceType,
    bytes: Number(data.bytes || file.size || 0),
    format: data.format || '',
    posterUrl: resourceType === 'video' ? getCloudinaryVideoPoster(data.secure_url) : '',
  };
}
