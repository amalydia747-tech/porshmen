import { supabase, isSupabaseConfigured } from './supabase';
import {
  PERFUMES,
  SPRAYS_AND_DUOS,
  GIFTSETS,
  ACCESSORIES,
  CLIENT_REVIEWS,
  WHOLESALE_TIERS,
  BRAND,
  setLiveCurrencyRates,
} from '../data/catalog';

export const DEFAULT_REELS = [
  {
    id: 'reel-hero-film',
    title: "Supremacy Collector's Edition",
    tag: 'POPULAR',
    productName: "Supremacy Collector's Edition",
    priceGhs: 700,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/supremacy-collectors-edition-boxed.webp',
  },
  {
    id: 'reel-khamrah',
    title: 'Khamrah Perfume Unboxing',
    tag: 'BEST SELLER',
    productName: 'Khamrah by Lattafa',
    priceGhs: 400,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/khamrah-lattafa-boxed.webp',
  },
  {
    id: 'reel-matelot',
    title: 'Matelot Customer Review · Kumasi',
    tag: 'REVIEW',
    productName: 'Matelot Spray & Deodorant',
    priceGhs: 210,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/matelot-duo-boxed.webp',
  },
  {
    id: 'reel-giftbox',
    title: 'Packing a Birthday Surprise Box',
    tag: 'GIFT BOX',
    productName: 'Lattafa Pride 5-in-1 Giftset',
    priceGhs: 280,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/lattafa-pride-giftset-boxed.webp',
  },
];

export const DEFAULT_TRUST_PILLARS = [
  {
    id: 'authentic',
    short: '100% Original',
    title: '100% Original Sealed Bottles',
    desc: 'Original sealed bottles from Lattafa, Afnan, Armaf & more. Check the seal on delivery.',
  },
  {
    id: 'delivery',
    short: 'Nationwide',
    title: 'Nationwide Ghana Delivery',
    desc: 'Fast, safely bubble-wrapped rider and courier delivery to every region across Ghana.',
  },
  {
    id: 'gifting',
    short: 'Gift Wrapping',
    title: 'Pretty Birthday Wrapping',
    desc: 'Every surprise box comes neatly wrapped with ribbon and your own handwritten message card.',
  },
];

export const DEFAULT_WHOLESALE_BRANDS = [
  'Mixed Bestsellers',
  'Lattafa',
  'Afnan',
  'Armaf',
  'Giftsets & Sprays',
];

export const DEFAULT_FAQS = [
  {
    q: 'Are perfumes sold at Porshmens Perfume 100% original?',
    a: 'Yes — 100% original and factory-sealed. We buy directly from trusted suppliers of Lattafa, Afnan, Armaf, and Rave. You can check the sealed box and bottle on delivery or at our Esereso-Atonsu, Kumasi shop.',
  },
  {
    q: 'Do you deliver nationwide across Ghana?',
    a: 'Yes! We deliver everywhere across all 16 regions of Ghana via trusted dispatch riders and safely bubble-wrapped parcel couriers. Delivery fare is paid directly on arrival, and shop pickup is FREE.',
  },
  {
    q: 'Can I build a Birthday Surprise Box with perfume and jewelry?',
    a: 'Yes! Use our Birthday Box builder on the homepage to pair any in-stock perfume with a body spray, gold-tone necklace, bracelet, or anklet, plus a free handwritten card inside our gift box.',
  },
  {
    q: 'Can I order from abroad (UK, USA, Canada, Europe) to surprise someone in Ghana?',
    a: 'Yes! Switch currency to USD or GBP, pay securely online with Visa or Mastercard via Paystack, add a birthday card message, and we deliver straight to your loved one anywhere in Ghana.',
  },
  {
    q: 'Do you offer wholesale prices for resellers and event favors?',
    a: 'Yes! Our Wholesale & Reseller Desk serves vendors, campus sellers, salons, and wedding/corporate events across Ghana starting from 6+ bottles, 12+ bottles, and 24+ master cartons.',
  },
];

