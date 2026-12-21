import { supabase, isSupabaseConfigured } from './supabase';
import {
  PERFUMES,
  SPRAYS_AND_DUOS,
  GIFTSETS,
  ACCESSORIES,
  CLIENT_REVIEWS,
  BRAND,
} from '../data/catalog';

export const DEFAULT_REELS = [
  {
    id: 'reel-hero-film',
    title: 'Signature Obsidian & Gold Mist',
    tag: 'BRAND FILM',
    productName: "Supremacy Collector's Edition",
    priceGhs: 700,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/supremacy-collectors-edition-boxed.webp',
  },
  {
    id: 'reel-khamrah',
    title: 'Khamrah Cut-Crystal Unboxing',
    tag: 'BEST SELLER',
    productName: 'Khamrah by Lattafa',
    priceGhs: 400,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/khamrah-lattafa-boxed.webp',
  },
  {
    id: 'reel-matelot',
    title: 'Matelot Client Review · Kumasi',
    tag: 'CLIENT REVIEW',
    productName: 'Matelot Spray & Deodorant',
    priceGhs: 210,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/matelot-duo-boxed.webp',
  },
  {
    id: 'reel-giftbox',
    title: 'Birthday Surprise Box Packing',
    tag: 'SURPRISE BOX',
    productName: 'Lattafa Pride 5-in-1 Giftset',
    priceGhs: 280,
    videoUrl: BRAND.assets.heroVideo,
    posterUrl: '/assets/products/boxed/lattafa-pride-giftset-boxed.webp',
  },
];

export const DEFAULT_SETTINGS = {
  announcement_text: 'Same-Day Kumasi Delivery · Free Birthday Gift Card on All Surprise Boxes',
  whatsapp_number: BRAND.whatsappNumber,
  usd_rate: 15.2,
  gbp_rate: 19.4,
  box_discount_pct: 5,
  store_hours: BRAND.hours,
  store_location: BRAND.location,
};

export const DEFAULT_STORE = {
  perfumes: PERFUMES.map((p, i) => ({
    ...p,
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
  })),
  sprays: SPRAYS_AND_DUOS,
  giftsets: GIFTSETS,
  accessories: ACCESSORIES,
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
 * Logs any customer order, custom surprise box, wholesale inquiry, or restock reservation
 * into public.porshmens_orders so it appears immediately inside /admin -> Orders.
 */
export async function logOrderToSupabase(payload) {
  const orderCode = payload.orderCode || generateOrderCode(payload.orderType === 'wholesale' ? 'WH' : 'PP');
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, orderCode };
  }
  try {
    const { error } = await supabase.from('porshmens_orders').insert({
      order_code: orderCode,
      order_type: payload.orderType || 'retail',
      status: 'new',
      customer_name: payload.customerName || '',
      customer_phone: payload.customerPhone || '',
      delivery_zone: payload.deliveryZone || 'Kumasi (Same-Day)',
      delivery_note: payload.deliveryNote || '',
      gift_note: payload.giftNote || '',
      items: payload.items || [],
      total_ghs: Number(payload.totalGhs || 0),
      currency: payload.currency || 'GHS',
    });
    if (error) console.warn('Order log warning:', error.message);
    return { ok: !error, orderCode };
  } catch (err) {
    console.warn('Order log fallback:', err);
    return { ok: false, orderCode };
  }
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
 * Hydrates live products, reels, reviews & store settings from Supabase.
 */
export async function fetchLiveStoreData() {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_STORE;
  }

  try {
    const [prodRes, reelRes, revRes, setRes] = await Promise.all([
      supabase.from('porshmens_products').select('*').order('display_order', { ascending: true }),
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

    if (!prodRes.error && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
      const mapped = prodRes.data.map((row) => ({
        id: row.slug || row.id,
        dbId: row.id,
        category: row.category,
        name: row.name,
        house: row.house || 'Porshmens',
        concentration: row.concentration || 'Eau de Parfum · 100ml',
        priceGhs: Number(row.price_ghs || 0),
        compareAtGhs: row.compare_at_ghs ? Number(row.compare_at_ghs) : undefined,
        gender: row.gender_label || 'Unisex',
        genderFilter: row.gender_filter || 'unisex',
        mood: row.mood || 'big-boss',
        moodLabel: row.mood_label || 'Signature',
        inStock: row.in_stock !== false,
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
      }));

      const perfumes = mapped.filter((x) => x.category === 'perfume');
      const sprays = mapped.filter((x) => x.category === 'spray');
      const giftsets = mapped.filter((x) => x.category === 'giftset');
      const accessories = mapped.filter((x) => x.category === 'accessory');

      if (perfumes.length) next.perfumes = perfumes;
      if (sprays.length) next.sprays = sprays;
      if (giftsets.length) next.giftsets = giftsets;
      if (accessories.length) next.accessories = accessories;
    }

    if (!reelRes.error && Array.isArray(reelRes.data) && reelRes.data.length > 0) {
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

    if (!revRes.error && Array.isArray(revRes.data) && revRes.data.length > 0) {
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
      next.settings = {
        announcement_text: setRes.data.announcement_text ?? DEFAULT_SETTINGS.announcement_text,
        whatsapp_number: setRes.data.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number,
        usd_rate: Number(setRes.data.usd_rate || DEFAULT_SETTINGS.usd_rate),
        gbp_rate: Number(setRes.data.gbp_rate || DEFAULT_SETTINGS.gbp_rate),
        box_discount_pct: Number(setRes.data.box_discount_pct ?? DEFAULT_SETTINGS.box_discount_pct),
        store_hours: setRes.data.store_hours || DEFAULT_SETTINGS.store_hours,
        store_location: setRes.data.store_location || DEFAULT_SETTINGS.store_location,
      };
    }

    return next;
  } catch (err) {
    console.warn('Supabase hydration fallback to local catalog:', err);
    return DEFAULT_STORE;
  }
}
