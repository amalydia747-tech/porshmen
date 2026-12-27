import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ShoppingBag,
  MessageCircle,
  Droplets,
  Share2,
  Check,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Flame,
  BellRing,
} from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { LUXURY_EASE, EditorialRise, MaskedHeading } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';
import { applyPageSeo, buildProductJsonLd } from '../utils/seo';

const MIST_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  dx: 40 + (i % 5) * 22 + Math.sin(i * 1.9) * 16,
  dy: -28 + ((i * 17) % 64) - 20,
  size: 3 + (i % 3) * 2,
  delay: (i % 4) * 0.025,
}));

export default function ProductDetailPage({
  productSlug,
  liveStore,
  currency,
  onCurrencyChange,
  bagCount,
  onOpenBag,
  onAddToBag,
  onNavigate,
}) {
  const allProducts = liveStore.allProducts || [];
  const product = useMemo(
    () => allProducts.find((p) => p.id === productSlug) || allProducts[0],
    [allProducts, productSlug]
  );

  const [activePhoto, setActivePhoto] = useState('flacon');
  const [qty, setQty] = useState(1);
  const [mistKey, setMistKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const mainImgRef = useRef(null);

  useEffect(() => {
    setActivePhoto('flacon');
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productSlug]);

  useEffect(() => {
    if (!product) return;
    applyPageSeo({
      title: `${product.name} (${product.house}) — GHS ${Number(product.priceGhs || 0).toLocaleString()} | Porshmens Perfume Ghana`,
      description:
        product.tagline ||
        `Buy 100% original ${product.name} by ${product.house} in Kumasi & across Ghana at Porshmens Perfume.`,
      path: `/product/${product.id}`,
      image: product.images?.flacon || product.image,
      type: 'product',
      jsonLd: buildProductJsonLd(product),
    });
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = allProducts.filter((p) => p.id !== product.id && p.category === product.category);
    const others = allProducts.filter((p) => p.id !== product.id && p.category !== product.category);
    return [...sameCat, ...others].slice(0, 4);
  }, [allProducts, product]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F7F7F9] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="font-royal text-2xl">Product Not Found</p>
        <button
          onClick={() => onNavigate('/shop')}
          className="rounded-full bg-[#050505] text-[#F6E2A5] px-6 py-3 text-xs font-semibold cursor-pointer"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const primaryImg = product.images?.flacon || product.image;
  const boxedImg = product.images?.boxed && product.images.boxed !== primaryImg ? product.images.boxed : null;
  const isScent = product.category === 'perfume' || product.category === 'spray';
  const hasNotes =
    isScent &&
    ((product.notes?.top || []).length > 0 ||
      (product.notes?.heart || []).length > 0 ||
      (product.notes?.base || []).length > 0);
  const saveAmt =
    product.compareAtGhs && product.compareAtGhs > product.priceGhs
      ? product.compareAtGhs - product.priceGhs
      : 0;

  const handleAddMultiple = () => {
    const rect = mainImgRef.current?.getBoundingClientRect();
    for (let i = 0; i < qty; i++) {
      onAddToBag(
        {
          id: product.id,
          name: product.house ? `${product.name} (${product.house})` : product.name,
          priceGhs: product.priceGhs,
          image: primaryImg,
          subtitle: product.concentration || product.subCategory || product.category,
        },
        i === 0 ? rect : null
      );
    }
  };

  const handleWhatsAppBuy = async () => {
    const orderCode = generateOrderCode(product.inStock ? 'PP' : 'RS');
    await logOrderToSupabase({
      orderCode,
      orderType: product.inStock ? 'retail' : 'restock',
      deliveryZone: product.inStock ? 'Direct Product Order' : 'Restock Reservation',
      items: [{ id: product.id, name: product.name, qty, priceGhs: product.priceGhs }],
      totalGhs: product.priceGhs * qty,
      currency,
    });
    const msg = product.inStock
      ? `Hello Porshmens Perfume! Order Ref: *${orderCode}*\nI'd like to order ${qty}× *${product.name}* (${product.house}) — Total: GHS ${(product.priceGhs * qty).toLocaleString()}.`
      : `Hello Porshmens Perfume! Restock Ref: *${orderCode}*\nPlease reserve *${product.name}* (${product.house}) for me when the next drop lands!`;
    window.open(buildStoreWhatsAppUrl(msg, liveStore.settings?.whatsapp_number), '_blank', 'noopener,noreferrer');
  };

  const handleShare = async () => {
    const shareUrl = `https://porshmensperfume.com/product/${encodeURIComponent(product.id)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — Porshmens Perfume`,
          text: `${product.name} (${formatPrice(product.priceGhs, currency)}) at Porshmens Perfume Kumasi`,
          url: shareUrl,
        });
        return;
      } catch {}
    }
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="min-h-screen bg-white text-[#1F1218] pb-28 md:pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white  text-[#1F1218] border-b border-neutral-200 shadow-[0_4px_18px_rgba(232,62,140,0.06)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => onNavigate('/shop')}
              className="w-9 h-9 rounded-full border border-neutral-200 bg-neutral-50 text-[#B81D65] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer flex-shrink-0 transition-colors"
              aria-label="Back to Shop"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <img
                src="/assets/brand/pp-crest-pink.svg"
                alt="Porshmens"
                className="w-8 h-8 object-contain"
              />
              <span className="font-royal text-sm tracking-[0.16em] text-[#1F1218] font-bold hidden sm:inline">
                PORSHMENS
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-0.5 text-[10.5px] font-bold">
              {['GHS', 'USD', 'GBP'].map((c) => (
                <button
                  key={c}
                  onClick={() => onCurrencyChange(c)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer ${
                    currency === c ? 'bg-[#E83E8C] text-white' : 'text-[#64505A]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={handleShare}
              className="rounded-full border border-neutral-200 bg-neutral-50 text-[#B81D65] hover:border-[#E83E8C] px-3 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-[#E83E8C]" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
            </button>
            <button
              onClick={onOpenBag}
              className="rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-[0_6px_16px_rgba(239,35,42,0.24)]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 space-y-12">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#64505A]">
          <button onClick={() => onNavigate('/')} className="hover:text-[#B81D65] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <button onClick={() => onNavigate('/shop')} className="hover:text-[#B81D65] cursor-pointer">
            Shop All
          </button>
          <span>/</span>
          <button
            onClick={() => onNavigate(`/shop?category=${product.category}`)}
            className="hover:text-[#1F1218] capitalize cursor-pointer text-[#E83E8C] font-bold"
          >
            {product.subCategory || product.categoryName || product.category}
          </button>
          <span>/</span>
          <span className="text-[#1F1218] font-semibold truncate">{product.name}</span>
        </nav>

        {/* Main 2-Column Luxury Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* LEFT: Gallery Stage — Bright Blush Pink & Crisp White */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            className="lg:col-span-6 space-y-3"
          >
            <div className="relative rounded-3xl overflow-hidden border-2 border-neutral-200 bg-neutral-50 text-[#1F1218] p-6 sm:p-10 min-h-[340px] sm:min-h-[480px] flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
              {activePhoto === 'flacon' ? (
                <motion.div
                  key="flacon-photo"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.28, ease: LUXURY_EASE }}
                  ref={mainImgRef}
                  className="relative z-10 h-[250px] sm:h-[360px] flex items-center justify-center"
                >
                  {mistKey > 0 && (
                    <div key={mistKey} className="absolute left-[56%] top-[18%] pointer-events-none z-20">
                      <motion.div
                        initial={{ opacity: 0.85, scale: 0.2 }}
                        animate={{ opacity: 0, scale: 2.3, x: 75 }}
                        transition={{ duration: 0.78, ease: LUXURY_EASE }}
                        className="w-36 h-24 -mt-12 rounded-full bg-[radial-gradient(ellipse_at_left,rgba(232,62,140,0.45)_0%,transparent_72%)] blur-md"
                      />
                      {MIST_PARTICLES.map((p) => (
                        <motion.span
                          key={p.id}
                          initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4 }}
                          animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 1.2 }}
                          transition={{ duration: 0.7, delay: p.delay, ease: LUXURY_EASE }}
                          style={{ width: p.size, height: p.size }}
                          className="absolute top-0 left-0 rounded-full bg-[#E83E8C]"
                        />
                      ))}
                    </div>
                  )}
                  <img
                    src={primaryImg}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(232,62,140,0.18)]"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="boxed-photo"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: LUXURY_EASE }}
                  ref={mainImgRef}
                  className="relative z-10 w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border border-neutral-200"
                >
                  <img
                    src={boxedImg}
                    alt={`${product.name} real stock`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white border border-neutral-200 text-[#B81D65] px-3 py-1 text-[10px] font-bold">
                    Real Box in Our Shop
                  </span>
                </motion.div>
              )}
              </AnimatePresence>

              {isScent && activePhoto === 'flacon' && (
                <button
                  onClick={() => {
                    fragranceSound.playAtomizerMist();
                    setMistKey((k) => k + 1);
                  }}
                  className="relative z-10 mt-5 rounded-full inline-flex items-center gap-1.5 text-xs font-bold text-[#B81D65] border border-[#E83E8C] bg-white px-4 py-2 hover:bg-[#E83E8C] hover:text-white cursor-pointer transition-colors"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  Test Spray
                </button>
              )}
            </div>

            {/* Thumbnail Switcher */}
            {boxedImg && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setActivePhoto('flacon')}
                  className={`rounded-2xl p-2.5 border flex items-center gap-3 text-left cursor-pointer transition-all ${
                    activePhoto === 'flacon'
                      ? 'bg-white border-[#E83E8C] shadow-sm'
                      : 'bg-neutral-50 border-neutral-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={primaryImg} alt="" className="w-12 h-12 object-contain rounded-lg bg-neutral-50 p-1" />
                  <div>
                    <p className="text-xs font-bold text-[#1F1218]">Bottle Photo</p>
                    <p className="text-[10.5px] text-[#64505A]">Front view</p>
                  </div>
                </button>
                <button
                  onClick={() => setActivePhoto('boxed')}
                  className={`rounded-2xl p-2.5 border flex items-center gap-3 text-left cursor-pointer transition-all ${
                    activePhoto === 'boxed'
                      ? 'bg-white border-[#E83E8C] shadow-sm'
                      : 'bg-neutral-50 border-neutral-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={boxedImg} alt="" className="w-12 h-12 object-cover rounded-lg" />
                  <div>
                    <p className="text-xs font-bold text-[#1F1218]">Real Box Photo</p>
                    <p className="text-[10.5px] text-[#64505A]">Actual sealed box</p>
                  </div>
                </button>
              </div>
            )}
          </motion.div>

          {/* RIGHT: Details, Notes, Quantity & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.08, ease: LUXURY_EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="rounded-3xl bg-white border border-neutral-200 p-6 sm:p-8 space-y-5 shadow-[0_8px_28px_rgba(232,62,140,0.07)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                  {product.house}
                </span>
                <span className="text-[#F7C6DB]">·</span>
                <span className="text-xs font-semibold text-[#64505A]">
                  {product.subCategory || product.categoryName}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-[#EF232A] text-white px-2.5 py-0.5 text-[10px] font-bold inline-flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    {product.badge}
                  </span>
                )}
              </div>

              <div>
                <h1 className="font-royal text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1F1218] leading-tight">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#64505A] mt-1">
                  {product.concentration} · {product.gender || 'Unisex'}
                </p>
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-royal text-3xl sm:text-4xl font-bold text-[#1F1218]">
                  {formatPrice(product.priceGhs, currency)}
                </span>
                {saveAmt > 0 && (
                  <>
                    <span className="text-base text-[#8E6F7D] line-through">
                      {formatPrice(product.compareAtGhs, currency)}
                    </span>
                    <span className="rounded-full bg-[#EF232A] text-white px-3 py-0.5 text-xs font-bold">
                      Save GHS {saveAmt}
                    </span>
                  </>
                )}
              </div>

              {/* Stock Status Pill */}
              <div>
                {!product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-[#EF232A] border border-rose-200 px-3.5 py-1 text-xs font-bold">
                    <BellRing className="w-3.5 h-3.5" />
                    Out of Stock — Tap below to book the next batch
                  </span>
                ) : product.stockQty !== null && product.stockQty !== undefined && product.stockQty <= 3 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-50 text-[#EF232A] border border-[#EF232A]/40 px-3.5 py-1 text-xs font-bold">
                    Hurry — Only {product.stockQty} left in our Kumasi shop
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-3.5 py-1 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    In Stock · Nationwide Delivery Across Ghana
                  </span>
                )}
              </div>

              {product.tagline && (
                <p className="text-sm sm:text-[15px] text-[#64505A] leading-relaxed">{product.tagline}</p>
              )}

              {/* Quantity + Buy CTAs */}
              <div className="space-y-3 pt-2">
                {product.inStock && (
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-1">
                      <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold">{qty}</span>
                      <button
                        onClick={() => setQty((q) => q + 1)}
                        className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={handleAddMultiple}
                      className="flex-1 rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white transition-colors py-3.5 px-6 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_26px_rgba(239,35,42,0.28)]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag · {formatPrice(product.priceGhs * qty, currency)}
                    </button>
                  </div>
                )}

                <button
                  onClick={handleWhatsAppBuy}
                  className="w-full rounded-full bg-neutral-50 hover:bg-[#E83E8C] text-[#B81D65] hover:text-white border-2 border-[#E83E8C] py-3.5 px-6 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <img
                    src="/icons/payments/whatsapp.jpg"
                    alt="WhatsApp"
                    className="w-5 h-5 rounded-full object-cover bg-white p-0.5"
                  />
                  {product.inStock ? 'Order Now on WhatsApp →' : 'Book Next Batch on WhatsApp →'}
                </button>
              </div>

              {/* Accepted Ghana Mobile Money & Card Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-neutral-100">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64505A]">
                  Pay Instantly With
                </span>
                <div className="flex items-center gap-1.5">
                  {[
                    { src: '/icons/payments/mtn.jpg', alt: 'MTN MoMo', bg: 'bg-[#FFCC00]' },
                    { src: '/icons/payments/telecel.jpg', alt: 'Telecel Cash', bg: 'bg-white' },
                    { src: '/icons/payments/airtel.webp', alt: 'AirtelTigo Money', bg: 'bg-white' },
                    { src: '/icons/payments/card.png', alt: 'Visa & Mastercard', bg: 'bg-white' },
                  ].map((p) => (
                    <span
                      key={p.alt}
                      title={p.alt}
                      className={`h-7 px-1.5 rounded-md border border-neutral-200 inline-flex items-center justify-center ${p.bg}`}
                    >
                      <img src={p.src} alt={p.alt} className="h-5 w-auto max-w-[44px] object-contain" />
                    </span>
                  ))}
                </div>
              </div>

              {/* Delivery & Authenticity Assurances */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-neutral-100 text-xs">
                <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3.5 flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-[#EF232A] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#1F1218]">Nationwide Delivery</p>
                    <p className="text-[#64505A] mt-0.5">
                      Fast, safely bubble-wrapped delivery across all 16 regions of Ghana (fee paid on arrival).
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3.5 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#E83E8C] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#1F1218]">100% Original Sealed</p>
                    <p className="text-[#64505A] mt-0.5">
                      Check the sealed box when it arrives or at our Esereso-Atonsu, Kumasi shop.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Olfactory Pyramid & Longevity / Projection — Crisp Blush Pink & White */}
            {hasNotes && (
              <div className="rounded-3xl bg-neutral-50 text-[#1F1218] border-2 border-neutral-200 p-6 sm:p-7 space-y-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E83E8C]">
                  What It Smells Like
                </p>

                <div className="space-y-3">
                  {[
                    { label: 'First Smell', items: product.notes?.top || [] },
                    { label: 'Main Smell', items: product.notes?.heart || [] },
                    { label: 'Lasting Smell', items: product.notes?.base || [] },
                  ]
                    .filter((r) => r.items.length > 0)
                    .map((row) => (
                      <div key={row.label} className="rounded-2xl bg-white border border-neutral-200 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#B81D65]">
                          {row.label}
                        </p>
                        <p className="text-sm font-medium text-[#1F1218] mt-0.5">{row.items.join(' · ')}</p>
                      </div>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-neutral-200">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#64505A] font-semibold">How Long It Lasts</span>
                      <span className="text-[#B81D65] font-bold">{product.longevity || 90}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white border border-neutral-200 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${product.longevity || 90}%` }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.8, ease: LUXURY_EASE }}
                        className="h-full rounded-full bg-[#E83E8C]"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-[#64505A] font-semibold">How Strong It Smells</span>
                      <span className="text-[#EF232A] font-bold">{product.projection || 86}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white border border-neutral-200 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${product.projection || 86}%` }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{ duration: 0.8, delay: 0.1, ease: LUXURY_EASE }}
                        className="h-full rounded-full bg-[#EF232A]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-end justify-between">
              <MaskedHeading className="font-royal text-2xl sm:text-3xl font-semibold text-[#1F1218]">
                You May Also Love
              </MaskedHeading>
              <button
                onClick={() => onNavigate('/shop')}
                className="text-xs font-bold text-[#E83E8C] hover:underline cursor-pointer"
              >
                View All Products →
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {related.map((item, idx) => (
                <EditorialRise key={item.id} delay={idx * 0.07}>
                  <button
                    onClick={() => onNavigate(`/product/${item.id}`)}
                    className="w-full text-left rounded-2xl bg-white border border-neutral-200 hover:border-[#E83E8C] hover:-translate-y-1 p-3.5 transition-all cursor-pointer space-y-2.5 shadow-sm"
                  >
                    <div className="h-36 rounded-xl bg-neutral-50 flex items-center justify-center p-2">
                      <img
                        src={item.images?.flacon || item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#E83E8C]">{item.house}</p>
                      <p className="font-editorial text-base text-[#1F1218] truncate">{item.name}</p>
                      <p className="text-xs font-extrabold text-[#1F1218] mt-1">{formatPrice(item.priceGhs, currency)}</p>
                    </div>
                  </button>
                </EditorialRise>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
