import React, { useEffect, useState } from 'react';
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

const FAQS = [
  {
    q: 'Are perfumes sold at Porshmens Perfume 100% original?',
    a: 'Yes — 100% authentic and factory-sealed. We source directly from trusted distributors of Lattafa, Afnan, Armaf, and Rave. Every buyer is welcome to inspect batch seals and flacons upon delivery or pickup at our Atonsu, Kumasi boutique.',
  },
  {
    q: 'Do you deliver outside Kumasi (Accra, Takoradi, Tamale & nationwide)?',
    a: 'Yes! We dispatch same-day across Kumasi (Atonsu, Adum, KNUST, Santasi, Ahodwo & environs) and ship safely bubble-wrapped parcels next-day nationwide to Accra, Tema, Takoradi, Cape Coast, Sunyani, Tamale, Ho, and beyond.',
  },
  {
    q: 'Can I customize a Birthday Surprise Box with perfume and gold jewelry?',
    a: 'Absolutely. Use our interactive Gift Atelier on the homepage to pair any in-stock perfume with an optional body spray duo, 18k gold-tone necklace, bracelet, or anklet, and a complimentary handwritten card inside our matte-black velvet box.',
  },
  {
    q: 'How can I pay for my order?',
    a: 'You can pay instantly online via Paystack (MTN Mobile Money, Telecel Cash, AirtelTigo Money, Visa, or Mastercard) or place your order via WhatsApp for Cash on Delivery / manual MoMo confirmation.',
  },
  {
    q: 'Do you offer wholesale prices for resellers and event favors?',
    a: 'Yes! Our Wholesale & Reseller Desk serves vendors, campus sellers, salons, and wedding/corporate events across Ghana starting from 6+ bottles, 12+ bottles, and 24+ master cartons.',
  },
];

const PAGE_TABS = [
  { id: 'about', path: '/about', label: 'About Us', icon: Crown },
  { id: 'shipping', path: '/shipping', label: 'Shipping Policy', icon: Truck },
  { id: 'returns', path: '/returns', label: 'Returns & Authenticity', icon: RotateCcw },
  { id: 'privacy', path: '/privacy', label: 'Privacy Policy', icon: Lock },
  { id: 'terms', path: '/terms', label: 'Terms & Conditions', icon: FileText },
];

