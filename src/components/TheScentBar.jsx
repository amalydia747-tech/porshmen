import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Droplets,
  X,
  ShoppingBag,
  MessageCircle,
  Plus,
  Flame,
  BellRing,
} from 'lucide-react';
import { formatPrice } from '../data/catalog';
import {
  DEFAULT_STORE,
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { LUXURY_EASE, MaskedHeading, DrawGoldRule } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

const GENDER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'him', label: 'For Him' },
  { id: 'her', label: 'For Her' },
  { id: 'unisex', label: 'Unisex' },
];

const BOKEH_MOTES = [
  { left: '8%', top: '76%', size: 6, dur: '9s', delay: '0s' },
  { left: '22%', top: '84%', size: 4, dur: '11s', delay: '1.8s' },
  { left: '38%', top: '78%', size: 7, dur: '10s', delay: '3.2s' },
  { left: '54%', top: '88%', size: 5, dur: '8.5s', delay: '0.9s' },
  { left: '71%', top: '80%', size: 6, dur: '12s', delay: '2.4s' },
  { left: '86%', top: '74%', size: 4, dur: '9.5s', delay: '4.1s' },
  { left: '93%', top: '86%', size: 7, dur: '10.5s', delay: '1.2s' },
];

const MIST_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  dx: 42 + (i % 5) * 24 + Math.sin(i * 1.9) * 18,
  dy: -30 + ((i * 17) % 68) - 20,
  size: 3 + (i % 3) * 2,
  delay: (i % 4) * 0.025,
}));