export const DEFAULT_SETTINGS = {
  announcement_text: 'Nationwide Delivery Across Ghana · Free Birthday Gift Card on All Surprise Boxes',
  whatsapp_number: BRAND.whatsappNumber,
  usd_rate: 15.2,
  gbp_rate: 19.4,
  box_discount_pct: 5,
  box_base_fee_ghs: 0,
  store_hours: BRAND.hours,
  store_location: BRAND.location,
  store_theme: 'obsidian-gold',
  hero_mode: 'video',
  hero_banners: [],
  hero_video_url: BRAND.assets.heroVideo,
  hero_title: 'PORSHMENS PERFUME',
  hero_subtitle: 'Beautiful Scents & Heartfelt Gifts for Every Moment',
  hero_description:
    'Buy single bottles or wholesale! Original Lattafa, Afnan & Armaf perfumes, custom birthday surprise boxes, body sprays, and gold-tone jewelry.',
  contact_email: BRAND.email,
  admin_notify_email: BRAND.email,
  tiktok_handle: BRAND.tiktok,
  instagram_handle: BRAND.instagram,
  linktree_url: BRAND.linktree,
  delivery_kumasi_ghs: 0,
  delivery_nationwide_ghs: 0,
  delivery_note:
    'Shop pickup is FREE. We deliver nationwide across all 16 regions of Ghana — delivery fare is paid directly to the rider or courier on arrival.',
  wholesale_tiers: WHOLESALE_TIERS,
  wholesale_brands: DEFAULT_WHOLESALE_BRANDS,
  trust_pillars: DEFAULT_TRUST_PILLARS,
  logo_url: BRAND.assets.crestGoldSvg,
  gift_box_url: BRAND.assets.giftBoxOpen,
  bag_image_url: BRAND.assets.bagFull,
  paystack_enabled: true,
  paystack_public_key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '',
  cloudinary_cloud_name: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
  cloudinary_upload_preset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '',
  about_headline: 'Your Destination for Original Scents & Heartfelt Gifts in Ghana',
  about_story:
    'Founded in Esereso-Atonsu, Kumasi (Ashanti Region, Ghana), Porshmens Perfume was created with one simple promise: making 100% original perfumes, pretty birthday surprise boxes, and gold-tone jewelry easy to shop — whether you are buying one bottle for yourself or stocking your own perfume business. We sell long-lasting original brands including Lattafa, Afnan, Armaf, Rave, and Matelot.',
  faqs: DEFAULT_FAQS,
  shipping_cutoff_kumasi: '4:30 PM GMT',
  shipping_cutoff_nationwide: '3:00 PM GMT',
  shipping_extra_note: '',
  return_window_hours: 48,
  returns_extra_note: '',
};

export const DEFAULT_CATEGORIES = [
  { slug: 'perfume', name: 'Perfumes', description: 'Original Middle Eastern & luxury Eau de Parfum bottles', home_section: 'scent-bar', accent_color: '#D4AF37', display_order: 1 },
  { slug: 'giftset', name: 'Gift Sets', description: 'Ready-to-gift miniature collector sets & luxury boxes', home_section: 'gift-atelier', accent_color: '#C7798A', display_order: 2 },
  { slug: 'spray', name: 'Body Sprays & Duos', description: 'Crisp everyday body sprays & perfumed deodorant duos', home_section: 'sprays', accent_color: '#28589C', display_order: 3 },
  { slug: 'necklaces', name: 'Necklaces', description: '18k gold-tone minimalist bar pendants & chains', home_section: 'jewelry', accent_color: '#D4AF37', display_order: 4 },
  { slug: 'bracelets', name: 'Bracelets', description: 'Sculpted satin-gold cuffs & wrist accents', home_section: 'jewelry', accent_color: '#D4AF37', display_order: 5 },
  { slug: 'anklets', name: 'Anklets', description: 'Fine-link gleaming gold bead-station anklets', home_section: 'jewelry', accent_color: '#D4AF37', display_order: 6 },
];

