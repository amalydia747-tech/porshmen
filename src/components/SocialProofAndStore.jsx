import React from 'react';
import { MapPin, Clock, ShieldCheck, Truck, Gift, ArrowUpRight, Star } from 'lucide-react';
import { BRAND, CLIENT_REVIEWS, buildWhatsAppUrl } from '../data/catalog';
import { MaskedHeading, DrawGoldRule, EditorialRise } from './ShowroomReveal';

/**
 * Compact 3-Col Trust Strip + 2-Col Native App Reviews Grid on Mobile + Kumasi Boutique Card
 */
export default function SocialProofAndStore({
  reviews = CLIENT_REVIEWS,
  settings,
  onOpenStoreInfo,
}) {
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
          <a
            href={settings?.linktree_url || BRAND.linktree}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-black/15 hover:border-[#D4AF37] px-4 py-2 text-[11.5px] font-semibold text-[#050505] inline-flex items-center gap-1.5 transition-colors self-start md:self-end"
          >
            TikTok Unboxings ({settings?.tiktok_handle || BRAND.tiktok})
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B24]" />
          </a>
        </div>
        <DrawGoldRule light />

        {/* 3-Column Compact Trust Strip on Mobile AND Desktop */}
        <div className="mt-6 md:mt-10 grid grid-cols-3 gap-2.5 sm:gap-6">
          {[
            {
              icon: ShieldCheck,
              short: '100% Original',
              title: '100% Original Sealed Bottles',
              desc: 'Direct Middle Eastern & niche houses (Lattafa, Afnan, Armaf). Inspect seals on every delivery.',
            },
            {
              icon: Truck,
              short: 'Fast Delivery',
              title: 'Same-Day Kumasi · Nationwide',
              desc: 'Express dispatch from Atonsu across Kumasi in hours, plus safe parcel delivery nationwide.',
            },
            {
              icon: Gift,
              short: 'Gift Wrapping',
              title: 'Signature Birthday Packaging',
              desc: 'Every surprise box leaves neatly arranged with velvet, satin ribbon & your message card.',
            },
          ].map((pillar, idx) => {
            const Icon = pillar.icon;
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
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="w-3 h-3 fill-current" />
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
              href={buildWhatsAppUrl(
                'Hello Porshmens Perfume! I would like scent recommendations or directions to your Atonsu, Kumasi shop.'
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
    </section>
  );
}
