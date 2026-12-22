import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Package, ArrowUpRight, ArrowRight, Plus, Crown } from 'lucide-react';
import {
  SPRAYS_AND_DUOS,
  ACCESSORIES,
  WHOLESALE_TIERS,
  formatPrice,
} from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, EditorialRise } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

const WHOLESALE_BRANDS = ['Mixed Bestsellers', 'Lattafa', 'Afnan', 'Armaf', 'Giftsets & Sprays'];

/**
 * Mobile (< lg): Compact 2×2 Native App Grid (Matelot Sapphire + 3 Gold Jewelry pieces) + Compact Wholesale Tabs
 * Desktop (lg+): Featured Sapphire Matelot Editorial Card + 3-Col Floating Gold Jewelry + Full Wholesale Desk
 */
export default function SpraysAndAccessories({
  currency,
  sprays = SPRAYS_AND_DUOS,
  accessories = ACCESSORIES,
  categories = [],
  totalProductsCount = 14,
  settings,
  onAddToBag,
  onNavigate,
}) {
  const tiers =
    Array.isArray(settings?.wholesale_tiers) && settings.wholesale_tiers.length > 0
      ? settings.wholesale_tiers
      : WHOLESALE_TIERS;
  const wholesaleBrands =
    Array.isArray(settings?.wholesale_brands) && settings.wholesale_brands.length > 0
      ? settings.wholesale_brands
      : WHOLESALE_BRANDS;
  const sprayList = Array.isArray(sprays) ? sprays : [];
  const hasSpraysOrJewelry = sprayList.length > 0 || accessories.length > 0;
  const [boxToggle, setBoxToggle] = useState({});
  const [activeAccCat, setActiveAccCat] = useState('all');
  const [selectedTierIdx, setSelectedTierIdx] = useState(1);
  const selectedTier = tiers[selectedTierIdx] || tiers[0];
  const [selectedBrandFocus, setSelectedBrandFocus] = useState(wholesaleBrands[0]);
  const itemRefs = useRef({});

  // Build dedicated section tabs for Necklaces, Bracelets, Anklets & any custom categories added in Admin!
  const accentCategoryTabs = React.useMemo(() => {
    const customOrJewelry = (categories || []).filter(
      (c) =>
        c.home_section === 'jewelry' ||
        c.home_section === 'custom' ||
        ['necklaces', 'bracelets', 'anklets', 'accessory'].includes(c.slug)
    );
    if (customOrJewelry.length > 0) return customOrJewelry;
    return [
      { slug: 'necklaces', name: 'Necklaces' },
      { slug: 'bracelets', name: 'Bracelets' },
      { slug: 'anklets', name: 'Anklets' },
    ];
  }, [categories]);

  const visibleAccessories = React.useMemo(() => {
    if (activeAccCat === 'all') return accessories;
    return accessories.filter(
      (a) =>
        a.category === activeAccCat ||
        String(a.subCategory || '').toLowerCase() === activeAccCat.toLowerCase()
    );
  }, [accessories, activeAccCat]);

  const addCutout = (item, image, subtitle) => {
    const rect = itemRefs.current[item.id]?.getBoundingClientRect();
    onAddToBag(
      {
        id: item.id,
        name: item.name,
        priceGhs: item.priceGhs,
        image,
        subtitle,
      },
      rect
    );
  };

  const handleWholesaleInquiry = async () => {
    const orderCode = generateOrderCode('WH');
    await logOrderToSupabase({
      orderCode,
      orderType: 'wholesale',
      deliveryZone: 'Wholesale Inquiry',
      deliveryNote: `${selectedTier.title} (${selectedTier.qty}) · Focus: ${selectedBrandFocus}`,
      items: [{ name: `${selectedTier.title} — ${selectedBrandFocus}`, qty: 1, priceGhs: 0 }],
      totalGhs: 0,
      currency,
    });
    const msg = `Hello Porshmens Perfume! Wholesale Inquiry Ref: *${orderCode}*\n• Tier: ${selectedTier.title} (${selectedTier.qty})\n• Focus: ${selectedBrandFocus}\nPlease share your latest wholesale price list!`;
    window.open(buildStoreWhatsAppUrl(msg, settings?.whatsapp_number), '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="sprays-jewelry"
      className="py-10 sm:py-16 md:py-24 bg-[#F7F7F9] text-[#050505] overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        {hasSpraysOrJewelry && (
          <>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B88B24] mb-1">
              Everyday Freshness &amp; Fine Accents
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[52px] font-medium leading-[1.08]">
              Body Sprays &amp; <span className="font-editorial italic text-[#B88B24]">Gold Jewelry</span>
            </MaskedHeading>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onNavigate && (
              <button
                onClick={() => onNavigate('/shop')}
                className="rounded-full bg-[#050505] text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505] px-4 py-2 text-[11.5px] font-semibold transition-colors cursor-pointer"
              >
                Browse Full Shop →
              </button>
            )}
          </div>
        </div>
        <DrawGoldRule light />

        {/* Dedicated Category Tabs for Necklaces, Bracelets, Anklets & Any New Admin Categories */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => {
              fragranceSound.playCrystalClink();
              setActiveAccCat('all');
            }}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
              activeAccCat === 'all'
                ? 'bg-[#050505] text-[#F6E2A5] border-[#050505]'
                : 'bg-white text-black/70 border-black/12 hover:border-[#D4AF37]'
            }`}
          >
            All Sprays &amp; Gold
          </button>
          {accentCategoryTabs.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => {
                fragranceSound.playCrystalClink();
                setActiveAccCat(cat.slug);
              }}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                activeAccCat === cat.slug
                  ? 'bg-[#050505] text-[#F6E2A5] border-[#050505]'
                  : 'bg-white text-black/70 border-black/12 hover:border-[#D4AF37]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* MOBILE 2×2 NATIVE APP GRID (< lg): ALL Body Sprays + ALL Gold Jewelry Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:hidden">
          {sprayList.map((spray) => {
            const showBox = Boolean(boxToggle[spray.id]);
            return (
              <div
                key={spray.id}
                className="rounded-2xl bg-gradient-to-br from-[#0B192C] to-[#122D52] text-white p-3.5 flex flex-col justify-between shadow-md"
              >
                <div className="flex items-center justify-between text-[9.5px]">
                  <span className="text-[#93C5FD] font-semibold uppercase">Spray Duo</span>
                  <button
                    onClick={() => setBoxToggle((v) => ({ ...v, [spray.id]: !v[spray.id] }))}
                    className="text-white/75 underline cursor-pointer"
                  >
                    {showBox ? 'Studio' : 'Real'}
                  </button>
                </div>
                <div
                  onClick={() => setBoxToggle((v) => ({ ...v, [spray.id]: !v[spray.id] }))}
                  className="relative h-[126px] my-2 flex items-center justify-center overflow-hidden rounded-xl"
                >
                  <img
                    ref={(el) => (itemRefs.current[spray.id] = el)}
                    src={showBox ? spray.images.boxed : spray.images.flacon}
                    alt={spray.name}
                    className={showBox ? 'w-full h-full object-cover' : 'max-h-full w-auto object-contain'}
                  />
                </div>
                <div className="pt-2 border-t border-white/15 space-y-1.5">
                  <h3 className="font-editorial text-[15px] leading-tight line-clamp-1">{spray.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#F6E2A5]">
                      {formatPrice(spray.priceGhs, currency)}
                    </span>
                    <button
                      onClick={() => addCutout(spray, spray.images.flacon, spray.concentration)}
                      aria-label={`Add ${spray.name}`}
                      className="w-7 h-7 rounded-full bg-gold-gradient text-[#050505] flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Crisp White Gold Jewelry & Custom Category Cards */}
          {visibleAccessories.map((acc) => {
            const accLabel = acc.subCategory || acc.category;
            return (
              <div
                key={acc.id}
                onClick={() => onNavigate?.(`/product/${acc.id}`)}
                className="rounded-2xl bg-white border border-black/8 p-3.5 flex flex-col justify-between shadow-sm cursor-pointer"
              >
                <span className="text-[9.5px] font-semibold uppercase tracking-wider text-[#B88B24]">
                  {accLabel}
                </span>
                <div className="h-[126px] my-2 flex items-center justify-center">
                  <img
                    ref={(el) => (itemRefs.current[acc.id] = el)}
                    src={acc.image}
                    alt={acc.name}
                    className="max-h-[115px] w-auto object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.14)]"
                  />
                </div>
                <div className="pt-2 border-t border-black/8 space-y-1.5">
                  <h4 className="font-editorial text-[15px] text-[#050505] leading-tight line-clamp-1">
                    {acc.name}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#050505]">
                      {formatPrice(acc.priceGhs, currency)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addCutout(acc, acc.image, accLabel);
                      }}
                      aria-label={`Add ${acc.name}`}
                      className="w-7 h-7 rounded-full bg-[#050505] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP EDITORIAL LAYOUT (lg+) */}
        <div className="hidden lg:grid mt-12 grid-cols-12 gap-7 items-stretch">
          {sprayList.length > 0 && (
          <div className={`${visibleAccessories.length > 0 ? 'col-span-5' : 'col-span-12'} grid ${sprayList.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-5`}>
            {sprayList.map((spray) => {
              const showBox = Boolean(boxToggle[spray.id]);
              return (
                <EditorialRise
                  key={spray.id}
                  className="rounded-3xl flex flex-col justify-between bg-gradient-to-br from-[#0B192C] via-[#102644] to-[#081322] text-white p-7 shadow-[0_20px_50px_rgba(11,25,44,0.2)]"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
                    <span className="text-[#93C5FD]">{spray.badge || 'Everyday Bestseller'}</span>
                    <button
                      onClick={() => setBoxToggle((v) => ({ ...v, [spray.id]: !v[spray.id] }))}
                      className="rounded-full border border-white/25 px-3 py-1 text-[10.5px] hover:bg-white hover:text-[#0B192C] transition-colors cursor-pointer"
                    >
                      {showBox ? 'Studio View' : 'Real Stock Photo'}
                    </button>
                  </div>

                  <div
                    onClick={() => setBoxToggle((v) => ({ ...v, [spray.id]: !v[spray.id] }))}
                    data-cursor="Inspect"
                    className="relative my-6 h-[290px] flex items-center justify-center cursor-pointer overflow-hidden rounded-2xl"
                  >
                    <img
                      src={spray.images.flacon}
                      alt={spray.name}
                      className={`max-h-full w-auto object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.55)] transition-all duration-500 ${
                        showBox ? 'opacity-0 scale-95' : 'opacity-100 hover:-translate-y-1.5'
                      }`}
                    />
                    <img
                      src={spray.images.boxed}
                      alt={`${spray.name} real photo`}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                        showBox ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />
                  </div>

                  <div className="pt-4 border-t border-white/15 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-blue-200/75">{spray.concentration}</p>
                      <h3 className="font-editorial text-2xl xl:text-3xl text-white mt-0.5">{spray.name}</h3>
                      <p className="text-lg font-bold text-[#F6E2A5] mt-1">
                        {formatPrice(spray.priceGhs, currency)}
                      </p>
                    </div>
                    <button
                      onClick={() => addCutout(spray, spray.images.flacon, spray.concentration)}
                      className="rounded-full bg-gold-gradient text-[#050505] px-5 py-3 text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer flex-shrink-0"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </EditorialRise>
              );
            })}
          </div>
          )}

          {visibleAccessories.length > 0 && (
          <div className={`${sprayList.length > 0 ? 'col-span-7 grid-cols-3' : 'col-span-12 grid-cols-4'} grid gap-6`}>
            {visibleAccessories.map((acc, idx) => {
              const accLabel = acc.subCategory || acc.category;
              return (
                <EditorialRise
                  key={acc.id}
                  delay={0.08 * (idx + 1)}
                  className="hover-sheen group relative rounded-3xl bg-white border border-black/8 hover:border-[#D4AF37]/60 p-5 flex flex-col justify-between overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.03)] transition-all"
                >
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#B88B24]">
                    {accLabel}
                  </span>

                  <div
                    onClick={() => onNavigate?.(`/product/${acc.id}`)}
                    className="relative h-[240px] flex items-center justify-center my-4 overflow-hidden cursor-pointer"
                  >
                    <div className="sheen-bar absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#F6E2A5]/65 to-transparent -translate-x-[180%] pointer-events-none z-20" />
                    <motion.img
                      src={acc.image}
                      alt={acc.name}
                      whileHover={{ y: -8, scale: 1.05 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                      className="max-h-[190px] w-auto object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.16)]"
                    />
                  </div>

                  <div className="space-y-3 border-t border-black/8 pt-4">
                    <div
                      onClick={() => onNavigate?.(`/product/${acc.id}`)}
                      className="cursor-pointer"
                    >
                      <h4 className="font-editorial text-xl text-[#050505] hover:text-[#9C7218] leading-snug">
                        {acc.name}
                      </h4>
                      <p className="text-xs text-black/55 mt-1 leading-relaxed">{acc.tagline}</p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-[#050505]">
                        {formatPrice(acc.priceGhs, currency)}
                      </span>
                      <button
                        onClick={() => addCutout(acc, acc.image, accLabel)}
                        className="rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </EditorialRise>
              );
            })}
          </div>
          )}
        </div>

        {/* PROMINENT ANIMATED "VIEW ALL PRODUCTS" SHOWCASE GATEWAY (RIGHT BEFORE WHOLESALE) */}
        </>
        )}
        {onNavigate && totalProductsCount > 0 && (
          <EditorialRise className="mt-9 md:mt-16 flex flex-col items-center text-center">
            <div className="w-full rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-b from-white via-[#FFFDF8] to-[#FAF4E6] px-5 py-7 sm:px-10 sm:py-10 shadow-[0_16px_48px_rgba(184,139,36,0.1)] flex flex-col items-center gap-4 relative overflow-hidden">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#050505] text-[#F6E2A5] px-3.5 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em]">
                <Crown className="w-3 h-3 text-[#D4AF37]" />
                Complete Boutique Catalog · {totalProductsCount} Items
              </div>

              <div className="space-y-1 max-w-xl">
                <h3 className="font-royal text-2xl sm:text-3xl md:text-4xl text-[#050505] leading-tight">
                  Want to Filter Every Scent, <span className="font-editorial italic text-[#B88B24]">Gift Set &amp; Gold Piece?</span>
                </h3>
                <p className="text-xs sm:text-sm text-black/60">
                  Search by mood, gender, price, or category across Perfumes, Necklaces, Bracelets, Anklets &amp; more.
                </p>
              </div>

              <div className="relative mt-1">
                {/* Pulsing Metallic Gold Halo Ring */}
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.09, 1], opacity: [0.45, 0.85, 0.45] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-[#B88B24] via-[#F6E2A5] to-[#D4AF37] blur-md pointer-events-none"
                />

                <motion.button
                  onClick={() => {
                    fragranceSound.playCrystalClink();
                    onNavigate('/shop');
                  }}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative overflow-hidden rounded-full bg-[#050505] text-[#F6E2A5] border-2 border-[#D4AF37] px-8 sm:px-11 py-4 sm:py-4.5 text-sm sm:text-base font-royal font-semibold tracking-[0.14em] uppercase inline-flex items-center gap-3 shadow-[0_14px_36px_rgba(5,5,5,0.28)] cursor-pointer"
                >
                  {/* Continuous Liquid-Gold Shimmer Sweep */}
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-160%', '240%'] }}
                    transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 0.9, ease: 'easeInOut' }}
                    className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#F6E2A5]/45 to-transparent -skew-x-12 pointer-events-none"
                  />
                  <span className="relative z-10">View All Products</span>
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 w-7 h-7 rounded-full bg-gold-gradient text-[#050505] flex items-center justify-center"
                  >
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </motion.span>
                </motion.button>
              </div>
            </div>
          </EditorialRise>
        )}

        {/* DEEP ROYAL EMERALD-BLACK (#061812) & METALLIC GOLD WHOLESALE DESK */}
        <EditorialRise className="mt-8 md:mt-14 rounded-3xl md:rounded-[32px] bg-gradient-to-br from-[#061812] via-[#0A251C] to-[#040E0A] text-white p-5 sm:p-10 md:p-14 border border-[#D4AF37]/35 relative overflow-hidden shadow-[0_24px_70px_rgba(6,24,18,0.34)]">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,rgba(16,185,129,0.1)_40%,transparent_70%)] pointer-events-none" />
          <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.16)_0%,transparent_70%)] pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-[10.5px] font-semibold text-[#F6E2A5]">
                <Package className="w-3.5 h-3.5" />
                Wholesale &amp; Reseller Desk
              </div>
              <h3 className="font-royal text-2xl sm:text-4xl md:text-5xl text-white leading-[1.08]">
                Stock Your Shop With <span className="text-gold-gradient">Original Scents</span>
              </h3>
              <p className="text-[13px] md:text-[14.5px] text-white/70 leading-relaxed">
                Direct reseller pricing for vendors, campus sellers, salons &amp; event gifting
                across Kumasi, Accra, and nationwide.
              </p>

              <div className="pt-1 flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
                {wholesaleBrands.map((b) => (
                  <button
                    key={b}
                    onClick={() => {
                      fragranceSound.playCrystalClink();
                      setSelectedBrandFocus(b);
                    }}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                      selectedBrandFocus === b
                        ? 'bg-gold-gradient text-[#050505] border-transparent'
                        : 'border-white/15 bg-white/[0.04] text-white/75'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {/* 3-Column Compact Tier Cards on Mobile, Stacked Detailed Rows on Desktop */}
              <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 lg:gap-3">
                {tiers.map((tier, idx) => {
                  const active = selectedTierIdx === idx;
                  return (
                    <button
                      key={tier.id || idx}
                      onClick={() => {
                        fragranceSound.playCrystalClink();
                        setSelectedTierIdx(idx);
                      }}
                      className={`text-left p-3 lg:p-5 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37]/[0.12]'
                          : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1">
                        <span className="font-editorial text-[14.5px] lg:text-2xl text-white leading-tight">
                          {tier.title.split(' ')[0]}
                          <span className="hidden lg:inline"> {tier.title.split(' ').slice(1).join(' ')}</span>
                        </span>
                        <span className="text-[10.5px] lg:text-[11px] font-semibold text-[#F6E2A5]">
                          {tier.qty}
                        </span>
                      </div>
                      <p className="hidden lg:block text-[13px] text-white/65 mt-2 leading-relaxed">
                        {tier.perks}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Active tier details summary on mobile */}
              <p className="lg:hidden text-[12px] text-white/70 bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 leading-relaxed">
                <span className="text-[#F6E2A5] font-semibold">{selectedTier.title}:</span> {selectedTier.perks}
              </p>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="hidden sm:block text-xs text-white/55">
                  Selected: <span className="text-[#F6E2A5] font-medium">{selectedTier.title} · {selectedBrandFocus}</span>
                </p>
                <button
                  onClick={handleWholesaleInquiry}
                  className="w-full sm:w-auto rounded-full bg-gold-gradient text-[#050505] px-6 py-3 text-[12.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(212,175,55,0.28)] cursor-pointer"
                >
                  Request Wholesale Price List
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </EditorialRise>
      </div>
    </section>
  );
}