const DEFAULT_PERFUMES_MAPPED = PERFUMES.map((p, i) => ({
  ...p,
  category: 'perfume',
  subCategory: 'Perfumes',
  stockQty:
    p.id === 'supremacy-collectors-edition'
      ? 3
      : p.id === 'khamrah-lattafa'
        ? 2
        : p.inStock
          ? null
          : 0,
  badge:
    p.id === 'supremacy-collectors-edition'
      ? 'Trending'
      : p.id === 'khamrah-lattafa'
        ? 'Best Seller'
        : p.id === 'club-de-nuit-intense-man'
          ? 'Iconic'
          : p.id === 'fakhar-lattafa-gold'
            ? 'Popular'
            : '',
  genderFilter:
    p.id === 'club-de-nuit-intense-man' || p.id === 'monark-edp'
      ? 'him'
      : p.id === 'fakhar-lattafa-gold'
        ? 'her'
        : 'unisex',
  displayOrder: i + 1,
}));

const DEFAULT_SPRAYS_MAPPED = SPRAYS_AND_DUOS.map((s, i) => ({
  ...s,
  category: 'spray',
  subCategory: 'Body Sprays & Duos',
  genderFilter: 'unisex',
  displayOrder: 20 + i,
}));

const DEFAULT_GIFTSETS_MAPPED = GIFTSETS.map((g, i) => ({
  ...g,
  category: 'giftset',
  subCategory: 'Gift Sets',
  genderFilter: 'unisex',
  images: { ...g.images, flacon: g.images.studio },
  displayOrder: 30 + i,
}));

const DEFAULT_ACCESSORIES_MAPPED = ACCESSORIES.map((a, i) => {
  const catSlug = String(a.category || 'accessory').toLowerCase();
  return {
    ...a,
    category: catSlug,
    subCategory: a.category,
    house: 'Porshmens Fine Accents',
    concentration: '18k Gold-Tone Finish',
    genderFilter: 'unisex',
    images: { flacon: a.image, boxed: a.image, studio: a.image },
    displayOrder: 40 + i,
  };
});

export const DEFAULT_STORE = {
  categories: DEFAULT_CATEGORIES,
  allProducts: [
    ...DEFAULT_PERFUMES_MAPPED,
    ...DEFAULT_SPRAYS_MAPPED,
    ...DEFAULT_GIFTSETS_MAPPED,
    ...DEFAULT_ACCESSORIES_MAPPED,
  ],
  perfumes: DEFAULT_PERFUMES_MAPPED,
  sprays: DEFAULT_SPRAYS_MAPPED,
  giftsets: DEFAULT_GIFTSETS_MAPPED,
  accessories: DEFAULT_ACCESSORIES_MAPPED,
  reels: DEFAULT_REELS,
  reviews: CLIENT_REVIEWS,
  settings: DEFAULT_SETTINGS,
};

export function generateOrderCode(prefix = 'PP') {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export function buildStoreWhatsAppUrl(message, whatsappNumber) {
  const cleanNum = String(whatsappNumber || BRAND.whatsappNumber).replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
}

/**
 * Validate a live promo/coupon code from Supabase
 */
export async function validateCouponCode(rawCode, subtotalGhs) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { valid: false, message: 'Enter a promo code first.' };
  if (!isSupabaseConfigured || !supabase) {
    if (code === 'PORSHMENS5') {
      const discount = Math.round(subtotalGhs * 0.05);
      return { valid: true, code, discountGhs: discount, label: '5% Off' };
    }
    return { valid: false, message: 'Invalid promo code.' };
  }

  const { data, error } = await supabase
    .from('porshmens_coupons')
    .select('*')
    .ilike('code', code)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) return { valid: false, message: 'Code not found or expired.' };

  const minOrder = Number(data.min_order_ghs || 0);
  if (subtotalGhs < minOrder) {
    return { valid: false, message: `Minimum order of GHS ${minOrder} required.` };
  }

  const val = Number(data.discount_value || 0);
  const discountGhs =
    data.discount_type === 'fixed'
      ? Math.min(subtotalGhs, Math.round(val))
      : Math.round(subtotalGhs * (val / 100));

  const label = data.discount_type === 'fixed' ? `GHS ${val} Off` : `${val}% Off`;
  return { valid: true, code: data.code.toUpperCase(), discountGhs, label };
}

