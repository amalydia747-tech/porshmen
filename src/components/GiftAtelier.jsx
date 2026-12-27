import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Check,
  ShoppingBag,
  MessageCircle,
  Feather,
  ChevronRight,
  X,
  Plus,
} from 'lucide-react';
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
import { MaskedHeading, DrawGoldRule, EditorialRise, LUXURY_EASE } from './ShowroomReveal';
import { CrystalFacetArt, CornerLinesArt } from './GeometricArt';
import { fragranceSound } from '../utils/soundEngine';

/**
 * Reimagined Gift Sets & Birthday Surprise Box Studio
 * - Clean Mode Switcher in header: [Build a Birthday Box] vs [Ready-Made Gift Sets]
 * - Cuts section clutter in half with visual bottle/jewelry photo thumbnails & an interactive
 *   3-slot "Inside Your Box" tray right under the White & Pink Gift Box.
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
        (p) =>
          p.inStock &&
          p.inSurpriseBox !== false &&
          (p.boxSlot === 'auto' || !p.boxSlot || p.boxSlot === 'perfume')
      ),
    [perfumes]
  );
  const inStockSprays = useMemo(
    () =>
      sprays.filter(
        (s) =>
          s.inStock !== false &&
          s.inSurpriseBox !== false &&
          (s.boxSlot === 'auto' || !s.boxSlot || s.boxSlot === 'spray')
      ),
    [sprays]
  );
  const boxAddons = useMemo(
    () => accessories.filter((a) => a.inStock !== false && a.inSurpriseBox !== false),
    [accessories]
  );

  const [studioMode, setStudioMode] = useState(
    inStockPerfumes.length > 0 ? 'custom' : 'sets'
  ); // 'custom' | 'sets'
  const [selectedPerfume, setSelectedPerfume] = useState(
    inStockPerfumes.find((p) => p.id === 'khamrah-lattafa') || inStockPerfumes[0]
  );
  const [selectedSpray, setSelectedSpray] = useState(null);
  const [selectedJewelry, setSelectedJewelry] = useState(boxAddons[1] || boxAddons[0] || null);
  const [cardNote, setCardNote] = useState('');
  const [activeSetPreview, setActiveSetPreview] = useState({});
  const [activeStep, setActiveStep] = useState(1); // 1=Perfume, 2=Spray, 3=Jewelry, 4=Card
  const [wrapping, setWrapping] = useState(false);

  useEffect(() => {
    if (
      inStockPerfumes.length > 0 &&
      (!selectedPerfume || !inStockPerfumes.some((p) => p.id === selectedPerfume.id))
    ) {
      setSelectedPerfume(
        inStockPerfumes.find((p) => p.id === 'khamrah-lattafa') || inStockPerfumes[0]
      );
    }
  }, [inStockPerfumes, selectedPerfume]);

  useEffect(() => {
    if (selectedJewelry && !boxAddons.some((a) => a.id === selectedJewelry.id)) {
      setSelectedJewelry(boxAddons[0] || null);
    }
  }, [boxAddons, selectedJewelry]);

  useEffect(() => {
    if (studioMode === 'sets' && giftsets.length === 0 && inStockPerfumes.length > 0) {
      setStudioMode('custom');
    }
  }, [studioMode, giftsets.length, inStockPerfumes.length]);

  const boxStageRef = useRef(null);
  const setImgRefs = useRef({});
  const isLegacyDarkBox =
    !settings?.gift_box_url || settings.gift_box_url.includes('gift-box-open.webp');
  const giftBoxImg = isLegacyDarkBox ? BRAND.assets.giftBoxOpen : settings.gift_box_url;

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
  const bundleDiscount =
    boxItems.length >= 2 && discountPct > 0 ? Math.round(itemsTotal * (discountPct / 100)) : 0;
  const finalTotal = itemsTotal - bundleDiscount + baseBoxFee;

  const handleAddGiftset = (set) => {
    if (set?.inStock === false) return;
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

    setTimeout(() => {
      setWrapping(false);
      onAddToBag(
        {
          id: `custom-box-${boxItems.map((b) => b.id).join('-')}`,
          name: `Custom Porshmens Surprise Box (${boxItems.length} pcs)`,
          priceGhs: finalTotal,
          image: giftBoxImg,
          subtitle: `${summaryParts.join(' + ')}${
            cardNote.trim() ? ` · Note: "${cardNote.trim()}"` : ''
          }`,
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
      deliveryZone: 'Nationwide Delivery',
      giftNote: cardNote.trim(),
      items: boxItems.map((it) => ({
        id: it.id,
        name: it.name,
        qty: 1,
        priceGhs: it.priceGhs,
        image: it.images?.flacon || it.image || '',
      })),
      totalGhs: finalTotal,
      currency,
    });
    const lines = [
      `Hello Porshmens Perfume! Custom Surprise Box Ref: *${orderCode}*`,
      `• Perfume: ${selectedPerfume.name} (GHS ${selectedPerfume.priceGhs})`,
      selectedSpray ? `• Spray Duo: ${selectedSpray.name} (GHS ${selectedSpray.priceGhs})` : null,
      selectedJewelry
        ? `• Box Add-On / Jewelry: ${selectedJewelry.name} (GHS ${selectedJewelry.priceGhs})`
        : null,
      baseBoxFee > 0 ? `• Luxury Gift Box & Ribbon: +GHS ${baseBoxFee}` : null,
      bundleDiscount > 0 ? `• ${discountPct}% Surprise Box Discount: -GHS ${bundleDiscount}` : null,
      `• Box Total: GHS ${finalTotal}`,
      cardNote.trim() ? `• Gift Card Message: "${cardNote.trim()}"` : null,
      'Please confirm delivery availability!',
    ].filter(Boolean);
    window.open(
      buildStoreWhatsAppUrl(lines.join('\n'), settings?.whatsapp_number),
      '_blank',
      'noopener,noreferrer'
    );
  };

  if (giftsets.length === 0 && inStockPerfumes.length === 0) return null;

  const steps = [
    { id: 1, num: '1', label: 'Perfume', picked: Boolean(selectedPerfume) },
    { id: 2, num: '2', label: 'Spray', picked: Boolean(selectedSpray) },
    { id: 3, num: '3', label: 'Jewelry', picked: Boolean(selectedJewelry) },
    { id: 4, num: '4', label: 'Card', picked: cardNote.trim().length > 0 },
  ];

  const boxSlots = [
    {
      stepId: 1,
      slotLabel: 'Perfume',
      item: selectedPerfume,
      img: selectedPerfume?.images?.flacon,
      removable: false,
    },
    {
      stepId: 2,
      slotLabel: 'Body Spray',
      item: selectedSpray,
      img: selectedSpray?.images?.flacon,
      removable: true,
      onRemove: () => setSelectedSpray(null),
    },
    {
      stepId: 3,
      slotLabel: 'Jewelry',
      item: selectedJewelry,
      img: selectedJewelry?.image,
      removable: true,
      onRemove: () => setSelectedJewelry(null),
    },
  ];

  return (
    <section
      id="gift-atelier"
      className="relative py-12 sm:py-16 md:py-22 bg-white text-[#1A1115] overflow-hidden border-b border-neutral-200"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        {/* Header + Bold Interactive Mode Switcher (Keeps section clean & half as tall!) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 md:pb-7">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#E83E8C] mb-1.5">
              Gift Sets &amp; Surprise Boxes
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-semibold leading-[1.06] text-[#1A1115]">
              Gift Sets &amp;{' '}
              <span className="font-editorial italic text-[#E83E8C] font-normal">
                Birthday Boxes
              </span>
            </MaskedHeading>
          </div>

          {/* Crisp Segmented Studio Switcher */}
          {inStockPerfumes.length > 0 && giftsets.length > 0 && (
            <div className="inline-flex border-2 border-[#E83E8C] bg-white p-1 self-start lg:self-end">
              <button
                type="button"
                onClick={() => {
                  fragranceSound.playCrystalClink();
                  setStudioMode('custom');
                }}
                className={`px-4 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  studioMode === 'custom'
                    ? 'bg-[#E83E8C] text-white'
                    : 'bg-white text-[#1A1115] hover:text-[#E83E8C]'
                }`}
              >
                Build a Birthday Box
              </button>
              <button
                type="button"
                onClick={() => {
                  fragranceSound.playCrystalClink();
                  setStudioMode('sets');
                }}
                className={`px-4 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                  studioMode === 'sets'
                    ? 'bg-[#EF232A] text-white'
                    : 'bg-white text-[#1A1115] hover:text-[#EF232A]'
                }`}
              >
                Ready-Made Sets ({giftsets.length})
              </button>
            </div>
          )}
        </div>
        <DrawGoldRule />

        <AnimatePresence mode="wait">
          {/* ==================== MODE 1: INTERACTIVE BIRTHDAY SURPRISE BOX STUDIO ==================== */}
          {studioMode === 'custom' && inStockPerfumes.length > 0 ? (
            <motion.div
              key="mode-custom"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: LUXURY_EASE }}
              className="mt-7 md:mt-10 border border-neutral-200 bg-white grid grid-cols-1 lg:grid-cols-12 shadow-[0_14px_40px_rgba(26,17,21,0.06)] overflow-hidden"
            >
              {/* LEFT: Rich Pink Top Campaign Strip + Open White & Pink Box + Interactive 3-Slot Tray */}
              <div className="lg:col-span-6 flex flex-col bg-[#F4F4F5] border-b lg:border-b-0 lg:border-r border-neutral-200">
                {/* Compact Solid Rich Pink Campaign Header Strip with Geometric Art */}
                <div className="relative bg-[#D81B60] text-white px-5 py-4 sm:px-7 sm:py-5 overflow-hidden flex items-center justify-between gap-3">
                  <CrystalFacetArt
                    stroke="#FFFFFF"
                    accent="#EF232A"
                    opacity={0.22}
                    className="absolute top-0 right-0 w-36 h-36"
                  />
                  <CornerLinesArt
                    stroke="#FFFFFF"
                    opacity={0.18}
                    className="absolute bottom-0 left-0 w-24 h-24"
                  />
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
                      Wrapped With Ribbon · Free Birthday Card
                    </p>
                    <h3 className="font-royal text-lg sm:text-2xl font-semibold text-white mt-0.5">
                      Your Custom Gift Box
                    </h3>
                  </div>
                  {discountPct > 0 && (
                    <span className="relative z-10 flex-shrink-0 bg-[#EF232A] text-white px-3 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em]">
                      Save {discountPct}% on 2+
                    </span>
                  )}
                </div>

                {/* Live Visual Open Box Pedestal */}
                <div
                  ref={boxStageRef}
                  className="relative flex-1 bg-[#EAEAEB] px-4 py-5 sm:px-8 sm:py-7 min-h-[245px] sm:min-h-[340px] flex flex-col items-center justify-center overflow-hidden"
                >
                  <div className="relative w-full max-w-[300px] sm:max-w-[440px] flex items-center justify-center">
                    <img
                      src={giftBoxImg}
                      alt="Porshmens Open Gift Box"
                      className="w-full h-auto object-contain relative z-10"
                    />

                    <div className="absolute inset-x-0 bottom-[21%] z-20 flex items-end justify-center gap-1.5 sm:gap-3 pointer-events-none px-8 sm:px-16">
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
                            className="h-[78px] sm:h-[132px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.28)]"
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
                            className="h-[70px] sm:h-[118px] w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.28)]"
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
                            className="h-[48px] sm:h-[82px] w-auto object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.24)]"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Celebratory Bright Red & Pink Satin Ribbon Wrap Overlay */}
                  <AnimatePresence>
                    {wrapping && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-30 bg-white flex items-center justify-center pointer-events-none overflow-hidden"
                      >
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.34, ease: LUXURY_EASE }}
                          className="absolute left-0 right-0 h-6 bg-[#EF232A]"
                        />
                        <motion.div
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.34, delay: 0.06, ease: LUXURY_EASE }}
                          className="absolute top-0 bottom-0 w-6 bg-[#E83E8C]"
                        />
                        <motion.div
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: [0.4, 1.1, 1], opacity: 1 }}
                          transition={{ duration: 0.38 }}
                          className="relative z-10 bg-white border-2 border-[#EF232A] text-[#1A1115] px-5 py-2.5 text-xs font-bold tracking-[0.16em] uppercase shadow-xl inline-flex items-center gap-2"
                        >
                          <Gift className="w-4 h-4 text-[#EF232A]" />
                          Wrapped &amp; Ribboned
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive 3-Slot "Inside Your Box" Visual Tray */}
                <div className="bg-white border-t border-neutral-200 p-3.5 sm:p-4 grid grid-cols-3 gap-2.5">
                  {boxSlots.map((slot) => (
                    <div
                      key={slot.slotLabel}
                      onClick={() => setActiveStep(slot.stepId)}
                      className={`relative border p-2 flex items-center gap-2 cursor-pointer transition-colors ${
                        activeStep === slot.stepId
                          ? 'border-[#E83E8C] bg-white'
                          : 'border-neutral-200 bg-[#F9F9FA] hover:border-neutral-300'
                      }`}
                    >
                      <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#F4F4F5] flex items-center justify-center flex-shrink-0 p-1">
                        {slot.img ? (
                          <img
                            src={slot.img}
                            alt={slot.item?.name || ''}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-neutral-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#E83E8C]">
                          {slot.slotLabel}
                        </p>
                        <p className="text-[11px] font-bold text-[#1A1115] truncate">
                          {slot.item ? slot.item.name : 'Tap to add'}
                        </p>
                      </div>
                      {slot.removable && slot.item && (
                        <button
                          type="button"
                          aria-label={`Remove ${slot.slotLabel}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            slot.onRemove();
                          }}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#1A1115] hover:bg-[#EF232A] text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Live Handwritten Card Preview — Opens ONLY when customer types a message */}
                <AnimatePresence>
                  {cardNote.trim().length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.26 }}
                      className="overflow-hidden border-t border-neutral-200 bg-white"
                    >
                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E83E8C]">
                            <Feather className="w-3 h-3" />
                            Free Birthday Card
                          </span>
                          <p className="font-editorial italic text-[15px] sm:text-[17px] text-[#1A1115] mt-0.5 break-words">
                            “{cardNote.trim()}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCardNote('')}
                          aria-label="Clear note"
                          className="text-neutral-400 hover:text-[#EF232A] p-1 cursor-pointer flex-shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* RIGHT: Visual Thumbnail Step Configurator (Bottle/Jewelry Photos Instead of Plain Text) */}
              <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-6 bg-white">
                <div className="space-y-5">
                  {/* Step Tabs */}
                  <div className="grid grid-cols-4 border-b border-neutral-200">
                    {steps.map((tab) => {
                      const active = activeStep === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            fragranceSound.playCrystalClink();
                            setActiveStep(tab.id);
                          }}
                          className={`relative py-3 px-1 text-center transition-colors cursor-pointer ${
                            active ? 'text-[#1A1115]' : 'text-neutral-400 hover:text-[#1A1115]'
                          }`}
                        >
                          <span className="flex items-center justify-center gap-1 text-[10.5px] sm:text-[11.5px] font-bold uppercase tracking-[0.08em] whitespace-nowrap">
                            <span>
                              {tab.num}. {tab.label}
                            </span>
                            {tab.picked && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#E83E8C] inline-block flex-shrink-0" />
                            )}
                          </span>
                          {active && (
                            <motion.span
                              layoutId="gift-studio-step-line"
                              className="absolute left-0 right-0 -bottom-[1px] h-[3px] bg-[#E83E8C]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Step Content with Real Photo Thumbnails */}
                  <div className="min-h-[240px] sm:min-h-[280px]">
                    <AnimatePresence mode="wait">
                      {activeStep === 1 && (
                        <motion.div
                          key="step-1"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1115]">
                              Tap a Perfume to Put Inside
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveStep(2)}
                              className="text-[11px] font-bold text-[#E83E8C] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              Next: Spray <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                            {inStockPerfumes.map((p) => {
                              const active = selectedPerfume?.id === p.id;
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    fragranceSound.playCrystalClink();
                                    setSelectedPerfume(p);
                                  }}
                                  className={`p-2.5 border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                      : 'bg-white text-[#1A1115] border-neutral-200 hover:border-[#E83E8C]'
                                  }`}
                                >
                                  <div
                                    className={`w-11 h-11 flex items-center justify-center p-1 flex-shrink-0 ${
                                      active ? 'bg-white' : 'bg-[#F6F6F7]'
                                    }`}
                                  >
                                    <img
                                      src={p.images?.flacon}
                                      alt={p.name}
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-editorial text-[14px] leading-snug truncate">
                                      {p.name}
                                    </p>
                                    <p
                                      className={`text-[11px] font-bold mt-0.5 ${
                                        active ? 'text-white/95' : 'text-[#D81B60]'
                                      }`}
                                    >
                                      {formatPrice(p.priceGhs, currency)}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {activeStep === 2 && (
                        <motion.div
                          key="step-2"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1115]">
                              Add a Body Spray (Optional)
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveStep(3)}
                              className="text-[11px] font-bold text-[#E83E8C] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              Next: Jewelry <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            <button
                              type="button"
                              onClick={() => setSelectedSpray(null)}
                              className={`w-full p-3.5 border flex items-center justify-between transition-colors cursor-pointer ${
                                !selectedSpray
                                  ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                  : 'bg-white text-[#1A1115] border-neutral-200 hover:border-[#E83E8C]'
                              }`}
                            >
                              <div className="text-left">
                                <p className="text-xs font-bold uppercase tracking-wider">No Spray</p>
                                <p
                                  className={`text-[11.5px] mt-0.5 ${
                                    !selectedSpray ? 'text-white/85' : 'text-neutral-500'
                                  }`}
                                >
                                  Skip body spray for this box
                                </p>
                              </div>
                              <span className="text-xs font-bold">GHS 0</span>
                            </button>

                            {inStockSprays.map((sp) => {
                              const active = selectedSpray?.id === sp.id;
                              return (
                                <button
                                  key={sp.id}
                                  type="button"
                                  onClick={() => {
                                    fragranceSound.playCrystalClink();
                                    setSelectedSpray(active ? null : sp);
                                  }}
                                  className={`w-full p-3 border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                      : 'bg-white text-[#1A1115] border-neutral-200 hover:border-[#E83E8C]'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 text-left min-w-0">
                                    <div
                                      className={`w-12 h-12 p-1 flex items-center justify-center flex-shrink-0 ${
                                        active ? 'bg-white' : 'bg-[#F6F6F7]'
                                      }`}
                                    >
                                      <img
                                        src={sp.images?.flacon}
                                        alt={sp.name}
                                        className="max-h-full max-w-full object-contain"
                                      />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-editorial text-base leading-snug truncate">
                                        {sp.name}
                                      </p>
                                      <p
                                        className={`text-xs mt-0.5 line-clamp-1 ${
                                          active ? 'text-white/85' : 'text-neutral-500'
                                        }`}
                                      >
                                        {sp.tagline || 'Fresh everyday spray'}
                                      </p>
                                    </div>
                                  </div>
                                  <span
                                    className={`text-xs font-bold flex-shrink-0 ${
                                      active ? 'text-white' : 'text-[#D81B60]'
                                    }`}
                                  >
                                    +{formatPrice(sp.priceGhs, currency)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {activeStep === 3 && (
                        <motion.div
                          key="step-3"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1115]">
                              Add Jewelry (Optional)
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveStep(4)}
                              className="text-[11px] font-bold text-[#E83E8C] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                            >
                              Next: Card Note <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setSelectedJewelry(null)}
                              className={`p-3 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                                !selectedJewelry
                                  ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                  : 'bg-white text-[#1A1115] border-neutral-200 hover:border-[#E83E8C]'
                              }`}
                            >
                              <div className="w-11 h-11 bg-[#F6F6F7] text-neutral-400 flex items-center justify-center flex-shrink-0">
                                <X className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-xs font-bold uppercase tracking-wider">None</p>
                                <p
                                  className={`text-[11px] mt-0.5 ${
                                    !selectedJewelry ? 'text-white/85' : 'text-neutral-500'
                                  }`}
                                >
                                  Perfume only
                                </p>
                              </div>
                            </button>

                            {boxAddons.map((acc) => {
                              const active = selectedJewelry?.id === acc.id;
                              return (
                                <button
                                  key={acc.id}
                                  type="button"
                                  onClick={() => {
                                    fragranceSound.playCrystalClink();
                                    setSelectedJewelry(acc);
                                  }}
                                  className={`p-2.5 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                      : 'bg-white text-[#1A1115] border-neutral-200 hover:border-[#E83E8C]'
                                  }`}
                                >
                                  <div
                                    className={`w-11 h-11 p-1 flex items-center justify-center flex-shrink-0 ${
                                      active ? 'bg-white' : 'bg-[#F6F6F7]'
                                    }`}
                                  >
                                    <img
                                      src={acc.image}
                                      alt={acc.name}
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-editorial text-[14px] leading-snug truncate">
                                      {acc.subCategory || acc.name}
                                    </p>
                                    <p
                                      className={`text-[11px] font-bold mt-0.5 ${
                                        active ? 'text-white/95' : 'text-[#D81B60]'
                                      }`}
                                    >
                                      +{formatPrice(acc.priceGhs, currency)}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}

                      {activeStep === 4 && (
                        <motion.div
                          key="step-4"
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.22 }}
                          className="space-y-3"
                        >
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#1A1115]">
                            Write Your Free Birthday Card Message
                          </p>
                          <p className="text-xs text-neutral-500 leading-relaxed">
                            Type a short birthday or surprise note and we&apos;ll handwrite it
                            nicely on a gift card inside the box.
                          </p>
                          <textarea
                            rows={3}
                            maxLength={140}
                            value={cardNote}
                            onChange={(e) => setCardNote(e.target.value)}
                            placeholder='e.g. "Happy Birthday my love! May every day smell unforgettable."'
                            className="w-full bg-[#F6F6F7] border border-neutral-300 focus:border-[#E83E8C] focus:bg-white focus:outline-none px-4 py-3 text-[13.5px] text-[#1A1115] placeholder:text-neutral-400 transition-colors"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Anchored Price Summary + Actions */}
                <div className="pt-5 border-t border-neutral-200 space-y-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                        Box Total ({boxItems.length} {boxItems.length === 1 ? 'Item' : 'Items'})
                      </p>
                      {bundleDiscount > 0 && (
                        <p className="text-xs font-bold text-[#EF232A] flex items-center gap-1 mt-1">
                          <Check className="w-3.5 h-3.5" />
                          {discountPct}% Box Discount Applied (-
                          {formatPrice(bundleDiscount, currency)})
                        </p>
                      )}
                    </div>
                    <p className="font-royal text-3xl font-bold text-[#1A1115]">
                      {formatPrice(finalTotal, currency)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={handleAddSurpriseBox}
                      className="bg-[#EF232A] hover:bg-[#D61920] text-white transition-colors py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add Box to Bag
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={handleWhatsAppBoxOrder}
                      className="bg-white border-2 border-[#E83E8C] text-[#D81B60] hover:bg-[#E83E8C] hover:text-white transition-colors py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Order on WhatsApp
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ==================== MODE 2: READY-MADE GIFT SETS ==================== */
            <motion.div
              key="mode-sets"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: LUXURY_EASE }}
              className="mt-6 md:mt-10 space-y-3"
            >
              {giftsets.length >= 2 && (
                <div className="flex sm:hidden items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                  <span>{giftsets.length} Ready-Made Sets</span>
                  <span className="text-[#E83E8C]">Swipe →</span>
                </div>
              )}

              <div
                className={
                  giftsets.length === 1
                    ? 'max-w-xl mx-auto'
                    : `flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 sm:gap-6 ${
                        giftsets.length >= 3 ? 'lg:grid-cols-3 lg:gap-6' : 'lg:grid-cols-2 lg:gap-8'
                      }`
                }
              >
                {giftsets.map((set, idx) => {
                  const showReal = Boolean(activeSetPreview[set.id]);
                  const isOutOfStock = set.inStock === false;
                  return (
                    <EditorialRise
                      key={set.id}
                      delay={Math.min(idx, 5) * 0.06}
                      className={
                        giftsets.length >= 2
                          ? 'shrink-0 snap-start w-[82vw] max-w-[330px] sm:w-auto sm:max-w-none'
                          : 'w-full'
                      }
                    >
                      <article
                        className={`group border bg-white transition-colors h-full flex flex-col ${
                          isOutOfStock
                            ? 'border-neutral-200 opacity-85'
                            : 'border-neutral-200 hover:border-[#E83E8C]'
                        }`}
                      >
                        <div
                          data-cursor="Unbox"
                          onClick={() =>
                            setActiveSetPreview((prev) => ({ ...prev, [set.id]: !prev[set.id] }))
                          }
                          className="relative aspect-[4/3] bg-[#F6F6F7] overflow-hidden flex items-center justify-center p-5 sm:p-7 cursor-pointer"
                        >
                          <img
                            ref={(el) => (setImgRefs.current[set.id] = el)}
                            src={set.images.studio}
                            alt={set.name}
                            className={`max-h-full max-w-full object-contain drop-shadow-[0_14px_22px_rgba(26,17,21,0.12)] transition-all duration-500 ${
                              isOutOfStock ? 'grayscale-[35%]' : ''
                            } ${
                              showReal
                                ? 'opacity-0 scale-95'
                                : 'opacity-100 group-hover:scale-[1.04]'
                            }`}
                          />
                          {set.images.boxed && (
                            <img
                              src={set.images.boxed}
                              alt={`${set.name} actual box`}
                              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                                showReal
                                  ? 'opacity-100 scale-100'
                                  : 'opacity-0 scale-105 pointer-events-none'
                              }`}
                            />
                          )}

                          <div className="absolute top-0 left-0 z-10">
                            {isOutOfStock ? (
                              <span className="inline-block bg-[#1A1115] text-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                                Sold Out
                              </span>
                            ) : set.compareAtGhs ? (
                              <span className="inline-block bg-[#EF232A] text-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                                Save GHS {set.compareAtGhs - set.priceGhs}
                              </span>
                            ) : (
                              <span className="inline-block bg-[#E83E8C] text-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em]">
                                Gift Set
                              </span>
                            )}
                          </div>

                          {set.images.boxed && (
                            <span className="absolute bottom-2.5 right-2.5 bg-white text-[#1A1115] border border-neutral-300 px-2.5 py-1 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.12em]">
                              {showReal ? 'See Bottle' : 'See Real Box'}
                            </span>
                          )}
                        </div>

                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 bg-white border-t border-neutral-200">
                          <div
                            onClick={() => onNavigate?.(`/product/${set.id}`)}
                            className="cursor-pointer"
                          >
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                              {set.house}
                            </p>
                            <h3 className="font-editorial text-xl sm:text-2xl text-[#1A1115] hover:text-[#D81B60] transition-colors leading-snug mt-0.5">
                              {set.name}
                            </h3>
                            <p className="text-xs sm:text-[13px] text-neutral-600 mt-1 line-clamp-2">
                              {set.tagline}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-neutral-100">
                            <div className="flex items-baseline gap-1.5 min-w-0">
                              <span className="text-base sm:text-lg font-extrabold text-[#1A1115] whitespace-nowrap">
                                {formatPrice(set.priceGhs, currency)}
                              </span>
                              {set.compareAtGhs && (
                                <span className="text-[11px] sm:text-xs text-neutral-400 line-through whitespace-nowrap">
                                  {formatPrice(set.compareAtGhs, currency)}
                                </span>
                              )}
                            </div>
                            <motion.button
                              whileHover={isOutOfStock ? undefined : { y: -2 }}
                              whileTap={isOutOfStock ? undefined : { scale: 0.97 }}
                              disabled={isOutOfStock}
                              onClick={() => handleAddGiftset(set)}
                              className={`transition-colors px-3.5 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.1em] flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                                isOutOfStock
                                  ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                                  : 'bg-[#EF232A] hover:bg-[#D61920] text-white cursor-pointer'
                              }`}
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              {isOutOfStock ? 'Sold Out' : 'Add to Bag'}
                            </motion.button>
                          </div>
                        </div>
                      </article>
                    </EditorialRise>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
