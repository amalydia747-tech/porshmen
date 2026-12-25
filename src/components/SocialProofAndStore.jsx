import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  Gift,
  ArrowUpRight,
  Star,
  PenLine,
  X,
  Check,
} from 'lucide-react';
import { BRAND, CLIENT_REVIEWS } from '../data/catalog';
import {
  DEFAULT_TRUST_PILLARS,
  buildStoreWhatsAppUrl,
  submitCustomerReview,
} from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, EditorialRise, LUXURY_EASE } from './ShowroomReveal';
import { CrystalFacetArt, CoutureArchArt, PrismMeshArt } from './GeometricArt';
import TurnstileWidget, { verifyTurnstileToken } from './TurnstileWidget';

/**
 * 07 / COMMUNITY & KUMASI BOUTIQUE
 * - Jo Malone-style 3-column Trust Strip with crisp vertical hairlines (zero gray boxes)
 * - Smooth infinite auto-scrolling solid White review marquee (pauses on hover)
 * - Clean architectural Kumasi Boutique strip
 */
export default function SocialProofAndStore({
  reviews = CLIENT_REVIEWS,
  products = [],
  settings,
  onOpenStoreInfo,
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('Kumasi');
  const [productName, setProductName] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);

  // Build seamless duplicated track for infinite marquee
  const marqueeReviews = useMemo(() => {
    const base = Array.isArray(reviews) && reviews.length > 0 ? reviews : CLIENT_REVIEWS;
    const minLoop = base.length < 4 ? [...base, ...base] : base;
    return [...minLoop, ...minLoop];
  }, [reviews]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitErr('');

    const check = await verifyTurnstileToken(turnstileToken, 'review');
    if (!check.ok) {
      setSubmitting(false);
      setSubmitErr(check.message);
      setTurnstileToken('');
      setTurnstileReset((n) => n + 1);
      return;
    }

    const res = await submitCustomerReview({
      customer: name,
      city,
      product: productName || 'Porshmens Perfume',
      rating,
      quote,
    });
    setSubmitting(false);
    setTurnstileToken('');
    setTurnstileReset((n) => n + 1);
    if (!res.ok) {
      setSubmitErr(res.message || 'Could not submit review right now.');
    } else {
      setSubmitted(true);
      setName('');
      setQuote('');
      setProductName('');
      setRating(5);
    }
  };

  const pillars =
    Array.isArray(settings?.trust_pillars) && settings.trust_pillars.length > 0
      ? settings.trust_pillars
      : DEFAULT_TRUST_PILLARS;

  return (
    <section id="reviews" className="py-12 sm:py-16 md:py-22 bg-white text-[#1A1115] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 md:pb-7">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#E83E8C] mb-1.5">
              Reviews &amp; Our Kumasi Shop
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-semibold leading-[1.06] text-[#1A1115]">
              Loved Across{' '}
              <span className="font-editorial italic text-[#E83E8C] font-normal">
                Kumasi &amp; Ghana
              </span>
            </MaskedHeading>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-end">
            <button
              onClick={() => {
                setSubmitted(false);
                setSubmitErr('');
                setReviewOpen(true);
              }}
              className="bg-[#EF232A] text-white hover:bg-[#D61920] px-4.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              Leave a Review
            </button>
            <a
              href={settings?.linktree_url || BRAND.linktree}
              target="_blank"
              rel="noreferrer"
              className="bg-white border border-neutral-300 hover:border-[#E83E8C] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1A1115] hover:text-[#D81B60] inline-flex items-center gap-1.5 transition-colors"
            >
              TikTok ({settings?.tiktok_handle || BRAND.tiktok})
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E83E8C]" />
            </a>
          </div>
        </div>
        <DrawGoldRule />

        {/* 3 Solid Rich Pink (#D81B60) Trust Cards — Compact 2+1 Bento Grid on Mobile, 3-Col on Desktop */}
        <div className="mt-7 md:mt-10 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-5">
          {pillars.map((pillar, idx) => {
            const Icon = idx === 0 ? ShieldCheck : idx === 1 ? Truck : Gift;
            const Art = idx === 0 ? CrystalFacetArt : idx === 1 ? CoutureArchArt : PrismMeshArt;
            const spanFullOnMobile = pillars.length === 3 && idx === 2 ? 'col-span-2 sm:col-span-1' : '';
            return (
              <EditorialRise
                key={pillar.title}
                delay={idx * 0.07}
                className={`relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-3.5 sm:p-7 flex flex-col justify-between gap-3 sm:gap-4 shadow-[0_12px_30px_rgba(216,27,96,0.18)] ${spanFullOnMobile}`}
              >
                {/* Bespoke Geometric Print Artwork */}
                <Art
                  stroke="#FFFFFF"
                  accent="#EF232A"
                  opacity={0.22}
                  className={
                    idx === 1
                      ? 'absolute bottom-0 right-0 w-24 sm:w-44 h-24 sm:h-44'
                      : 'absolute top-0 right-0 w-24 sm:w-44 h-24 sm:h-44'
                  }
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white text-[#D81B60] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <span className="font-royal text-[10.5px] sm:text-xs font-bold tracking-[0.22em] text-white/75">
                    0{idx + 1}
                  </span>
                </div>

                <div className="relative z-10 space-y-1 sm:space-y-2">
                  <h3 className="font-editorial text-[15.5px] sm:text-[23px] text-white leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-[11.5px] sm:text-[13px] text-white/90 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </EditorialRise>
            );
          })}
        </div>
      </div>

      {/* Smooth Infinite Auto-Scrolling Solid White Review Marquee (Pauses on Hover) */}
      <div className="mt-9 md:mt-12 relative porshmens-marquee-wrap overflow-hidden">
        {/* Clean Solid White Edge Fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="porshmens-marquee-track gap-4 sm:gap-5 px-4">
          {marqueeReviews.map((rev, idx) => (
            <article
              key={`${rev.id}-${idx}`}
              className="w-[275px] sm:w-[345px] flex-shrink-0 bg-white border border-neutral-200 border-t-2 border-t-[#E83E8C] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_8px_24px_rgba(26,17,21,0.04)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D81B60] truncate">
                    {rev.tag || 'Verified Buyer'}
                  </span>
                  <div className="flex gap-0.5 text-[#EF232A] flex-shrink-0">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= (rev.rating || 5) ? 'fill-current' : 'opacity-25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="font-editorial text-[15.5px] sm:text-[18px] leading-relaxed text-[#1A1115]">
                  “{rev.quote}”
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#1A1115] truncate">{rev.customer}</p>
                <p className="text-[11px] text-[#E83E8C] font-semibold truncate max-w-[55%] text-right">
                  {rev.product}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Clean Horizontal Atonsu, Kumasi Boutique Strip With Portia Founder Badge */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12 mt-9 md:mt-12">
        <EditorialRise className="border border-neutral-200 border-l-4 border-l-[#E83E8C] bg-white p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-9">
            {/* Founder Portrait Badge (Portia in Porshmens Boutique) */}
            <div className="flex items-center gap-3.5 pr-4 sm:border-r sm:border-neutral-200">
              <img
                src="/assets/brand/portia-boutique.jpg"
                alt="Portia — Owner, Porshmens Perfume"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover object-top border-2 border-[#E83E8C] flex-shrink-0"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                  Shop Owner
                </p>
                <p className="font-editorial text-lg sm:text-xl text-[#1A1115] leading-tight">
                  Chat With Portia
                </p>
                <p className="text-[11px] text-neutral-500">Real shop · Real owner</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-5 sm:gap-10">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-[#E83E8C] text-white flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D81B60]">
                    Our Kumasi Shop
                  </p>
                  <p className="font-editorial text-[15px] sm:text-xl text-[#1A1115] leading-tight mt-0.5">
                    {settings?.store_location || BRAND.location}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 bg-[#EF232A] text-white flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D81B60]">
                    Opening Hours
                  </p>
                  <p className="font-editorial text-[15px] sm:text-xl text-[#1A1115] leading-tight mt-0.5">
                    {settings?.store_hours || BRAND.hours}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 flex-shrink-0">
            <button
              onClick={onOpenStoreInfo}
              className="bg-white border-2 border-[#E83E8C] hover:bg-[#E83E8C] text-[#D81B60] hover:text-white px-4 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer text-center whitespace-nowrap"
            >
              Delivery &amp; Pickup
            </button>
            <a
              href={buildStoreWhatsAppUrl(
                'Hello Portia at Porshmens Perfume! I would love help picking a perfume or directions to your Esereso-Atonsu, Kumasi shop.',
                settings?.whatsapp_number
              )}
              target="_blank"
              rel="noreferrer"
              className="bg-[#EF232A] hover:bg-[#D61920] text-white transition-colors px-4 sm:px-6 py-3 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-center whitespace-nowrap"
            >
              WhatsApp Portia →
            </a>
          </div>
        </EditorialRise>
      </div>

      {/* Customer Review Submission Modal (Crisp Solid White, Zero Glass) */}
      <AnimatePresence>
        {reviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReviewOpen(false)}
            data-lenis-prevent
            className="fixed inset-0 z-[110] bg-[#1A1115]/65 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white text-[#1A1115] border border-neutral-300 border-t-4 border-t-[#E83E8C] p-6 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                    Share Your Experience
                  </p>
                  <h3 className="font-royal text-2xl font-semibold mt-0.5 text-[#1A1115]">
                    Write a Review
                  </h3>
                </div>
                <button
                  onClick={() => setReviewOpen(false)}
                  className="w-8 h-8 border border-neutral-200 bg-white text-[#1A1115] hover:border-[#E83E8C] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-royal text-xl font-semibold">Thank You!</h4>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    Thank you! We received your review and will show it on our page soon.
                  </p>
                  <button
                    onClick={() => setReviewOpen(false)}
                    className="bg-[#EF232A] text-white px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 block mb-1.5">
                      Your Rating
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              s <= rating ? 'text-[#EF232A] fill-[#EF232A]' : 'text-neutral-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name *"
                      className="bg-[#F6F6F7] border border-neutral-200 px-3.5 py-2.5 text-xs focus:border-[#E83E8C] focus:bg-white focus:outline-none"
                    />
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City (e.g. Kumasi)"
                      className="bg-[#F6F6F7] border border-neutral-200 px-3.5 py-2.5 text-xs focus:border-[#E83E8C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <select
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full bg-[#F6F6F7] border border-neutral-200 px-3.5 py-2.5 text-xs focus:border-[#E83E8C] focus:bg-white focus:outline-none"
                  >
                    <option value="">Which scent or gift did you buy? (Optional)</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.house})
                      </option>
                    ))}
                    <option value="Custom Birthday Surprise Box">Custom Birthday Surprise Box</option>
                  </select>

                  <textarea
                    required
                    rows={3}
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    placeholder="How did the scent, packaging, or delivery feel?"
                    className="w-full bg-[#F6F6F7] border border-neutral-200 px-3.5 py-2.5 text-xs focus:border-[#E83E8C] focus:bg-white focus:outline-none"
                  />

                  <TurnstileWidget
                    action="review"
                    theme="light"
                    resetSignal={turnstileReset}
                    onVerify={setTurnstileToken}
                  />

                  {submitErr && <p className="text-xs text-[#EF232A] font-semibold">{submitErr}</p>}

                  <button
                    type="submit"
                    disabled={submitting || !turnstileToken}
                    className="w-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3 text-xs font-bold uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? 'Sending...'
                      : !turnstileToken
                        ? 'Checking...'
                        : 'Send Review'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