/**
 * Logs any customer order, custom surprise box, wholesale inquiry, or restock reservation
 * into public.porshmens_orders, increments coupon usage if used, and fires the non-blocking
 * Resend email alert Edge Function!
 */
export async function logOrderToSupabase(payload, options = {}) {
  const { notify = true } = options;
  const orderCode =
    payload.orderCode || generateOrderCode(payload.orderType === 'wholesale' ? 'WH' : 'PP');
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, orderCode };
  }
  try {
    const row = {
      order_code: orderCode,
      order_type: payload.orderType || 'retail',
      status: payload.status || 'new',
      customer_name: payload.customerName || '',
      customer_phone: payload.customerPhone || '',
      customer_email: payload.customerEmail || '',
      delivery_zone: payload.deliveryZone || 'Nationwide Delivery',
      delivery_note: payload.deliveryNote || '',
      delivery_fee_ghs: Number(payload.deliveryFeeGhs || 0),
      gift_note: payload.giftNote || '',
      coupon_code: payload.couponCode || '',
      discount_ghs: Number(payload.discountGhs || 0),
      items: payload.items || [],
      total_ghs: Number(payload.totalGhs || 0),
      currency: payload.currency || 'GHS',
      payment_method: payload.paymentMethod || 'whatsapp',
      payment_reference: payload.paymentReference || '',
      payment_status: payload.paymentStatus || 'unpaid',
    };

    const { error } = await supabase.from('porshmens_orders').insert(row);
    if (error) console.warn('Order log warning:', error.message);

    const isWhatsAppOrder = String(row.payment_method || '').toLowerCase() === 'whatsapp';

    if (payload.couponCode && (notify || isWhatsAppOrder)) {
      supabase.rpc('increment_coupon_usage', { p_code: payload.couponCode }).catch(() => {});
    }

    // Skip email & SMS for WhatsApp orders (Portia already gets the WhatsApp notification directly)
    // and for unpaid Paystack popup pre-saves (notify: false).
    if (notify && !isWhatsAppOrder) {
      supabase.functions
        .invoke('notify-porshmens-order', { body: row })
        .catch(() => {});
    }

    return { ok: !error, orderCode };
  } catch (err) {
    console.warn('Order log fallback:', err);
    return { ok: false, orderCode };
  }
}

/**
 * Automatically extracts a crisp WebP cover thumbnail frame from a local Video File or CORS video URL
 */
