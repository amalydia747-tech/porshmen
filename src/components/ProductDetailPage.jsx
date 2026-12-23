import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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
import { LUXURY_EASE } from './ShowroomReveal';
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
    <div className="min-h-screen bg-[#F7F7F9] text-[#050505] pb-28 md:pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-xl text-white border-b border-[#D4AF37]/25">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => onNavigate('/shop')}
              className="w-9 h-9 rounded-full border border-white/20 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer flex-shrink-0"
              aria-label="Back to Shop"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <img
                src={liveStore.settings?.logo_url || BRAND.assets.crestGoldSvg}
                alt="Porshmens"
                className="w-8 h-8 object-contain"
              />
              <span className="font-royal text-sm tracking-[0.16em] text-gold-gradient font-semibold hidden sm:inline">
                PORSHMENS
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] p-0.5 text-[10.5px] font-semibold">
              {['GHS', 'USD', 'GBP'].map((c) => (
                <button
                  key={c}
                  onClick={() => onCurrencyChange(c)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer ${
                    currency === c ? 'bg-gold-gradient text-[#050505]' : 'text-white/70'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <button
              onClick={handleShare}
              className="rounded-full border border-white/20 hover:border-[#D4AF37] px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#D4AF37]" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
            </button>
            <button
              onClick={onOpenBag}
              className="rounded-full bg-gold-gradient text-[#050505] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-6 space-y-12">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-black/55">
          <button onClick={() => onNavigate('/')} className="hover:text-[#050505] cursor-pointer">
            Home
          </button>
          <span>/</span>
          <button onClick={() => onNavigate('/shop')} className="hover:text-[#050505] cursor-pointer">
            Shop All
          </button>
          <span>/</span>
          <button
            onClick={() => onNavigate(`/shop?category=${product.category}`)}
            className="hover:text-[#050505] capitalize cursor-pointer text-[#9C7218] font-semibold"
          >
            {product.subCategory || product.categoryName || product.category}
          </button>
          <span>/</span>
          <span className="text-[#050505] font-medium truncate">{product.name}</span>
        </nav>

        {/* Main 2-Column Luxury Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* LEFT: Gallery Stage */}
          <div className="lg:col-span-6 space-y-3">
            <div
              className={`relative rounded-3xl overflow-hidden border p-6 sm:p-10 min-h-[340px] sm:min-h-[480px] flex flex-col items-center justify-center ${
                isScent
                  ? 'bg-[#08080A] border-[#D4AF37]/35 text-white'
                  : 'bg-white border-black/10 text-[#050505]'
              }`}
            >
              {isScent && (
                <div
                  style={{
                    background: `radial-gradient(circle, ${product.auraColor || '#D4AF37'}55 0%, transparent 70%)`,
                  }}
                  className="absolute inset-0 pointer-events-none"
                />
              )}

              {activePhoto === 'flacon' ? (
                <div ref={mainImgRef} className="relative z-10 h-[250px] sm:h-[360px] flex items-center justify-center">
                  {mistKey > 0 && (
                    <div key={mistKey} className="absolute left-[56%] top-[18%] pointer-events-none z-20">
                      <motion.div
                        initial={{ opacity: 0.9, scale: 0.2 }}
                        animate={{ opacity: 0, scale: 2.3, x: 75 }}
                        transition={{ duration: 0.78, ease: LUXURY_EASE }}
                        className="w-36 h-24 -mt-12 rounded-full bg-[radial-gradient(ellipse_at_left,rgba(246,226,165,0.68)_0%,transparent_72%)] blur-md"
                      />
                      {MIST_PARTICLES.map((p) => (
                        <motion.span
                          key={p.id}
                          initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4 }}
                          animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 1.2 }}
                          transition={{ duration: 0.7, delay: p.delay, ease: LUXURY_EASE }}
                          style={{ width: p.size, height: p.size }}
                          className="absolute top-0 left-0 rounded-full bg-[#F6E2A5] shadow-[0_0_8px_#D4AF37]"
                        />
                      ))}
                    </div>
                  )}
                  <img
                    src={primaryImg}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.45)]"
                  />
                </div>
              ) : (
                <div ref={mainImgRef} className="relative z-10 w-full max-w-[380px] aspect-square rounded-2xl overflow-hidden border border-[#D4AF37]/30">
                  <img
                    src={boxedImg}
                    alt={`${product.name} real stock`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/80 text-[#F6E2A5] px-3 py-1 text-[10px] font-semibold">
                    Actual Sealed Stock Photo
                  </span>
                </div>
              )}

              {isScent && activePhoto === 'flacon' && (
                <button
                  onClick={() => {
                    fragranceSound.playAtomizerMist();
                    setMistKey((k) => k + 1);
                  }}
                  className="relative z-10 mt-5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6E2A5] border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-4 py-2 hover:bg-[#D4AF37]/25 cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  Spray Mist Preview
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
                      ? 'bg-white border-[#D4AF37] shadow-sm'
                      : 'bg-white/60 border-black/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={primaryImg} alt="" className="w-12 h-12 object-contain rounded-lg bg-[#0B0B0E] p-1" />
                  <div>
                    <p className="text-xs font-bold">Studio Cutout</p>
                    <p className="text-[10.5px] text-black/55">Clean bottle view</p>
                  </div>
                </button>
                <button
                  onClick={() => setActivePhoto('boxed')}
                  className={`rounded-2xl p-2.5 border flex items-center gap-3 text-left cursor-pointer transition-all ${
                    activePhoto === 'boxed'
                      ? 'bg-white border-[#D4AF37] shadow-sm'
                      : 'bg-white/60 border-black/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={boxedImg} alt="" className="w-12 h-12 object-cover rounded-lg" />
                  <div>
                    <p className="text-xs font-bold">Real Box Photo</p>
                    <p className="text-[10.5px] text-black/55">Authentic sealed pack</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Details, Notes, Quantity & Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl bg-white border border-black/8 p-6 sm:p-8 space-y-5 shadow-[0_8px_28px_rgba(0,0,0,0.03)]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#B88B24]">
                  {product.house}
                </span>
                <span className="text-black/25">·</span>
                <span className="text-xs font-semibold text-black/60">
                  {product.subCategory || product.categoryName}
                </span>
                {product.badge && (
                  <span className="rounded-full bg-[#050505] text-[#F6E2A5] px-2.5 py-0.5 text-[10px] font-semibold inline-flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[#D4AF37]" />
                    {product.badge}
                  </span>
                )}
              </div>

              <div>
                <h1 className="font-royal text-3xl sm:text-4xl lg:text-5xl text-[#050505] leading-tight">
                  {product.name}
                </h1>
                <p className="text-xs sm:text-sm text-black/55 mt-1">
                  {product.concentration} · {product.gender || 'Unisex'}
                </p>
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-royal text-3xl sm:text-4xl font-bold text-[#050505]">
                  {formatPrice(product.priceGhs, currency)}
                </span>
                {saveAmt > 0 && (
                  <>
                    <span className="text-base text-black/40 line-through">
                      {formatPrice(product.compareAtGhs, currency)}
                    </span>
                    <span className="rounded-full bg-[#9E1B32] text-white px-3 py-0.5 text-xs font-semibold">
                      Save GHS {saveAmt}
                    </span>
                  </>
                )}
              </div>

              {/* Stock Status Pill */}
              <div>
                {!product.inStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 px-3.5 py-1 text-xs font-semibold">
                    <BellRing className="w-3.5 h-3.5" />
                    Restocking Soon — Tap below to reserve next drop
                  </span>
                ) : product.stockQty !== null && product.stockQty !== undefined && product.stockQty <= 3 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-3.5 py-1 text-xs font-semibold">
                    Hurry — Only {product.stockQty} left in Kumasi stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 px-3.5 py-1 text-xs font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    In Stock · Ready for Same-Day Kumasi Dispatch
                  </span>
                )}
              </div>

              {product.tagline && (
                <p className="text-sm sm:text-[15px] text-black/75 leading-relaxed">{product.tagline}</p>
              )}

              {/* Quantity + Buy CTAs */}
              <div className="space-y-3 pt-2">
                {product.inStock && (
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-black/15 bg-[#F8F8FA] p-1">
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
                      className="flex-1 rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors py-3.5 px-6 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag · {formatPrice(product.priceGhs * qty, currency)}
                    </button>
                  </div>
                )}

                <button
                  onClick={handleWhatsAppBuy}
                  className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 px-6 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
                >
                  <img
                    src="/icons/payments/whatsapp.jpg"
                    alt="WhatsApp"
                    className="w-5 h-5 rounded-full object-cover bg-white p-0.5"
                  />
                  {product.inStock ? 'Order Instantly on WhatsApp →' : 'Reserve Next Drop on WhatsApp →'}
                </button>
              </div>

              {/* Accepted Ghana Mobile Money & Card Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/8">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-black/50">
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
                      className={`h-7 px-1.5 rounded-md border border-black/10 inline-flex items-center justify-center ${p.bg}`}
                    >
                      <img src={p.src} alt={p.alt} className="h-5 w-auto max-w-[44px] object-contain" />
                    </span>
                  ))}
                </div>
              </div>

              {/* Delivery & Authenticity Assurances */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-black/8 text-xs">
                <div className="rounded-2xl bg-[#F8F8FA] p-3.5 flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-[#B88B24] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Fast Delivery</p>
                    <p className="text-black/60 mt-0.5">
                      Kumasi ~GHS {liveStore.settings?.delivery_kumasi_ghs ?? 30} · Nationwide ~GHS{' '}
                      {liveStore.settings?.delivery_nationwide_ghs ?? 50}
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#F8F8FA] p-3.5 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#B88B24] flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">100% Original Sealed</p>
                    <p className="text-black/60 mt-0.5">
                      Inspect authenticity seals on delivery or at Atonsu, Kumasi.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Olfactory Pyramid & Longevity / Projection (Perfumes & Sprays) */}
            {hasNotes && (
              <div className="rounded-3xl bg-[#08080A] text-white border border-[#D4AF37]/35 p-6 sm:p-7 space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Olfactory Scent Profile
                </p>

                <div className="space-y-3">
                  {[
                    { label: 'Top Notes', items: product.notes?.top || [] },
                    { label: 'Heart Notes', items: product.notes?.heart || [] },
                    { label: 'Base Notes', items: product.notes?.base || [] },
                  ]
                    .filter((r) => r.items.length > 0)
                    .map((row) => (
                      <div key={row.label} className="rounded-2xl bg-white/[0.05] border border-white/10 px-4 py-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#F6E2A5]">
                          {row.label}
                        </p>
                        <p className="text-sm text-white mt-0.5">{row.items.join(' · ')}</p>
                      </div>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/70">Longevity</span>
                      <span className="text-[#F6E2A5] font-bold">{product.longevity || 90}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${product.longevity || 90}%` }}
                        className="h-full rounded-full bg-gold-gradient"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/70">Projection</span>
                      <span className="text-[#F6E2A5] font-bold">{product.projection || 86}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${product.projection || 86}%` }}
                        className="h-full rounded-full bg-gold-gradient"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-end justify-between">
              <h2 className="font-royal text-2xl sm:text-3xl">You May Also Love</h2>
              <button
                onClick={() => onNavigate('/shop')}
                className="text-xs font-semibold text-[#9C7218] hover:underline cursor-pointer"
              >
                View All Products →
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {related.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(`/product/${item.id}`)}
                  className="text-left rounded-2xl bg-white border border-black/8 hover:border-[#D4AF37] p-3.5 transition-all cursor-pointer space-y-2.5"
                >
                  <div className="h-36 rounded-xl bg-[#F8F8FA] flex items-center justify-center p-2">
                    <img
                      src={item.images?.flacon || item.image}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-[#B88B24]">{item.house}</p>
                    <p className="font-editorial text-base text-[#050505] truncate">{item.name}</p>
                    <p className="text-xs font-bold mt-1">{formatPrice(item.priceGhs, currency)}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
