import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { formatPrice } from '../data/catalog';

/**
 * Native Mobile App Sticky Bottom Bag Pill (< md)
 * Glides up cleanly once a shopper adds 1+ item so checkout is always 1 thumb-tap away.
 */
export default function MobileBagBar({ count, subtotalGhs, currency, hidden, onOpenBag }) {
  return (
    <AnimatePresence>
      {count > 0 && !hidden && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="fixed bottom-3.5 inset-x-3.5 z-40 md:hidden"
        >
          <button
            onClick={onOpenBag}
            className="w-full rounded-full bg-[#050505]/95 backdrop-blur-xl border border-[#D4AF37]/55 text-white px-4 py-3 flex items-center justify-between shadow-[0_16px_44px_rgba(0,0,0,0.65)] cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-gold-gradient text-[#050505] flex items-center justify-center font-bold text-xs">
                {count}
              </span>
              <div className="text-left leading-tight">
                <p className="text-[10px] uppercase tracking-wider text-[#F6E2A5] font-semibold">
                  Luxury Bag
                </p>
                <p className="text-sm font-bold text-white">{formatPrice(subtotalGhs, currency)}</p>
              </div>
            </div>

            <span className="rounded-full bg-gold-gradient text-[#050505] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" />
              Checkout
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
