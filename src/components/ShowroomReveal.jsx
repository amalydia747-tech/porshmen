import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-[62px] md:top-[68px] left-0 right-0 h-[2px] origin-left z-50 pointer-events-none bg-gradient-to-r from-[#B88B24] via-[#F2D98D] to-[#D4AF37]"
    />
  );
}

export function MaskedHeading({ children, className = '', delay = 0 }) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '108%', opacity: 0.01 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.78, delay, ease: LUXURY_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function DrawGoldRule({ className = '', light = false, delay = 0.08 }) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, delay, ease: LUXURY_EASE }}
      className={`origin-left h-[1px] w-full ${
        light
          ? 'bg-gradient-to-r from-[#D4AF37]/70 via-black/10 to-transparent'
          : 'bg-gradient-to-r from-[#D4AF37]/65 via-white/10 to-transparent'
      } ${className}`}
    />
  );
}

export function EditorialRise({ children, className = '', delay = 0, y = 26 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
