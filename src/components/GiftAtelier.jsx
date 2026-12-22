import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Check, ShoppingBag, MessageCircle } from 'lucide-react';
import {
  BRAND,
  PERFUMES,
  SPRAYS_AND_DUOS,
  GIFTSETS,
  ACCESSORIES,
  formatPrice,
} from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, EditorialRise } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

/**
 * Pure Crisp White (#FFFFFF) + Gold Luxury Gift Atelier & Birthday Surprise Box Builder
 */
export default function GiftAtelier({
  currency,
  perfumes = PERFUMES,
  sprays = SPRAYS_AND_DUOS,
  giftsets = GIFTSETS,
  accessories = ACCESSORIES,
  settings,
  onAddToBag,
  onNavigate,
}) {
  const inStockPerfumes = useMemo(
    () =>
      perfumes.filter(
        (p) => p.inStock && p.inSurpriseBox !== false && (p.boxSlot === 'auto' || !p.boxSlot || p.boxSlot === 'perfume')
      ),
    [perfumes]
  );
  const inStockSprays = useMemo(
    () =>
      sprays.filter(
        (s) => s.inStock !== false && s.inSurpriseBox !== false && (s.boxSlot === 'auto' || !s.boxSlot || s.boxSlot === 'spray')
      ),
    [sprays]
  );
  const boxAddons = useMemo(
    () => accessories.filter((a) => a.inStock !== false && a.inSurpriseBox !== false),
    [accessories]
  );
  const [selectedPerfume, setSelectedPerfume] = useState(
    inStockPerfumes.find((p) => p.id === 'khamrah-lattafa') || inStockPerfumes[0]
  );
  const [selectedSpray, setSelectedSpray] = useState(null);
  const [selectedJewelry, setSelectedJewelry] = useState(boxAddons[1] || boxAddons[0] || null);
  const [cardNote, setCardNote] = useState('');
  const [activeSetPreview, setActiveSetPreview] = useState({});
  const [mobileStep, setMobileStep] = useState(1); // 1=Perfume, 2=Spray, 3=Jewelry/Addon, 4=Note
  const [wrapping, setWrapping] = useState(false);

  useEffect(() => {
    if (inStockPerfumes.length > 0 && (!selectedPerfume || !inStockPerfumes.some((p) => p.id === selectedPerfume.id))) {
      setSelectedPerfume(inStockPerfumes.find((p) => p.id === 'khamrah-lattafa') || inStockPerfumes[0]);
    }
  }, [inStockPerfumes, selectedPerfume]);

  useEffect(() => {
    if (selectedJewelry && !boxAddons.some((a) => a.id === selectedJewelry.id)) {
      setSelectedJewelry(boxAddons[0] || null);
    }
  }, [boxAddons, selectedJewelry]);

  const boxStageRef = useRef(null);
  const setImgRefs = useRef({});
  const giftBoxImg = settings?.gift_box_url || BRAND.assets.giftBoxOpen;

  const boxItems = useMemo(() => {
    const list = [];
    if (selectedPerfume) list.push(selectedPerfume);
    if (selectedSpray) list.push(selectedSpray);
    if (selectedJewelry) list.push(selectedJewelry);
    return list;
  }, [selectedPerfume, selectedSpray, selectedJewelry]);

  const discountPct = Number(settings?.box_discount_pct ?? 5);
  const baseBoxFee = Number(settings?.box_base_fee_ghs ?? 0);
  const itemsTotal = boxItems.reduce((sum, it) => sum + it.priceGhs, 0);
  const bundleDiscount = boxItems.length >= 2 && discountPct > 0 ? Math.round(itemsTotal * (discountPct / 100)) : 0;
  const finalTotal = itemsTotal - bundleDiscount + baseBoxFee;

  const handleAddGiftset = (set) => {
    const rect = setImgRefs.current[set.id]?.getBoundingClientRect();
    onAddToBag(
      {
        id: set.id,
        name: set.name,
        priceGhs: set.priceGhs,
        image: set.images.studio,
        subtitle: `${set.house} · ${set.gender}`,
      },
      rect
    );
  };

  const handleAddSurpriseBox = () => {
    if (wrapping) return;
    fragranceSound.playCrystalClink();
    setWrapping(true);
    const rect = boxStageRef.current?.getBoundingClientRect();
    const summaryParts = [
      selectedPerfume?.name,
      selectedSpray ? selectedSpray.name : null,
      selectedJewelry ? selectedJewelry.name : null,
    ].filter(Boolean);

    // Flash celebratory "Wrapped & Ribboned" satin gold cross-ribbon sparkle before dropping into bag!
    setTimeout(() => {
      setWrapping(false);
      onAddToBag(
        {
          id: `custom-box-${boxItems.map((b) => b.id).join('-')}`,
          name: `Custom Porshmens Surprise Box (${boxItems.length} pcs)`,
          priceGhs: finalTotal,
          image: giftBoxImg,
          subtitle: `${summaryParts.join(' + ')}${cardNote.trim() ? ` · Note: "${cardNote.trim()}"` : ''}`,
        },
        rect
      );
    }, 520);
  };

  const handleWhatsAppBoxOrder = async () => {
    const orderCode = generateOrderCode('BX');
    await logOrderToSupabase({
      orderCode,
      orderType: 'surprise_box',
      deliveryZone: 'Kumasi (Same-Day)',
      giftNote: cardNote.trim(),
      items: boxItems.map((it) => ({ id: it.id, name: it.name, qty: 1, priceGhs: it.priceGhs })),
      totalGhs: finalTotal,
      currency,
    });
    const lines = [
      `Hello Porshmens Perfume! Custom Surprise Box Ref: *${orderCode}*`,
      `• Perfume: ${selectedPerfume.name} (GHS ${selectedPerfume.priceGhs})`,
      selectedSpray ? `• Spray Duo: ${selectedSpray.name} (GHS ${selectedSpray.priceGhs})` : null,
      selectedJewelry ? `• Box Add-On / Jewelry: ${selectedJewelry.name} (GHS ${selectedJewelry.priceGhs})` : null,
      baseBoxFee > 0 ? `• Luxury Velvet Box & Ribbon: +GHS ${baseBoxFee}` : null,
      bundleDiscount > 0 ? `• ${discountPct}% Surprise Box Savings: -GHS ${bundleDiscount}` : null,
      `• Box Total: GHS ${finalTotal}`,
      cardNote.trim() ? `• Gift Card Message: "${cardNote.trim()}"` : null,
      'Please confirm delivery availability!',
    ].filter(Boolean);
    window.open(buildStoreWhatsAppUrl(lines.join('\n'), settings?.whatsapp_number), '_blank', 'noopener,noreferrer');
  };

  if (giftsets.length === 0 && inStockPerfumes.length === 0) return null;

  return (
    <section
      id="gift-atelier"
      className="relative py-10 sm:py-16 md:py-24 bg-white text-[#050505] overflow-hidden"
    >
      {/* Subtle Rose-Gold Ambient Halo */}
      <div className="absolute top-12 right-[-8%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(232,188,180,0.22)_0%,rgba(212,175,55,0.08)_40%,rgba(255,255,255,0)_72%)] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B88B24] mb-1">
              Gifting &amp; Special Moments
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[54px] font-medium leading-[1.08] text-[#050505]">
              The Gift Atelier, <span className="font-editorial italic text-[#B88B24] font-normal">Wrapped in Gold</span>
            </MaskedHeading>
          </div>
          <p className="text-[13px] md:text-[14.5px] text-black/65 max-w-md leading-relaxed">
            Shop ready-to-gift collector sets or build a custom velvet birthday box with perfume,
            body spray &amp; gold jewelry.
          </p>
        </div>
        <DrawGoldRule light />

        {/* Ready-to-Gift Collector Sets — 2-Column Native App Grid on Mobile & Desktop! */}
        {giftsets.length > 0 && (
        <div className="mt-6 md:mt-12 grid grid-cols-2 gap-3 sm:gap-6 md:gap-8">
          {giftsets.map((set, idx) => {
            const showReal = Boolean(activeSetPreview[set.id]);
            return (
              <EditorialRise key={set.id} delay={idx * 0.08}>
                <div className="group rounded-2xl md:rounded-3xl border border-black/8 bg-[#F8F8FA] overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.04)] hover:border-[#D4AF37]/50 transition-all h-full flex flex-col">
                  <div
                    data-cursor="Unbox"
                    onClick={() =>
                      setActiveSetPreview((prev) => ({ ...prev, [set.id]: !prev[set.id] }))
                    }
                    className="relative aspect-square sm:aspect-[4/3] bg-gradient-to-b from-white to-[#F3F2F5] overflow-hidden flex items-center justify-center p-3 sm:p-8 cursor-pointer"
                  >
                    <img
                      ref={(el) => (setImgRefs.current[set.id] = el)}
                      src={set.images.studio}
                      alt={set.name}
                      className={`max-h-full max-w-full object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.14)] transition-all duration-500 ${
                        showReal ? 'opacity-0 scale-95' : 'opacity-100 group-hover:scale-[1.04]'
                      }`}
                    />
                    <img
                      src={set.images.boxed}
                      alt={`${set.name} actual box`}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                        showReal ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />

                    <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex flex-wrap items-center gap-1">
                      {set.compareAtGhs ? (
                        <span className="rounded-full bg-[#9E1B32] text-white px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10.5px] font-semibold">
                          Save GHS {set.compareAtGhs - set.priceGhs}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#050505] text-white px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10.5px] font-semibold">
                          Gift Set
                        </span>
                      )}
                    </div>

                    <span className="hidden sm:inline-block absolute bottom-3.5 right-3.5 rounded-full bg-white/95 text-[#050505] border border-black/10 px-3 py-1 text-[10px] font-semibold shadow-sm">
                      {showReal ? 'Studio View' : 'Tap for Actual Box'}
                    </span>
                  </div>

                  <div className="p-3 sm:p-6 flex-1 flex flex-col justify-between gap-2.5 bg-white">
                    <div
                      onClick={() => onNavigate?.(`/product/${set.id}`)}
                      className="cursor-pointer"
                    >
                      <p className="text-[9.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B88B24]">
                        {set.house}
                      </p>
                      <h3 className="font-editorial text-[15.5px] sm:text-2xl md:text-3xl text-[#050505] hover:text-[#9C7218] leading-snug mt-0.5">
                        {set.name}
                      </h3>
                      <p className="hidden sm:block text-[13px] text-black/60 mt-1">{set.tagline}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[13.5px] sm:text-lg font-bold text-[#050505]">
                          {formatPrice(set.priceGhs, currency)}
                        </span>
                        {set.compareAtGhs && (
                          <span className="text-[10.5px] text-black/40 line-through">
                            {formatPrice(set.compareAtGhs, currency)}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleAddGiftset(set)}
                        className="w-full sm:w-auto rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors px-3 py-2 sm:px-5 sm:py-2.5 text-[11px] sm:text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </EditorialRise>
            );
          })}
        </div>
        )}

        {/* INTERACTIVE 3-STEP "BUILD A SURPRISE BOX" STUDIO — Soft Champagne-Blush Glow (#FBF4F2) */}
        {inStockPerfumes.length > 0 && (
        <div className="mt-8 md:mt-20 rounded-3xl md:rounded-[32px] border border-[#D4AF37]/35 bg-gradient-to-br from-[#FBF4F2] via-[#FFF9F7] to-[#FDF6EC] p-4 sm:p-8 md:p-12 shadow-[0_20px_60px_rgba(184,139,36,0.08)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5 md:mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 text-[#9C7218] px-3 py-1 text-[10px] sm:text-[11px] font-semibold mb-2">
                <Gift className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                {discountPct > 0 ? `Auto ${discountPct}% Bundle Savings` : 'Custom Luxury Velvet Box'}
              </div>
              <h3 className="font-royal text-2xl sm:text-4xl md:text-5xl text-[#050505] leading-tight">
                Build a <span className="font-editorial italic text-[#B88B24]">Birthday Surprise Box</span>
              </h3>
            </div>
            <p className="hidden md:block text-xs font-medium text-black/55">
              Packed in our Matte-Black Velvet &amp; Gold Ribbon Box
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
            {/* Live Open Velvet Box Visual — Always Visible Above Tabs on Mobile, Left Column on Desktop */}
            <div className="lg:col-span-6">
              <div
                ref={boxStageRef}
                className="relative rounded-2xl sm:rounded-3xl bg-white border border-black/8 p-3.5 sm:p-8 min-h-[215px] sm:min-h-[430px] flex flex-col items-center justify-center overflow-hidden shadow-inner"
              >
                <div className="absolute w-[240px] sm:w-[320px] h-[240px] sm:h-[320px] rounded-full border border-[#D4AF37]/25 bg-[radial-gradient(circle,rgba(246,226,165,0.22)_0%,rgba(255,255,255,0)_72%)] pointer-events-none" />

                <div className="relative w-full max-w-[260px] sm:max-w-[430px] flex items-center justify-center">
                  <img
                    src={giftBoxImg}
                    alt="Porshmens Open Velvet Gift Box"
                    className="w-full h-auto object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.22)] relative z-10"
                  />

                  <div className="absolute inset-x-0 bottom-[13%] z-20 flex items-end justify-center gap-1.5 sm:gap-3 pointer-events-none px-4 sm:px-12">
                    <AnimatePresence mode="popLayout">
                      {selectedPerfume && (
                        <motion.img
                          key={selectedPerfume.id}
                          src={selectedPerfume.images.flacon}
                          alt={selectedPerfume.name}
                          initial={{ y: -55, opacity: 0, scale: 0.7, rotate: -10 }}
                          animate={{ y: 0, opacity: 1, scale: 1, rotate: -4 }}
                          exit={{ y: -35, opacity: 0, scale: 0.7 }}
                          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                          className="h-[78px] sm:h-[140px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      {selectedSpray && (
                        <motion.img
                          key={selectedSpray.id}
                          src={selectedSpray.images.flacon}
                          alt={selectedSpray.name}
                          initial={{ y: -55, opacity: 0, scale: 0.7, rotate: 6 }}
                          animate={{ y: 3, opacity: 1, scale: 1, rotate: 2 }}
                          exit={{ y: -35, opacity: 0, scale: 0.7 }}
                          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                          className="h-[72px] sm:h-[126px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
                        />
                      )}
                      {selectedJewelry && (
                        <motion.img
                          key={selectedJewelry.id}
                          src={selectedJewelry.image}
                          alt={selectedJewelry.name}
                          initial={{ y: -48, opacity: 0, scale: 0.65, rotate: 12 }}
                          animate={{ y: 6, opacity: 1, scale: 1, rotate: 8 }}
                          exit={{ y: -35, opacity: 0, scale: 0.65 }}
                          transition={{ type: 'spring', stiffness: 290, damping: 20 }}
                          className="h-[50px] sm:h-[88px] w-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)]"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="relative z-20 mt-3 sm:mt-6 flex flex-wrap items-center justify-center gap-1.5">
                  {boxItems.map((it) => (
                    <span
                      key={it.id}
                      className="rounded-full bg-[#050505] text-[#F6E2A5] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9.5px] sm:text-[11px] font-medium"
                    >
                      ✓ {it.name}
                    </span>
                  ))}
                </div>

                {/* "Wrapped & Ribboned" Celebratory Gold-Ribbon Sparkle Overlay */}
                <AnimatePresence>
                  {wrapping && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-30 bg-[#050505]/35 backdrop-blur-[2px] flex items-center justify-center pointer-events-none overflow-hidden"
                    >
                      {/* Horizontal Satin Gold Ribbon Sweep */}
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-0 right-0 h-5 bg-gold-gradient shadow-[0_0_24px_rgba(212,175,55,0.85)]"
                      />
                      {/* Vertical Satin Gold Ribbon Sweep */}
                      <motion.div
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute top-0 bottom-0 w-5 bg-gold-gradient shadow-[0_0_24px_rgba(212,175,55,0.85)]"
                      />
                      {/* Center Sparkle Seal */}
                      <motion.div
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: [0.4, 1.12, 1], opacity: 1 }}
                        transition={{ duration: 0.38 }}
                        className="relative z-10 rounded-full bg-[#050505] border-2 border-[#F6E2A5] text-[#F6E2A5] px-5 py-2 text-xs font-semibold tracking-wider uppercase shadow-[0_12px_36px_rgba(0,0,0,0.6)] inline-flex items-center gap-1.5"
                      >
                        <Gift className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Wrapped &amp; Ribboned!
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* MOBILE 1-SCREEN TABBED CONTROLS (< lg) — Zero Scrolling, Box Stays In View! */}
            <div className="lg:hidden space-y-3.5">
              {/* 4 Compact Step Tabs */}
              <div className="grid grid-cols-4 gap-1 rounded-full bg-black/[0.05] p-1">
                {[
                  { id: 1, label: '1. Scent' },
                  { id: 2, label: '2. Spray' },
                  { id: 3, label: '3. Gold' },
                  { id: 4, label: '4. Note' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setMobileStep(tab.id)}
                    className={`py-2 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      mobileStep === tab.id
                        ? 'bg-[#050505] text-[#F6E2A5] shadow-sm'
                        : 'text-black/65'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Active Step Panel (Compact Fixed-Height Zone Directly Under The Live Box!) */}
              <div className="min-h-[124px]">
                {mobileStep === 1 && (
                  <div className="grid grid-cols-3 gap-2">
                    {inStockPerfumes.map((p) => {
                      const active = selectedPerfume?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            fragranceSound.playCrystalClink();
                            setSelectedPerfume(p);
                          }}
                          className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#050505] text-white border-[#050505] shadow-sm'
                              : 'bg-white text-[#050505] border-black/10'
                          }`}
                        >
                          <p className="font-editorial text-[13.5px] leading-tight truncate">{p.name}</p>
                          <p className={`text-[10.5px] font-semibold mt-0.5 ${active ? 'text-[#F2D98D]' : 'text-black/55'}`}>
                            {formatPrice(p.priceGhs, currency)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {mobileStep === 2 && (
                  <div className="space-y-2">
                    {inStockSprays.map((sp) => {
                      const active = selectedSpray?.id === sp.id;
                      return (
                        <button
                          key={sp.id}
                          onClick={() => {
                            fragranceSound.playCrystalClink();
                            setSelectedSpray(active ? null : sp);
                          }}
                          className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                            active
                              ? 'bg-[#11284B] text-white border-[#11284B]'
                              : 'bg-white text-[#050505] border-black/10'
                          }`}
                        >
                          <div className="flex items-center gap-3 text-left">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                                active ? 'bg-[#D4AF37] border-[#D4AF37] text-[#050505]' : 'border-black/25'
                              }`}
                            >
                              {active && <Check className="w-3 h-3" />}
                            </span>
                            <div>
                              <p className="font-editorial text-base leading-none">{sp.name}</p>
                              <p className={`text-[11px] mt-1 ${active ? 'text-white/75' : 'text-black/55'}`}>
                                Tap to {active ? 'remove from' : 'add into'} your velvet box
                              </p>
                            </div>
                          </div>
                          <span className={`text-xs font-bold ${active ? 'text-[#F6E2A5]' : 'text-[#050505]'}`}>
                            +{formatPrice(sp.priceGhs, currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {mobileStep === 3 && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setSelectedJewelry(null)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        !selectedJewelry
                          ? 'bg-[#050505] text-white border-[#050505]'
                          : 'bg-white text-[#050505] border-black/10'
                      }`}
                    >
                      <p className="text-xs font-semibold">No Jewelry</p>
                      <p className="text-[10.5px] opacity-65 mt-0.5">Perfume only</p>
                    </button>
                    {boxAddons.map((acc) => {
                      const active = selectedJewelry?.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          onClick={() => {
                            fragranceSound.playCrystalClink();
                            setSelectedJewelry(acc);
                          }}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#050505] text-white border-[#050505]'
                              : 'bg-white text-[#050505] border-black/10'
                          }`}
                        >
                          <p className="text-xs font-semibold truncate">{acc.name}</p>
                          <p className={`text-[10.5px] font-medium mt-0.5 ${active ? 'text-[#F2D98D]' : 'text-black/55'}`}>
                            +{formatPrice(acc.priceGhs, currency)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {mobileStep === 4 && (
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-black/55 block mb-1.5">
                      Complimentary Birthday / Surprise Card Note
                    </label>
                    <input
                      type="text"
                      value={cardNote}
                      onChange={(e) => setCardNote(e.target.value)}
                      placeholder='e.g. "Happy Birthday my love!"'
                      className="w-full rounded-2xl bg-white border border-black/15 focus:border-[#D4AF37] focus:outline-none px-3.5 py-3 text-[13px] text-[#050505]"
                    />
                  </div>
                )}
              </div>

              {/* Mobile Live Total & Compact 2-Column Checkout */}
              <div className="pt-3 border-t border-black/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-black/55">
                      Box Total
                    </p>
                    {bundleDiscount > 0 && (
                      <p className="text-[10.5px] font-semibold text-[#B88B24]">
                        {discountPct}% Off (-{formatPrice(bundleDiscount, currency)})
                      </p>
                    )}
                  </div>
                  <p className="font-royal text-2xl font-semibold text-[#050505]">
                    {formatPrice(finalTotal, currency)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleAddSurpriseBox}
                    className="rounded-full bg-[#050505] text-white py-3 text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add Box
                  </button>
                  <button
                    onClick={handleWhatsAppBoxOrder}
                    className="rounded-full bg-gold-gradient text-[#050505] py-3 text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp →
                  </button>
                </div>
              </div>
            </div>

            {/* DESKTOP FULL 3-STEP CONTROLS (lg+) */}
            <div className="hidden lg:block lg:col-span-6 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B88B24] mb-2.5">
                  1. Choose Your Hero Perfume
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {inStockPerfumes.map((p) => {
                    const active = selectedPerfume?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          fragranceSound.playCrystalClink();
                          setSelectedPerfume(p);
                        }}
                        className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#050505] text-white border-[#050505] shadow-md'
                            : 'bg-white text-[#050505] border-black/10 hover:border-[#D4AF37]'
                        }`}
                      >
                        <p className="font-editorial text-[13.5px] sm:text-[16px] leading-tight truncate">{p.name}</p>
                        <p className={`text-[10.5px] sm:text-[11.5px] font-semibold mt-0.5 ${active ? 'text-[#F2D98D]' : 'text-black/55'}`}>
                          {formatPrice(p.priceGhs, currency)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B88B24] mb-2.5">
                  2. Add Everyday Spray &amp; Deodorant Duo (Optional)
                </p>
                <div className="space-y-2">
                  {inStockSprays.map((sp) => {
                    const active = selectedSpray?.id === sp.id;
                    return (
                      <button
                        key={sp.id}
                        onClick={() => {
                          fragranceSound.playCrystalClink();
                          setSelectedSpray(active ? null : sp);
                        }}
                        className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                          active
                            ? 'bg-[#11284B] text-white border-[#11284B]'
                            : 'bg-white text-[#050505] border-black/10 hover:border-[#D4AF37]'
                        }`}
                      >
                        <div className="flex items-center gap-3 text-left">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                              active ? 'bg-[#D4AF37] border-[#D4AF37] text-[#050505]' : 'border-black/25'
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                          <div>
                            <p className="font-editorial text-lg leading-none">{sp.name}</p>
                            <p className={`text-xs mt-1 ${active ? 'text-white/75' : 'text-black/55'}`}>
                              {sp.tagline || 'Crisp layering spray — adds fresh all-day finish'}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs font-bold ${active ? 'text-[#F6E2A5]' : 'text-[#050505]'}`}>
                          +{formatPrice(sp.priceGhs, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B88B24] mb-2.5">
                  3. Pair With 18k Gold-Tone Jewelry (Optional)
                </p>
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                  <button
                    onClick={() => setSelectedJewelry(null)}
                    className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all cursor-pointer ${
                      !selectedJewelry
                        ? 'bg-[#050505] text-white border-[#050505]'
                        : 'bg-white text-[#050505] border-black/10 hover:border-[#D4AF37]'
                    }`}
                  >
                    <p className="text-[11px] sm:text-xs font-semibold">None</p>
                    <p className="text-[10px] opacity-65 mt-0.5 truncate">Only scent</p>
                  </button>
                  {boxAddons.map((acc) => {
                    const active = selectedJewelry?.id === acc.id;
                    return (
                      <button
                        key={acc.id}
                        onClick={() => {
                          fragranceSound.playCrystalClink();
                          setSelectedJewelry(acc);
                        }}
                        className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-[#050505] text-white border-[#050505]'
                            : 'bg-white text-[#050505] border-black/10 hover:border-[#D4AF37]'
                        }`}
                      >
                        <p className="text-[11px] sm:text-xs font-semibold truncate">
                          {acc.subCategory || acc.category}
                        </p>
                        <p className={`text-[10px] sm:text-[11px] font-medium mt-0.5 ${active ? 'text-[#F2D98D]' : 'text-black/55'}`}>
                          +{formatPrice(acc.priceGhs, currency)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black/55 block mb-1.5">
                  Complimentary Birthday / Surprise Card Note
                </label>
                <input
                  type="text"
                  value={cardNote}
                  onChange={(e) => setCardNote(e.target.value)}
                  placeholder='e.g. "Happy Birthday my love! Smell unforgettable"'
                  className="w-full rounded-2xl bg-white border border-black/15 focus:border-[#D4AF37] focus:outline-none px-4 py-3 text-[13.5px] text-[#050505]"
                />
              </div>

              {/* Price Summary & Dual Pill Actions */}
              <div className="pt-4 border-t border-black/10 space-y-3.5">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-black/55">
                      Custom Box Total
                    </p>
                    {baseBoxFee > 0 && (
                      <p className="text-[11px] text-black/55 mt-0.5">
                        Includes Velvet Box &amp; Ribbon (+{formatPrice(baseBoxFee, currency)})
                      </p>
                    )}
                    {bundleDiscount > 0 && (
                      <p className="text-xs font-semibold text-[#B88B24] flex items-center gap-1 mt-0.5">
                        <Check className="w-3.5 h-3.5" />
                        {discountPct}% Bundle Savings Applied (-{formatPrice(bundleDiscount, currency)})
                      </p>
                    )}
                  </div>
                  <p className="font-royal text-3xl font-semibold text-[#050505]">
                    {formatPrice(finalTotal, currency)}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={handleAddSurpriseBox}
                    className="rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors py-3.5 text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add Box to Bag
                  </button>
                  <button
                    onClick={handleWhatsAppBoxOrder}
                    className="rounded-full border border-[#050505] text-[#050505] hover:bg-[#050505] hover:text-white transition-colors py-3.5 text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order on WhatsApp →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
