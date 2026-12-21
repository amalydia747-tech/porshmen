import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Truck, CreditCard, MapPin } from 'lucide-react';
import { BRAND } from '../data/catalog';
import { buildStoreWhatsAppUrl } from '../lib/storeSync';
import { LUXURY_EASE } from './ShowroomReveal';

export default function StoreInfoModal({ open, onClose, settings }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-[105] bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-[#0B0B0D] border border-[#D4AF37]/35 text-white p-6 sm:p-8 space-y-6 max-h-[90svh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Concierge Guide
                </p>
                <h2 className="font-royal text-2xl sm:text-3xl text-white mt-0.5">
                  Authenticity, Delivery &amp; Payment
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-[13.5px] text-white/75">
              <div className="flex gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">
                    100% Sealed Authenticity
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Every bottle is sourced original &amp; sealed from Lattafa, Afnan, Armaf, and
                    trusted fragrance houses. Inspect box seals and flacons freely upon pickup or delivery.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <Truck className="w-5 h-5 text-[#D4AF37] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">
                    Kumasi &amp; Nationwide Delivery
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {settings?.delivery_note ||
                      'Same-day rider dispatch across Kumasi (Atonsu, Adum, KNUST, Santasi, Ahodwo & environs). Next-day bubble-wrapped parcel delivery nationwide across Ghana.'}
                    {' '}Typical rates: Kumasi ~GHS {settings?.delivery_kumasi_ghs ?? 30} · Nationwide ~GHS {settings?.delivery_nationwide_ghs ?? 50} · Atonsu Pickup Free.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <CreditCard className="w-5 h-5 text-[#D4AF37] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">Payment Options</p>
                  <p className="mt-1 leading-relaxed">
                    MTN Mobile Money, Telecel Cash, Bank Transfer, and Cash on Delivery within Kumasi.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <MapPin className="w-5 h-5 text-[#D4AF37] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white">Boutique Pickup</p>
                  <p className="mt-1 leading-relaxed">
                    {settings?.store_location || BRAND.location} · {settings?.store_hours || BRAND.hours} · Call/WhatsApp +{settings?.whatsapp_number || BRAND.whatsappNumber}
                  </p>
                </div>
              </div>
            </div>

            <a
              href={buildStoreWhatsAppUrl(
                'Hello Porshmens Perfume! I have a question about delivery/orders.',
                settings?.whatsapp_number
              )}
              target="_blank"
              rel="noreferrer"
              className="block w-full rounded-full text-center bg-gold-gradient text-[#050505] py-3.5 text-[13px] font-semibold"
            >
              Message Us on WhatsApp →
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
