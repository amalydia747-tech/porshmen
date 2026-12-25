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
          className="fixed inset-0 z-[105] bg-[#1F1218]/60  flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white border-2 border-neutral-200 border-t-4 border-t-[#E83E8C] text-[#1F1218] p-6 sm:p-8 space-y-6 max-h-[90svh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E83E8C]">
                  Shop Guide
                </p>
                <h2 className="font-royal text-2xl sm:text-3xl font-semibold text-[#1F1218] mt-0.5">
                  Original Scents, Delivery &amp; Payment
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full border border-neutral-200 bg-neutral-50 text-[#B81D65] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-[13.5px] text-[#64505A]">
              <div className="flex gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#E83E8C] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F1218]">
                    100% Original Sealed Bottles
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Every bottle is original and sealed from Lattafa, Afnan, Armaf, and other
                    trusted brands. Check the sealed box freely when picking up or on delivery.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <Truck className="w-5 h-5 text-[#EF232A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F1218]">
                    Kumasi &amp; Nationwide Delivery
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {settings?.delivery_note ||
                      'Esereso-Atonsu, Kumasi shop pickup is FREE. Same-day rider delivery across Kumasi & next-day bubble-wrapped parcel delivery nationwide across Ghana (delivery fare paid directly to rider/station).'}
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <CreditCard className="w-5 h-5 text-[#E83E8C] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F1218]">Payment Options</p>
                  <p className="mt-1 leading-relaxed">
                    MTN Mobile Money, Telecel Cash, AirtelTigo Money, Visa/Mastercard via Paystack, and Cash on Delivery within Kumasi.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5">
                <MapPin className="w-5 h-5 text-[#EF232A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1F1218]">Shop Pickup</p>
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
              className="block w-full rounded-full text-center bg-[#EF232A] hover:bg-[#D61920] text-white py-3.5 text-[13px] font-bold shadow-[0_8px_22px_rgba(239,35,42,0.24)] transition-colors"
            >
              Message Us on WhatsApp →
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
