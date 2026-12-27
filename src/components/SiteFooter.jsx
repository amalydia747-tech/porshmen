import React from 'react';
import { motion } from 'framer-motion';
import { BRAND } from '../data/catalog';
import BuiltByRbtechs from './BuiltByRbtechs';
import { buildStoreWhatsAppUrl } from '../lib/storeSync';
import { CrystalFacetArt, CoutureArchArt, CornerLinesArt } from './GeometricArt';
import { LUXURY_EASE } from './ShowroomReveal';
import InstallAppButton from './InstallAppButton';

/**
 * Shared Bold Solid Rich Pink (#D81B60) & Crisp White Boutique Footer
 * Shown across Home, Shop, Product Detail, About, Shipping, Returns, Privacy & Terms pages.
 */
export default function SiteFooter({
  settings,
  onNavigate,
  onJumpTo,
  onOpenSearch,
  onOpenStoreInfo,
  onOpenCookieSettings,
}) {
  const handleSectionLink = (roomId) => {
    if (onJumpTo) {
      onJumpTo(roomId);
      return;
    }
    if (roomId === 'catalog') {
      onNavigate?.('/shop');
    } else {
      onNavigate?.('/');
    }
  };

  return (
    <footer className="relative bg-[#D81B60] text-white py-14 sm:py-16 border-t-4 border-t-[#EF232A] overflow-hidden">
      <CrystalFacetArt
        stroke="#FFFFFF"
        accent="#EF232A"
        opacity={0.26}
        className="absolute top-0 right-0 w-48 sm:w-72 h-48 sm:h-72"
      />
      <CoutureArchArt
        stroke="#FFFFFF"
        opacity={0.18}
        className="absolute bottom-0 right-16 sm:right-40 w-44 sm:w-64 h-44 sm:h-64"
      />
      <CornerLinesArt
        stroke="#FFFFFF"
        opacity={0.24}
        className="absolute bottom-0 left-0 w-36 sm:w-48 h-36 sm:h-48"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.6, ease: LUXURY_EASE }}
        className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-9 md:gap-10 items-start"
      >
        {/* Brand Block */}
        <div className="col-span-2 md:col-span-5">
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/assets/brand/pp-crest-white-pink.svg"
              alt="Porshmens Perfume"
              className="w-12 h-12 object-contain"
            />
            <div>
              <span className="font-royal text-xl tracking-[0.16em] font-bold block text-white">
                PORSHMENS PERFUME
              </span>
              <span className="text-[11px] uppercase tracking-[0.2em] text-white/85 font-semibold">
                {settings?.store_location || BRAND.location}
              </span>
            </div>
          </div>
          <p className="text-[14px] text-white/90 max-w-sm leading-relaxed">
            {BRAND.tagline} — {BRAND.subTagline}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate?.('/shop')}
              className="px-4 py-2.5 bg-[#EF232A] hover:bg-[#D61920] text-white text-[11.5px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors"
            >
              Shop All Products →
            </button>
            <InstallAppButton mode="store" />
            {onOpenSearch && (
              <button
                onClick={onOpenSearch}
                className="px-4 py-2.5 bg-white text-[#1A1115] hover:bg-neutral-100 text-[11.5px] font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
              >
                Search Shop
              </button>
            )}
            {onOpenStoreInfo && (
              <button
                onClick={onOpenStoreInfo}
                className="px-4 py-2.5 border border-white/50 text-[11.5px] font-bold uppercase tracking-[0.12em] text-white hover:bg-white hover:text-[#D81B60] transition-colors cursor-pointer"
              >
                Delivery &amp; Pickup
              </button>
            )}
          </div>
        </div>

        {/* Shop Links */}
        <div className="col-span-1 md:col-span-3 space-y-2.5 text-[13px] sm:text-[13.5px] text-white/90">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white pb-2 border-b border-white/25 mb-3">
            Shop Links
          </p>
          {[
            { id: 'hero', label: 'Home' },
            { id: 'scent-bar', label: 'Best Sellers' },
            { id: 'catalog', label: 'Shop All Products' },
            { id: 'mood-vault', label: 'Find a Scent' },
            { id: 'gift-atelier', label: 'Birthday Surprise Box' },
            { id: 'sprays-jewelry', label: 'Wholesale Orders' },
            { id: 'reviews', label: 'Our Kumasi Shop' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleSectionLink(item.id)}
              className="block text-left hover:text-white hover:underline font-medium transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Call / WhatsApp & Payments */}
        <div className="col-span-1 md:col-span-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white pb-2 border-b border-white/25 mb-3">
            Call / WhatsApp Us
          </p>
          <p className="text-sm sm:text-base font-bold text-white break-words">
            +{settings?.whatsapp_number || BRAND.whatsappNumber}
          </p>
          <p className="text-xs sm:text-sm text-white/90 break-all">
            {settings?.contact_email || BRAND.email}
          </p>
          <p className="text-[11.5px] sm:text-xs text-white/85 pt-0.5 leading-relaxed">
            {settings?.store_hours || BRAND.hours} · Nationwide Delivery
          </p>
          <a
            href={buildStoreWhatsAppUrl(
              'Hello Porshmens Perfume! I am visiting your website and would love help picking a perfume.',
              settings?.whatsapp_number
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 mt-2 bg-white hover:bg-neutral-100 text-[#1A1115] px-3.5 sm:px-5 py-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.1em] transition-colors"
          >
            <img
              src="/icons/payments/whatsapp.jpg"
              alt="WhatsApp"
              className="w-4 h-4 rounded-full object-cover bg-white"
            />
            WhatsApp →
          </a>

          <div className="pt-3 space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
              Accepted Payments
            </p>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[
                { src: '/icons/payments/mtn.jpg', alt: 'MTN Mobile Money', cls: 'bg-[#FFCC00]' },
                { src: '/icons/payments/telecel.jpg', alt: 'Telecel Cash', cls: 'bg-white' },
                { src: '/icons/payments/airtel.webp', alt: 'AirtelTigo Money', cls: 'bg-white' },
                { src: '/icons/payments/card.png', alt: 'Visa & Mastercard', cls: 'bg-white' },
              ].map((badge) => (
                <span
                  key={badge.alt}
                  title={badge.alt}
                  className={`h-7 sm:h-8 px-1.5 sm:px-2 border border-white/30 inline-flex items-center justify-center overflow-hidden ${badge.cls}`}
                >
                  <img
                    src={badge.src}
                    alt={badge.alt}
                    className="h-5 sm:h-6 w-auto max-w-[46px] sm:max-w-[54px] object-contain"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 mt-12 pt-6 border-t border-white/25 flex flex-col gap-4 text-xs text-white/85">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 font-medium">
          <button onClick={() => onNavigate?.('/about')} className="hover:underline cursor-pointer">
            About Us &amp; FAQ
          </button>
          <button onClick={() => onNavigate?.('/shipping')} className="hover:underline cursor-pointer">
            Shipping Policy
          </button>
          <button onClick={() => onNavigate?.('/returns')} className="hover:underline cursor-pointer">
            Returns &amp; Authenticity
          </button>
          <button onClick={() => onNavigate?.('/privacy')} className="hover:underline cursor-pointer">
            Privacy Policy
          </button>
          <button onClick={() => onNavigate?.('/terms')} className="hover:underline cursor-pointer">
            Terms &amp; Conditions
          </button>
          {onOpenCookieSettings && (
            <button onClick={onOpenCookieSettings} className="hover:underline cursor-pointer">
              Cookie Settings
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-white/80 pt-2 border-t border-white/15">
          <span>
            © {new Date().getFullYear()} {BRAND.fullName} · porshmensperfume.com · All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={settings?.linktree_url || BRAND.linktree}
              target="_blank"
              rel="noreferrer"
              className="hover:underline font-semibold"
            >
              TikTok {settings?.tiktok_handle || BRAND.tiktok}
            </a>
            <span>·</span>
            <span>IG {settings?.instagram_handle || BRAND.instagram}</span>
            <BuiltByRbtechs
              siteName={BRAND.fullName}
              siteDomain="porshmensperfume.com"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
