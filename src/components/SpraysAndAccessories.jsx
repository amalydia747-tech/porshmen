import React from 'react';
import ResellerBudgetBanner from './ResellerBudgetBanner';

/**
 * 05 / UNIFIED WHOLESALE & START-YOUR-PERFUME-SHOP DESK
 * Single luxury photo-backed interactive budget + brand selector
 * routing all wholesale inquiries directly to WhatsApp or Call Portia.
 */
export default function SpraysAndAccessories({
  currency,
  totalProductsCount = 14,
  settings,
  onNavigate,
}) {
  return (
    <section
      id="sprays-jewelry"
      className="py-10 sm:py-16 md:py-20 bg-[#F6F6F7] text-[#1A1115] overflow-hidden border-b border-neutral-200"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 md:px-12">
        <ResellerBudgetBanner
          currency={currency}
          totalProductsCount={totalProductsCount}
          settings={settings}
          onNavigate={onNavigate}
        />
      </div>
    </section>
  );
}
