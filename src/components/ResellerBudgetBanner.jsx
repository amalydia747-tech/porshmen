import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  MessageCircle,
  Package,
  PhoneCall,
  Wallet,
} from 'lucide-react';
import { BRAND } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { CrystalFacetArt, CornerLinesArt } from './GeometricArt';
import { LUXURY_EASE } from './ShowroomReveal';
import { fragranceSound } from '../utils/soundEngine';

const BUDGET_PRESETS = [
  {
    id: '1000',
    label: 'GHS 1,000',
    tag: 'Starter Capital',
    headline: 'WhatsApp Status & Campus Starter Pack',
    summary:
      'We mix fast-moving original perfumes, mini gift sets & body spray duos so you turn over your first capital quickly.',
    highlights: ['6–8 fast-selling mixed items', '100% factory-sealed originals', 'Guidance on top-selling scents'],
  },
  {
    id: '2000',
    label: 'GHS 2,000',
    tag: 'Most Popular',
    headline: 'Ready-to-Sell Perfume Business Pack',
    summary:
      'A balanced bestseller assortment of Lattafa, Afnan, Armaf & Rave hits — curated for steady weekly sales.',
    highlights: ['10–14 curated bestselling bottles', 'Strong men, unisex & sweet mix', 'Direct wholesale reseller pricing'],
  },
  {
    id: '3500',
    label: 'GHS 3,500',
    tag: 'Boutique Stock',
    headline: 'Full Shelf & Salon Display Pack',
    summary:
      'Stock a complete perfume shelf with flagship signature bottles, gift boxes & everyday sprays for every walk-in buyer.',
    highlights: ['16–22 mixed luxury & daily bottles', 'Higher tier wholesale savings', 'Fast nationwide bubble-wrapped dispatch'],
  },
  {
    id: '5000',
    label: 'GHS 5,000+',
    tag: 'Master Reseller',
    headline: 'Carton Volume & Best Wholesale Margin',
    summary:
      'Maximum reseller profit margin on high-demand cartons — built for established shops, boutiques & event bulk buyers.',
    highlights: ['24+ bottle carton rates', 'Priority stock allocation', 'Dedicated WhatsApp & phone support'],
  },
  {
    id: 'custom',
    label: 'My Budget',
    tag: 'Custom Amount',
    headline: 'Tell Portia Any Budget You Have',
    summary:
      'Whether you have GHS 800, GHS 1,500, or GHS 10,000 — enter your exact amount and Portia will build a custom wholesale list for you.',
    highlights: ['Tailored to your exact capital', 'Zero guesswork on what sells', 'Nationwide Ghana delivery'],
  },
];

/**
 * Slim Animated Mid-Page Teaser Banner (sits below HomeCatalogGrid)
 * Scrolls smoothly to #reseller-budget-banner when tapped.
 */
