import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 950);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={() => setVisible(false)}
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.58, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[140] bg-white flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#E83E8C] via-[#F472B6] to-[#EF232A]" />

          <motion.img
            src="/assets/brand/pp-crest-pink.svg"
            alt="Porshmens Perfume"
            initial={{ scale: 0.84, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-20 h-20 md:w-24 md:h-24 relative z-10"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-center relative z-10"
          >
            <p className="font-royal text-2xl md:text-3xl tracking-[0.24em] text-[#1F1218] font-bold">
              PORSHMENS
            </p>
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#E83E8C] mt-1 font-bold">
              Perfume &amp; Luxury Gifts
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
