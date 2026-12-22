import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { PERFUMES, SPRAYS_AND_DUOS, formatPrice } from '../data/catalog';
import { MaskedHeading, DrawGoldRule } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

const JEWEL_MOODS = [
  { id: 'all', label: 'All Scents', activeClass: 'bg-gold-gradient text-[#050505] border-transparent' },
  { id: 'big-boss', label: 'Big Boss & Oud', activeClass: 'bg-[#D4AF37] text-[#050505] border-[#D4AF37]' },
  { id: 'sweet-gourmand', label: 'Sweet & Amber', activeClass: 'bg-[#D97706] text-white border-[#D97706]' },
  { id: 'night-intense', label: 'Night Out · Ruby', activeClass: 'bg-[#9E1B32] text-white border-[#9E1B32]' },
  { id: 'fresh-everyday', label: 'Fresh · Sapphire', activeClass: 'bg-[#1D4E89] text-white border-[#1D4E89]' },
];

/**
 * 3D Perspective Scent Mood Vault on Deep Jet Black (#08080A)
 * Continuous rAF drag-scrubbing + jewel-coded mood filters + 2.2x Crystal Engraving Loupe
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

  const activeItem = items[Math.max(0, Math.min(items.length - 1, targetIdx))] || items[0];

  if (allVaultItems.length === 0) return null;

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
    if (!activeItem) return;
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
      className="relative py-10 sm:py-16 md:py-24 bg-[#08080A] text-white overflow-hidden flex flex-col justify-between"
    >
      {/* Dynamic Ambient Jewel Glow */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeItem.id + '-bg'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{
            background: `radial-gradient(circle at 50% 48%, ${activeItem.auraColor}66 0%, rgba(8,8,10,0) 64%)`,
          }}
          className="absolute inset-0 pointer-events-none"
        />
      </AnimatePresence>

      {/* Header + Jewel Mood Pills */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37] mb-1">
              Shop By Occasion &amp; Mood
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[52px] font-medium leading-[1.08]">
              Find Your <span className="text-gold-gradient">Signature Aura</span>
            </MaskedHeading>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
            {JEWEL_MOODS.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  fragranceSound.playCrystalClink();
                  setMood(f.id);
                }}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] sm:text-[12px] font-semibold border transition-all cursor-pointer ${
                  mood === f.id
                    ? f.activeClass
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-[#D4AF37]/60 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <DrawGoldRule />
      </div>

      {/* 3D Perspective Corridor */}
      <div
        data-cursor="Drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => {
          onPointerUp();
          setLoupe((l) => ({ ...l, active: false }));
        }}
        className="relative z-10 w-full h-[270px] sm:h-[380px] md:h-[430px] flex items-center justify-center my-3 sm:my-6 select-none touch-pan-y"
        style={{ perspective: '1450px' }}
      >
        {items.map((item, idx) => {
          const offset = idx - renderPos;
          const absOff = Math.abs(offset);
          if (absOff > 3.2) return null;

          const isCenter = absOff < 0.38;
          const tx = offset * (typeof window !== 'undefined' && window.innerWidth < 640 ? 195 : 275);
          const tz = -absOff * 165;
          const ry = -offset * 17;
          const scale = Math.max(0.58, 1 - absOff * 0.16);
          const opacity = Math.max(0.14, 1 - absOff * 0.34);
          const blurPx = Math.min(6, Math.max(0, (absOff - 0.35) * 2.4) + velocity * 0.55);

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
                className="relative w-[170px] sm:w-[250px] md:w-[270px] h-[230px] sm:h-[320px] md:h-[360px] flex items-center justify-center"
              >
                <img
                  src={item.images.flacon}
                  alt={item.name}
                  draggable={false}
                  className="max-h-full w-auto object-contain drop-shadow-[0_28px_46px_rgba(0,0,0,0.92)]"
                />

                {/* 2.2x Gold-Rimmed Authenticity Loupe */}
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
                    className="hidden md:block absolute w-[152px] h-[152px] rounded-full border-2 border-[#D4AF37] bg-[#050505] bg-no-repeat shadow-[0_18px_45px_rgba(0,0,0,0.9)] pointer-events-none z-30"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Frosted Glass Museum Placard */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 md:px-12">
        <div className="rounded-2xl sm:rounded-3xl border border-white/12 bg-white/[0.04] backdrop-blur-xl px-4 py-3.5 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-5">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => step(-1)}
                disabled={targetIdx === 0}
                aria-label="Previous bottle"
                className="w-10 h-10 rounded-full border border-white/18 hover:border-[#D4AF37] disabled:opacity-25 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => step(1)}
                disabled={targetIdx >= items.length - 1}
                aria-label="Next bottle"
                className="w-10 h-10 rounded-full border border-white/18 hover:border-[#D4AF37] disabled:opacity-25 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">
                {activeItem.house} · {activeItem.moodLabel || 'Signature'}
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl text-white leading-tight">
                {activeItem.name}
              </h3>
              <p className="text-[13px] text-white/65 hidden sm:block mt-0.5">
                {activeItem.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5">
            <div className="text-left md:text-right">
              <p className="text-lg font-bold text-gold-gradient">
                {formatPrice(activeItem.priceGhs, currency)}
              </p>
              <p className="hidden md:block text-[11px] text-white/50">Hover bottle to zoom seal details</p>
              <p className="md:hidden text-[11px] text-white/50">Swipe left or right to browse</p>
            </div>
            <button
              onClick={handleAddCenter}
              disabled={!activeItem.inStock}
              className="rounded-full bg-gold-gradient text-[#050505] disabled:bg-white/15 disabled:bg-none disabled:text-white/50 px-6 py-3 text-[12.5px] font-semibold flex items-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {activeItem.inStock ? 'Add to Bag' : 'Restocking'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