export function extractVideoThumbnail(videoSource, seekSec = 0.6) {
  return new Promise((resolve) => {
    try {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';
      video.preload = 'auto';

      const isFile = typeof videoSource !== 'string';
      const objUrl = isFile ? URL.createObjectURL(videoSource) : videoSource;
      let done = false;

      const finish = (file) => {
        if (done) return;
        done = true;
        if (isFile) URL.revokeObjectURL(objUrl);
        resolve(file);
      };

      const timeout = setTimeout(() => finish(null), 9000);

      video.onloadeddata = () => {
        const target = Math.min(seekSec, Math.max(0.05, (video.duration || 1) * 0.2));
        try {
          video.currentTime = target;
        } catch {
          capture();
        }
      };

      const capture = () => {
        try {
          const vw = video.videoWidth || 720;
          const vh = video.videoHeight || 1280;
          const scale = Math.min(1, 720 / Math.max(vw, vh));
          const w = Math.max(1, Math.round(vw * scale));
          const h = Math.max(1, Math.round(vh * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(video, 0, 0, w, h);
          canvas.toBlob(
            (blob) => {
              clearTimeout(timeout);
              if (!blob) return finish(null);
              const out = new File([blob], `reel-thumb-${Date.now().toString(36)}.webp`, {
                type: 'image/webp',
              });
              finish(out);
            },
            'image/webp',
            0.88
          );
        } catch {
          clearTimeout(timeout);
          finish(null);
        }
      };

      video.onseeked = capture;
      video.onerror = () => {
        clearTimeout(timeout);
        finish(null);
      };

      video.src = objUrl;
      video.load();
    } catch {
      resolve(null);
    }
  });
}

/**
 * Client-side fast photo optimizer for phone uploads in /admin (resizes to max 1100px WebP)
 */
export async function compressImageFile(file, maxDim = 1100) {
  if (!file || !file.type.startsWith('image/')) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.88));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' });
  } catch {
    return file;
  }
}

/**
 * Verifies a Paystack transaction via Supabase Edge Function `verify-paystack-payment`,
 * marks the order PAID, decrements stock_qty, and triggers confirmation email.
 */
export async function verifyPaystackOrder({ reference, orderCode, orderPayload }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, verified: false, reference, orderCode };
  }
  try {
    const { data, error } = await supabase.functions.invoke('verify-paystack-payment', {
      body: { reference, orderCode, orderPayload },
    });
    if (error) {
      console.warn('Paystack verify function warning:', error.message);
      return { ok: false, error: error.message };
    }
    if (orderPayload?.coupon_code) {
      supabase.rpc('increment_coupon_usage', { p_code: orderPayload.coupon_code }).catch(() => {});
    }
    return data || { ok: true, reference, orderCode };
  } catch (err) {
    console.warn('Paystack verify fallback:', err);
    return { ok: false, error: String(err) };
  }
}

/**
 * Initiates a direct in-page Ghana Mobile Money charge (`POST /charge` -> `pay_offline`)
 * via Supabase Edge Function `paystack-momo-charge`. Never leaves the page or opens popups!
 */
export async function initiateDirectMomoCharge({ phone, provider, orderCode, reference, orderPayload }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, fallbackToPopup: true, error: 'Store checkout backend is offline.' };
  }
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'initiate', phone, provider, orderCode, reference, orderPayload },
    });
    if (error) {
      return { ok: false, error: error.message || 'Could not reach Mobile Money checkout.' };
    }
    return data || { ok: false, error: 'Empty response from Mobile Money checkout.' };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
}

export async function submitMomoChargeOtp({ reference, otp }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Store checkout backend is offline.' };
  }
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'submit_otp', reference, otp },
    });
    if (error) return { ok: false, error: error.message };
    return data || { ok: false, error: 'Could not verify code.' };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
}

export async function checkMomoChargeStatus(reference) {
  if (!isSupabaseConfigured || !supabase || !reference) {
    return { ok: false, paid: false, status: 'pending' };
  }
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'status', reference },
    });
    if (error) return { ok: false, paid: false, status: 'pending' };
    return data || { ok: false, paid: false, status: 'pending' };
  } catch {
    return { ok: false, paid: false, status: 'pending' };
  }
}

/**
 * Submits a storefront customer review directly to the Admin Approval Queue (status='pending', is_active=false)
 */
