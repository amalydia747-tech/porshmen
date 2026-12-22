/**
 * Cloudinary Media Hosting, Studio Photo Polish & Safe Quota Guard Helpers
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

export function getCloudinaryBaseUrl(url = '') {
  if (!isCloudinaryUrl(url)) return url;
  const versioned = url.replace(/\/upload\/(?:[^/]+\/)*(v\d+\/)/, '/upload/$1');
  if (versioned !== url) return versioned;
  return url;
}

export function optimizeCloudinaryUrl(secureUrl, resourceType = 'image') {
  if (!isCloudinaryUrl(secureUrl)) return secureUrl;
  if (secureUrl.endsWith('.svg')) return secureUrl;
  const base = getCloudinaryBaseUrl(secureUrl);
  const transform = resourceType === 'video' ? 'q_auto,vc_auto' : 'f_auto,q_auto';
  return base.replace('/upload/', `/upload/${transform}/`);
}

/**
 * Plain-English Boutique Photo Studio Presets
 */
export const PHOTO_STUDIO_PRESETS = [
  {
    id: 'enhance',
    label: 'Brighten & Sharpen',
    shortDesc: 'Fix dim lighting and make bottle labels crisp',
    transform: 'e_improve:outdoor,e_sharpen:80,f_auto,q_auto',
  },
  {
    id: 'upscale',
    label: 'Make HD Clear',
    shortDesc: 'Upgrade blurry phone photos to sharp HD',
    transform: 'e_upscale,f_auto,q_auto',
  },
  {
    id: 'dropshadow',
    label: 'Add Soft Shadow',
    shortDesc: 'Place a soft studio shadow beneath cutouts',
    transform: 'e_dropshadow:azimuth_210;elevation_30;spread_30,f_auto,q_auto',
  },
  {
    id: 'cutout',
    label: 'Clean Cutout',
    shortDesc: 'Remove busy background automatically',
    transform: 'e_background_removal,f_auto,q_auto',
  },
  {
    id: 'marble_stage',
    label: 'Black Marble Look',
    shortDesc: 'Style bottle on a luxury dark marble stand',
    transform:
      'e_gen_background_replace:prompt_luxury%20black%20marble%20pedestal%20with%20warm%20gold%20spotlight,f_auto,q_auto',
  },
  {
    id: 'restore',
    label: 'Fix Blurry Photo',
    shortDesc: 'Clean up fuzzy or WhatsApp-saved photos',
    transform: 'e_gen_restore,f_auto,q_auto',
  },
];

export function buildCloudinaryAiUrl(url, transform) {
  if (!isCloudinaryUrl(url)) return '';
  const base = getCloudinaryBaseUrl(url);
  return base.replace('/upload/', `/upload/${transform}/`);
}

/**
 * Verifies a photo studio edit before applying it so we never save a broken image
 * and immediately warn the shop owner in simple English if the monthly allowance is reached.
 */
export async function applyPhotoStudioPreset(url, presetId) {
  if (!isCloudinaryUrl(url)) {
    throw new Error('Upload a photo first to polish it.');
  }
  const preset = PHOTO_STUDIO_PRESETS.find((p) => p.id === presetId);
  if (!preset) throw new Error('Photo style not found.');

  const styledUrl = buildCloudinaryAiUrl(url, preset.transform);

  const res = await fetch(styledUrl, { method: 'HEAD' });
  const cldError = res.headers.get('x-cld-error') || '';

  if (res.status === 420 || res.status === 429 || res.status === 402 || /limit|quota|credit/i.test(cldError)) {
    const err = new Error(
      'Your monthly photo studio limit is full for now. Your original photo is safe — use "Remove Background" instead, or let your website manager know.'
    );
    err.isLimitError = true;
    throw err;
  }

  if (!res.ok) {
    throw new Error('Could not apply that look to this photo. Try another option or "Remove Background".');
  }

  return { styledUrl, preset };
}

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

export async function uploadToCloudinary(file, { cloudName, uploadPreset, folder = 'flacons' }) {
  const cleanCloud = String(cloudName || '').trim();
  const cleanPreset = String(uploadPreset || '').trim();
  if (!cleanCloud || !cleanPreset) {
    throw new Error('Photo storage is not set up yet. Please contact your website manager.');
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
      'Your monthly photo & video storage limit is full. Please contact your website manager to expand space.'
    );
    err.isLimitError = true;
    throw err;
  }
  if (!res.ok || !data?.secure_url) {
    throw new Error('Could not upload that file right now. Please try a smaller photo or try again.');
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
