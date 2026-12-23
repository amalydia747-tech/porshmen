import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import { ScrollProgressBar } from './components/ShowroomReveal';
import FloorGuide from './components/FloorGuide';
import CinematicHero from './components/CinematicHero';
import TheScentBar from './components/TheScentBar';
import ScentMoodVault from './components/ScentMoodVault';
import KineticScentRibbon from './components/KineticScentRibbon';
import GiftAtelier from './components/GiftAtelier';
import SpraysAndAccessories from './components/SpraysAndAccessories';
import TikTokReelsWall from './components/TikTokReelsWall';
import SocialProofAndStore from './components/SocialProofAndStore';
import MistBagDropOverlay from './components/MistBagDropOverlay';
import MobileBagBar from './components/MobileBagBar';
import CartDrawer from './components/CartDrawer';
import CatalogSearchModal from './components/CatalogSearchModal';
import StoreInfoModal from './components/StoreInfoModal';
import ShopPage from './components/ShopPage';
import ProductDetailPage from './components/ProductDetailPage';
import LegalAndAboutPages from './components/LegalAndAboutPages';
import CookieConsentBanner from './components/CookieConsentBanner';
import InstallAppButton from './components/InstallAppButton';
import { BRAND } from './data/catalog';
import { DEFAULT_STORE, buildStoreWhatsAppUrl, fetchLiveStoreData } from './lib/storeSync';
import { applyPageSeo } from './utils/seo';
import { fragranceSound } from './utils/soundEngine';
import {
  applyDocumentThemeMeta,
  getStoreThemeConfig,
  getThemeCrestSrc,
  resolveStoreTheme,
} from './utils/storeThemes';

const ROOM_IDS = ['hero', 'scent-bar', 'mood-vault', 'gift-atelier', 'sprays-jewelry', 'reviews'];
const LIGHT_ROOMS = new Set(['gift-atelier', 'sprays-jewelry', 'reviews']);