export async function submitCustomerReview({ customer, city, product, rating = 5, quote }) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, message: 'Store database is offline.' };
  }
  const cleanName = String(customer || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanQuote = String(quote || '').trim();
  if (!cleanName || !cleanQuote) {
    return { ok: false, message: 'Please enter your name and review.' };
  }
  const displayCustomer = cleanCity ? `${cleanName} · ${cleanCity}` : cleanName;
  const { error } = await supabase.from('porshmens_reviews').insert({
    customer: displayCustomer,
    customer_city: cleanCity,
    product: String(product || 'Porshmens Perfume').trim(),
    tag: 'CUSTOMER REVIEW',
    quote: cleanQuote,
    rating: Math.max(1, Math.min(5, Number(rating || 5))),
    status: 'pending',
    is_active: false,
    display_order: 50,
  });
  if (error) return { ok: false, message: error.message };

  // Notify owner via Resend that a new customer review is waiting for approval
  supabase.functions
    .invoke('notify-porshmens-order', {
      body: {
        event_type: 'review',
        customer: displayCustomer,
        product: String(product || 'Porshmens Perfume').trim(),
        rating: Math.max(1, Math.min(5, Number(rating || 5))),
        quote: cleanQuote,
      },
    })
    .catch(() => {});

  return { ok: true };
}

/**
 * Hydrates live products, reels, reviews & full store settings from Supabase.
 */
