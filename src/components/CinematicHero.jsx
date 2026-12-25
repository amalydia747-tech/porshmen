import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Gift, Volume2, VolumeX, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { BRAND } from '../data/catalog';
import { LUXURY_EASE, MaskedHeading } from './ShowroomReveal';

/**
 * Adaptive Luxury Hero (Cinema Video OR Multi-Banner Swipeable Carousel):
 * - Mobile (< md): Compact horizontal 16:10 frame directly under navbar (zero giant scrolling!)
 *   with smooth finger swipe, auto-play, gold progress pills, and compact native-app CTAs.
 * - Desktop (md+): Full-bleed grand cinema / banner stage with Ken Burns motion, arrows & floating editorial overlay.
 */
export default function CinematicHero({ onJumpTo, hasBanner = false, settings }) {
  const videoRef = useRef(null);
  const touchStartX = useRef(null);
  const [videoMuted, setVideoMuted] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const heroVideo = settings?.hero_video_url || BRAND.assets.heroVideo;
  const defaultTitle = settings?.hero_title || 'PORSHMENS PERFUME';
  const defaultSubtitle = settings?.hero_subtitle || 'Beautiful Scents & Heartfelt Gifts for Every Moment';
  const defaultDescription =
    settings?.hero_description ||
    'Buy single bottles or wholesale! Original Lattafa, Afnan & Armaf perfumes, custom birthday surprise boxes, body sprays, and gold-tone jewelry.';

  const banners = useMemo(() => {
    const raw = Array.isArray(settings?.hero_banners) ? settings.hero_banners : [];
    return raw.filter((b) => b && b.image_url);
  }, [settings?.hero_banners]);

  const useBannerCarousel = settings?.hero_mode === 'banners' && banners.length > 0;

  // Keep slide index within bounds when banners change
  useEffect(() => {
    if (slideIdx >= banners.length) setSlideIdx(0);
  }, [banners.length, slideIdx]);

  // Smooth auto-play carousel when 2+ banners are active
  useEffect(() => {
    if (!useBannerCarousel || banners.length < 2 || paused) return;
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % banners.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [useBannerCarousel, banners.length, paused]);

  const activeBanner = useBannerCarousel ? banners[slideIdx] || banners[0] : null;
  // If a banner was uploaded with no custom title/subtitle, treat it as a designed graphic banner
  // with text already baked into the image — ZERO dark fog/blur and ZERO duplicate text overlay!
  const bannerHasOwnDesign = Boolean(
    useBannerCarousel && !activeBanner?.title?.trim() && !activeBanner?.subtitle?.trim()
  );
  const heroTitle = activeBanner?.title?.trim() || defaultTitle;
  const heroSubtitle = activeBanner?.subtitle?.trim() || defaultSubtitle;
  const heroDescription = activeBanner?.description?.trim() || defaultDescription;
  const primaryCtaLabel = activeBanner?.cta_label?.trim() || 'Shop Perfumes';
  const primaryCtaTarget = activeBanner?.cta_target || 'scent-bar';

  const prevSlide = () => setSlideIdx((i) => (i - 1 + banners.length) % banners.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % banners.length);

  const handleTouchStart = (e) => {
    setPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (startX !== null && endX !== null && banners.length > 1) {
      const dx = endX - startX;
      if (dx < -40) nextSlide();
      else if (dx > 40) prevSlide();
    }
    touchStartX.current = null;
    setTimeout(() => setPaused(false), 2500);
  };

  const toggleVideoAudio = () => {
    if (!videoRef.current) return;
    const nextMuted = !videoMuted;
    videoRef.current.muted = nextMuted;
    setVideoMuted(nextMuted);
  };

  return (
    <section
      id="hero"
      className={`relative bg-white text-[#1F1218] overflow-hidden ${hasBanner ? 'pt-0' : 'pt-[62px] md:pt-0'}`}
    >
      {/* MOBILE COMPACT HORIZONTAL APP HERO (< md) */}
      <div className="md:hidden">
        <div
          onTouchStart={useBannerCarousel ? handleTouchStart : undefined}
          onTouchEnd={useBannerCarousel ? handleTouchEnd : undefined}
          className={`relative w-full ${useBannerCarousel ? 'aspect-[16/9]' : 'aspect-[16/10]'} bg-white overflow-hidden`}
        >
          {useBannerCarousel ? (
            <>
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeBanner.id || activeBanner.image_url}
                  src={activeBanner.image_url}
                  alt={heroTitle}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: LUXURY_EASE }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>

              {banners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous banner"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-neutral-200 text-[#1F1218] flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next banner"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-neutral-200 text-[#1F1218] flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 z-10">
                    {banners.map((b, i) => (
                      <button
                        key={b.id || i}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        aria-label={`Show banner ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          i === slideIdx ? 'w-6 bg-[#EF232A]' : 'w-1.5 bg-white/80'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <video
                ref={videoRef}
                src={heroVideo}
                autoPlay
                loop
                muted={videoMuted}
                playsInline
                className="w-full h-full object-cover"
              />

              <button
                onClick={toggleVideoAudio}
                aria-label={videoMuted ? 'Unmute film' : 'Mute film'}
                className="absolute bottom-3 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-white border border-neutral-200 px-3 py-1.5 text-[10px] font-bold text-[#1F1218] cursor-pointer shadow-sm"
              >
                {videoMuted ? <VolumeX className="w-3 h-3 text-[#E83E8C]" /> : <Volume2 className="w-3 h-3 text-[#EF232A]" />}
                {videoMuted ? 'Sound' : 'Mute'}
              </button>
            </>
          )}
        </div>

        {/* Compact Native App Action Bar right beneath horizontal frame */}
        <div className="px-4 pt-3.5 pb-5 space-y-3 bg-white border-b border-neutral-200">
          {!bannerHasOwnDesign && (
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 className="font-royal text-[24px] font-bold tracking-[0.06em] leading-tight text-[#1F1218] truncate">
                  {heroTitle}
                </h1>
                <p className="font-editorial italic text-[14.5px] text-[#E83E8C] leading-snug mt-0.5 line-clamp-2">
                  {heroSubtitle}
                </p>
              </div>
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#E83E8C] border border-[#E83E8C] rounded-full px-2.5 py-1 flex-shrink-0">
                Single &amp; Bulk
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              onClick={() => onJumpTo(primaryCtaTarget)}
              className="bg-[#EF232A] hover:bg-[#D61920] text-white rounded-full py-2.5 px-4 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              {primaryCtaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onJumpTo('gift-atelier')}
              className="rounded-full bg-white text-[#E83E8C] border-2 border-[#E83E8C] py-2.5 px-4 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-[#E83E8C]" />
              Build Gift Box
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP FULL-BLEED GRAND CINEMA / BANNER CAROUSEL HERO (md+) */}
      <div
        onMouseEnter={() => useBannerCarousel && setPaused(true)}
        onMouseLeave={() => useBannerCarousel && setPaused(false)}
        className={`hidden md:flex relative w-full flex-col justify-end bg-white ${
          bannerHasOwnDesign
            ? `${hasBanner ? 'mt-0' : 'mt-[68px]'} aspect-[16/9] max-h-[88svh]`
            : 'h-[90svh] min-h-[620px]'
        }`}
      >
        {useBannerCarousel ? (
          <AnimatePresence mode="wait">
            <motion.img
              key={activeBanner.id || activeBanner.image_url}
              src={activeBanner.image_url}
              alt={heroTitle}
              initial={{ opacity: 0, scale: bannerHasOwnDesign ? 1.01 : 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: LUXURY_EASE }}
              className={`absolute inset-0 w-full h-full ${
                bannerHasOwnDesign ? 'object-contain object-center' : 'object-cover object-center'
              }`}
            />
          </AnimatePresence>
        ) : (
          <video
            src={heroVideo}
            autoPlay
            loop
            muted={videoMuted}
            playsInline
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}

        {!bannerHasOwnDesign && (
          <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#1F1218]/80 via-[#1F1218]/35 to-transparent pointer-events-none" />
        )}
        {useBannerCarousel && !bannerHasOwnDesign && (
          <div className="absolute inset-y-0 left-0 w-[52%] bg-gradient-to-r from-[#1F1218]/65 via-[#1F1218]/20 to-transparent pointer-events-none" />
        )}

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-8 md:px-12 pb-10 lg:pb-12 text-white">
          <div className="flex items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              {!bannerHasOwnDesign && (
                <>
                  <div className="space-y-1">
                    <MaskedHeading
                      key={heroTitle}
                      className="font-royal text-6xl lg:text-[72px] font-bold tracking-[0.06em] leading-[1.02] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]"
                    >
                      {heroTitle}
                    </MaskedHeading>
                    <MaskedHeading
                      key={heroSubtitle}
                      delay={0.08}
                      className="font-editorial italic text-3xl lg:text-[34px] font-normal text-[#FFD6E8] leading-snug drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                    >
                      {heroSubtitle}
                    </MaskedHeading>
                  </div>

                  <motion.p
                    key={heroDescription}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.15, ease: LUXURY_EASE }}
                    className="text-[15.5px] text-white/90 max-w-xl leading-relaxed"
                  >
                    {heroDescription}
                  </motion.p>
                </>
              )}

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease: LUXURY_EASE }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <button
                  onClick={() => onJumpTo(primaryCtaTarget)}
                  className="bg-[#EF232A] hover:bg-[#D61920] text-white px-7 py-3.5 text-[12.5px] uppercase tracking-[0.12em] font-bold inline-flex items-center gap-2 shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                >
                  {activeBanner?.cta_label?.trim() || 'Shop Perfumes'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onJumpTo('gift-atelier')}
                  className="bg-[#E83E8C] hover:bg-[#D12A76] text-white px-6 py-3.5 text-[12.5px] uppercase tracking-[0.12em] font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                >
                  <Gift className="w-4 h-4" />
                  Build a Gift Box
                </button>
                <button
                  onClick={() => onJumpTo('sprays-jewelry')}
                  className="bg-white hover:bg-neutral-100 text-[#1F1218] border border-neutral-300 px-5 py-3.5 text-[12.5px] uppercase tracking-[0.12em] font-bold transition-all cursor-pointer shadow-md"
                >
                  Wholesale
                </button>
              </motion.div>
            </div>

            <div className="flex flex-col items-end gap-4">
              {useBannerCarousel ? (
                banners.length > 1 && (
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={prevSlide}
                        aria-label="Previous banner"
                        className="w-10 h-10 rounded-full bg-white text-[#1F1218] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer transition-colors shadow-md"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next banner"
                        className="w-10 h-10 rounded-full bg-white text-[#1F1218] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer transition-colors shadow-md"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {banners.map((b, i) => (
                        <button
                          key={b.id || i}
                          type="button"
                          onClick={() => setSlideIdx(i)}
                          aria-label={`Banner ${i + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            i === slideIdx ? 'w-8 bg-[#EF232A]' : 'w-2 bg-white/60 hover:bg-white'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )
              ) : (
                <button
                  onClick={() => setVideoMuted((m) => !m)}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11.5px] font-bold text-[#1F1218] hover:bg-[#E83E8C] hover:text-white transition-colors cursor-pointer shadow-md"
                >
                  {videoMuted ? <VolumeX className="w-3.5 h-3.5 text-[#E83E8C]" /> : <Volume2 className="w-3.5 h-3.5 text-[#EF232A]" />}
                  {videoMuted ? 'Sound On' : 'Mute'}
                </button>
              )}

              <button
                onClick={() => onJumpTo('scent-bar')}
                className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                  bannerHasOwnDesign
                    ? 'bg-white border border-neutral-300 text-[#1A1115] hover:border-[#E83E8C] px-3.5 py-2 shadow-sm'
                    : 'text-white hover:text-[#FFD6E8]'
                }`}
              >
                <span>Scroll Down</span>
                <ChevronDown className="w-4 h-4 animate-bounce text-[#E83E8C]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
