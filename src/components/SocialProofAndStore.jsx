import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, ShieldCheck, Truck, Gift, ArrowUpRight, Star, PenLine, X, Check } from 'lucide-react';
import { BRAND, CLIENT_REVIEWS } from '../data/catalog';
import { DEFAULT_TRUST_PILLARS, buildStoreWhatsAppUrl, submitCustomerReview } from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, EditorialRise, LUXURY_EASE } from './ShowroomReveal';
import TurnstileWidget, { verifyTurnstileToken } from './TurnstileWidget';

/**
 * Compact 3-Col Trust Strip + 2-Col Native App Reviews Grid on Mobile + Write a Review Modal + Kumasi Boutique Card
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
  return (
    <section id="reviews" className="py-10 sm:py-16 md:py-24 bg-white text-[#050505]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 md:pb-7">
          <div>
            <p className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B88B24] mb-1">
              Community &amp; Kumasi Boutique
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[52px] font-medium leading-[1.08]">
              Loved Across <span className="font-editorial italic text-[#B88B24]">Kumasi &amp; Ghana</span>
            </MaskedHeading>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start md:self-end">
            <button
              onClick={() => {
                setSubmitted(false);
                setSubmitErr('');
                setReviewOpen(true);
              }}
              className="rounded-full bg-[#050505] text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505] px-4 py-2 text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PenLine className="w-3.5 h-3.5" />
              Leave a Review
            </button>
            <a
              href={settings?.linktree_url || BRAND.linktree}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-black/15 hover:border-[#D4AF37] px-4 py-2 text-[11.5px] font-semibold text-[#050505] inline-flex items-center gap-1.5 transition-colors"
            >
              TikTok ({settings?.tiktok_handle || BRAND.tiktok})
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B24]" />
            </a>
          </div>
        </div>
        <DrawGoldRule light />

        {/* 3-Column Compact Trust Strip on Mobile AND Desktop (Live Editable from Admin) */}
        <div className="mt-6 md:mt-10 grid grid-cols-3 gap-2.5 sm:gap-6">
          {(Array.isArray(settings?.trust_pillars) && settings.trust_pillars.length > 0
            ? settings.trust_pillars
            : DEFAULT_TRUST_PILLARS
          ).map((pillar, idx) => {
            const Icon = idx === 0 ? ShieldCheck : idx === 1 ? Truck : Gift;
            return (
              <EditorialRise
                key={pillar.title}
                delay={idx * 0.06}
                className="rounded-2xl sm:rounded-3xl bg-[#F8F8FA] border border-black/6 p-3 sm:p-6 text-center sm:text-left space-y-1.5 sm:space-y-3"
              >
                <div className="w-8 h-8 sm:w-10 sm:h-10 mx-auto sm:mx-0 rounded-full bg-[#050505] text-[#F6E2A5] flex items-center justify-center">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h3 className="font-editorial text-[14px] sm:text-2xl text-[#050505] leading-tight">
                  <span className="sm:hidden">{pillar.short}</span>
                  <span className="hidden sm:inline">{pillar.title}</span>
                </h3>
                <p className="hidden sm:block text-[13.5px] text-black/60 leading-relaxed">
                  {pillar.desc}
                </p>
              </EditorialRise>
            );
          })}
        </div>

        {/* 2-Column Native App Client Reviews Grid on Mobile, 4-Column on Desktop */}
        <div className="mt-6 md:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {reviews.map((rev, idx) => (
            <EditorialRise
              key={rev.id}
              delay={idx * 0.06}
              className="rounded-2xl sm:rounded-3xl bg-white border border-black/10 p-3.5 sm:p-6 flex flex-col justify-between gap-3 sm:gap-5 shadow-[0_8px_24px_rgba(0,0,0,0.04)]"
            >
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded-full bg-[#D4AF37]/15 text-[#9C7218] px-2 py-0.5 text-[8.5px] sm:text-[10px] font-semibold truncate">
                    {rev.tag}
                  </span>
                  <div className="hidden sm:flex gap-0.5 text-[#D4AF37]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${s <= (rev.rating || 5) ? 'fill-current' : 'opacity-25'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="font-editorial text-[14px] sm:text-[19px] leading-snug sm:leading-relaxed text-[#050505]">
                  “{rev.quote}”
                </p>
              </div>
              <div className="pt-2.5 border-t border-black/8">
                <p className="text-[11px] sm:text-xs font-bold text-[#050505] truncate">{rev.customer}</p>
                <p className="text-[10px] sm:text-[11.5px] text-black/55 mt-0.5 truncate">{rev.product}</p>
              </div>
            </EditorialRise>
          ))}
        </div>

        {/* Compact Kumasi Store Card */}
        <EditorialRise className="mt-6 md:mt-12 rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-r from-[#FDFBF7] to-white p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-4 sm:gap-10">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/15 text-[#9C7218] flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-wider text-black/50">
                  Boutique
                </p>
                <p className="font-editorial text-[15px] sm:text-2xl text-[#050505] leading-tight">
                  {settings?.store_location || BRAND.location}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/15 text-[#9C7218] flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-wider text-black/50">
                  Hours
                </p>
                <p className="font-editorial text-[15px] sm:text-2xl text-[#050505] leading-tight">
                  {settings?.store_hours || BRAND.hours}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
            <button
              onClick={onOpenStoreInfo}
              className="rounded-full border border-black/20 hover:border-[#050505] px-4 py-2.5 text-[11.5px] sm:text-[12.5px] font-semibold text-[#050505] transition-colors cursor-pointer text-center"
            >
              Delivery Info
            </button>
            <a
              href={buildStoreWhatsAppUrl(
                'Hello Porshmens Perfume! I would like scent recommendations or directions to your Atonsu, Kumasi shop.',
                settings?.whatsapp_number
              )}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors px-4 sm:px-6 py-2.5 text-[11.5px] sm:text-[12.5px] font-semibold text-center"
            >
              WhatsApp →
            </a>
          </div>
        </EditorialRise>
      </div>

      {/* Storefront Customer Review Submission Modal (Queues for Admin Approval) */}
      <AnimatePresence>
        {reviewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReviewOpen(false)}
            data-lenis-prevent
            className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white text-[#050505] border border-[#D4AF37]/40 p-6 sm:p-7 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#B88B24]">
                    Share Your Experience
                  </p>
                  <h3 className="font-royal text-2xl mt-0.5">Write a Review</h3>
                </div>
                <button
                  onClick={() => setReviewOpen(false)}
                  className="w-8 h-8 rounded-full border border-black/15 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submitted ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-royal text-xl">Thank You!</h4>
                  <p className="text-xs text-black/65 leading-relaxed">
                    Your review has been submitted to Porshmens Studio and will appear on the storefront as soon as our team approves it.
                  </p>
                  <button
                    onClick={() => setReviewOpen(false)}
                    className="rounded-full bg-[#050505] text-[#F6E2A5] px-6 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3.5">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-black/55 block mb-1.5">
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
                              s <= rating ? 'text-[#D4AF37] fill-[#D4AF37]' : 'text-black/20'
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
                      className="rounded-xl bg-[#F8F8FA] border border-black/12 px-3.5 py-2.5 text-xs focus:border-[#D4AF37] focus:outline-none"
                    />
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City (e.g. Kumasi)"
                      className="rounded-xl bg-[#F8F8FA] border border-black/12 px-3.5 py-2.5 text-xs focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <select
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full rounded-xl bg-[#F8F8FA] border border-black/12 px-3.5 py-2.5 text-xs focus:border-[#D4AF37] focus:outline-none"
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
                    className="w-full rounded-xl bg-[#F8F8FA] border border-black/12 px-3.5 py-2.5 text-xs focus:border-[#D4AF37] focus:outline-none"
                  />

                  <TurnstileWidget
                    action="review"
                    theme="light"
                    resetSignal={turnstileReset}
                    onVerify={setTurnstileToken}
                  />

                  {submitErr && <p className="text-xs text-rose-600">{submitErr}</p>}

                  <button
                    type="submit"
                    disabled={submitting || !turnstileToken}
                    className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-xs font-bold cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? 'Submitting...'
                      : !turnstileToken
                        ? 'Completing Security Check...'
                        : 'Submit Review for Approval'}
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
