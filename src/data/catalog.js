import catalogData from './catalogData.json';

export const BRAND = catalogData.brand;
export const PERFUMES = catalogData.perfumes;
export const SPRAYS_AND_DUOS = catalogData.spraysAndDuos;
export const GIFTSETS = catalogData.giftsets;
export const ACCESSORIES = catalogData.accessories;

export const ALL_SHOPPABLE_ITEMS = [
  ...PERFUMES.map((p) => ({
    ...p,
    kind: 'Perfume',
    primaryImage: p.images.flacon,
    secondaryImage: p.images.boxed,
  })),
  ...SPRAYS_AND_DUOS.map((s) => ({
    ...s,
    kind: 'Body Spray & Duo',
    primaryImage: s.images.flacon,
    secondaryImage: s.images.boxed,
  })),
  ...GIFTSETS.map((g) => ({
    ...g,
    kind: 'Gift Set',
    primaryImage: g.images.studio,
    secondaryImage: g.images.boxed,
  })),
  ...ACCESSORIES.map((a) => ({
    ...a,
    kind: a.category,
    house: 'Porshmens Fine Accents',
    primaryImage: a.image,
    secondaryImage: a.image,
  })),
];

export const MOOD_FILTERS = [
  { id: 'all', label: 'ALL MOODS', subtitle: 'Full Signature Vault' },
  { id: 'big-boss', label: 'BIG BOSS & OUD', subtitle: 'Commanding · Smoky · Rich' },
  { id: 'sweet-gourmand', label: 'SWEET & GOURMAND', subtitle: 'Amber · Cinnamon · Solar Gold' },
  { id: 'night-intense', label: 'NIGHT OUT', subtitle: 'Ruby · Spiced · Magnetic' },
  { id: 'fresh-everyday', label: 'FRESH & DAILY', subtitle: 'Crisp · Pineapple · Marine' },
];

export const WHOLESALE_TIERS = [
  {
    id: 'starter',
    title: 'Starter Reseller',
    qty: '6 – 11 Bottles',
    discount: 'Wholesale Tier 1',
    perks: 'Mix any Lattafa, Afnan, Armaf or Rave bestsellers · Sealed authentic cartons · Same-day Kumasi dispatch',
  },
  {
    id: 'boutique',
    title: 'Boutique Assortment',
    qty: '12 – 23 Bottles',
    discount: 'Wholesale Tier 2',
    perks: 'Priority reseller margin · Includes Giftsets & Matelot duos · Free branded gift bags on request',
  },
  {
    id: 'carton',
    title: 'Master Carton / Event Bulk',
    qty: '24+ Bottles',
    discount: 'Best Bulk Rate',
    perks: 'Direct distributor pricing · Ideal for shops, wedding favors & corporate gifting · Nationwide VIP courier',
  },
];

export const CLIENT_REVIEWS = [
  {
    id: 'rev-1',
    customer: 'Kwame O. · Kumasi',
    product: "Supremacy Collector's Edition",
    tag: 'BIG BOSS PICK',
    quote: 'Sprayed twice before church and my shirt still smelled rich the next morning. Original sealed bottle — zero doubt.',
  },
  {
    id: 'rev-2',
    customer: 'Abena M. · East Legon, Accra',
    product: 'Birthday Surprise Box + Khamrah',
    tag: 'SURPRISE GIFT',
    quote: 'Ordered a birthday surprise box with Khamrah and the gold bracelet for my sister. The packaging alone made her scream!',
  },
  {
    id: 'rev-3',
    customer: 'Daniel K. · Atonsu, Kumasi',
    product: 'Matelot Spray & Deodorant Duo',
    tag: 'TIKTOK CLIENT REVIEW',
    quote: 'Cleanest everyday fresh combo under GHS 220. Delivery reached me in Atonsu in less than an hour.',
  },
  {
    id: 'rev-4',
    customer: 'Nadia B. · Takoradi',
    product: 'Lattafa Pride 5-in-1 Giftset',
    tag: 'WHOLESALE & GIFTING',
    quote: 'Bought two 5-in-1 sets for gifts and ended up restocking for my mini-shop. Porshmens never misses on authenticity.',
  },
];

export const CURRENCY_RATES = {
  GHS: { symbol: 'GHS ', rate: 1, decimals: 0 },
  USD: { symbol: '$', rate: 1 / 15.2, decimals: 2 },
  GBP: { symbol: '£', rate: 1 / 19.4, decimals: 2 },
};

// Allows live Supabase store settings to update USD & GBP rates globally at runtime
export function setLiveCurrencyRates(usdRate, gbpRate) {
  const u = Number(usdRate);
  const g = Number(gbpRate);
  if (Number.isFinite(u) && u > 0) CURRENCY_RATES.USD.rate = 1 / u;
  if (Number.isFinite(g) && g > 0) CURRENCY_RATES.GBP.rate = 1 / g;
}

export function formatPrice(amountGhs, currency = 'GHS') {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.GHS;
  const val = Number(amountGhs || 0) * cfg.rate;
  return `${cfg.symbol}${val.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  })}`;
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
