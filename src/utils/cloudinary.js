/**
 * Cloudinary Unsigned Browser Upload & Auto-Optimization Helpers
 * Keeps Porshmens Perfume media completely isolated from shared Supabase/Cloudflare quotas.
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

/**
 * Inject automatic format & quality transforms (`f_auto,q_auto` for images, `q_auto,vc_auto` for videos)
 * so Ghana mobile shoppers get ultra-fast WebP/AVIF & compressed streams automatically.
 */
export function optimizeCloudinaryUrl(secureUrl, resourceType = 'image') {
  if (!secureUrl || !secureUrl.includes('res.cloudinary.com') || !secureUrl.includes('/upload/')) {
    return secureUrl;
  }
  const transform = resourceType === 'video' ? 'q_auto,vc_auto' : 'f_auto,q_auto';
  if (secureUrl.includes(`/upload/${transform}/`)) return secureUrl;
  return secureUrl.replace('/upload/', `/upload/${transform}/`);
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
