import React, { useState } from 'react';
import { Package, MessageCircle, PhoneCall, ArrowRight } from 'lucide-react';
import { BRAND, WHOLESALE_TIERS } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
} from '../lib/storeSync';
import { EditorialRise } from './ShowroomReveal';
import { CrystalFacetArt, CornerLinesArt } from './GeometricArt';
import { fragranceSound } from '../utils/soundEngine';
import ResellerBudgetBanner from './ResellerBudgetBanner';

const WHOLESALE_BRANDS = ['Mixed Bestsellers', 'Lattafa', 'Afnan', 'Armaf', 'Giftsets & Sprays'];

/**
 * 05 / TRADE & WHOLESALE DESK
 * Split Architectural Frame:
 *  - Left: Solid Rich Pink (#D81B60) with crisp white geometric corner lines & brand selector
 *  - Right: Pure White (#FFFFFF) with numbered 01/02/03 tiers & Bright Red CTA
 */
export default function SpraysAndAccessories({
  currency,
  totalProductsCount = 14,
  settings,
  onNavigate,
}) {
  const tiers =
    Array.isArray(settings?.wholesale_tiers) && settings.wholesale_tiers.length > 0
      ? settings.wholesale_tiers
      : WHOLESALE_TIERS;
  const wholesaleBrands =
    Array.isArray(settings?.wholesale_brands) && settings.wholesale_brands.length > 0
      ? settings.wholesale_brands
      : WHOLESALE_BRANDS;

  const [selectedTierIdx, setSelectedTierIdx] = useState(1);
  const selectedTier = tiers[selectedTierIdx] || tiers[0];
  const [selectedBrandFocus, setSelectedBrandFocus] = useState(wholesaleBrands[0]);

  const cleanCallPhone = String(settings?.whatsapp_number || BRAND.whatsappNumber || '233553241877').replace(/[^\d]/g, '');

  const handleWholesaleInquiry = async () => {
    const orderCode = generateOrderCode('WH');
    await logOrderToSupabase({
      orderCode,
      orderType: 'wholesale',
      deliveryZone: 'Wholesale Inquiry',
      deliveryNote: `${selectedTier.title} (${selectedTier.qty}) · Focus: ${selectedBrandFocus}`,
      items: [{ name: `${selectedTier.title} — ${selectedBrandFocus}`, qty: 1, priceGhs: 0 }],
      totalGhs: 0,
      currency,
    });
    const msg = `Hello Porshmens Perfume! Wholesale Inquiry Ref: *${orderCode}*\n• Tier: ${selectedTier.title} (${selectedTier.qty})\n• Focus: ${selectedBrandFocus}\nPlease share your latest wholesale price list!`;
    window.open(
      buildStoreWhatsAppUrl(msg, settings?.whatsapp_number),
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section
      id="sprays-jewelry"
      className="py-10 sm:py-16 md:py-22 bg-[#F6F6F7] text-[#1A1115] overflow-hidden border-b border-neutral-200"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 md:px-12">
        <ResellerBudgetBanner currency={currency} settings={settings} />

        <EditorialRise className="border border-neutral-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_14px_38px_rgba(26,17,21,0.06)]">
          {/* LEFT ARCHITECTURAL PANEL — Solid Rich Pink (#D81B60) + Crisp White Geometric Lines */}
          <div className="lg:col-span-5 relative bg-[#D81B60] text-white p-6 sm:p-10 md:p-12 flex flex-col justify-between gap-7 overflow-hidden">
            {/* Bespoke Cut-Crystal & Corner Geometric Artwork */}
            <CrystalFacetArt
              stroke="#FFFFFF"
              accent="#EF232A"
              opacity={0.26}
              className="absolute top-0 right-0 w-44 sm:w-60 h-44 sm:h-60"
            />
            <CornerLinesArt
              stroke="#FFFFFF"
              opacity={0.22}
              className="absolute bottom-0 left-0 w-32 sm:w-40 h-32 sm:h-40"
            />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-white/90">
                <Package className="w-3.5 h-3.5" />
                Wholesale &amp; Bulk Orders
              </div>
              <h3 className="font-royal text-2xl sm:text-4xl md:text-[40px] font-semibold text-white leading-[1.08]">
                Stock Your Shop With{' '}
                <span className="font-editorial italic font-normal text-white">
                  Original Scents
                </span>
              </h3>
              <p className="text-[13px] md:text-[14px] text-white/90 leading-relaxed max-w-md">
                Wholesale prices for perfume sellers, campus vendors, boutiques, salons &amp; event
                gifts nationwide across Ghana.
              </p>
            </div>

            <div className="relative z-10 space-y-2.5 pt-4 border-t border-white/25">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
                Pick Your Brands
              </p>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
                {wholesaleBrands.map((b) => {
                  const active = selectedBrandFocus === b;
                  return (
                    <button
                      key={b}
                      onClick={() => {
                        fragranceSound.playCrystalClink();
                        setSelectedBrandFocus(b);
                      }}
                      className={`flex-shrink-0 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#D81B60] border-white'
                          : 'border-white/45 bg-transparent text-white hover:bg-white/15'
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT ARCHITECTURAL PANEL — Pure White (#FFFFFF) + Numbered 01/02/03 Tiers */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-10 md:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-neutral-500">
                  Pick How Many Bottles
                </p>
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E83E8C]">
                  Mix Any Brands
                </span>
              </div>

              <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 lg:gap-3">
                {tiers.map((tier, idx) => {
                  const active = selectedTierIdx === idx;
                  const stepNum = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={tier.id || idx}
                      onClick={() => {
                        fragranceSound.playCrystalClink();
                        setSelectedTierIdx(idx);
                      }}
                      className={`text-left p-3 lg:p-5 border transition-all cursor-pointer ${
                        active
                          ? 'border-[#E83E8C] border-l-4 border-l-[#EF232A] bg-white'
                          : 'border-neutral-200 bg-[#F6F6F7] hover:bg-white hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1.5">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`text-[11px] font-bold tracking-[0.16em] ${
                              active ? 'text-[#EF232A]' : 'text-neutral-400'
                            }`}
                          >
                            {stepNum}
                          </span>
                          <span className="font-editorial text-[14px] lg:text-[22px] font-semibold text-[#1A1115] leading-tight">
                            {tier.title.split(' ')[0]}
                            <span className="hidden lg:inline">
                              {' '}
                              {tier.title.split(' ').slice(1).join(' ')}
                            </span>
                          </span>
                        </div>
                        <span
                          className={`text-[10px] lg:text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-0.5 w-fit ${
                            active
                              ? 'bg-[#EF232A] text-white'
                              : 'bg-white text-neutral-700 border border-neutral-200'
                          }`}
                        >
                          {tier.qty}
                        </span>
                      </div>
                      <p className="hidden lg:block text-[13px] text-neutral-600 mt-2 pl-7 leading-relaxed">
                        {tier.perks}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Tier Details Strip */}
              <p className="lg:hidden text-[12px] text-neutral-600 bg-[#F6F6F7] border-l-2 border-[#EF232A] px-3.5 py-2.5 leading-relaxed">
                <span className="text-[#D81B60] font-bold">{selectedTier.title}:</span>{' '}
                {selectedTier.perks}
              </p>
            </div>

            {/* Action Bar */}
            <div className="pt-5 border-t border-neutral-200 space-y-3">
              <p className="hidden sm:block text-xs text-neutral-600">
                Selected:{' '}
                <span className="text-[#D81B60] font-bold">
                  {selectedTier.title} · {selectedBrandFocus}
                </span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  onClick={handleWholesaleInquiry}
                  className="w-full whitespace-nowrap bg-[#EF232A] hover:bg-[#D61920] text-white px-5 py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat Portia on WhatsApp
                </button>
                <a
                  href={`tel:+${cleanCallPhone}`}
                  className="w-full whitespace-nowrap bg-white hover:bg-[#E83E8C] border-2 border-[#E83E8C] text-[#D81B60] hover:text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  Call Portia
                </a>
              </div>
              {onNavigate && totalProductsCount > 0 && (
                <button
                  onClick={() => onNavigate('/shop')}
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500 hover:text-[#D81B60] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Browse all {totalProductsCount} items</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </EditorialRise>
      </div>
    </section>
  );
}
