import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, X, Maximize2, ArrowUpRight } from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import { DEFAULT_REELS } from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule } from './ShowroomReveal';

/**
 * In-Motion TikTok Reels Wall (@porshmens2)
 * Swipeable 9:16 vertical unboxing & client review video strip + full-screen vertical snap player.
 */
export default function TikTokReelsWall({
  reels = DEFAULT_REELS,
  currency = 'GHS',
  settings,
  onLockScroll,
}) {
  const [unmutedId, setUnmutedId] = useState(null);
  const [fullScreenIdx, setFullScreenIdx] = useState(null);

  const openFull = (idx) => {
    setFullScreenIdx(idx);
    onLockScroll?.(true);
  };

  const closeFull = () => {
    setFullScreenIdx(null);
    onLockScroll?.(false);
  };

  if (!reels || reels.length === 0) return null;

  return (
    <section className="py-10 sm:py-16 md:py-22 bg-[#050505] text-white overflow-hidden border-t border-[#D4AF37]/20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37] mb-1">
              In Motion · Real Unboxings &amp; Deliveries
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-medium leading-[1.08]">
              Live From <span className="text-gold-gradient">{settings?.tiktok_handle || BRAND.tiktok}</span>
            </MaskedHeading>
          </div>
          <a
            href={settings?.linktree_url || BRAND.linktree}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[#D4AF37]/40 hover:bg-[#D4AF37] hover:text-[#050505] px-4 py-2 text-[11.5px] font-semibold text-[#F6E2A5] inline-flex items-center gap-1.5 transition-colors self-start sm:self-end"
          >
            Follow on TikTok
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <DrawGoldRule />

        {/* 2-Column Grid on Mobile, 4-Column Grid on Desktop */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {reels.map((reel, idx) => {
            const isUnmuted = unmutedId === reel.id;
            return (
              <div
                key={reel.id}
                className="group relative aspect-[9/16] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/12 bg-[#0D0D10] shadow-xl"
              >
                <video
                  src={reel.videoUrl}
                  poster={reel.posterUrl || undefined}
                  autoPlay
                  loop
                  muted={!isUnmuted}
                  playsInline
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/40 pointer-events-none" />

                {/* Top Tag + Audio/Expand Controls */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                  <span className="rounded-full bg-black/65 backdrop-blur-md border border-[#D4AF37]/40 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#F6E2A5]">
                    {reel.tag}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setUnmutedId(isUnmuted ? null : reel.id)}
                      aria-label={isUnmuted ? 'Mute reel' : 'Unmute reel'}
                      className="w-7 h-7 rounded-full bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      {isUnmuted ? <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" /> : <VolumeX className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => openFull(idx)}
                      aria-label="Open full-screen reel"
                      className="w-7 h-7 rounded-full bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Maximize2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Bottom Product Tag Overlay */}
                <button
                  onClick={() => openFull(idx)}
                  className="absolute inset-x-0 bottom-0 p-3.5 text-left z-10 cursor-pointer"
                >
                  <p className="font-editorial text-[16px] text-white leading-snug line-clamp-2">
                    {reel.title}
                  </p>
                  {reel.productName && (
                    <div className="mt-2 flex items-center justify-between text-[10.5px] border-t border-white/15 pt-2">
                      <span className="text-white/75 truncate pr-2">{reel.productName}</span>
                      {reel.priceGhs > 0 && (
                        <span className="font-bold text-[#F6E2A5] flex-shrink-0">
                          {formatPrice(reel.priceGhs, currency)}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full-Screen TikTok-Style Vertical Snap Player */}
      <AnimatePresence>
        {fullScreenIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            className="fixed inset-0 z-[120] bg-black flex flex-col"
          >
            <button
              onClick={closeFull}
              aria-label="Close player"
              className="fixed top-4 right-4 z-30 w-10 h-10 rounded-full bg-black/75 border border-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex-1 overflow-y-auto snap-y snap-mandatory no-scrollbar">
              {reels.map((reel, idx) => (
                <div
                  key={reel.id}
                  className="relative h-[100dvh] w-full snap-start flex items-center justify-center bg-black"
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
                  <div className="absolute bottom-14 left-5 right-5 max-w-md mx-auto pointer-events-none bg-black/60 backdrop-blur-md rounded-2xl p-3.5 border border-[#D4AF37]/30">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                      <Play className="w-3 h-3 fill-current" />
                      {reel.tag}
                    </div>
                    <p className="font-editorial text-lg text-white mt-0.5">{reel.title}</p>
                    {reel.productName && (
                      <p className="text-xs text-[#F6E2A5] mt-0.5">
                        {reel.productName} {reel.priceGhs > 0 ? `· ${formatPrice(reel.priceGhs, currency)}` : ''}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
