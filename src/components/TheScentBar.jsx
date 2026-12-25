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
  { id: 'her', label: 'For Her' },
  { id: 'him', label: 'For Him' },
  { id: 'unisex', label: 'Unisex' },
];

const MIST_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  dx: 42 + (i % 5) * 24 + Math.sin(i * 1.9) * 18,
  dy: -30 + ((i * 17) % 68) - 20,
  size: 3 + (i % 3) * 2,
  delay: (i % 4) * 0.025,
}));

function formatCardNotes(item) {
  const notes = [
    ...(item.notes?.top || []).slice(0, 1),
    ...(item.notes?.heart || []).slice(0, 1),
    ...(item.notes?.base || []).slice(0, 1),
  ].filter(Boolean);
  if (notes.length > 0) return notes.join(' · ');
  return item.moodLabel || item.concentration || 'Eau de Parfum';
}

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
  const cardImgRefs = useRef({});
  const dragState = useRef({ active: false, startX: 0, scrollStart: 0, moved: false });

  const [genderFilter, setGenderFilter] = useState('all');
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
      cardImgRefs.current[item.id]?.getBoundingClientRect() || e.currentTarget.getBoundingClientRect();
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

  if (!perfumes || perfumes.length === 0) return null;

  return (
    <section
      id="scent-bar"
      className="relative py-10 sm:py-16 md:py-22 bg-white text-[#1A1115] overflow-hidden border-b border-neutral-200"
    >
      {/* Editorial Section Header + Underlined Gender Tabs */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E83E8C] mb-1.5">
              Best Sellers
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-semibold leading-[1.06] text-[#1A1115]">
              Most Loved <span className="font-editorial italic text-[#E83E8C] font-normal">Perfumes</span>
            </MaskedHeading>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-5">
            {/* Clean Underlined Editorial Filter Tabs (Zero bubbly pills) */}
            <div className="flex items-center gap-5 border-b border-neutral-200">
              {GENDER_TABS.map((tab) => {
                const active = genderFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      fragranceSound.playCrystalClink();
                      setGenderFilter(tab.id);
                    }}
                    className={`relative pb-2.5 text-[12px] uppercase tracking-[0.14em] font-bold transition-colors cursor-pointer ${
                      active ? 'text-[#1A1115]' : 'text-neutral-400 hover:text-[#1A1115]'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <motion.span
                        layoutId="scentbar-underline"
                        className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] bg-[#E83E8C]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-2">
              {onNavigate && (
                <button
                  onClick={() => onNavigate('/shop?category=perfume')}
                  className="bg-[#EF232A] hover:bg-[#D61920] text-white px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-bold transition-colors cursor-pointer mr-1"
                >
                  Shop All →
                </button>
              )}
              <button
                onClick={() => scrollShelf(-1)}
                aria-label="Scroll left"
                className="w-9 h-9 border border-neutral-300 bg-white hover:border-[#E83E8C] hover:text-[#E83E8C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollShelf(1)}
                aria-label="Scroll right"
                className="w-9 h-9 border border-neutral-300 bg-white hover:border-[#E83E8C] hover:text-[#E83E8C] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        <DrawGoldRule />
      </div>

      {/* MOBILE COMPACT 2-COLUMN BOUTIQUE GRID (< md) */}
      <div className="md:hidden px-3.5 pt-5 grid grid-cols-2 gap-3">
        {visiblePerfumes.map((item) => {
          const noteLine = formatCardNotes(item);
          return (
            <article
              key={item.id}
              onClick={() => openInspector(item)}
              className="group border border-neutral-200 bg-white flex flex-col justify-between cursor-pointer overflow-hidden"
            >
              <div className="relative aspect-[4/4.4] bg-[#F6F6F7] p-3 flex items-center justify-center overflow-hidden">
                <img
                  ref={(el) => (cardImgRefs.current[item.id] = el)}
                  src={item.images.flacon}
                  alt={item.name}
                  className="max-h-[86%] max-w-[86%] object-contain"
                />
                {!item.inStock ? (
                  <span className="absolute top-2 left-2 bg-[#1A1115] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                    Restocking
                  </span>
                ) : item.badge ? (
                  <span className="absolute top-2 left-2 bg-[#EF232A] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                    {item.badge}
                  </span>
                ) : null}
              </div>

              <div className="p-3 space-y-1.5 bg-white border-t border-neutral-100">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#E83E8C] truncate">
                  {item.house}
                </p>
                <h3 className="font-editorial text-[15px] font-medium text-[#1A1115] leading-snug line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-[10.5px] text-neutral-500 line-clamp-1">{noteLine}</p>

                <div className="pt-2 flex items-center justify-between gap-1">
                  <span className="text-[13px] font-extrabold text-[#1A1115]">
                    {formatPrice(item.priceGhs, currency)}
                  </span>
                  {item.inStock ? (
                    <button
                      onClick={(e) => handleQuickAdd(e, item)}
                      aria-label={`Add ${item.name} to bag`}
                      className="bg-[#EF232A] hover:bg-[#D61920] text-white px-2.5 py-1 text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add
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
                      className="border border-[#E83E8C] text-[#E83E8C] px-2 py-1 text-[9.5px] font-bold inline-flex items-center gap-0.5"
                    >
                      <BellRing className="w-2.5 h-2.5" />
                      Reserve
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* DESKTOP HORIZONTAL EDITORIAL GALLERY (md+) WITH BOTTLE ↔ REAL BOX CROSSFADE & SLIDE-UP QUICK ADD */}
      <div
        className={`hidden md:block relative z-10 mt-8 transition-opacity duration-400 ${
          selected ? 'opacity-20 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          ref={scrollerRef}
          data-cursor="Drag"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="flex items-stretch gap-6 overflow-x-auto no-scrollbar px-12 pb-4 select-none"
        >
          {visiblePerfumes.map((item) => {
            const noteLine = formatCardNotes(item);
            const hasBoxed = Boolean(item.images?.boxed && item.images.boxed !== item.images.flacon);
            return (
              <motion.article
                key={item.id}
                onMouseEnter={() => fragranceSound.playCrystalClink()}
                onClick={() => {
                  if (!dragState.current.moved) openInspector(item);
                }}
                data-cursor="Inspect"
                className="group relative flex-shrink-0 w-[268px] lg:w-[282px] border border-neutral-200 hover:border-[#E83E8C] bg-white flex flex-col justify-between cursor-pointer transition-colors duration-300"
              >
                {/* Studio Stage with Smooth Cross-Fade to Real Box + Slide-Up Quick Add */}
                <div className="relative h-[275px] bg-[#F6F6F7] flex items-center justify-center p-6 overflow-hidden">
                  <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="bg-white border border-neutral-200 px-2 py-0.5 text-[#E83E8C]">
                      {item.house}
                    </span>
                    {!item.inStock ? (
                      <span className="bg-[#1A1115] text-white px-2 py-0.5">Restocking</span>
                    ) : item.badge ? (
                      <span className="bg-[#EF232A] text-white px-2 py-0.5">{item.badge}</span>
                    ) : null}
                  </div>

                  <img
                    ref={(el) => (cardImgRefs.current[item.id] = el)}
                    src={item.images.flacon}
                    alt={item.name}
                    draggable={false}
                    className={`max-h-[82%] w-auto object-contain transition-all duration-500 ${
                      hasBoxed
                        ? 'group-hover:opacity-0 group-hover:scale-95'
                        : 'group-hover:-translate-y-2 group-hover:scale-105'
                    }`}
                  />

                  {hasBoxed && (
                    <img
                      src={item.images.boxed}
                      alt={`${item.name} authentic sealed box`}
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
                    />
                  )}

                  {/* Slide-Up Quick Add Bar on Hover */}
                  {item.inStock && (
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, item)}
                      className="absolute inset-x-3 bottom-3 z-20 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 bg-[#EF232A] hover:bg-[#D61920] text-white py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Quick Add · {formatPrice(item.priceGhs, currency)}
                    </button>
                  )}
                </div>

                {/* Editorial Card Footer: Name + Scent Notes + Longevity Micro-Bar */}
                <div className="p-4 bg-white border-t border-neutral-100 space-y-2">
                  <div>
                    <h3 className="font-editorial text-[20px] text-[#1A1115] leading-snug group-hover:text-[#E83E8C] transition-colors truncate">
                      {item.name}
                    </h3>
                    <p className="text-[11.5px] text-neutral-500 mt-0.5 truncate">{noteLine}</p>
                  </div>

                  {/* Subtle Longevity Micro-Indicator */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[9.5px] font-bold uppercase tracking-wider text-neutral-400">
                      Lasts
                    </span>
                    <div className="flex-1 h-[3px] bg-neutral-100 overflow-hidden">
                      <div
                        style={{ width: `${item.longevity || 88}%` }}
                        className="h-full bg-[#E83E8C]"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[#1A1115]">
                      {formatPrice(item.priceGhs, currency)}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* CRISP SOLID WHITE OLFACTORY INSPECTOR MODAL */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/60 flex items-end lg:items-center justify-center p-0 lg:p-8"
            onClick={closeInspector}
            data-lenis-prevent
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ duration: 0.32, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl bg-white border-t-4 border-t-[#E83E8C] max-h-[90svh] overflow-y-auto grid grid-cols-1 lg:grid-cols-12 shadow-2xl"
            >
              <button
                onClick={closeInspector}
                aria-label="Close inspector"
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 border border-neutral-200 bg-white hover:bg-[#E83E8C] hover:text-white text-[#1A1115] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="lg:col-span-6 relative px-5 pt-6 pb-5 sm:p-8 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[430px] bg-[#F6F6F7] border-b lg:border-b-0 lg:border-r border-neutral-200 overflow-hidden">
                <div className="relative z-10 flex items-center gap-4 border-b border-neutral-200 mb-5">
                  {[
                    { id: 'flacon', label: 'Bottle' },
                    { id: 'boxed', label: 'Real Box' },
                    { id: 'notes', label: 'What It Smells Like' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        fragranceSound.playCrystalClink();
                        setViewTab(tab.id);
                      }}
                      className={`pb-2 text-[11px] uppercase tracking-[0.14em] font-bold border-b-2 transition-colors cursor-pointer ${
                        viewTab === tab.id
                          ? 'border-[#E83E8C] text-[#1A1115]'
                          : 'border-transparent text-neutral-500 hover:text-[#1A1115]'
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
                      transition={{ duration: 0.25 }}
                      className="relative h-[185px] sm:h-[300px] flex items-center justify-center"
                    >
                      {mistKey > 0 && (
                        <div key={mistKey} className="absolute left-[56%] top-[18%] pointer-events-none z-20">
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
                        src={selected.images.flacon}
                        alt={selected.name}
                        className="max-h-full w-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.16)]"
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
                      transition={{ duration: 0.25 }}
                      className="relative w-full max-w-[230px] sm:max-w-[320px] aspect-square overflow-hidden border border-neutral-200 bg-white"
                    >
                      <img
                        src={selected.images.boxed}
                        alt={`${selected.name} authentic boxed presentation`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-2.5 left-2.5 bg-white border border-neutral-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1A1115]">
                        Real Box in Shop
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
                        { tier: 'First Smell', items: selected.notes.top, width: '78%' },
                        { tier: 'Main Smell', items: selected.notes.heart, width: '88%' },
                        { tier: 'Lasting Smell', items: selected.notes.base, width: '100%' },
                      ].map((row, rIdx) => (
                        <div key={row.tier} className="space-y-1">
                          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E83E8C]">
                            {row.tier}
                          </p>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 0.5, delay: rIdx * 0.08, ease: LUXURY_EASE }}
                            style={{ width: row.width }}
                            className="origin-left border border-neutral-200 bg-white px-3.5 py-2 text-[12.5px] text-[#1A1115] font-medium"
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
                    className="relative z-10 mt-4 flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-bold text-[#E83E8C] border border-[#E83E8C] bg-white px-4 py-1.5 hover:bg-[#E83E8C] hover:text-white transition-colors cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    Test Spray
                  </button>
                )}
              </div>

              <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-4 bg-white">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#E83E8C]">
                    <span>{selected.house}</span>
                    <span>·</span>
                    <span>{selected.gender}</span>
                  </div>
                  <h3 className="font-royal text-2xl sm:text-4xl font-semibold text-[#1A1115] leading-tight">
                    {selected.name}
                  </h3>
                  <div className="flex items-baseline gap-3">
                    <span className="text-xl sm:text-2xl font-extrabold text-[#1A1115]">
                      {formatPrice(selected.priceGhs, currency)}
                    </span>
                    <span className="text-xs text-neutral-500">{selected.concentration}</span>
                  </div>
                  <p className="text-[13.5px] text-neutral-600 leading-relaxed">{selected.tagline}</p>

                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-neutral-200">
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-neutral-600 mb-1">
                        <span>How Long It Lasts</span>
                        <span className="text-[#E83E8C] font-bold">{selected.longevity}%</span>
                      </div>
                      <div className="h-1.5 bg-neutral-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selected.longevity}%` }}
                          transition={{ duration: 0.7, ease: LUXURY_EASE }}
                          className="h-full bg-[#E83E8C]"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-neutral-600 mb-1">
                        <span>How Strong It Smells</span>
                        <span className="text-[#EF232A] font-bold">{selected.projection}%</span>
                      </div>
                      <div className="h-1.5 bg-neutral-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selected.projection}%` }}
                          transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
                          className="h-full bg-[#EF232A]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-neutral-200">
                  {selected.inStock ? (
                    <button
                      onClick={handleAddSelected}
                      className="w-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3 text-[12px] uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer"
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
                      className="w-full bg-[#E83E8C] text-white py-3 text-[12px] uppercase tracking-wider font-bold flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Book When Back in Stock
                    </a>
                  )}
                  <a
                    href={buildStoreWhatsAppUrl(
                      `Hello Porshmens Perfume! I'd like to order ${selected.name} by ${selected.house} (GHS ${selected.priceGhs}).`,
                      settings?.whatsapp_number
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full border-2 border-[#E83E8C] text-[#E83E8C] hover:bg-[#E83E8C] hover:text-white py-3 text-[12px] uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition-colors"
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
                      className="sm:col-span-2 w-full border border-neutral-300 bg-neutral-50 hover:border-[#E83E8C] text-[#1A1115] py-2.5 text-[11px] uppercase tracking-wider font-bold cursor-pointer"
                    >
                      See Full Details &amp; Share →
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
