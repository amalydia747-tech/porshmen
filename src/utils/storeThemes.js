/**
 * Curated Storefront Theme Registry (Single Source of Truth)
 * - obsidian-gold: Current live Obsidian Black, Metallic Gold & White look (100% preserved)
 * - mui-navy-rose: Material UI 1 — Solid Blue-Black, Crisp White & Rose Pink (zero glassmorphism)
 * - mui-white-pink: Material UI 2 — Pure White Material App Bar, Deep Navy & Signature Pink (zero glassmorphism)
 * - mui-soft-blush: Material UI 3 — Soft Tonal Blush Pink, Crisp White & Deep Blue-Black (zero glassmorphism)
 */
export const STORE_THEMES = [
  {
    id: 'obsidian-gold',
    name: 'Obsidian Black & Gold',
    shortTag: 'Current Classic',
    styleLabel: 'Signature Dark Luxury',
    description:
      'Your original deep obsidian black, liquid metallic gold, and crisp white boutique look — preserved 100% intact.',
    metaColor: '#050505',
    lightNavAlways: false,
    swatches: [
      { label: 'Obsidian', hex: '#050505' },
      { label: 'White', hex: '#FFFFFF' },
      { label: 'Gold', hex: '#D4AF37' },
      { label: 'Champagne', hex: '#F6E2A5' },
    ],
    preview: {
      navBg: '#050505',
      navText: '#F6E2A5',
      heroBg: '#050505',
      ctaBg: '#D4AF37',
      ctaText: '#050505',
      surfaceBg: '#FFFFFF',
      cardBg: '#F8F8FA',
      accent: '#D4AF37',
    },
  },
  {
    id: 'mui-navy-rose',
    name: 'Blue-Black, White & Rose Pink',
    shortTag: 'Material UI · Recommended',
    styleLabel: 'Solid Material · Zero Glass',
    description:
      'Solid Midnight Blue-Black top bar & hero, crisp white elevated cards, and solid Rose-Pink action buttons. Appeals cleanly to both women & men.',
    metaColor: '#0B162C',
    lightNavAlways: false,
    swatches: [
      { label: 'White', hex: '#FFFFFF' },
      { label: 'Blue-Black', hex: '#0B162C' },
      { label: 'Rose Pink', hex: '#D84A7E' },
      { label: 'Tonal Blush', hex: '#FBE4EE' },
    ],
    preview: {
      navBg: '#0B162C',
      navText: '#FFFFFF',
      heroBg: '#0B162C',
      ctaBg: '#D84A7E',
      ctaText: '#FFFFFF',
      surfaceBg: '#F6F7FA',
      cardBg: '#FFFFFF',
      accent: '#D84A7E',
    },
  },
  {
    id: 'mui-white-pink',
    name: 'Crisp White & Pink Lead',
    shortTag: 'Material UI · Bright Shop',
    styleLabel: 'Solid Material · Zero Glass',
    description:
      'Pure white elevated Material app bar and bright shopping canvas paired with sharp Blue-Black ink and vibrant solid Pink buttons.',
    metaColor: '#FFFFFF',
    lightNavAlways: true,
    swatches: [
      { label: 'Pure White', hex: '#FFFFFF' },
      { label: 'Deep Navy', hex: '#0A152B' },
      { label: 'Signature Pink', hex: '#D63372' },
      { label: 'Soft Surface', hex: '#F7F8FB' },
    ],
    preview: {
      navBg: '#FFFFFF',
      navText: '#0A152B',
      heroBg: '#0A152B',
      ctaBg: '#D63372',
      ctaText: '#FFFFFF',
      surfaceBg: '#F7F8FB',
      cardBg: '#FFFFFF',
      accent: '#D63372',
    },
  },
  {
    id: 'mui-soft-blush',
    name: 'Soft Blush Tonal',
    shortTag: 'Material UI · Boutique Pink',
    styleLabel: 'Solid Material · Zero Glass',
    description:
      'Material 3 soft matte blush-pink tonal highlights & gift studio anchored by pure white cards and deep Blue-Black filled buttons.',
    metaColor: '#FFFFFF',
    lightNavAlways: true,
    swatches: [
      { label: 'Crisp White', hex: '#FFFFFF' },
      { label: 'Tonal Pink', hex: '#F8DCE7' },
      { label: 'Blue-Black', hex: '#0B162C' },
      { label: 'Rose Accent', hex: '#C23B71' },
    ],
    preview: {
      navBg: '#FFFFFF',
      navText: '#0B162C',
      heroBg: '#F8DCE7',
      ctaBg: '#0B162C',
      ctaText: '#FFFFFF',
      surfaceBg: '#FAF7F9',
      cardBg: '#FFFFFF',
      accent: '#C23B71',
    },
  },
];

export const VALID_STORE_THEME_IDS = new Set(STORE_THEMES.map((t) => t.id));

export function resolveStoreTheme(raw) {
  return VALID_STORE_THEME_IDS.has(raw) ? raw : 'obsidian-gold';
}

export function getStoreThemeConfig(raw) {
  const id = resolveStoreTheme(raw);
  return STORE_THEMES.find((t) => t.id === id) || STORE_THEMES[0];
}

export function isMuiTheme(raw) {
  return resolveStoreTheme(raw).startsWith('mui-');
}

export function getThemeCrestSrc(themeId, onLightSurface = false, customLogoUrl = '') {
  const id = resolveStoreTheme(themeId);
  if (id === 'obsidian-gold') {
    if (!onLightSurface && customLogoUrl) return customLogoUrl;
    return onLightSurface ? '/assets/brand/pp-crest-dark.svg' : '/assets/brand/pp-crest-gold.svg';
  }
  return onLightSurface ? '/assets/brand/pp-crest-navy.svg' : '/assets/brand/pp-crest-rose.svg';
}

export function applyDocumentThemeMeta(themeId) {
  if (typeof document === 'undefined') return;
  const cfg = getStoreThemeConfig(themeId);
  document.documentElement.dataset.storeTheme = cfg.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', cfg.metaColor);
}