export async function fetchLiveStoreData() {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_STORE;
  }

  try {
    const [prodRes, catRes, reelRes, revRes, setRes] = await Promise.all([
      supabase.from('porshmens_products').select('*').order('display_order', { ascending: true }),
      supabase
        .from('porshmens_categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('porshmens_reels')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase
        .from('porshmens_reviews')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true }),
      supabase.from('porshmens_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    const next = { ...DEFAULT_STORE };

    if (!catRes.error && Array.isArray(catRes.data) && catRes.data.length > 0) {
      next.categories = catRes.data;
    }

    const catBySlug = Object.fromEntries((next.categories || DEFAULT_CATEGORIES).map((c) => [c.slug, c]));

    if (!prodRes.error && Array.isArray(prodRes.data)) {
      const mapped = prodRes.data.map((row) => {
        const qty = row.stock_qty === null || row.stock_qty === undefined ? null : Number(row.stock_qty);
        const effectiveInStock = row.in_stock !== false && (qty === null || qty > 0);
        const catMeta = catBySlug[row.category];
        return {
          id: row.slug || row.id,
          dbId: row.id,
          category: row.category,
          categoryName: catMeta?.name || row.sub_category || row.category,
          homeSection: catMeta?.home_section || (row.category === 'accessory' ? 'jewelry' : 'custom'),
          subCategory:
            row.sub_category || catMeta?.name || (row.category === 'accessory' ? 'Gold Jewelry' : row.category),
          name: row.name,
          house: row.house || 'Porshmens',
          concentration: row.concentration || 'Eau de Parfum · 100ml',
          priceGhs: Number(row.price_ghs || 0),
          compareAtGhs: row.compare_at_ghs ? Number(row.compare_at_ghs) : undefined,
          gender: row.gender_label || 'Unisex',
          genderFilter: row.gender_filter || 'unisex',
          mood: row.mood || 'big-boss',
          moodLabel: row.mood_label || 'Signature',
          inStock: effectiveInStock,
          inSurpriseBox: row.in_surprise_box !== false,
          boxSlot: row.box_slot || 'auto',
          stockQty: qty,
          badge: row.badge || '',
          tagline: row.tagline || '',
          auraColor: row.aura_color || '#D4AF37',
          longevity: Number(row.longevity || 90),
          projection: Number(row.projection || 86),
          notes: row.notes || { top: ['Bergamot'], heart: ['Amber'], base: ['Musk'] },
          images: {
            flacon: row.flacon_url,
            boxed: row.boxed_url || row.flacon_url,
            studio: row.flacon_url,
          },
          image: row.flacon_url,
          displayOrder: row.display_order || 99,
        };
      });

      next.allProducts = mapped;

      const perfumes = mapped.filter((x) => x.category === 'perfume' || x.homeSection === 'scent-bar');
      const sprays = mapped.filter((x) => x.category === 'spray' || x.homeSection === 'sprays');
      const giftsets = mapped.filter((x) => x.category === 'giftset' || x.homeSection === 'gift-atelier');
      const accessories = mapped.filter(
        (x) =>
          x.category === 'accessory' ||
          x.category === 'necklaces' ||
          x.category === 'bracelets' ||
          x.category === 'anklets' ||
          x.category === 'box-addons' ||
          x.homeSection === 'jewelry' ||
          x.homeSection === 'custom'
      );

      // Always reflect exact live DB truth (never revive deleted products from hardcoded defaults)
      next.perfumes = perfumes;
      next.sprays = sprays;
      next.giftsets = giftsets;
      next.accessories = accessories;
    }

    if (!reelRes.error && Array.isArray(reelRes.data)) {
      next.reels = reelRes.data.map((r) => ({
        id: r.id,
        title: r.title,
        tag: r.tag || 'TIKTOK REEL',
        productName: r.product_name || '',
        priceGhs: Number(r.price_ghs || 0),
        videoUrl: r.video_url,
        posterUrl: r.poster_url || '',
      }));
    }

    if (!revRes.error && Array.isArray(revRes.data)) {
      next.reviews = revRes.data.map((r) => ({
        id: r.id,
        customer: r.customer,
        product: r.product,
        tag: r.tag || 'VERIFIED BUYER',
        quote: r.quote,
        rating: Number(r.rating || 5),
      }));
    }

    if (!setRes.error && setRes.data) {
      const s = setRes.data;
      const usdRate = Number(s.usd_rate || DEFAULT_SETTINGS.usd_rate);
      const gbpRate = Number(s.gbp_rate || DEFAULT_SETTINGS.gbp_rate);
      setLiveCurrencyRates(usdRate, gbpRate);

      const hasCitySpecificDeliveryText = (text = '') =>
        /same-day kumasi|outside kumasi|accra,\s*tema|across kumasi|kumasi rider/i.test(String(text));

      const rawAnnouncement = s.announcement_text ?? DEFAULT_SETTINGS.announcement_text;
      const cleanAnnouncement = hasCitySpecificDeliveryText(rawAnnouncement)
        ? DEFAULT_SETTINGS.announcement_text
        : rawAnnouncement;

      const rawDeliveryNote = s.delivery_note || DEFAULT_SETTINGS.delivery_note;
      const cleanDeliveryNote = hasCitySpecificDeliveryText(rawDeliveryNote)
        ? DEFAULT_SETTINGS.delivery_note
        : rawDeliveryNote;

      const cleanTrustPillars =
        Array.isArray(s.trust_pillars) && s.trust_pillars.length > 0
          ? s.trust_pillars.map((p) =>
              p?.id === 'delivery' &&
              (hasCitySpecificDeliveryText(p.title) || hasCitySpecificDeliveryText(p.desc))
                ? DEFAULT_TRUST_PILLARS.find((d) => d.id === 'delivery') || p
                : p
            )
          : DEFAULT_TRUST_PILLARS;

      const cleanWholesaleTiers =
        Array.isArray(s.wholesale_tiers) && s.wholesale_tiers.length > 0
          ? s.wholesale_tiers.map((t) =>
              hasCitySpecificDeliveryText(t?.perks)
                ? {
                    ...t,
                    perks: String(t.perks).replace(/same-day kumasi delivery/gi, 'Fast nationwide delivery'),
                  }
                : t
            )
          : WHOLESALE_TIERS;

      const cleanFaqs =
        Array.isArray(s.faqs) && s.faqs.length > 0
          ? s.faqs.map((f) => {
              if (hasCitySpecificDeliveryText(f?.q) || hasCitySpecificDeliveryText(f?.a)) {
                return DEFAULT_FAQS[1];
              }
              if (/in kumasi or anywhere in ghana/i.test(String(f?.a || ''))) {
                return {
                  ...f,
                  a: String(f.a).replace(/in kumasi or anywhere in ghana/gi, 'anywhere in Ghana'),
                };
              }
              return f;
            })
          : DEFAULT_FAQS;

      next.settings = {
        announcement_text: cleanAnnouncement,
        whatsapp_number: s.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
        usd_rate: usdRate,
        gbp_rate: gbpRate,
        box_discount_pct: Number(s.box_discount_pct ?? DEFAULT_SETTINGS.box_discount_pct),
        box_base_fee_ghs: Number(s.box_base_fee_ghs ?? DEFAULT_SETTINGS.box_base_fee_ghs),
        store_hours: s.store_hours || DEFAULT_SETTINGS.store_hours,
        store_location:
          !s.store_location || s.store_location.trim() === 'Atonsu, Kumasi · Ashanti, Ghana'
            ? DEFAULT_SETTINGS.store_location
            : s.store_location,
        store_theme: 'obsidian-gold',
        hero_mode: s.hero_mode === 'banners' ? 'banners' : 'video',
        hero_banners: Array.isArray(s.hero_banners) ? s.hero_banners : [],
        hero_video_url: s.hero_video_url || DEFAULT_SETTINGS.hero_video_url,
        hero_title: s.hero_title || DEFAULT_SETTINGS.hero_title,
        hero_subtitle: s.hero_subtitle || DEFAULT_SETTINGS.hero_subtitle,
        hero_description: s.hero_description || DEFAULT_SETTINGS.hero_description,
        contact_email: s.contact_email || DEFAULT_SETTINGS.contact_email,
        admin_notify_email: s.admin_notify_email || DEFAULT_SETTINGS.admin_notify_email,
        tiktok_handle: s.tiktok_handle || DEFAULT_SETTINGS.tiktok_handle,
        instagram_handle: s.instagram_handle || DEFAULT_SETTINGS.instagram_handle,
        linktree_url: s.linktree_url || DEFAULT_SETTINGS.linktree_url,
        delivery_kumasi_ghs: 0,
        delivery_nationwide_ghs: 0,
        delivery_note: cleanDeliveryNote,
        wholesale_tiers: cleanWholesaleTiers,
        wholesale_brands:
          Array.isArray(s.wholesale_brands) && s.wholesale_brands.length > 0
            ? s.wholesale_brands
            : DEFAULT_WHOLESALE_BRANDS,
        trust_pillars: cleanTrustPillars,
        logo_url: s.logo_url || DEFAULT_SETTINGS.logo_url,
        gift_box_url: s.gift_box_url || DEFAULT_SETTINGS.gift_box_url,
        bag_image_url: s.bag_image_url || DEFAULT_SETTINGS.bag_image_url,
        paystack_enabled: s.paystack_enabled !== false,
        paystack_public_key:
          s.paystack_public_key || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '',
        cloudinary_cloud_name:
          s.cloudinary_cloud_name || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
        cloudinary_upload_preset:
          s.cloudinary_upload_preset || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '',
        about_headline: s.about_headline || DEFAULT_SETTINGS.about_headline,
        about_story: s.about_story || DEFAULT_SETTINGS.about_story,
        faqs: cleanFaqs,
        shipping_cutoff_kumasi: s.shipping_cutoff_kumasi || DEFAULT_SETTINGS.shipping_cutoff_kumasi,
        shipping_cutoff_nationwide: s.shipping_cutoff_nationwide || DEFAULT_SETTINGS.shipping_cutoff_nationwide,
        shipping_extra_note: s.shipping_extra_note || '',
        return_window_hours: Number(s.return_window_hours || 48),
        returns_extra_note: s.returns_extra_note || '',
      };
    }

    return next;
  } catch (err) {
    console.warn('Supabase hydration fallback to local catalog:', err);
    return DEFAULT_STORE;
  }
}