export default function TheScentBar({
  currency,
  perfumes = DEFAULT_STORE.perfumes,
  settings,
  onAddToBag,
  onLockScroll,
  onNavigate,
}) {
  const scrollerRef = useRef(null);
  const inspectorImgRef = useRef(null);
  const mobileImgRefs = useRef({});
  const dragState = useRef({ active: false, startX: 0, scrollStart: 0, moved: false });

  const [genderFilter, setGenderFilter] = useState('all');
  const [hoveredId, setHoveredId] = useState(perfumes[0]?.id);
  const [selected, setSelected] = useState(null);
  const [viewTab, setViewTab] = useState('flacon');
  const [mistKey, setMistKey] = useState(0);

  const visiblePerfumes = useMemo(() => {
    if (genderFilter === 'all') return perfumes;
    if (genderFilter === 'him') {
      return perfumes.filter((p) => p.genderFilter === 'him' || p.genderFilter === 'unisex');
    }
    if (genderFilter === 'her') {
      return perfumes.filter((p) => p.genderFilter === 'her' || p.genderFilter === 'unisex');
    }
    return perfumes.filter((p) => p.genderFilter === 'unisex');
  }, [perfumes, genderFilter]);

  const activeAuraItem =
    selected || visiblePerfumes.find((p) => p.id === hoveredId) || visiblePerfumes[0] || perfumes[0];

  const openInspector = (item) => {
    fragranceSound.playCrystalClink();
    setSelected(item);
    setViewTab('flacon');
    onLockScroll?.(true);
  };

  const closeInspector = () => {
    setSelected(null);
    onLockScroll?.(false);
  };

  const scrollShelf = (dir) => {
    if (!scrollerRef.current) return;
    fragranceSound.playShelfGlide();
    scrollerRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || !scrollerRef.current) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollStart: scrollerRef.current.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !dragState.current.active || !scrollerRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) {
      dragState.current.moved = true;
      fragranceSound.playShelfGlide();
    }
    scrollerRef.current.scrollLeft = dragState.current.scrollStart - dx * 1.2;
  };

  const onPointerUp = () => {
    dragState.current.active = false;
  };

  const handleQuickAdd = (e, item) => {
    e.stopPropagation();
    const rect =
      mobileImgRefs.current[item.id]?.getBoundingClientRect() || e.currentTarget.getBoundingClientRect();
    onAddToBag(
      {
        id: item.id,
        name: `${item.name} (${item.house})`,
        priceGhs: item.priceGhs,
        image: item.images.flacon,
        subtitle: item.concentration,
      },
      rect
    );
  };

  const handleAddSelected = () => {
    if (!selected) return;
    const rect = inspectorImgRef.current?.getBoundingClientRect();
    onAddToBag(
      {
        id: selected.id,
        name: `${selected.name} (${selected.house})`,
        priceGhs: selected.priceGhs,
        image: selected.images.flacon,
        subtitle: selected.concentration,
      },
      rect
    );
  };

  if (!perfumes || perfumes.length === 0) {
    return (
      <section
        id="scent-bar"
        className="relative py-14 sm:py-20 bg-[#050505] text-white border-t border-[#D4AF37]/20"
      >
        <div className="max-w-2xl mx-auto px-6 text-center space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            The Scent Bar · Kumasi Boutique
          </p>
          <h2 className="font-royal text-2xl sm:text-4xl font-medium">
            Fresh Fragrance Collection <span className="text-gold-gradient">Arriving Soon</span>
          </h2>
          <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
            Our shelves are currently being updated with new original Middle Eastern &amp; luxury bottles.
            Message our Kumasi concierge on WhatsApp to reserve your favorite scent directly.
          </p>
          <a
            href={buildStoreWhatsAppUrl('Hello Porshmens Perfume! Please let me know what original perfumes are available right now.', settings?.whatsapp_number)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold-gradient text-[#050505] px-6 py-3 text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            Chat With Our Concierge →
          </a>
        </div>
      </section>
    );
  }

  return (
    <section
      id="scent-bar"
      className="relative py-9 sm:py-16 md:py-24 bg-[#050505] text-white overflow-hidden"
    >
      {/* Dynamic Jewel-Toned Scent Aura Wash */}
      {activeAuraItem && (
        <motion.div
          key={activeAuraItem.id}
          initial={{ opacity: 0.12 }}
          animate={{ opacity: 0.34 }}
          transition={{ duration: 0.75 }}
          style={{
            background: `radial-gradient(ellipse 58% 46% at 50% 56%, ${activeAuraItem.auraColor}66 0%, rgba(212,175,55,0.08) 38%, rgba(5,5,5,0) 72%)`,
          }}
          className="absolute inset-0 pointer-events-none"
        />
      )}

      {/* Subtle Rising Champagne-Gold Bokeh Motes (echoing Hero Film Finale) */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {BOKEH_MOTES.map((m, idx) => (
          <span
            key={idx}
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              '--dur': m.dur,
              '--delay': m.delay,
            }}
            className="bokeh-mote absolute rounded-full bg-[#F6E2A5] shadow-[0_0_12px_#D4AF37]"
          />
        ))}
      </div>

      {/* Section Header + Gender Filter Bar */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37] mb-1">
              Signature Collection
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[52px] font-medium leading-[1.08] text-white">
              The Luxury <span className="text-gold-gradient">Scent Bar</span>
            </MaskedHeading>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            {/* Gender / Collection Pill Filter */}
            <div className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/12 p-1">
              {GENDER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    fragranceSound.playCrystalClink();
                    setGenderFilter(tab.id);
                  }}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-[12px] font-semibold transition-all cursor-pointer ${
                    genderFilter === tab.id
                      ? 'bg-gold-gradient text-[#050505] shadow-sm'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-2">
              {onNavigate && (
                <button
                  onClick={() => onNavigate('/shop?category=perfume')}
                  className="rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/10 hover:bg-[#D4AF37] hover:text-[#050505] text-[#F6E2A5] px-4 py-2 text-[11.5px] font-semibold transition-colors cursor-pointer mr-1"
                >
                  Shop All →
                </button>
              )}
              <button
                onClick={() => scrollShelf(-1)}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#D4AF37] hover:text-[#F6E2A5] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => scrollShelf(1)}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#D4AF37] hover:text-[#F6E2A5] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        <DrawGoldRule />
      </div>

      {/* MOBILE NATIVE-APP COMPACT 2-COLUMN GRID (< md) */}
      <div className="relative z-10 md:hidden px-3.5 pt-4 grid grid-cols-2 gap-3">
        {visiblePerfumes.map((item) => (
          <div
            key={item.id}
            onClick={() => openInspector(item)}
            className="hover-sheen relative rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-3 flex flex-col justify-between active:scale-[0.98] transition-transform cursor-pointer overflow-hidden"
          >
            <div
              style={{
                background: `radial-gradient(circle at 50% 42%, ${item.auraColor}38 0%, transparent 72%)`,
              }}
              className="absolute inset-0 pointer-events-none"
            />

            <div className="relative z-10 flex items-center justify-between gap-1 text-[9.5px]">
              <span className="text-white/55 font-medium truncate">{item.house}</span>
              {!item.inStock ? (
                <span className="rounded-full bg-[#9E1B32]/85 text-white px-2 py-0.5 text-[8.5px] font-semibold flex-shrink-0">
                  Restocking
                </span>
              ) : item.stockQty !== null && item.stockQty !== undefined && item.stockQty > 0 && item.stockQty <= 3 ? (
                <span className="rounded-full bg-amber-500/25 border border-amber-400/45 text-amber-200 px-2 py-0.5 text-[8.5px] font-semibold flex-shrink-0">
                  Only {item.stockQty} left
                </span>
              ) : item.badge ? (
                <span className="rounded-full bg-[#D4AF37]/20 text-[#F6E2A5] px-2 py-0.5 text-[8.5px] font-semibold flex-shrink-0 inline-flex items-center gap-0.5">
                  <Flame className="w-2.5 h-2.5" />
                  {item.badge}
                </span>
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] flex-shrink-0" />
              )}
            </div>

            <div className="relative z-10 h-[132px] my-2 flex items-center justify-center overflow-hidden">
              <div className="sheen-bar absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-[180%] pointer-events-none" />
              <img
                ref={(el) => (mobileImgRefs.current[item.id] = el)}
                src={item.images.flacon}
                alt={item.name}
                className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.85)]"
              />
            </div>

            <div className="relative z-10 pt-2 border-t border-white/10 space-y-1.5">
              <h3 className="font-editorial text-[14.5px] text-white leading-tight line-clamp-1">
                {item.name}
              </h3>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[12.5px] font-bold text-[#F6E2A5]">
                  {formatPrice(item.priceGhs, currency)}
                </span>
                {item.inStock ? (
                  <button
                    onClick={(e) => handleQuickAdd(e, item)}
                    aria-label={`Add ${item.name} to bag`}
                    className="w-7 h-7 rounded-full bg-gold-gradient text-[#050505] flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                ) : (
                  <a
                    href={buildStoreWhatsAppUrl(
                      `Hello Porshmens Perfume! Please reserve ${item.name} (${item.house}) for me when the next drop arrives.`,
                      settings?.whatsapp_number
                    )}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      logOrderToSupabase({
                        orderCode: generateOrderCode('RS'),
                        orderType: 'restock',
                        deliveryZone: 'Restock Reservation',
                        items: [{ id: item.id, name: item.name, qty: 1, priceGhs: item.priceGhs }],
                        totalGhs: item.priceGhs,
                        currency,
                      });
                    }}
                    className="rounded-full border border-[#D4AF37]/50 text-[#F6E2A5] px-2 py-1 text-[9px] font-semibold inline-flex items-center gap-0.5"
                  >
                    <BellRing className="w-2.5 h-2.5" />
                    Reserve
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* DESKTOP HORIZONTAL INTERACTIVE BOTTLE COUNTER (md+) */}
      <div
        className={`hidden md:block relative z-10 mt-10 transition-all duration-500 ${
          selected ? 'opacity-10 blur-[6px] scale-[0.98] pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          ref={scrollerRef}
          data-cursor="Drag"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="flex items-end gap-8 lg:gap-10 overflow-x-auto no-scrollbar px-12 lg:px-20 pt-8 pb-8 select-none"
        >
          {visiblePerfumes.map((item, idx) => {
            const isHovered = hoveredId === item.id;
            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => {
                  setHoveredId(item.id);
                  fragranceSound.playCrystalClink();
                }}
                onClick={() => {
                  if (!dragState.current.moved) openInspector(item);
                }}
                data-cursor="Inspect"
                className="hover-sheen group relative flex-shrink-0 w-[250px] lg:w-[265px] rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.015] hover:border-[#D4AF37]/55 p-5 flex flex-col items-center cursor-pointer transition-colors duration-300 overflow-hidden"
              >
                <div className="w-full flex items-center justify-between text-[10.5px] font-medium mb-3">
                  <span className="text-white/55 tracking-wide">{item.house}</span>
                  {!item.inStock ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#9E1B32]/85 text-white">
                      Restocking Soon
                    </span>
                  ) : item.stockQty !== null && item.stockQty !== undefined && item.stockQty > 0 && item.stockQty <= 3 ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/25 border border-amber-400/45 text-amber-200">
                      Only {item.stockQty} left
                    </span>
                  ) : item.badge ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#D4AF37]/20 text-[#F6E2A5] inline-flex items-center gap-1">
                      <Flame className="w-3 h-3" />
                      {item.badge}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-white/80">
                      In Stock
                    </span>
                  )}
                </div>

                <motion.div
                  animate={{
                    y: isHovered ? -14 : 0,
                    rotate: isHovered ? (idx % 2 === 0 ? -2 : 2) : 0,
                    scale: isHovered ? 1.05 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="h-[245px] flex items-end justify-center pb-3 relative overflow-hidden"
                >
                  <div className="sheen-bar absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-[180%] pointer-events-none z-20" />
                  <img
                    src={item.images.flacon}
                    alt={item.name}
                    draggable={false}
                    className="max-h-full w-auto object-contain drop-shadow-[0_22px_34px_rgba(0,0,0,0.9)]"
                  />
                </motion.div>

                <div
                  style={{
                    background: `radial-gradient(ellipse at center, ${item.auraColor}80 0%, transparent 72%)`,
                  }}
                  className={`w-36 h-3 rounded-full blur-sm transition-opacity duration-300 ${
                    isHovered ? 'opacity-95' : 'opacity-40'
                  }`}
                />

                <div className="w-full pt-4 mt-2 border-t border-white/10 text-center space-y-1">
                  <h3 className="font-editorial text-[22px] text-white leading-snug group-hover:text-[#F6E2A5] transition-colors">
                    {item.name}
                  </h3>
                  <p className="text-[11.5px] text-white/55">
                    {item.inStock ? item.moodLabel : 'Tap to Reserve Next Drop →'}
                  </p>
                  <p className="text-[15px] font-semibold text-[#D4AF37] pt-1">
                    {formatPrice(item.priceGhs, currency)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="max-w-[1440px] mx-auto px-12 mt-2">
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent" />
        </div>
      </div>

      {/* FROSTED OBSIDIAN & GOLD OLFACTORY INSPECTOR */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-xl flex items-end lg:items-center justify-center p-0 lg:p-8"
            onClick={closeInspector}
            data-lenis-prevent
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 60, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.38, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-[#0D0D10] border-t lg:border border-[#D4AF37]/35 rounded-t-3xl lg:rounded-3xl max-h-[90svh] overflow-y-auto grid grid-cols-1 lg:grid-cols-12 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
            >
              <div className="lg:hidden col-span-full flex justify-center pt-2.5 pb-0.5">
                <span className="w-11 h-1 rounded-full bg-white/25" />
              </div>

              <button
                onClick={closeInspector}
                aria-label="Close inspector"
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full border border-white/15 bg-black/70 hover:border-[#D4AF37] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="lg:col-span-6 relative px-5 pt-4 pb-5 sm:p-8 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[430px] border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden">
                <div
                  style={{
                    background: `radial-gradient(circle, ${selected.auraColor}52 0%, transparent 70%)`,
                  }}
                  className="absolute inset-0 pointer-events-none"
                />

                <div className="relative z-10 flex items-center gap-1 rounded-full bg-white/[0.06] p-1 border border-white/10 mb-4">
                  {[
                    { id: 'flacon', label: 'Bottle' },
                    { id: 'boxed', label: 'Real Box' },
                    { id: 'notes', label: 'Scent Notes' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        fragranceSound.playCrystalClink();
                        setViewTab(tab.id);
                      }}
                      className={`px-3.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                        viewTab === tab.id
                          ? 'bg-gold-gradient text-[#050505]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {viewTab === 'flacon' && (
                    <motion.div
                      key="flacon"
                      ref={inspectorImgRef}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.26 }}
                      className="relative h-[185px] sm:h-[300px] flex items-center justify-center"
                    >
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
                        src={selected.images.flacon}
                        alt={selected.name}
                        className="max-h-full w-auto object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.9)]"
                      />
                    </motion.div>
                  )}

                  {viewTab === 'boxed' && (
                    <motion.div
                      key="boxed"
                      ref={inspectorImgRef}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.26 }}
                      className="relative w-full max-w-[230px] sm:max-w-[320px] aspect-square rounded-2xl overflow-hidden border border-[#D4AF37]/30 bg-black"
                    >
                      <img
                        src={selected.images.boxed}
                        alt={`${selected.name} authentic boxed presentation`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/80 border border-[#D4AF37]/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#F6E2A5]">
                        Actual Stock
                      </span>
                    </motion.div>
                  )}

                  {viewTab === 'notes' && (
                    <motion.div
                      key="notes"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="relative z-10 w-full max-w-sm space-y-3 py-2"
                    >
                      {[
                        { tier: 'Top Notes', items: selected.notes.top, width: '76%' },
                        { tier: 'Heart Notes', items: selected.notes.heart, width: '88%' },
                        { tier: 'Base Notes', items: selected.notes.base, width: '100%' },
                      ].map((row, rIdx) => (
                        <div key={row.tier} className="space-y-1">
                          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D4AF37]">
                            {row.tier}
                          </p>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.6, delay: rIdx * 0.1, ease: LUXURY_EASE }}
                            style={{ width: row.width }}
                            className="origin-left rounded-xl border border-[#D4AF37]/30 bg-white/[0.05] px-3.5 py-2 text-[12.5px] text-white"
                          >
                            {row.items.join(' · ')}
                          </motion.div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {viewTab === 'flacon' && (
                  <button
                    onClick={() => {
                      fragranceSound.playAtomizerMist();
                      setMistKey((k) => k + 1);
                    }}
                    className="relative z-10 mt-3 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-[#F6E2A5] border border-[#D4AF37]/45 bg-[#D4AF37]/10 px-3.5 py-1.5 hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    Spray Mist Preview
                  </button>
                )}
              </div>

              <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                    <span>{selected.house}</span>
                    <span>·</span>
                    <span>{selected.gender}</span>
                  </div>
                  <h3 className="font-royal text-2xl sm:text-4xl text-white leading-tight">
                    {selected.name}
                  </h3>
                  <div className="flex items-baseline gap-3">
                    <span className="text-xl sm:text-2xl font-bold text-gold-gradient">
                      {formatPrice(selected.priceGhs, currency)}
                    </span>
                    <span className="text-xs text-white/55">{selected.concentration}</span>
                  </div>
                  <p className="text-[13.5px] text-white/75 leading-relaxed">{selected.tagline}</p>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
                    <div>
                      <div className="flex justify-between text-[11px] font-medium text-white/70 mb-1">
                        <span>Longevity</span>
                        <span className="text-[#F6E2A5]">{selected.longevity}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selected.longevity}%` }}
                          transition={{ duration: 0.7, ease: LUXURY_EASE }}
                          className="h-full rounded-full bg-gold-gradient"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-medium text-white/70 mb-1">
                        <span>Projection</span>
                        <span className="text-[#F6E2A5]">{selected.projection}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selected.projection}%` }}
                          transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
                          className="h-full rounded-full bg-gold-gradient"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/10">
                  {selected.inStock ? (
                    <button
                      onClick={handleAddSelected}
                      className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-[12.5px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(212,175,55,0.28)] cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag
                    </button>
                  ) : (
                    <a
                      href={buildStoreWhatsAppUrl(
                        `Hello Porshmens Perfume! Please notify me or reserve ${selected.name} (${selected.house}) when restocked.`,
                        settings?.whatsapp_number
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full rounded-full bg-white text-[#050505] py-3 text-[12.5px] font-semibold flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Reserve Next Drop
                    </a>
                  )}
                  <a
                    href={buildStoreWhatsAppUrl(
                      `Hello Porshmens Perfume! I'd like to order ${selected.name} by ${selected.house} (GHS ${selected.priceGhs}).`,
                      settings?.whatsapp_number
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full rounded-full border border-white/20 text-white hover:border-[#D4AF37] py-3 text-[12px] font-medium flex items-center justify-center gap-2"
                  >
                    WhatsApp Order →
                  </a>
                  {onNavigate && (
                    <button
                      onClick={() => {
                        const slug = selected.id;
                        closeInspector();
                        onNavigate(`/product/${slug}`);
                      }}
                      className="sm:col-span-2 w-full rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#F6E2A5] py-2.5 text-[11.5px] font-semibold cursor-pointer"
                    >
                      Open Full Product Page &amp; Share Link →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
