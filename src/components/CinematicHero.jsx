import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, Volume2, VolumeX, ChevronDown } from 'lucide-react';
import { BRAND } from '../data/catalog';
import { LUXURY_EASE, MaskedHeading } from './ShowroomReveal';

/**
 * Adaptive Cinema Video Hero:
 * - Mobile (< md): Crisp horizontal 16:9 / 16:10 cinema video stage directly under the navbar
 *   (zero side-cropping of the marble & bottle lineup!) + compact native-app title & pill CTAs.
 * - Desktop (md+): Full-bleed grand cinema stage (92svh) with floating editorial overlay.
 */
export default function CinematicHero({ onJumpTo, hasBanner = false, settings }) {
  const videoRef = useRef(null);
  const [videoMuted, setVideoMuted] = useState(true);

  const heroVideo = settings?.hero_video_url || BRAND.assets.heroVideo;
  const heroTitle = settings?.hero_title || 'PORSHMENS PERFUME';
  const heroSubtitle = settings?.hero_subtitle || 'Beautiful Scents & Heartfelt Gifts for Every Moment';
  const heroDescription =
    settings?.hero_description ||
    'Retail & wholesale home of original Lattafa, Afnan & Armaf perfumes, curated birthday surprise boxes, body sprays, and 18k gold-tone jewelry.';

  const toggleVideoAudio = () => {
    if (!videoRef.current) return;
    const nextMuted = !videoMuted;
    videoRef.current.muted = nextMuted;
    setVideoMuted(nextMuted);
  };

  return (
    <section
      id="hero"
      className={`relative bg-[#050505] text-white overflow-hidden ${hasBanner ? 'pt-0' : 'pt-[62px] md:pt-0'}`}
    >
      {/* MOBILE COMPACT HORIZONTAL APP HERO (< md) */}
      <div className="md:hidden">
        {/* Crisp 16:9 Horizontal Video Frame — shows full wide cinema composition cleanly */}
        <div className="relative w-full aspect-[16/10] bg-black overflow-hidden">
          <video
            ref={videoRef}
            src={heroVideo}
            autoPlay
            loop
            muted={videoMuted}
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent pointer-events-none" />

          <button
            onClick={toggleVideoAudio}
            aria-label={videoMuted ? 'Unmute film' : 'Mute film'}
            className="absolute bottom-3 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/25 px-3 py-1.5 text-[10px] font-semibold text-white cursor-pointer"
          >
            {videoMuted ? <VolumeX className="w-3 h-3 text-[#D4AF37]" /> : <Volume2 className="w-3 h-3 text-[#D4AF37]" />}
            {videoMuted ? 'Sound' : 'Mute'}
          </button>
        </div>

        {/* Compact Native App Action Bar right beneath horizontal video */}
        <div className="px-4 pt-3 pb-6 space-y-3 bg-[#050505]">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="font-royal text-[24px] font-semibold tracking-[0.06em] leading-tight text-gold-gradient">
                {heroTitle}
              </h1>
              <p className="font-editorial italic text-[14.5px] text-white/85 leading-snug mt-0.5">
                {heroSubtitle}
              </p>
            </div>
            <span className="text-[9.5px] font-semibold uppercase tracking-wider text-[#D4AF37] border border-[#D4AF37]/30 rounded-full px-2.5 py-1 flex-shrink-0">
              Retail &amp; Bulk
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              onClick={() => onJumpTo('scent-bar')}
              className="bg-gold-gradient text-[#050505] rounded-full py-2.5 px-4 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_22px_rgba(212,175,55,0.28)] cursor-pointer"
            >
              Shop Perfumes
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onJumpTo('gift-atelier')}
              className="rounded-full bg-white/10 text-white border border-white/25 py-2.5 px-4 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-[#D4AF37]" />
              Build Gift Box
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP FULL-BLEED GRAND CINEMA HERO (md+) */}
      <div className="hidden md:flex relative h-[92svh] min-h-[640px] w-full flex-col justify-end">
        <video
          src={heroVideo}
          autoPlay
          loop
          muted={videoMuted}
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050505]/75 via-[#050505]/25 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-8 md:px-12 pb-14">
          <div className="flex items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="space-y-1">
                <MaskedHeading className="font-royal text-6xl lg:text-[72px] font-semibold tracking-[0.06em] leading-[1.02] text-gold-gradient drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
                  {heroTitle}
                </MaskedHeading>
                <MaskedHeading
                  delay={0.1}
                  className="font-editorial italic text-3xl lg:text-[34px] font-normal text-white/95 leading-snug drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)]"
                >
                  {heroSubtitle}
                </MaskedHeading>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: LUXURY_EASE }}
                className="text-[15.5px] text-white/80 max-w-xl leading-relaxed"
              >
                {heroDescription}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: LUXURY_EASE }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <button
                  onClick={() => onJumpTo('scent-bar')}
                  className="bg-gold-gradient text-[#050505] rounded-full px-7 py-3.5 text-[13px] font-semibold tracking-wide inline-flex items-center gap-2 shadow-[0_12px_36px_rgba(212,175,55,0.34)] transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  Explore Perfumes
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onJumpTo('gift-atelier')}
                  className="rounded-full bg-white/12 hover:bg-white text-white hover:text-[#050505] border border-white/30 backdrop-blur-md px-6 py-3.5 text-[13px] font-semibold tracking-wide inline-flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Gift className="w-4 h-4" />
                  Build a Gift Box
                </button>
                <button
                  onClick={() => onJumpTo('sprays-jewelry')}
                  className="rounded-full bg-[#050505]/55 hover:border-[#D4AF37] text-[#F6E2A5] border border-[#D4AF37]/40 backdrop-blur-md px-5 py-3.5 text-[13px] font-medium transition-all cursor-pointer"
                >
                  Wholesale
                </button>
              </motion.div>
            </div>

            <div className="flex flex-col items-end gap-4">
              <button
                onClick={() => setVideoMuted((m) => !m)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#050505]/55 backdrop-blur-md px-4 py-2 text-[11.5px] font-medium text-white/90 hover:border-[#D4AF37] hover:text-[#F6E2A5] transition-colors cursor-pointer"
              >
                {videoMuted ? <VolumeX className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" />}
                {videoMuted ? 'Unmute Film' : 'Mute Film'}
              </button>

              <button
                onClick={() => onJumpTo('scent-bar')}
                className="inline-flex items-center gap-1.5 text-[11.5px] tracking-[0.18em] uppercase text-white/70 hover:text-[#F6E2A5] transition-colors cursor-pointer"
              >
                <span>Scroll to Discover</span>
                <ChevronDown className="w-4 h-4 animate-bounce text-[#D4AF37]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
