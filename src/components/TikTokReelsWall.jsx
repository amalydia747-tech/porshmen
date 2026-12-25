import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, X, Maximize2, ArrowUpRight, Plus, Check } from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import { DEFAULT_REELS } from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, EditorialRise } from './ShowroomReveal';

/**
 * 06 / FRAGRANCETOK UNBOXINGS (@porshmens2)
 * Shoppable 9:16 vertical video wall with 1-tap Bright Red "+ Add" right on every reel card
 * and inside the fullscreen vertical player.
 */
export default function TikTokReelsWall({
  reels = DEFAULT_REELS,
  allProducts = [],
  currency = 'GHS',
  settings,
  onAddToBag,
  onLockScroll,
}) {
  const [unmutedId, setUnmutedId] = useState(null);
  const [fullScreenIdx, setFullScreenIdx] = useState(null);
  const [justAddedId, setJustAddedId] = useState(null);
  const cardRefs = useRef({});

  const openFull = (idx) => {
    setFullScreenIdx(idx);
    onLockScroll?.(true);
  };

  const closeFull = () => {
    setFullScreenIdx(null);
    onLockScroll?.(false);
  };

  const resolveReelProduct = (reel) => {
    if (!reel) return null;
    if (Array.isArray(allProducts) && allProducts.length > 0) {
      if (reel.productId) {
        const byId = allProducts.find((p) => p.id === reel.productId);
        if (byId) return byId;
      }
      if (reel.productName) {
        const needle = reel.productName.toLowerCase().trim();
        const exact = allProducts.find((p) => p.name?.toLowerCase().trim() === needle);
        if (exact) return exact;
        const partial = allProducts.find(
          (p) =>
            p.name?.toLowerCase().includes(needle) || needle.includes(p.name?.toLowerCase() || '')
        );
        if (partial) return partial;
      }
    }
    if (!reel.productName) return null;
    return {
      id: reel.productId || `reel-${reel.id}`,
      name: reel.productName,
      priceGhs: Number(reel.priceGhs) || 0,
      image: reel.posterUrl || BRAND.assets.giftBoxOpen,
      subtitle: reel.tag || 'Seen on TikTok',
    };
  };

  const handleQuickAddReel = (e, reel) => {
    e.stopPropagation();
    if (!onAddToBag) return;
    const matched = resolveReelProduct(reel);
    if (!matched) return;
    const rect = cardRefs.current[reel.id]?.getBoundingClientRect();
    onAddToBag(
      {
        id: matched.id,
        name: matched.name,
        priceGhs: matched.priceGhs || Number(reel.priceGhs) || 0,
        image:
          matched.primaryImage ||
          matched.images?.flacon ||
          matched.images?.studio ||
          matched.image ||
          reel.posterUrl ||
          BRAND.assets.giftBoxOpen,
        subtitle: matched.house
          ? `${matched.house}${matched.volume ? ` · ${matched.volume}` : ''}`
          : matched.subtitle || 'Featured on TikTok',
      },
      rect
    );
    setJustAddedId(reel.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === reel.id ? null : curr));
    }, 1400);
  };

  if (!reels || reels.length === 0) return null;

  return (
    <section
      id="reels"
      className="py-12 sm:py-16 md:py-22 bg-white text-[#1A1115] overflow-hidden border-b border-neutral-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 md:pb-7">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#E83E8C] mb-1.5">
              Real Videos &amp; Unboxings
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[46px] font-semibold leading-[1.06] text-[#1A1115]">
              Watch &amp; Shop From{' '}
              <span className="font-editorial italic text-[#E83E8C] font-normal">
                {settings?.tiktok_handle || BRAND.tiktok}
              </span>
            </MaskedHeading>
          </div>
          <a
            href={settings?.linktree_url || BRAND.linktree}
            target="_blank"
            rel="noreferrer"
            className="bg-[#EF232A] hover:bg-[#D61920] px-5 py-2.5 text-[11.5px] font-bold uppercase tracking-[0.14em] text-white inline-flex items-center gap-1.5 transition-colors self-start sm:self-end"
          >
            Follow on TikTok
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <DrawGoldRule />

        {/* 2-Column Mobile / 4-Column Desktop Shoppable 9:16 Reels Grid */}
        <div className="mt-6 sm:mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {reels.map((reel, idx) => {
            const isUnmuted = unmutedId === reel.id;
            const isAdded = justAddedId === reel.id;
            const canShop = Boolean(onAddToBag && (reel.productName || reel.productId));

            return (
              <EditorialRise key={reel.id} delay={idx * 0.07}>
              <div
                ref={(el) => (cardRefs.current[reel.id] = el)}
                className="group flex flex-col border border-neutral-200 hover:border-[#E83E8C] bg-white transition-all duration-300 hover:-translate-y-1 h-full"
              >
                {/* 9:16 Video Frame */}
                <div className="relative aspect-[9/16] overflow-hidden bg-neutral-100">
                  <video
                    src={reel.videoUrl}
                    poster={reel.posterUrl || undefined}
                    autoPlay
                    loop
                    muted={!isUnmuted}
                    playsInline
                    onClick={() => openFull(idx)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 cursor-pointer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1115]/80 via-transparent to-[#1A1115]/25 pointer-events-none" />

                  {/* Top Tag + Audio / Fullscreen */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10">
                    <span className="bg-[#E83E8C] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                      {reel.tag}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setUnmutedId(isUnmuted ? null : reel.id)}
                        aria-label={isUnmuted ? 'Mute reel' : 'Unmute reel'}
                        className="w-7 h-7 bg-white border border-neutral-200 flex items-center justify-center text-[#1A1115] cursor-pointer"
                      >
                        {isUnmuted ? (
                          <Volume2 className="w-3.5 h-3.5 text-[#EF232A]" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5 text-[#E83E8C]" />
                        )}
                      </button>
                      <button
                        onClick={() => openFull(idx)}
                        aria-label="Open full-screen reel"
                        className="w-7 h-7 bg-white border border-neutral-200 flex items-center justify-center text-[#1A1115] cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Caption Inside Video */}
                  <button
                    onClick={() => openFull(idx)}
                    className="absolute inset-x-0 bottom-0 p-3 text-left z-10 cursor-pointer"
                  >
                    <p className="font-editorial text-[14px] sm:text-[15.5px] text-white leading-snug line-clamp-2">
                      {reel.title}
                    </p>
                  </button>
                </div>

                {/* Shoppable Bottom Bar — Pure Crisp White with 1-Tap Bright Red + Add */}
                {reel.productName && (
                  <div className="p-2.5 sm:p-3 bg-white border-t border-neutral-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-[12px] font-bold text-[#1A1115] truncate">
                        {reel.productName}
                      </p>
                      {reel.priceGhs > 0 && (
                        <p className="text-[10.5px] sm:text-[11.5px] font-extrabold text-[#D81B60] mt-0.5">
                          {formatPrice(reel.priceGhs, currency)}
                        </p>
                      )}
                    </div>
                    {canShop && (
                      <button
                        onClick={(e) => handleQuickAddReel(e, reel)}
                        className={`flex-shrink-0 px-2.5 py-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#EF232A] hover:bg-[#D61920] text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3 h-3" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            Add
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
              </EditorialRise>
            );
          })}
        </div>
      </div>

      {/* Full-Screen TikTok-Style Vertical Snap Player with Shoppable 1-Tap Add */}
      <AnimatePresence>
        {fullScreenIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            className="fixed inset-0 z-[120] bg-[#1A1115] flex flex-col"
          >
            <button
              onClick={closeFull}
              aria-label="Close player"
              className="fixed top-4 right-4 z-30 w-10 h-10 bg-white text-[#1A1115] border border-neutral-300 flex items-center justify-center cursor-pointer shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex-1 overflow-y-auto snap-y snap-mandatory no-scrollbar">
              {reels.map((reel, idx) => {
                const isAdded = justAddedId === reel.id;
                const canShop = Boolean(onAddToBag && (reel.productName || reel.productId));
                return (
                  <div
                    key={reel.id}
                    className="relative h-[100dvh] w-full snap-start flex items-center justify-center"
                  >
                    <video
                      src={reel.videoUrl}
                      poster={reel.posterUrl || undefined}
                      autoPlay={idx === fullScreenIdx}
                      controls
                      loop
                      playsInline
                      className="h-full max-h-[100dvh] w-auto max-w-full object-contain"
                    />
                    <div className="absolute bottom-14 left-4 right-4 max-w-md mx-auto bg-white p-3.5 border-2 border-[#E83E8C] shadow-xl flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#EF232A]">
                          <Play className="w-3 h-3 fill-current" />
                          {reel.tag}
                        </div>
                        <p className="font-editorial text-base text-[#1A1115] mt-0.5 truncate">
                          {reel.title}
                        </p>
                        {reel.productName && (
                          <p className="text-xs font-bold text-[#D81B60] mt-0.5 truncate">
                            {reel.productName}{' '}
                            {reel.priceGhs > 0 ? `· ${formatPrice(reel.priceGhs, currency)}` : ''}
                          </p>
                        )}
                      </div>
                      {canShop && (
                        <button
                          onClick={(e) => handleQuickAddReel(e, reel)}
                          className={`flex-shrink-0 px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#EF232A] hover:bg-[#D61920] text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