export default function LegalAndAboutPages({
  page = 'about', // 'about' | 'privacy' | 'terms' | 'returns'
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
  const kumasiFee = settings?.delivery_kumasi_ghs ?? 30;
  const nationwideFee = settings?.delivery_nationwide_ghs ?? 50;
  const aboutHeadline = settings?.about_headline || DEFAULT_SETTINGS.about_headline;
  const aboutStory = settings?.about_story || DEFAULT_SETTINGS.about_story;
  const liveFaqs = Array.isArray(settings?.faqs) && settings.faqs.length > 0 ? settings.faqs : DEFAULT_FAQS;
  const cutoffKumasi = settings?.shipping_cutoff_kumasi || '4:30 PM GMT';
  const cutoffNationwide = settings?.shipping_cutoff_nationwide || '3:00 PM GMT';
  const shippingExtraNote = settings?.shipping_extra_note || '';
  const returnWindowHours = Number(settings?.return_window_hours || 48);
  const returnsExtraNote = settings?.returns_extra_note || '';

  return (
    <div className="min-h-screen bg-[#F7F7F9] text-[#050505] pb-24">
      {/* Top Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-xl text-white border-b border-[#D4AF37]/25">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/')}
              className="w-9 h-9 rounded-full border border-white/20 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer">
              <img
                src={settings?.logo_url || BRAND.assets.crestGoldSvg}
                alt="Porshmens Perfume"
                className="w-8 h-8 object-contain"
              />
              <span className="font-royal text-sm tracking-[0.16em] text-gold-gradient font-semibold">
                PORSHMENS PERFUME
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('/shop')}
              className="rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              Shop All
            </button>
            <button
              onClick={onOpenBag}
              className="rounded-full bg-gold-gradient text-[#050505] px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Band + Page Switcher Pills */}
      <div className="bg-[#050505] text-white border-b border-[#D4AF37]/25">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-9 sm:py-12 space-y-5">
          <div className="flex flex-wrap gap-2">
            {PAGE_TABS.map((t) => {
              const Icon = t.icon;
              const active = page === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onNavigate(t.path)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-gold-gradient text-[#050505] border-transparent'
                      : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-[#D4AF37]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              Porshmens Perfume · Kumasi, Ghana
            </p>
            <h1 className="font-royal text-3xl sm:text-5xl text-white mt-1 leading-tight">
              {page === 'about' && (
                <>
                  About <span className="text-gold-gradient">Porshmens Perfume</span>
                </>
              )}
              {page === 'shipping' && (
                <>
                  Shipping &amp; <span className="text-gold-gradient">Delivery Policy</span>
                </>
              )}
              {page === 'returns' && (
                <>
                  Returns, Refunds &amp; <span className="text-gold-gradient">Authenticity</span>
                </>
              )}
              {page === 'privacy' && (
                <>
                  Privacy <span className="text-gold-gradient">Policy</span>
                </>
              )}
              {page === 'terms' && (
                <>
                  Terms &amp; <span className="text-gold-gradient">Conditions</span>
                </>
              )}
            </h1>
            <p className="text-xs text-white/55 mt-2">
              Official Storefront: https://porshmensperfume.com · Last updated: December 2026
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* ==================== ABOUT US + FAQ ==================== */}
        {page === 'about' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 rounded-3xl bg-white border border-black/8 p-6 sm:p-9 space-y-5 shadow-sm">
                <h2 className="font-royal text-2xl sm:text-3xl text-[#050505]">
                  {aboutHeadline}
                </h2>
                <div className="space-y-3 text-sm sm:text-[15px] text-black/75 leading-relaxed whitespace-pre-line">
                  {aboutStory}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                  {[
                    {
                      icon: ShieldCheck,
                      title: '100% Authentic',
                      desc: 'Factory-sealed original bottles — inspect every seal upon delivery.',
                    },
                    {
                      icon: Truck,
                      title: 'Nationwide Ghana',
                      desc: `Same-day Kumasi (~GHS ${kumasiFee}) & fast Ghana-wide parcels (~GHS ${nationwideFee}).`,
                    },
                    {
                      icon: PackageCheck,
                      title: 'Retail & Wholesale',
                      desc: 'Single luxury gifts or bulk reseller cartons from 6 to 24+ bottles.',
                    },
                  ].map((b) => {
                    const Icon = b.icon;
                    return (
                      <div key={b.title} className="rounded-2xl bg-[#F8F8FA] border border-black/8 p-4 space-y-1.5">
                        <Icon className="w-5 h-5 text-[#B88B24]" />
                        <p className="font-editorial text-lg font-semibold">{b.title}</p>
                        <p className="text-xs text-black/60 leading-relaxed">{b.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-3xl bg-[#08080A] text-white border border-[#D4AF37]/35 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                    Visit or Reach Us
                  </p>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#D4AF37] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Kumasi Boutique</p>
                      <p className="text-xs text-white/70 mt-0.5">{location}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#D4AF37] mt-1 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold">Opening Hours</p>
                      <p className="text-xs text-white/70 mt-0.5">{hours}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/10 text-xs text-white/70 space-y-1">
                    <p>Phone / WhatsApp: +{phone}</p>
                    <p>Email: {email}</p>
                    <p>TikTok: {settings?.tiktok_handle || BRAND.tiktok} · IG: {settings?.instagram_handle || BRAND.instagram}</p>
                  </div>
                </div>

                <a
                  href={buildStoreWhatsAppUrl('Hello Porshmens Perfume! I would love help choosing a scent.', phone)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat With Concierge →
                </a>
              </div>
            </div>

            {/* Interactive FAQ Section (Live Editable from /admin) */}
            <section className="rounded-3xl bg-white border border-black/8 p-6 sm:p-9 space-y-4 shadow-sm">
              <h2 className="font-royal text-2xl sm:text-3xl">Frequently Asked Questions</h2>
              <div className="space-y-2.5">
                {liveFaqs.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className="rounded-2xl border border-black/10 overflow-hidden">
                      <button
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-semibold text-sm cursor-pointer hover:bg-[#FAF9F5]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#B88B24] flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                      </button>
                      {open && (
                        <div className="px-5 pb-4 text-xs sm:text-sm text-black/70 leading-relaxed border-t border-black/6 pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* ==================== SHIPPING & DELIVERY POLICY ==================== */}
        {page === 'shipping' && (
          <article className="rounded-3xl bg-white border border-black/8 p-6 sm:p-10 space-y-7 shadow-sm text-sm text-black/80 leading-relaxed">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-[#08080A] text-white border border-[#D4AF37]/40 p-5 space-y-2">
                <Truck className="w-5 h-5 text-[#D4AF37]" />
                <p className="font-royal text-base font-semibold text-[#F6E2A5]">Same-Day Kumasi</p>
                <p className="text-xs text-white/75">
                  1 – 4 hours dispatch across Atonsu, Adum, KNUST, Santasi, Ahodwo, Bantama &amp; environs. Delivery fare is paid directly to the rider on arrival (Atonsu shop pickup is FREE).
                </p>
              </div>
              <div className="rounded-2xl bg-[#064E3B] text-white border border-[#059669]/50 p-5 space-y-2">
                <PackageCheck className="w-5 h-5 text-[#6EE7B7]" />
                <p className="font-royal text-base font-semibold">Nationwide Ghana</p>
                <p className="text-xs text-white/85">
                  Next-day bubble-wrapped parcel delivery across all 16 regions: Accra, Tema, Takoradi, Cape Coast, Sunyani, Tamale &amp; more. Parcel fee is paid on delivery or station pickup.
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF4E4] text-[#050505] border border-[#D4AF37]/50 p-5 space-y-2">
                <Globe className="w-5 h-5 text-[#9C7218]" />
                <p className="font-royal text-base font-semibold text-[#9C7218]">Worldwide &amp; Diaspora</p>
                <p className="text-xs text-black/75">
                  Order from the UK, USA, Canada, or Europe with USD/GBP Visa or Mastercard — deliver gifts directly anywhere in Ghana, or request DHL Express worldwide.
                </p>
              </div>
            </div>

            {shippingExtraNote && (
              <div className="rounded-2xl bg-[#FAF4E4] border border-[#D4AF37]/60 p-4 text-xs sm:text-sm text-[#111114] font-medium">
                <span className="font-bold text-[#9C7218] uppercase tracking-wider text-[11px] block mb-1">
                  Important Shipping Notice
                </span>
                {shippingExtraNote}
              </div>
            )}

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">1. Order Processing &amp; Cutoff Times</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Kumasi Same-Day Delivery:</strong> Orders confirmed before <strong>{cutoffKumasi}</strong> (Monday–Saturday) are dispatched the same day via dedicated rider.</li>
                <li><strong>Nationwide Ghana Parcels:</strong> Orders confirmed before <strong>{cutoffNationwide}</strong> ship out the same day or next morning via trusted express courier / VIP station parcel for next-day arrival.</li>
                <li><strong>Free Boutique Pickup:</strong> Pick up directly at our showroom in <strong>{location}</strong> during opening hours ({hours}) at zero delivery cost.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">2. Regions We Deliver Across Ghana</h2>
              <p>
                We deliver reliably to all 16 regions of Ghana — including <strong>Ashanti (Kumasi, Obuasi, Ejisu)</strong>,{' '}
                <strong>Greater Accra (East Legon, Airport, Osu, Spintex, Tema, Kasoa)</strong>,{' '}
                <strong>Western (Takoradi, Tarkwa)</strong>, <strong>Central (Cape Coast, Winneba)</strong>,{' '}
                <strong>Eastern (Koforidua)</strong>, <strong>Bono (Sunyani)</strong>,{' '}
                <strong>Northern (Tamale)</strong>, <strong>Volta (Ho)</strong>, and Upper East/West hubs.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">3. Worldwide &amp; Diaspora Birthday Gifting</h2>
              <p>
                Living in the <strong>UK, USA, Canada, Germany, or anywhere abroad</strong> and want to
                surprise family or a partner in Ghana? Switch the currency selector to <strong>USD ($)</strong> or{' '}
                <strong>GBP (£)</strong>, build a custom velvet Birthday Surprise Box, pay securely online
                with your international Visa/Mastercard via Paystack, and include the recipient’s Ghana phone
                number &amp; note. We send you a photo of the wrapped box on WhatsApp before dispatch!
              </p>
              <p>
                For <strong>direct international shipping outside Ghana</strong> (retail or wholesale cartons),
                message us at <strong>{email}</strong> or WhatsApp <strong>+{phone}</strong> for a live DHL Express / courier quote.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">4. Protective Packaging &amp; Dispatch Tracking</h2>
              <p>
                Glass flacons are individually cushioned in multi-layer bubble wrap and rigid cartons to
                prevent transit breakage. As soon as your parcel leaves our Kumasi desk, our concierge sends
                your dispatch confirmation, rider contact, or parcel tracking receipt via WhatsApp or email.
              </p>
            </section>
          </article>
        )}

        {/* ==================== RETURNS, REFUNDS & AUTHENTICITY ==================== */}
        {page === 'returns' && (
          <article className="rounded-3xl bg-white border border-black/8 p-6 sm:p-10 space-y-6 shadow-sm text-sm text-black/80 leading-relaxed">
            <div className="rounded-2xl bg-[#064E3B] text-white p-5 flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-[#6EE7B7] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-royal text-lg font-semibold">100% Sealed Authenticity Promise</p>
                <p className="text-xs sm:text-sm text-white/85 mt-1">
                  Every perfume leaves Porshmens Perfume factory-sealed and original. Please inspect
                  your sealed box immediately upon delivery in Kumasi or upon unboxing your nationwide parcel.
                </p>
              </div>
            </div>

            {returnsExtraNote && (
              <div className="rounded-2xl bg-[#FAF4E4] border border-[#D4AF37]/60 p-4 text-xs sm:text-sm text-[#111114] font-medium">
                <span className="font-bold text-[#9C7218] uppercase tracking-wider text-[11px] block mb-1">
                  Additional Store Policy Note
                </span>
                {returnsExtraNote}
              </div>
            )}

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">1. Eligible Returns &amp; Exchanges ({returnWindowHours} Hours)</h2>
              <p>You may request a free replacement, exchange, or refund within <strong>{returnWindowHours} hours</strong> of receiving your order if:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>You received the wrong fragrance, gift set, or jewelry item.</li>
                <li>Your bottle arrived physically broken, leaking, or damaged during transit (please share a quick unboxing photo or short video via WhatsApp within 24–48 hours).</li>
                <li>You change your mind on a <strong>completely unopened, factory-sealed</strong> item with its cellophane wrapper and box intact.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">2. Non-Returnable Items (Hygiene &amp; Seal Policy)</h2>
              <p>
                For hygiene, authenticity, and safety reasons, <strong>opened or sprayed perfumes, body sprays, and personalized Birthday Surprise Box gift cards</strong> cannot be returned or exchanged once unsealed, unless the atomizer is faulty or the wrong product was delivered.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">3. Refund Timeline (MoMo / Card)</h2>
              <p>
                Approved refunds are processed within <strong>1–3 business days</strong> directly back to your MTN Mobile Money, Telecel Cash, or original Paystack payment method once the unopened/damaged item is returned or confirmed.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">4. How to Start a Return or Claim</h2>
              <p>
                Message our Kumasi Concierge on WhatsApp at <strong>+{phone}</strong> or email{' '}
                <strong>{email}</strong> with your Order Reference (e.g. <code>PP-XXXX</code>) and a photo of the item.
              </p>
            </section>
          </article>
        )}

        {/* ==================== PRIVACY POLICY ==================== */}
        {page === 'privacy' && (
          <article className="rounded-3xl bg-white border border-black/8 p-6 sm:p-10 space-y-6 shadow-sm text-sm text-black/80 leading-relaxed">
            <p>
              <strong>Porshmens Perfume</strong> (“we”, “our”, “us”), operating at{' '}
              <strong>https://porshmensperfume.com</strong> in Atonsu, Kumasi, Ghana, respects your
              privacy and protects your personal information in accordance with the{' '}
              <strong>Ghana Data Protection Act, 2012 (Act 843)</strong> and international best practices.
            </p>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">1. Information We Collect</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Order &amp; Delivery Details:</strong> Your name, phone/WhatsApp number, optional email address, delivery location/zone, and any gift card message you choose to include.</li>
                <li><strong>Customer Reviews:</strong> Display name, city, rating, and review text submitted voluntarily via our storefront review form.</li>
                <li><strong>Device Preferences:</strong> Local browser storage for your selected currency (GHS/USD/GBP), sound preference, and cookie consent choice.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">2. Payment Security (Paystack)</h2>
              <p>
                Online Mobile Money (MTN MoMo, Telecel Cash, AirtelTigo Money) and Visa/Mastercard
                payments are processed securely by <strong>Paystack</strong> (PCI-DSS Level 1 certified).{' '}
                <strong>Porshmens Perfume never sees, collects, or stores your Mobile Money PIN, card number, or CVV.</strong>
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">3. How We Use Your Data</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To pack, verify, and deliver your perfumes, surprise gift boxes, and wholesale orders.</li>
                <li>To send order confirmation updates via WhatsApp or email when requested.</li>
                <li>To respond to customer service, authenticity, or restock reservation requests.</li>
              </ul>
              <p>We <strong>never sell or rent</strong> your personal information to third-party advertisers.</p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">4. Cookies &amp; Local Storage</h2>
              <p>
                We use essential storage to keep your shopping bag, currency selection, and PWA app
                working smoothly. You can review or change your cookie preferences anytime using the{' '}
                <strong>Cookie Settings</strong> link in our footer.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">5. Your Rights &amp; Contact</h2>
              <p>
                You may request access, correction, or deletion of your customer record at any time
                by emailing <strong>{email}</strong> or messaging <strong>+{phone}</strong> on WhatsApp.
              </p>
            </section>
          </article>
        )}

        {/* ==================== TERMS & CONDITIONS ==================== */}
        {page === 'terms' && (
          <article className="rounded-3xl bg-white border border-black/8 p-6 sm:p-10 space-y-6 shadow-sm text-sm text-black/80 leading-relaxed">
            <p>
              Welcome to <strong>Porshmens Perfume</strong> (<strong>https://porshmensperfume.com</strong>).
              By browsing our showroom or placing an order online or via WhatsApp, you agree to the
              following terms designed to keep every purchase transparent and smooth.
            </p>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">1. Pricing &amp; Currencies</h2>
              <p>
                All transactions are settled in <strong>Ghana Cedis (GHS)</strong>. Displayed USD ($)
                and GBP (£) conversions are live convenience estimates for diaspora &amp; gifting
                clients. Promotional coupon codes apply only to eligible order totals before delivery
                fees unless stated otherwise.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">2. Orders, Payment &amp; Stock Availability</h2>
              <p>
                Fast-selling Dubai perfumes can sell out quickly. Online Paystack orders reserve your
                stock immediately upon payment confirmation. WhatsApp Cash-on-Delivery orders are
                confirmed once our Kumasi concierge verifies your delivery location and dispatch time.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">3. Delivery &amp; Pickup</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Atonsu, Kumasi Boutique Pickup:</strong> Free during opening hours ({hours}).</li>
                <li><strong>Kumasi Rider Delivery:</strong> Typically same-day (standard estimate ~GHS {kumasiFee}, depending on exact distance).</li>
                <li><strong>Nationwide Ghana Delivery:</strong> Bubble-wrapped courier/VIP parcel dispatch to Accra, Takoradi, Cape Coast, Tamale &amp; other regions (standard estimate ~GHS {nationwideFee}).</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">4. Custom Birthday Surprise Boxes &amp; Wholesale</h2>
              <p>
                Custom Birthday Surprise Boxes are hand-arranged to order with your chosen scent,
                add-ons, and handwritten note. Wholesale reseller orders require meeting the minimum
                bottle tier (starting at 6+ bottles) and advance payment before bulk carton dispatch.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-royal text-xl text-[#050505]">5. Governing Law</h2>
              <p>
                These Terms &amp; Conditions are governed by the laws of the <strong>Republic of Ghana</strong>.
                Questions? Contact us at <strong>{email}</strong> or <strong>+{phone}</strong>.
              </p>
            </section>
          </article>
        )}
      </main>
    </div>
  );
}
