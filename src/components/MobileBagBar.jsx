import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { formatPrice } from '../data/catalog';

/**
 * Native Mobile App Sticky Bottom Bag Pill (< md)
 * Crisp White + Pink + Bright Red — glides up once a shopper adds 1+ item.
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
            className="w-full rounded-full bg-white border-2 border-[#E83E8C] text-[#1F1218] px-4 py-2.5 flex items-center justify-between shadow-[0_14px_36px_rgba(232,62,140,0.22)] cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#E83E8C] text-white flex items-center justify-center font-bold text-xs">
                {count}
              </span>
              <div className="text-left leading-tight">
                <p className="text-[10px] uppercase tracking-wider text-[#B81D65] font-bold">
                  Shopping Bag
                </p>
                <p className="text-sm font-bold text-[#1F1218]">{formatPrice(subtotalGhs, currency)}</p>
              </div>
            </div>

            <span className="rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1">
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