export function ResellerBudgetTeaser({ onJumpTo }) {
  const scrollToBudget = () => {
    fragranceSound.playCrystalClink();
    const el = document.getElementById('reseller-budget-banner');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onJumpTo?.('sprays-jewelry');
    }
  };

  return (
    <section className="py-5 sm:py-7 bg-white">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.55, ease: LUXURY_EASE }}
          onClick={scrollToBudget}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') scrollToBudget();
          }}
          className="group relative overflow-hidden bg-[#1A1115] text-white border-l-4 border-l-[#EF232A] p-4 sm:p-6 md:px-8 md:py-6 cursor-pointer shadow-[0_14px_34px_rgba(26,17,21,0.14)]"
        >
          {/* Animated Subtle Shimmer Accent */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-100%' }}
            animate={{ x: '220%' }}
            transition={{ repeat: Infinity, repeatDelay: 4.5, duration: 2.2, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#E83E8C]/20 to-transparent skew-x-[-20deg]"
          />

          <CrystalFacetArt
            stroke="#E83E8C"
            accent="#EF232A"
            opacity={0.28}
            className="absolute -top-6 -right-6 w-36 sm:w-48 h-36 sm:h-48 pointer-events-none"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-5">
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-2 text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#FF7AB6]">
                <span className="w-2 h-2 rounded-full bg-[#EF232A] animate-pulse" />
                Start Your Own Perfume Business
              </div>
              <h3 className="font-royal text-lg sm:text-2xl md:text-[26px] font-semibold leading-tight text-white">
                Got{' '}
                <span className="text-[#FF7AB6]">GHS 1,000</span>,{' '}
                <span className="text-[#FF7AB6]">GHS 2,000</span> or More?{' '}
                <span className="font-editorial italic font-normal text-white/90">
                  Let Portia Pack Fast-Selling Stock for You.
                </span>
              </h3>
              <p className="text-[11.5px] sm:text-xs text-white/75 max-w-2xl leading-relaxed">
                Pick your wholesale budget and let us curate original sealed perfumes that move fast — delivered nationwide across Ghana.
              </p>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 sm:hidden">
                {['1,000', '2,000', '5,000+'].map((amt) => (
                  <span
                    key={amt}
                    className="px-2 py-1 text-[9.5px] font-bold bg-white/10 border border-white/15 text-white/90 whitespace-nowrap"
                  >
                    ₵{amt}
                  </span>
                ))}
              </div>

              <span className="bg-[#EF232A] group-hover:bg-[#D61920] text-white px-4 sm:px-5 py-2.5 sm:py-3 text-[10.5px] sm:text-[11.5px] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors whitespace-nowrap">
                Pick My Budget
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * Full Interactive Animated "Start Your Perfume Shop — What's Your Budget?" Banner
 * Placed right inside the Wholesale section (#sprays-jewelry).
 */
export default function ResellerBudgetBanner({ currency = 'GHS', settings }) {
  const [selectedId, setSelectedId] = useState('2000');
  const [customAmount, setCustomAmount] = useState('');
  const [sending, setSending] = useState(false);

  const activePreset =
    BUDGET_PRESETS.find((b) => b.id === selectedId) || BUDGET_PRESETS[1];

  const cleanCallPhone = String(
    settings?.whatsapp_number || BRAND.whatsappNumber || '233553241877'
  ).replace(/[^\d]/g, '');

  const formattedBudget =
    selectedId === 'custom'
      ? customAmount.trim()
        ? `GHS ${Number(customAmount.replace(/[^\d.]/g, '') || 0).toLocaleString()}`
        : 'my custom wholesale budget'
      : activePreset.label;

  const handleSendBudget = async () => {
    setSending(true);
    try {
      const orderCode = generateOrderCode('WH');
      const numericBudget =
        selectedId === 'custom'
          ? Number(customAmount.replace(/[^\d.]/g, '') || 0)
          : Number(selectedId || 0);

      await logOrderToSupabase({
        orderCode,
        orderType: 'wholesale',
        deliveryZone: 'Wholesale Budget Pack',
        deliveryNote: `Start-a-Shop Budget: ${formattedBudget} (${activePreset.tag})`,
        items: [
          {
            name: `Curated Wholesale Starter Pack — ${formattedBudget}`,
            qty: 1,
            priceGhs: numericBudget,
          },
        ],
        totalGhs: 0,
        currency,
      });

      const msg = [
        `Hello Portia at Porshmens Perfume! Wholesale Ref: *${orderCode}*`,
        `I want to start/restock my perfume business.`,
        `• My Budget: *${formattedBudget}* (${activePreset.tag})`,
        `Please help me pack fast-selling original perfumes at wholesale prices!`,
      ].join('\n');

      window.open(
        buildStoreWhatsAppUrl(msg, settings?.whatsapp_number),
        '_blank',
        'noopener,noreferrer'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      id="reseller-budget-banner"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, ease: LUXURY_EASE }}
      className="relative overflow-hidden bg-[#1A1115] text-white border border-neutral-800 border-t-4 border-t-[#E83E8C] mb-6 sm:mb-8 shadow-[0_18px_46px_rgba(26,17,21,0.16)] scroll-mt-24"
    >
      {/* Animated Top Gradient Line */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{ repeat: Infinity, repeatDelay: 3.5, duration: 2.6, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-0 left-0 h-[3px] w-1/2 bg-gradient-to-r from-transparent via-[#FF99C8] to-transparent z-20"
      />

      <CrystalFacetArt
        stroke="#E83E8C"
        accent="#EF232A"
        opacity={0.22}
        className="absolute -top-6 -right-6 w-48 sm:w-64 h-48 sm:h-64 pointer-events-none"
      />
      <CornerLinesArt
        stroke="#FFFFFF"
        opacity={0.1}
        className="absolute bottom-0 left-0 w-32 sm:w-44 h-32 sm:h-44 pointer-events-none"
      />

      <div className="relative z-10 p-4 sm:p-7 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-center">
        {/* LEFT: Pitch + Interactive Budget Pills */}
        <div className="lg:col-span-7 space-y-4 min-w-0">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#D81B60]/25 border border-[#E83E8C]/40 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8DC2]">
              <Briefcase className="w-3.5 h-3.5" />
              Start Your Own Perfume Shop
            </div>

            <h2 className="font-royal text-2xl sm:text-3xl md:text-[38px] font-semibold leading-[1.1] text-white">
              What&apos;s Your Budget?{' '}
              <span className="font-editorial italic font-normal text-[#FF8DC2]">
                Let&apos;s Pack Cool Wholesale Stock for You.
              </span>
            </h2>

            <p className="text-xs sm:text-[13.5px] text-white/80 leading-relaxed max-w-xl">
              Not sure which perfumes sell fastest? Tap your starting budget below and contact
              Portia — we&apos;ll hand-pick a profitable mix of original sealed bottles ready for
              nationwide delivery.
            </p>
          </div>

          {/* Interactive Animated Budget Selector (Mobile-First 2-col -> Desktop 5-col) */}
          <div className="space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#E83E8C]" />
              Tap Your Wholesale Capital
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {BUDGET_PRESETS.map((preset, idx) => {
                const active = selectedId === preset.id;
                const isCustomLast = idx === BUDGET_PRESETS.length - 1;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      fragranceSound.playCrystalClink();
                      setSelectedId(preset.id);
                    }}
                    className={`relative px-3 py-2.5 sm:py-3 text-left sm:text-center border transition-colors cursor-pointer overflow-hidden ${
                      isCustomLast ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      active
                        ? 'border-[#FF8DC2] text-white'
                        : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:border-white/30'
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="porshmensBudgetActivePill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 bg-gradient-to-br from-[#D81B60] to-[#EF232A] z-0"
                      />
                    )}
                    <span className="relative z-10 block text-xs sm:text-[13px] font-extrabold tracking-wide">
                      {preset.label}
                    </span>
                    <span
                      className={`relative z-10 block text-[9.5px] mt-0.5 ${
                        active ? 'text-white/90 font-semibold' : 'text-white/55'
                      }`}
                    >
                      {preset.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Smooth Expandable Custom Budget Input */}
            <AnimatePresence initial={false}>
              {selectedId === 'custom' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: LUXURY_EASE }}
                  className="overflow-hidden"
                >
                  <div className="pt-1 flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-[#FF8DC2]">
                        GHS
                      </span>
                      <input
                        type="number"
                        min="500"
                        inputMode="numeric"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Enter your budget (e.g. 1500, 4000...)"
                        className="w-full pl-12 pr-3.5 py-2.5 bg-white/10 border border-[#E83E8C]/60 text-white placeholder:text-white/45 text-xs sm:text-sm font-semibold focus:outline-none focus:border-white"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT: Animated Curated Pack Preview Card + Direct WhatsApp / Call CTAs */}
        <div className="lg:col-span-5">
          <div className="bg-white text-[#1A1115] p-4 sm:p-6 border-t-4 border-t-[#EF232A] space-y-4 shadow-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePreset.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: LUXURY_EASE }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-neutral-200">
                  <div className="flex items-center gap-2 min-w-0">
                    <Package className="w-4 h-4 text-[#D81B60] shrink-0" />
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#D81B60] truncate">
                      {activePreset.tag}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-[#1A1115] text-white text-[11px] font-extrabold shrink-0">
                    {selectedId === 'custom' && customAmount.trim()
                      ? formattedBudget
                      : activePreset.label}
                  </span>
                </div>

                <div>
                  <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#1A1115] leading-snug">
                    {activePreset.headline}
                  </h3>
                  <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                    {activePreset.summary}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-0.5">
                  {activePreset.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[11.5px] text-neutral-700 font-medium"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D81B60] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Mobile-Friendly Direct Contact Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-neutral-200">
              <button
                type="button"
                disabled={sending}
                onClick={handleSendBudget}
                className="w-full bg-[#EF232A] hover:bg-[#D61920] disabled:opacity-60 text-white py-3 px-4 text-[11px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                {sending ? 'Opening WhatsApp...' : 'WhatsApp My Budget'}
              </button>

              <a
                href={`tel:+${cleanCallPhone}`}
                className="w-full bg-[#1A1115] hover:bg-[#D81B60] text-white py-3 px-4 text-[11px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                Call Portia Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
