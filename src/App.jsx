import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import { ScrollProgressBar } from './components/ShowroomReveal';
import FloorGuide from './components/FloorGuide';
import SiteFooter from './components/SiteFooter';
import CinematicHero from './components/CinematicHero';
import TheScentBar from './components/TheScentBar';
import HomeCatalogGrid from './components/HomeCatalogGrid';
import { ResellerBudgetTeaser } from './components/ResellerBudgetBanner';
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
import { BRAND } from './data/catalog';
import { DEFAULT_STORE, fetchLiveStoreData } from './lib/storeSync';
import { applyPageSeo } from './utils/seo';
import { fragranceSound } from './utils/soundEngine';

const ROOM_IDS = ['hero', 'scent-bar', 'catalog', 'mood-vault', 'gift-atelier', 'sprays-jewelry', 'reels', 'reviews'];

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
  const [liveStore, setLiveStore] = useState(DEFAULT_STORE);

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
    let rafId = 0;
    const updateActiveRoom = () => {
      const marker = window.innerHeight * 0.38;
      let current = ROOM_IDS[0];
      for (const id of ROOM_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= marker) {
          current = id;
        }
      }
      setActiveRoom((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActiveRoom();
      });
    };

    updateActiveRoom();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [route.pathname, liveStore]);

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

  useEffect(() => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.storeTheme;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#FFFFFF');
    }
    try {
      window.localStorage.removeItem('porshmens_store_theme');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (productMatch) return; // ProductDetailPage sets its own rich Product JSON-LD SEO
    if (isShopRoute) {
      applyPageSeo({
        title: 'Shop All Perfumes, Gift Sets & Gold Jewelry — Porshmens Perfume Ghana',
        description:
          'Browse and filter all 100% original Lattafa, Afnan & Armaf perfumes, mini gift sets, body sprays, necklaces, bracelets & anklets with nationwide Ghana delivery.',
        path: `/shop${route.search || ''}`,
      });
    } else if (legalMatch) {
      const p = legalMatch[1];
      const map = {
        about: {
          title: 'About Us & FAQ — Porshmens Perfume Ghana',
          description:
            'Discover Porshmens Perfume: 100% original sealed Middle Eastern & designer fragrances, birthday surprise boxes, wholesale supply & nationwide Ghana delivery.',
        },
        shipping: {
          title: 'Shipping & Delivery Policy (Nationwide Ghana & Worldwide) — Porshmens Perfume',
          description:
            'Fast, bubble-wrapped nationwide delivery across all 16 regions of Ghana, free shop pickup, diaspora birthday gifting from UK/USA/Canada, and international shipping.',
        },
        returns: {
          title: 'Returns, Refunds & 100% Authenticity Policy — Porshmens Perfume',
          description:
            'Read Porshmens Perfume’s 100% sealed authenticity guarantee, 48-hour exchange/refund policy, and nationwide delivery inspection rules.',
        },
        privacy: {
          title: 'Privacy Policy — Porshmens Perfume Ghana',
          description:
            'How Porshmens Perfume protects your order information, Paystack payment privacy, and cookie preferences under the Ghana Data Protection Act.',
        },
        terms: {
          title: 'Terms & Conditions — Porshmens Perfume Ghana',
          description:
            'Terms of purchase, GHS pricing, Paystack MoMo/Card payments, nationwide delivery, custom surprise boxes, and wholesale orders at Porshmens Perfume.',
        },
      };
      applyPageSeo({ ...map[p], path: `/${p}` });
    } else {
      applyPageSeo({
        title: 'Porshmens Perfume — Original Perfumes & Luxury Gift Boxes in Ghana',
        description:
          'Shop 100% original Lattafa, Afnan & Armaf perfumes, custom birthday surprise gift boxes, body sprays & 18k gold jewelry at Porshmens Perfume with nationwide Ghana delivery.',
        path: '/',
      });
    }
  }, [cleanPath, route.search, isShopRoute, productMatch, legalMatch]);

  if (isShopRoute || productMatch || legalMatch) {
    return (
      <div className="porshmens-storefront min-h-screen flex flex-col bg-white text-[#1A1115]">
        <ScrollProgressBar />
        <div className="flex-1">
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
        </div>

        <SiteFooter
          settings={liveStore.settings}
          onNavigate={navigate}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenStoreInfo={() => setStoreInfoOpen(true)}
          onOpenCookieSettings={() => setCookieSettingsOpen(true)}
        />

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

  return (
    <div className="porshmens-storefront min-h-screen bg-white text-[#1F1218]">
      <Preloader />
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
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <ScrollProgressBar />
      <FloorGuide activeRoom={activeRoom} onJumpTo={jumpToRoom} />

      <main>
        {liveStore.settings?.announcement_text && (
          <div className="store-announcement-bar bg-[#E83E8C] text-white text-center py-2 px-4 text-[10.5px] sm:text-[11.5px] font-bold tracking-wide mt-[62px] md:mt-[68px]">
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

        <HomeCatalogGrid
          allProducts={liveStore.allProducts}
          categories={liveStore.categories}
          currency={currency}
          onAddToBag={addToBag}
          onNavigate={navigate}
        />

        <ResellerBudgetTeaser onJumpTo={jumpToRoom} />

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
          allProducts={liveStore.allProducts}
          currency={currency}
          settings={liveStore.settings}
          onAddToBag={addToBag}
          onLockScroll={handleLockScroll}
        />

        <SocialProofAndStore
          reviews={liveStore.reviews}
          products={liveStore.allProducts}
          settings={liveStore.settings}
          onOpenStoreInfo={() => setStoreInfoOpen(true)}
        />
      </main>

      {/* Shared Bold Solid Rich Pink (#D81B60) Boutique Footer */}
      <SiteFooter
        settings={liveStore.settings}
        onNavigate={navigate}
        onJumpTo={jumpToRoom}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenStoreInfo={() => setStoreInfoOpen(true)}
        onOpenCookieSettings={() => setCookieSettingsOpen(true)}
      />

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
