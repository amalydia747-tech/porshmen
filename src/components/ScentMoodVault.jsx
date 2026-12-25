import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { PERFUMES, SPRAYS_AND_DUOS, formatPrice } from '../data/catalog';
import { MaskedHeading, DrawGoldRule } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

const MOOD_TABS = [
  { id: 'all', label: 'All Scents' },
  { id: 'sweet-gourmand', label: 'Sweet & Warm' },
  { id: 'fresh-everyday', label: 'Fresh & Daily' },
  { id: 'night-intense', label: 'Night Out' },
  { id: 'big-boss', label: 'Strong & Rich' },
];

/**
 * 3D Perspective Interactive Scent Finder Vault
 * Architectural gallery with oversized index watermark, 2.2x Crystal Loupe & Olfactory Placard
 */
export default function ScentMoodVault({
  currency,
  perfumes = PERFUMES,
  sprays = SPRAYS_AND_DUOS,
  onAddToBag,
}) {
  const allVaultItems = useMemo(() => [...perfumes, ...sprays], [perfumes, sprays]);
  const [mood, setMood] = useState('all');

  const items = useMemo(() => {
    if (mood === 'all') return allVaultItems;
    return allVaultItems.filter((it) => it.mood === mood);
  }, [allVaultItems, mood]);

  const [targetIdx, setTargetIdx] = useState(0);
  const [renderPos, setRenderPos] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [loupe, setLoupe] = useState({ active: false, x: 50, y: 50, px: 0, py: 0 });

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startTarget: 0, axis: null });
  const centerImgRef = useRef(null);

  useEffect(() => {
    targetRef.current = 0;
    currentRef.current = 0;
    setTargetIdx(0);
    setRenderPos(0);
  }, [mood]);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      currentRef.current += diff * 0.13;
      setRenderPos(currentRef.current);
      setVelocity(Math.min(4.2, Math.abs(diff) * 5.2));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const step = (delta) => {
    const next = Math.max(0, Math.min(items.length - 1, Math.round(targetRef.current) + delta));
    targetRef.current = next;
    setTargetIdx(next);
    fragranceSound.playCrystalClink();
  };

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: targetRef.current,
      axis: null,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      dragRef.current.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (dragRef.current.axis !== 'x') return;
    const next = Math.max(0, Math.min(items.length - 1, dragRef.current.startTarget - dx / 220));
    targetRef.current = next;
    setTargetIdx(Math.round(next));
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const snapped = Math.max(0, Math.min(items.length - 1, Math.round(targetRef.current)));
    targetRef.current = snapped;
    setTargetIdx(snapped);
  };

  const safeIdx = Math.max(0, Math.min(items.length - 1, targetIdx));
  const activeItem = items[safeIdx] || items[0];

  if (allVaultItems.length === 0 || !activeItem) return null;

  const topNotes = (activeItem.notes?.top || []).slice(0, 3).join(' · ');
  const baseNotes = (activeItem.notes?.base || activeItem.notes?.heart || []).slice(0, 3).join(' · ');
  const indexNum = String(safeIdx + 1).padStart(2, '0');
  const totalNum = String(items.length).padStart(2, '0');

  const handleLoupeMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    setLoupe({
      active: true,
      x: (px / rect.width) * 100,
      y: (py / rect.height) * 100,
      px,
      py,
    });
  };

  const handleAddCenter = () => {
    const rect = centerImgRef.current?.getBoundingClientRect();
    onAddToBag(
      {
        id: activeItem.id,
        name: `${activeItem.name} (${activeItem.house})`,
        priceGhs: activeItem.priceGhs,
        image: activeItem.images.flacon,
        subtitle: activeItem.concentration,
      },
      rect
    );
  };

  return (
    <section
      id="mood-vault"
      className="relative py-10 sm:py-16 md:py-22 bg-[#F6F6F7] text-[#1A1115] overflow-hidden flex flex-col justify-between border-b border-neutral-200"
    >
      {/* Header + Underlined Editorial Mood Tabs */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E83E8C] mb-1.5">
              Pick By Style
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-semibold leading-[1.06] text-[#1A1115]">
              Find a Scent <span className="font-editorial italic text-[#E83E8C] font-normal">You&apos;ll Love</span>
            </MaskedHeading>
          </div>

          <div className="flex gap-5 overflow-x-auto no-scrollbar border-b border-neutral-300">
            {MOOD_TABS.map((f) => {
              const active = mood === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    fragranceSound.playCrystalClink();
                    setMood(f.id);
                  }}
                  className={`relative flex-shrink-0 pb-2.5 text-[11.5px] uppercase tracking-[0.14em] font-bold transition-colors cursor-pointer ${
                    active ? 'text-[#1A1115]' : 'text-neutral-500 hover:text-[#1A1115]'
                  }`}
                >
                  {f.label}
                  {active && (
                    <motion.span
                      layoutId="mood-tab-underline"
                      className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] bg-[#EF232A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <DrawGoldRule />
      </div>

      {/* 3D Perspective Corridor with Oversized Editorial Number Watermark */}
      <div
        data-cursor="Drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => {
          onPointerUp();
          setLoupe((l) => ({ ...l, active: false }));
        }}
        className="relative z-10 w-full h-[270px] sm:h-[370px] md:h-[410px] flex items-center justify-center my-3 sm:my-6 select-none touch-pan-y"
        style={{ perspective: '1450px' }}
      >
        {/* Oversized Subtle Architectural Index Behind Center Bottle */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span className="font-royal text-[140px] sm:text-[220px] md:text-[270px] font-bold tracking-widest text-neutral-200/75 leading-none">
            {indexNum}
          </span>
        </div>

        {items.map((item, idx) => {
          const offset = idx - renderPos;
          const absOff = Math.abs(offset);
          if (absOff > 3.2) return null;

          const isCenter = absOff < 0.38;
          const tx = offset * (typeof window !== 'undefined' && window.innerWidth < 640 ? 195 : 275);
          const tz = -absOff * 165;
          const ry = -offset * 17;
          const scale = Math.max(0.58, 1 - absOff * 0.16);
          const opacity = Math.max(0.2, 1 - absOff * 0.34);
          const blurPx = Math.min(5, Math.max(0, (absOff - 0.35) * 2.2) + velocity * 0.5);

          return (
            <div
              key={item.id}
              onClick={() => {
                if (!isCenter) {
                  targetRef.current = idx;
                  setTargetIdx(idx);
                  fragranceSound.playCrystalClink();
                }
              }}
              style={{
                transform: `translate3d(${tx}px, 0px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                opacity,
                filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                zIndex: Math.round(50 - absOff * 10),
              }}
              className="absolute flex flex-col items-center justify-center will-change-transform"
            >
              <div
                ref={isCenter ? centerImgRef : null}
                data-cursor={isCenter ? 'Zoom' : 'Drag'}
                onMouseMove={isCenter ? handleLoupeMove : undefined}
                onMouseLeave={isCenter ? () => setLoupe((l) => ({ ...l, active: false })) : undefined}
                className="relative w-[170px] sm:w-[250px] md:w-[270px] h-[230px] sm:h-[310px] md:h-[350px] flex items-center justify-center"
              >
                <img
                  src={item.images.flacon}
                  alt={item.name}
                  draggable={false}
                  className="max-h-full w-auto object-contain drop-shadow-[0_22px_28px_rgba(0,0,0,0.18)]"
                />

                {isCenter && loupe.active && (
                  <div
                    aria-hidden="true"
                    style={{
                      left: loupe.px - 76,
                      top: loupe.py - 76,
                      backgroundImage: `url(${item.images.flacon})`,
                      backgroundSize: '230%',
                      backgroundPosition: `${loupe.x}% ${loupe.y}%`,
                    }}
                    className="hidden md:block absolute w-[152px] h-[152px] rounded-full border-2 border-[#E83E8C] bg-white bg-no-repeat shadow-xl pointer-events-none z-30"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Upgraded Solid White Olfactory Museum Placard (Notes + Longevity + CTA) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="border border-neutral-200 border-t-4 border-t-[#E83E8C] bg-white px-4 py-4 sm:px-7 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center shadow-sm">
          {/* Left: Arrows + Name */}
          <div className="lg:col-span-5 flex items-center gap-4">
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => step(-1)}
                disabled={safeIdx === 0}
                aria-label="Previous bottle"
                className="w-9 h-9 border border-neutral-300 bg-white hover:border-[#E83E8C] hover:text-[#E83E8C] disabled:opacity-25 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => step(1)}
                disabled={safeIdx >= items.length - 1}
                aria-label="Next bottle"
                className="w-9 h-9 border border-neutral-300 bg-white hover:border-[#E83E8C] hover:text-[#E83E8C] disabled:opacity-25 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                {indexNum} / {totalNum} · {activeItem.house}
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl text-[#1A1115] leading-tight truncate">
                {activeItem.name}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">
                {activeItem.tagline || activeItem.moodLabel}
              </p>
            </div>
          </div>

          {/* Middle: Live Scent Notes & Longevity Consultation */}
          <div className="lg:col-span-4 border-y lg:border-y-0 lg:border-x border-neutral-200 py-3 lg:py-0 lg:px-6 space-y-2 text-xs">
            {topNotes && (
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 w-20 flex-shrink-0">
                  First Smell
                </span>
                <span className="text-[#1A1115] font-medium truncate">{topNotes}</span>
              </div>
            )}
            {baseNotes && (
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 w-20 flex-shrink-0">
                  Lasts With
                </span>
                <span className="text-[#1A1115] font-medium truncate">{baseNotes}</span>
              </div>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 w-20 flex-shrink-0">
                Lasts
              </span>
              <div className="flex-1 h-1.5 bg-neutral-100 overflow-hidden">
                <div
                  style={{ width: `${activeItem.longevity || 90}%` }}
                  className="h-full bg-[#E83E8C] transition-all duration-500"
                />
              </div>
              <span className="text-[11px] font-bold text-[#E83E8C]">{activeItem.longevity || 90}%</span>
            </div>
          </div>

          {/* Right: Price & Bright Red CTA */}
          <div className="lg:col-span-3 flex items-center justify-between lg:justify-end gap-4">
            <div className="text-left lg:text-right">
              <p className="text-lg sm:text-xl font-extrabold text-[#1A1115]">
                {formatPrice(activeItem.priceGhs, currency)}
              </p>
              <p className="text-[10.5px] text-neutral-500 hidden md:block">Point on bottle to zoom</p>
            </div>
            <button
              onClick={handleAddCenter}
              disabled={!activeItem.inStock}
              className="bg-[#EF232A] hover:bg-[#D61920] text-white disabled:bg-neutral-200 disabled:text-neutral-500 px-5 py-3 text-[11.5px] uppercase tracking-wider font-bold flex items-center gap-2 cursor-pointer flex-shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {activeItem.inStock ? 'Add to Bag' : 'Restocking'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