export default function App() {
  const [route, setRoute] = useState(() =>
    typeof window !== 'undefined'
      ? { pathname: window.location.pathname, search: window.location.search }
      : { pathname: '/', search: '' }
  );
  const [currency, setCurrency] = useState('GHS');
  const [cartItems, setCartItems] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [storeInfoOpen, setStoreInfoOpen] = useState(false);
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const [bagPulseKey, setBagPulseKey] = useState(0);
  const [dropEvent, setDropEvent] = useState(null);
  const [activeRoom, setActiveRoom] = useState('hero');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [lockCount, setLockCount] = useState(0);
  const [liveStore, setLiveStore] = useState(() => {
    try {
      const cachedTheme =
        typeof window !== 'undefined' ? window.localStorage.getItem('porshmens_store_theme') : null;
      if (cachedTheme) {
        return {
          ...DEFAULT_STORE,
          settings: { ...DEFAULT_STORE.settings, store_theme: resolveStoreTheme(cachedTheme) },
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STORE;
  });

  const lenisRef = useRef(null);

  useEffect(() => {
    const onPop = () => {
      setRoute({ pathname: window.location.pathname, search: window.location.search });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to) => {
    if (typeof window === 'undefined') return;
    window.history.pushState({}, '', to);
    const parsed = new URL(to, window.location.origin);
    setRoute({ pathname: parsed.pathname, search: parsed.search });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    let mounted = true;
    fetchLiveStoreData().then((data) => {
      if (mounted) setLiveStore(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLockScroll = useCallback((locked) => {
    setLockCount((c) => Math.max(0, c + (locked ? 1 : -1)));
  }, []);

  useEffect(() => {
    const isTouch =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    if (isTouch) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const locked = Boolean(bagOpen || searchOpen || storeInfoOpen || lockCount > 0);
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [bagOpen, searchOpen, storeInfoOpen, lockCount]);

  useEffect(() => {
    const observers = [];
    ROOM_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveRoom(id);
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const jumpToRoom = useCallback((id) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    fragranceSound.setEnabled(next);
    if (next) fragranceSound.playCrystalClink();
  };

  const addToBag = useCallback((item, startRect) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...item, qty: 1 }];
    });

    setDropEvent({
      id: Date.now() + Math.random(),
      image: item.image,
      startRect,
      label: item.name.slice(0, 28),
    });
    setTimeout(() => setBagPulseKey((k) => k + 1), 560);
  }, []);

  const updateQty = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCartItems((prev) => prev.filter((it) => it.id !== id));
  };

  const totalBagCount = cartItems.reduce((sum, it) => sum + it.qty, 0);
  const subtotalGhs = cartItems.reduce((sum, it) => sum + it.priceGhs * it.qty, 0);

  const cleanPath = route.pathname.replace(/\/+$/, '') || '/';
  const isShopRoute = cleanPath === '/shop';
  const productMatch = cleanPath.match(/^\/product\/([^/]+)$/);
  const legalMatch = cleanPath.match(/^\/(about|shipping|privacy|terms|returns)$/);
  const searchParams = new URLSearchParams(route.search);
  const initialShopCat = searchParams.get('category') || 'all';
  const initialShopQuery = searchParams.get('q') || '';
  const previewThemeParam = searchParams.get('preview_theme');
  const activeStoreTheme = resolveStoreTheme(
    previewThemeParam || liveStore.settings?.store_theme || 'obsidian-gold'
  );
  const activeThemeConfig = getStoreThemeConfig(activeStoreTheme);
  const lightSectionActive = activeThemeConfig.lightNavAlways || LIGHT_ROOMS.has(activeRoom);

  useEffect(() => {
    applyDocumentThemeMeta(activeStoreTheme);
    if (!previewThemeParam) {
      try {
        window.localStorage.setItem('porshmens_store_theme', activeStoreTheme);
      } catch {
        // ignore storage errors
      }
    }
  }, [activeStoreTheme, previewThemeParam]);

  useEffect(() => {
    if (productMatch) return; // ProductDetailPage sets its own rich Product JSON-LD SEO
    if (isShopRoute) {
      applyPageSeo({
        title: 'Shop All Perfumes, Gift Sets & Gold Jewelry — Porshmens Perfume Ghana',
        description:
          'Browse and filter all 100% original Lattafa, Afnan & Armaf perfumes, mini gift sets, body sprays, necklaces, bracelets & anklets with same-day Kumasi & nationwide Ghana delivery.',
        path: `/shop${route.search || ''}`,
      });
    } else if (legalMatch) {
      const p = legalMatch[1];
      const map = {
        about: {
          title: 'About Us & FAQ — Porshmens Perfume Kumasi, Ghana',
          description:
            'Discover Porshmens Perfume in Atonsu, Kumasi: 100% original sealed Middle Eastern & designer fragrances, birthday surprise boxes, wholesale supply & nationwide Ghana delivery.',
        },
        shipping: {
          title: 'Shipping & Delivery Policy (Kumasi, Nationwide Ghana & Worldwide) — Porshmens Perfume',
          description:
            'Same-day Kumasi rider delivery, next-day bubble-wrapped parcel delivery across all 16 regions of Ghana, diaspora birthday gifting from UK/USA/Canada, and DHL Express international shipping.',
        },
        returns: {
          title: 'Returns, Refunds & 100% Authenticity Policy — Porshmens Perfume',
          description:
            'Read Porshmens Perfume’s 100% sealed authenticity guarantee, 48-hour exchange/refund policy, and Kumasi & nationwide delivery inspection rules.',
        },
        privacy: {
          title: 'Privacy Policy — Porshmens Perfume Ghana',
          description:
            'How Porshmens Perfume protects your order information, Paystack payment privacy, and cookie preferences under the Ghana Data Protection Act.',
        },
        terms: {
          title: 'Terms & Conditions — Porshmens Perfume Ghana',
          description:
            'Terms of purchase, GHS pricing, Paystack MoMo/Card payments, delivery zones, custom surprise boxes, and wholesale orders at Porshmens Perfume.',
        },
      };
      applyPageSeo({ ...map[p], path: `/${p}` });
    } else {
      applyPageSeo({
        title: 'Porshmens Perfume — Original Perfumes & Luxury Gift Boxes in Kumasi, Ghana',
        description:
          'Shop 100% original Lattafa, Afnan & Armaf perfumes, custom birthday surprise gift boxes, body sprays & 18k gold jewelry at Porshmens Perfume in Atonsu, Kumasi with nationwide Ghana delivery.',
        path: '/',
      });
    }
  }, [cleanPath, route.search, isShopRoute, productMatch, legalMatch]);

  if (isShopRoute || productMatch || legalMatch) {
    return (
      <div className="porshmens-storefront min-h-screen" data-store-theme={activeStoreTheme}>
        {isShopRoute ? (
          <ShopPage
            liveStore={liveStore}
            initialCategory={initialShopCat}
            initialQuery={initialShopQuery}
            currency={currency}
            onCurrencyChange={setCurrency}
            bagCount={totalBagCount}
            onOpenBag={() => setBagOpen(true)}
            onAddToBag={addToBag}
            onNavigate={navigate}
          />
        ) : productMatch ? (
          <ProductDetailPage
            productSlug={decodeURIComponent(productMatch[1])}
            liveStore={liveStore}
            currency={currency}
            onCurrencyChange={setCurrency}
            bagCount={totalBagCount}
            onOpenBag={() => setBagOpen(true)}
            onAddToBag={addToBag}
            onNavigate={navigate}
          />
        ) : (
          <LegalAndAboutPages
            page={legalMatch[1]}
            settings={liveStore.settings}
            bagCount={totalBagCount}
            onOpenBag={() => setBagOpen(true)}
            onNavigate={navigate}
          />
        )}

        <MobileBagBar
          count={totalBagCount}
          subtotalGhs={subtotalGhs}
          currency={currency}
          hidden={bagOpen || searchOpen || storeInfoOpen}
          onOpenBag={() => setBagOpen(true)}
        />
        <MistBagDropOverlay dropEvent={dropEvent} onFinish={() => setDropEvent(null)} />
        <CartDrawer
          open={bagOpen}
          onClose={() => setBagOpen(false)}
          items={cartItems}
          currency={currency}
          settings={liveStore.settings}
          onCurrencyChange={setCurrency}
          onUpdateQty={updateQty}
          onRemove={removeItem}
          onClear={() => setCartItems([])}
        />
        <CookieConsentBanner
          forceOpen={cookieSettingsOpen}
          onCloseForce={() => setCookieSettingsOpen(false)}
          onNavigate={navigate}
        />
      </div>
    );
  }

  return (
    <div
      className="porshmens-storefront min-h-screen bg-[#050505] text-white"
      data-store-theme={activeStoreTheme}
    >
      <Preloader storeTheme={activeStoreTheme} />
      <CustomCursor />

      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        bagCount={totalBagCount}
        bagPulseKey={bagPulseKey}
        onOpenBag={() => setBagOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onJumpTo={jumpToRoom}
        onNavigate={navigate}
        activeRoom={activeRoom}
        lightSectionActive={lightSectionActive}
        storeTheme={activeStoreTheme}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <ScrollProgressBar />
      <FloorGuide activeRoom={activeRoom} light={lightSectionActive} onJumpTo={jumpToRoom} />

      <main>
        {liveStore.settings?.announcement_text && (
          <div className="store-announcement-bar bg-gradient-to-r from-[#B88B24] via-[#F2D98D] to-[#D4AF37] text-[#050505] text-center py-1.5 px-4 text-[10.5px] sm:text-[11.5px] font-semibold tracking-wide mt-[62px] md:mt-[68px]">
            {liveStore.settings.announcement_text}
          </div>
        )}

        <CinematicHero
          onJumpTo={jumpToRoom}
          hasBanner={Boolean(liveStore.settings?.announcement_text)}
          settings={liveStore.settings}
        />

        <TheScentBar
          currency={currency}
          perfumes={liveStore.perfumes}
          settings={liveStore.settings}
          onAddToBag={addToBag}
          onLockScroll={handleLockScroll}
          onNavigate={navigate}
        />

        <ScentMoodVault
          currency={currency}
          perfumes={liveStore.perfumes}
          sprays={liveStore.sprays}
          onAddToBag={addToBag}
        />

        <KineticScentRibbon />

        <GiftAtelier
          currency={currency}
          perfumes={liveStore.perfumes}
          sprays={liveStore.sprays}
          giftsets={liveStore.giftsets}
          accessories={liveStore.accessories}
          settings={liveStore.settings}
          onAddToBag={addToBag}
          onNavigate={navigate}
        />

        <SpraysAndAccessories
          currency={currency}
          sprays={liveStore.sprays}
          accessories={liveStore.accessories}
          categories={liveStore.categories}
          totalProductsCount={liveStore.allProducts.length}
          settings={liveStore.settings}
          onAddToBag={addToBag}
          onNavigate={navigate}
        />

        <TikTokReelsWall
          reels={liveStore.reels}
          currency={currency}
          settings={liveStore.settings}
          onLockScroll={handleLockScroll}
        />

        <SocialProofAndStore
          reviews={liveStore.reviews}
          products={liveStore.allProducts}
          settings={liveStore.settings}
          onOpenStoreInfo={() => setStoreInfoOpen(true)}
        />
      </main>

      {/* Deep Jet-Black & Liquid-Gold Footer */}
      <footer className="bg-[#050505] text-white py-16 border-t border-[#D4AF37]/25">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <img
                src={getThemeCrestSrc(activeStoreTheme, false, liveStore.settings?.logo_url)}
                alt="Porshmens Perfume"
                className="w-12 h-12 object-contain"
              />
              <div>
                <span className="font-royal text-xl tracking-[0.18em] font-semibold block text-gold-gradient">
                  PORSHMENS PERFUME
                </span>
                <span className="text-[11px] uppercase tracking-[0.2em] text-white/55">
                  {liveStore.settings?.store_location || BRAND.location}
                </span>
              </div>
            </div>
            <p className="text-[14px] text-white/70 max-w-sm leading-relaxed">
              {BRAND.tagline} — {BRAND.subTagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                onClick={() => navigate('/shop')}
                className="rounded-full px-4 py-2 bg-gold-gradient text-[#050505] text-xs font-bold cursor-pointer"
              >
                Shop All Products →
              </button>
              <InstallAppButton mode="store" />
              <button
                onClick={() => setSearchOpen(true)}
                className="rounded-full px-4 py-2 border border-white/20 text-xs font-semibold hover:border-[#D4AF37] hover:text-[#F6E2A5] transition-colors cursor-pointer"
              >
                Quick Search
              </button>
              <button
                onClick={() => setStoreInfoOpen(true)}
                className="rounded-full px-4 py-2 border border-white/20 text-xs font-semibold hover:border-[#D4AF37] hover:text-[#F6E2A5] transition-colors cursor-pointer"
              >
                Authenticity &amp; Delivery
              </button>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-[13.5px] text-white/70">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-3">
              Explore
            </p>
            {[
              { id: 'hero', label: 'Home Film' },
              { id: 'scent-bar', label: 'The Scent Bar' },
              { id: 'mood-vault', label: 'Scent Moods' },
              { id: 'gift-atelier', label: 'Gift Atelier & Surprise Box' },
              { id: 'sprays-jewelry', label: 'Body Sprays & Wholesale' },
              { id: 'reviews', label: 'Kumasi Boutique & Reviews' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => jumpToRoom(item.id)}
                className="block hover:text-[#F6E2A5] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              Concierge &amp; Wholesale
            </p>
            <p className="text-base font-medium text-white">
              +{liveStore.settings?.whatsapp_number || BRAND.whatsappNumber}
            </p>
            <p className="text-sm text-white/65">
              {liveStore.settings?.contact_email || BRAND.email}
            </p>
            <p className="text-xs text-white/50 pt-1">
              {liveStore.settings?.store_hours || BRAND.hours} · MTN MoMo · Telecel Cash · Nationwide Delivery
            </p>
            <a
              href={buildStoreWhatsAppUrl(
                'Hello Porshmens Perfume! I am visiting your website and would love a scent recommendation.',
                liveStore.settings?.whatsapp_number
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-3 rounded-full bg-gold-gradient text-[#050505] px-5 py-2.5 text-[12.5px] font-semibold shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
            >
              <img
                src="/icons/payments/whatsapp.jpg"
                alt="WhatsApp"
                className="w-5 h-5 rounded-full object-cover bg-white p-0.5"
              />
              Chat on WhatsApp →
            </a>

            <div className="pt-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                Accepted Payments
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { src: '/icons/payments/mtn.jpg', alt: 'MTN Mobile Money', cls: 'bg-[#FFCC00]' },
                  { src: '/icons/payments/telecel.jpg', alt: 'Telecel Cash', cls: 'bg-white' },
                  { src: '/icons/payments/airtel.webp', alt: 'AirtelTigo Money', cls: 'bg-white' },
                  { src: '/icons/payments/card.png', alt: 'Visa & Mastercard', cls: 'bg-white' },
                ].map((badge) => (
                  <span
                    key={badge.alt}
                    title={badge.alt}
                    className={`h-8 px-2 rounded-lg border border-white/15 inline-flex items-center justify-center overflow-hidden ${badge.cls}`}
                  >
                    <img
                      src={badge.src}
                      alt={badge.alt}
                      className="h-6 w-auto max-w-[54px] object-contain"
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 mt-12 pt-6 border-t border-white/10 flex flex-col gap-4 text-xs text-white/55">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2">
            <button onClick={() => navigate('/about')} className="hover:text-[#F6E2A5] cursor-pointer">
              About Us &amp; FAQ
            </button>
            <button onClick={() => navigate('/shipping')} className="hover:text-[#F6E2A5] cursor-pointer">
              Shipping Policy
            </button>
            <button onClick={() => navigate('/returns')} className="hover:text-[#F6E2A5] cursor-pointer">
              Returns &amp; Authenticity
            </button>
            <button onClick={() => navigate('/privacy')} className="hover:text-[#F6E2A5] cursor-pointer">
              Privacy Policy
            </button>
            <button onClick={() => navigate('/terms')} className="hover:text-[#F6E2A5] cursor-pointer">
              Terms &amp; Conditions
            </button>
            <button
              onClick={() => setCookieSettingsOpen(true)}
              className="hover:text-[#F6E2A5] cursor-pointer"
            >
              Cookie Settings
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-white/45 pt-2 border-t border-white/6">
            <span>© {new Date().getFullYear()} {BRAND.fullName} · porshmensperfume.com · All rights reserved.</span>
            <div className="flex items-center gap-4">
              <a
                href={liveStore.settings?.linktree_url || BRAND.linktree}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#F6E2A5]"
              >
                TikTok {liveStore.settings?.tiktok_handle || BRAND.tiktok}
              </a>
              <span>·</span>
              <span>IG {liveStore.settings?.instagram_handle || BRAND.instagram}</span>
            </div>
          </div>
        </div>
      </footer>

      <MobileBagBar
        count={totalBagCount}
        subtotalGhs={subtotalGhs}
        currency={currency}
        hidden={bagOpen || searchOpen || storeInfoOpen || lockCount > 0}
        onOpenBag={() => setBagOpen(true)}
      />

      <MistBagDropOverlay dropEvent={dropEvent} onFinish={() => setDropEvent(null)} />

      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cartItems}
        currency={currency}
        settings={liveStore.settings}
        onCurrencyChange={setCurrency}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        onClear={() => setCartItems([])}
      />

      <CatalogSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        currency={currency}
        liveStore={liveStore}
        onAddToBag={addToBag}
      />

      <StoreInfoModal
        open={storeInfoOpen}
        onClose={() => setStoreInfoOpen(false)}
        settings={liveStore.settings}
      />

      <CookieConsentBanner
        forceOpen={cookieSettingsOpen}
        onCloseForce={() => setCookieSettingsOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
