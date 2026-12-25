import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Clock,
  MessageCircle,
  Truck,
  Crown,
  FileText,
  Lock,
  RotateCcw,
  ChevronDown,
  ShoppingBag,
  Globe,
  PackageCheck,
} from 'lucide-react';
import { BRAND } from '../data/catalog';
import { DEFAULT_FAQS, DEFAULT_SETTINGS, buildStoreWhatsAppUrl } from '../lib/storeSync';
import { MaskedHeading, EditorialRise, LUXURY_EASE } from './ShowroomReveal';
import { CrystalFacetArt, CoutureArchArt, PrismMeshArt } from './GeometricArt';

const PAGE_TABS = [
  { id: 'about', path: '/about', label: 'About Us', icon: Crown },
  { id: 'shipping', path: '/shipping', label: 'Shipping & Delivery', icon: Truck },
  { id: 'returns', path: '/returns', label: 'Returns & Original Guarantee', icon: RotateCcw },
  { id: 'privacy', path: '/privacy', label: 'Privacy Policy', icon: Lock },
  { id: 'terms', path: '/terms', label: 'Terms & Conditions', icon: FileText },
];

export default function LegalAndAboutPages({
  page = 'about',
  settings,
  bagCount = 0,
  onOpenBag,
  onNavigate,
}) {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [page]);

  const phone = settings?.whatsapp_number || BRAND.whatsappNumber;
  const email = settings?.contact_email || BRAND.email;
  const location = settings?.store_location || BRAND.location;
  const hours = settings?.store_hours || BRAND.hours;
  const aboutHeadline = settings?.about_headline || DEFAULT_SETTINGS.about_headline;
  const aboutStory = settings?.about_story || DEFAULT_SETTINGS.about_story;
  const liveFaqs =
    Array.isArray(settings?.faqs) && settings.faqs.length > 0 ? settings.faqs : DEFAULT_FAQS;
  const cutoffKumasi = settings?.shipping_cutoff_kumasi || '4:30 PM';
  const cutoffNationwide = settings?.shipping_cutoff_nationwide || '3:00 PM';
  const shippingExtraNote = settings?.shipping_extra_note || '';
  const returnWindowHours = Number(settings?.return_window_hours || 48);
  const returnsExtraNote = settings?.returns_extra_note || '';

  return (
    <div className="min-h-screen bg-white text-[#1A1115] pb-24">
      {/* Top Boutique Header */}
      <header className="sticky top-0 z-40 bg-white text-[#1A1115] border-b border-neutral-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/')}
              className="w-9 h-9 rounded-full border border-neutral-200 bg-white text-[#1A1115] hover:bg-[#E83E8C] hover:text-white hover:border-[#E83E8C] flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer">
              <img
                src="/assets/brand/pp-crest-pink.svg"
                alt="Porshmens Perfume"
                className="w-8 h-8 object-contain"
              />
              <span className="font-royal text-sm tracking-[0.16em] text-[#1A1115] font-bold">
                PORSHMENS PERFUME
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('/shop')}
              className="border border-[#E83E8C] bg-white text-[#D81B60] hover:bg-[#E83E8C] hover:text-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Shop All
            </button>
            <button
              onClick={onOpenBag}
              className="rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Band + Page Switcher Tabs */}
      <div className="bg-[#F6F6F7] text-[#1A1115] border-b border-neutral-200">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-9 sm:py-12 space-y-5">
          <div className="flex flex-wrap gap-2">
            {PAGE_TABS.map((t) => {
              const Icon = t.icon;
              const active = page === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onNavigate(t.path)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D81B60] text-white border-[#D81B60]'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#E83E8C] hover:text-[#D81B60]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E83E8C]">
              Porshmens Perfume · Esereso-Atonsu, Kumasi
            </p>
            <MaskedHeading className="font-royal text-3xl sm:text-5xl font-semibold text-[#1A1115] mt-1 leading-tight">
              {page === 'about' && (
                <>
                  About <span className="font-editorial italic text-[#E83E8C] font-normal">Porshmens Perfume</span>
                </>
              )}
              {page === 'shipping' && (
                <>
                  Shipping &amp; <span className="font-editorial italic text-[#E83E8C] font-normal">Delivery</span>
                </>
              )}
              {page === 'returns' && (
                <>
                  Returns &amp; <span className="font-editorial italic text-[#E83E8C] font-normal">Original Guarantee</span>
                </>
              )}
              {page === 'privacy' && (
                <>
                  Privacy <span className="font-editorial italic text-[#E83E8C] font-normal">Policy</span>
                </>
              )}
              {page === 'terms' && (
                <>
                  Terms &amp; <span className="font-editorial italic text-[#E83E8C] font-normal">Conditions</span>
                </>
              )}
            </MaskedHeading>
            <p className="text-xs text-neutral-500 mt-2">
              Official Website: porshmensperfume.com · Updated December 2026
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* ==================== ABOUT US + FAQ ==================== */}
        {page === 'about' && (
          <>
            <EditorialRise className="border border-neutral-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
              <div className="lg:col-span-5 relative bg-[#F6F6F7] min-h-[340px] sm:min-h-[420px]">
                <img
                  src="/assets/brand/portia-boutique.jpg"
                  alt="Portia — Founder of Porshmens Perfume Kumasi"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-white border-l-4 border-l-[#EF232A] px-4 py-2.5 shadow-md flex items-center gap-3">
                  <img
                    src="/assets/brand/portia-original.jpg"
                    alt="Portia at Porshmens Shop"
                    className="w-10 h-10 rounded-full object-cover object-top border border-[#E83E8C] flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E83E8C]">
                      Founder &amp; Owner
                    </p>
                    <p className="font-royal text-sm font-bold text-[#1A1115] truncate">
                      Portia · Porshmens Perfume
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E83E8C]">
                    Meet the Founder
                  </p>
                  <h2 className="font-royal text-2xl sm:text-3xl text-[#1A1115]">
                    {aboutHeadline}
                  </h2>
                  <div className="space-y-3 text-sm sm:text-[15px] text-neutral-600 leading-relaxed whitespace-pre-line">
                    {aboutStory}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    {
                      icon: ShieldCheck,
                      title: '100% Original',
                      desc: 'Factory-sealed original bottles — check every seal on delivery.',
                    },
                    {
                      icon: Truck,
                      title: 'All Over Ghana',
                      desc: 'Same-day Kumasi rider & fast next-day parcels across Ghana.',
                    },
                    {
                      icon: PackageCheck,
                      title: 'Single & Bulk',
                      desc: 'Buy 1 bottle, a birthday box, or wholesale cartons (6 to 24+).',
                    },
                  ].map((b) => {
                    const Icon = b.icon;
                    return (
                      <div key={b.title} className="bg-[#F6F6F7] border border-neutral-200 p-4 space-y-1.5">
                        <Icon className="w-5 h-5 text-[#E83E8C]" />
                        <p className="font-editorial text-lg font-semibold text-[#1A1115]">{b.title}</p>
                        <p className="text-xs text-neutral-600 leading-relaxed">{b.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </EditorialRise>

            <EditorialRise delay={0.05} className="relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <CrystalFacetArt stroke="#FFFFFF" accent="#EF232A" opacity={0.22} className="absolute top-0 right-0 w-44 h-44" />
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-5 flex-1">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-white mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">Kumasi Shop</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-white mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">Opening Hours</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{hours}</p>
                  </div>
                </div>
                <div className="text-xs text-white/90 space-y-1">
                  <p className="font-bold text-white">+{phone}</p>
                  <p>{email}</p>
                  <p>TikTok {settings?.tiktok_handle || BRAND.tiktok}</p>
                </div>
              </div>

              <a
                href={buildStoreWhatsAppUrl('Hello Portia at Porshmens Perfume! I would love help choosing a perfume.', phone)}
                target="_blank"
                rel="noreferrer"
                className="relative z-10 bg-white hover:bg-neutral-100 text-[#1A1115] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors flex-shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#EF232A]" />
                Chat With Portia →
              </a>
            </EditorialRise>

            {/* Interactive FAQ Section */}
            <EditorialRise delay={0.08} className="border border-neutral-200 bg-white p-6 sm:p-9 space-y-4">
              <h2 className="font-royal text-2xl sm:text-3xl text-[#1A1115]">Common Questions</h2>
              <div className="space-y-2.5">
                {liveFaqs.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className="border border-neutral-200 overflow-hidden">
                      <button
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-sm cursor-pointer hover:bg-[#F6F6F7]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#E83E8C] flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: LUXURY_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-4 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </EditorialRise>
          </>
        )}

        {/* ==================== SHIPPING & DELIVERY POLICY ==================== */}
        {page === 'shipping' && (
          <EditorialRise>
            <article className="border border-neutral-200 bg-white p-6 sm:p-10 space-y-7 text-sm text-neutral-700 leading-relaxed">
              {/* 3 Solid Rich Pink Delivery Cards With Bespoke Geometric Art */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-5 space-y-2">
                  <CrystalFacetArt stroke="#FFFFFF" accent="#EF232A" opacity={0.22} className="absolute top-0 right-0 w-32 h-32" />
                  <Truck className="w-5 h-5 text-white relative z-10" />
                  <p className="font-royal text-base font-semibold text-white relative z-10">Same-Day Kumasi</p>
                  <p className="text-xs text-white/90 relative z-10">
                    1 – 4 hours rider delivery across Esereso-Atonsu, Adum, KNUST, Santasi, Ahodwo, Bantama &amp; nearby areas. Rider fee is paid directly to the rider on arrival (Esereso-Atonsu shop pickup is FREE).
                  </p>
                </div>
                <div className="relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-5 space-y-2">
                  <CoutureArchArt stroke="#FFFFFF" opacity={0.22} className="absolute bottom-0 right-0 w-32 h-32" />
                  <PackageCheck className="w-5 h-5 text-white relative z-10" />
                  <p className="font-royal text-base font-semibold text-white relative z-10">All Over Ghana</p>
                  <p className="text-xs text-white/90 relative z-10">
                    Next-day bubble-wrapped parcel delivery to all 16 regions: Accra, Tema, Takoradi, Cape Coast, Sunyani, Tamale &amp; more. Parcel fee is paid on delivery or station pickup.
                  </p>
                </div>
                <div className="relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-5 space-y-2">
                  <PrismMeshArt stroke="#FFFFFF" opacity={0.22} className="absolute top-0 right-0 w-32 h-32" />
                  <Globe className="w-5 h-5 text-white relative z-10" />
                  <p className="font-royal text-base font-semibold text-white relative z-10">Order From Abroad</p>
                  <p className="text-xs text-white/90 relative z-10">
                    In the UK, USA, Canada, or Europe? Pay with Visa/Mastercard in USD or GBP and we wrap and deliver your gift directly to your loved one in Ghana.
                  </p>
                </div>
              </div>

              {shippingExtraNote && (
                <div className="bg-[#F6F6F7] border-l-4 border-l-[#EF232A] p-4 text-xs sm:text-sm text-[#1A1115] font-medium">
                  <span className="font-bold text-[#D81B60] uppercase tracking-wider text-[11px] block mb-1">
                    Delivery Notice
                  </span>
                  {shippingExtraNote}
                </div>
              )}

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">1. Same-Day &amp; Next-Day Cutoffs</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>Kumasi Same-Day Delivery:</strong> Orders confirmed before <strong>{cutoffKumasi}</strong> (Monday–Saturday) go out the same day with a rider.</li>
                  <li><strong>Nationwide Ghana Parcels:</strong> Orders confirmed before <strong>{cutoffNationwide}</strong> leave via trusted VIP / OA / STC parcel or courier for next-day pickup or delivery.</li>
                  <li><strong>Free Shop Pickup:</strong> Pick up directly at our shop in <strong>{location}</strong> during opening hours ({hours}) at zero delivery cost.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">2. How Delivery Fees Work</h2>
                <p>
                  When you check out online on <strong>porshmensperfume.com</strong>, you pay <strong>only for your perfumes, gift boxes, or jewelry</strong>. Delivery fare is paid directly to the rider or parcel station when your order arrives — and pickup at our Esereso-Atonsu, Kumasi shop is completely <strong>FREE</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">3. Sending Birthday Gifts From Abroad</h2>
                <p>
                  Living in the <strong>UK, USA, Canada, Europe, or anywhere abroad</strong>? Switch currency to <strong>USD ($)</strong> or <strong>GBP (£)</strong>, build a custom Birthday Surprise Box, pay online with Visa or Mastercard, and type the receiver’s Ghana phone number and birthday note. We send you a photo of the wrapped box on WhatsApp before the rider leaves!
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">4. Safe Wrapping &amp; SMS Updates</h2>
                <p>
                  Every glass bottle is wrapped tightly in bubble wrap and a strong box so it does not break on the road. You will get an automatic SMS update as soon as your order is packed and ready, plus the rider’s phone number or parcel receipt on WhatsApp.
                </p>
              </section>
            </article>
          </EditorialRise>
        )}

        {/* ==================== RETURNS, REFUNDS & ORIGINAL GUARANTEE ==================== */}
        {page === 'returns' && (
          <EditorialRise>
            <article className="border border-neutral-200 bg-white p-6 sm:p-10 space-y-6 text-sm text-neutral-700 leading-relaxed">
              <div className="relative overflow-hidden bg-[#D81B60] text-white border-t-4 border-t-[#EF232A] p-6 flex items-start gap-3.5">
                <CrystalFacetArt stroke="#FFFFFF" accent="#EF232A" opacity={0.22} className="absolute top-0 right-0 w-36 h-36" />
                <ShieldCheck className="w-6 h-6 text-white flex-shrink-0 mt-0.5 relative z-10" />
                <div className="relative z-10">
                  <p className="font-royal text-lg font-semibold text-white">100% Original Sealed Promise</p>
                  <p className="text-xs sm:text-sm text-white/90 mt-1">
                    Every perfume leaves Porshmens Perfume original and factory-sealed. Feel free to inspect the sealed box when your rider arrives or at our Esereso-Atonsu, Kumasi shop.
                  </p>
                </div>
              </div>

              {returnsExtraNote && (
                <div className="bg-[#F6F6F7] border-l-4 border-l-[#EF232A] p-4 text-xs sm:text-sm text-[#1A1115] font-medium">
                  <span className="font-bold text-[#D81B60] uppercase tracking-wider text-[11px] block mb-1">
                    Store Note
                  </span>
                  {returnsExtraNote}
                </div>
              )}

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">1. When You Can Return or Exchange ({returnWindowHours} Hours)</h2>
                <p>You can ask for a free replacement, exchange, or refund within <strong>{returnWindowHours} hours</strong> of receiving your order if:</p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>You received the wrong perfume, gift set, or jewelry item.</li>
                  <li>Your bottle arrived broken, leaking, or damaged on the road (please send a quick photo or short video on WhatsApp within 24–48 hours).</li>
                  <li>You changed your mind on a <strong>completely unopened, factory-sealed</strong> item with its wrapper and box untouched.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">2. Items That Cannot Be Returned</h2>
                <p>
                  For hygiene and safety reasons, <strong>opened or sprayed perfumes, body sprays, and handwritten birthday cards</strong> cannot be returned once unsealed, unless the sprayer is faulty or the wrong item was sent.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">3. How Refunds Are Paid</h2>
                <p>
                  Approved refunds are sent within <strong>1–3 working days</strong> directly back to your MTN Mobile Money, Telecel Cash, or original Paystack card once the item is returned or confirmed.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">4. How to Contact Us for a Return</h2>
                <p>
                  Message Portia on WhatsApp at <strong>+{phone}</strong> or email <strong>{email}</strong> with your Order Number (e.g. <code>PP-XXXX</code>) and a photo of the item.
                </p>
              </section>
            </article>
          </EditorialRise>
        )}

        {/* ==================== PRIVACY POLICY ==================== */}
        {page === 'privacy' && (
          <EditorialRise>
            <article className="border border-neutral-200 bg-white p-6 sm:p-10 space-y-6 text-sm text-neutral-700 leading-relaxed">
              <p>
                <strong>Porshmens Perfume</strong> (“we”, “our”, “us”) at{' '}
                <strong>porshmensperfume.com</strong> in Esereso-Atonsu, Kumasi, Ghana respects your
                privacy and protects your personal details under the{' '}
                <strong>Ghana Data Protection Act, 2012 (Act 843)</strong>.
              </p>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">1. What Information We Collect</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>Order &amp; Delivery Details:</strong> Your name, phone/WhatsApp number, optional email address, delivery location, and any birthday card note you write.</li>
                  <li><strong>Customer Reviews:</strong> Your display name, city, star rating, and review message when you choose to leave a review.</li>
                  <li><strong>Saved Browser Choices:</strong> Local browser storage to keep your shopping bag, currency (GHS/USD/GBP), sound choice, and cookie choice working.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">2. Safe Online Payments (Paystack)</h2>
                <p>
                  Online Mobile Money (MTN MoMo, Telecel Cash, AirtelTigo Money) and Visa/Mastercard
                  payments are handled securely by <strong>Paystack</strong>.{' '}
                  <strong>Porshmens Perfume never sees or stores your MoMo PIN, card number, or CVV.</strong>
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">3. Order Alerts (SMS &amp; Email)</h2>
                <p>
                  We use <strong>Arkesel SMS</strong> (Ghana) and email solely to send your order confirmation, payment confirmation, and delivery updates when your package is packed or on the way. We <strong>never sell, rent, or share</strong> your phone number or email with third-party marketers.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">4. Cookies &amp; Storage</h2>
                <p>
                  We use essential cookies to keep your shopping bag and checkout running smoothly. You can change your cookie settings anytime using the{' '}
                  <strong>Cookie Settings</strong> link in the footer below.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">5. Your Rights &amp; Contact</h2>
                <p>
                  You can ask us to view, fix, or delete your order contact record anytime by emailing{' '}
                  <strong>{email}</strong> or messaging <strong>+{phone}</strong> on WhatsApp.
                </p>
              </section>
            </article>
          </EditorialRise>
        )}

        {/* ==================== TERMS & CONDITIONS ==================== */}
        {page === 'terms' && (
          <EditorialRise>
            <article className="border border-neutral-200 bg-white p-6 sm:p-10 space-y-6 text-sm text-neutral-700 leading-relaxed">
              <p>
                Welcome to <strong>Porshmens Perfume</strong> (<strong>porshmensperfume.com</strong>).
                By shopping on our website or ordering through WhatsApp, you agree to these simple, fair terms.
              </p>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">1. Prices &amp; Currencies</h2>
                <p>
                  All payments are processed in <strong>Ghana Cedis (GHS)</strong>. USD ($) and GBP (£)
                  amounts shown on the site are helpful live estimates for customers ordering from abroad.
                  Promo codes apply to eligible item totals before delivery.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">2. Stock &amp; Order Confirmation</h2>
                <p>
                  Popular perfumes can sell out quickly. Paid online orders reserve your bottle immediately.
                  WhatsApp Pay-on-Delivery orders are confirmed once our Kumasi team checks your location
                  and rider time.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">3. Delivery &amp; Shop Pickup</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li><strong>Esereso-Atonsu, Kumasi Shop Pickup:</strong> Completely FREE during opening hours ({hours}).</li>
                  <li><strong>Kumasi Rider Delivery:</strong> Same-day delivery — delivery fare is paid directly to the rider on arrival.</li>
                  <li><strong>Nationwide Ghana Parcels:</strong> Next-day VIP / courier parcel to Accra, Takoradi, Cape Coast, Sunyani, Tamale &amp; other regions — parcel fee is paid on delivery or station pickup.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">4. Birthday Surprise Boxes &amp; Wholesale Orders</h2>
                <p>
                  Custom Birthday Surprise Boxes are hand-wrapped to order with your picked perfume, add-ons,
                  and handwritten card. Wholesale orders start from <strong>6+ bottles</strong> and require
                  payment confirmation before bulk carton packing and dispatch.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-royal text-xl text-[#1A1115]">5. Governing Law</h2>
                <p>
                  These terms follow the laws of the <strong>Republic of Ghana</strong>. Have a question?
                  Message <strong>+{phone}</strong> on WhatsApp or email <strong>{email}</strong>.
                </p>
              </section>
            </article>
          </EditorialRise>
        )}
      </main>
    </div>
  );
}
