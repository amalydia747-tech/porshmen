import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getThemeCrestSrc, isMuiTheme } from '../utils/storeThemes';

export default function Preloader({ storeTheme = 'obsidian-gold' }) {
  const [visible, setVisible] = useState(true);
  const muiMode = isMuiTheme(storeTheme);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={() => setVisible(false)}
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.68, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[140] bg-[#050505] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden"
        >
          {!muiMode && (
            <motion.div
              initial={{ scale: 0.45, opacity: 0 }}
              animate={{ scale: [0.45, 1.35, 1.65], opacity: [0, 0.36, 0.16] }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
              className="absolute w-[380px] h-[380px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.55)_0%,rgba(212,175,55,0)_70%)] pointer-events-none"
            />
          )}

          <motion.img
            src={getThemeCrestSrc(storeTheme, false)}
            alt="Porshmens Perfume"
            initial={{ scale: 0.84, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className={`w-20 h-20 md:w-24 md:h-24 relative z-10 ${
              muiMode ? '' : 'drop-shadow-[0_0_24px_rgba(212,175,55,0.35)]'
            }`}
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-center relative z-10"
          >
            <p className="font-royal text-2xl md:text-3xl tracking-[0.26em] text-gold-gradient font-semibold">
              PORSHMENS
            </p>
            <p className="text-[11px] uppercase tracking-[0.34em] text-white/60 mt-1.5 font-medium">
              Perfume &amp; Luxury Gifts
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
