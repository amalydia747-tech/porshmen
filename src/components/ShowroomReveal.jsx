import React, { useRef } from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';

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
      className="fixed top-[62px] md:top-[68px] left-0 right-0 h-[3px] origin-left z-50 pointer-events-none bg-gradient-to-r from-[#E83E8C] via-[#F472B6] to-[#EF232A]"
    />
  );
}

/**
 * Bulletproof Masked Heading Reveal:
 * Observes the stationary outer wrapper (not the shifted inner text) so overflow-hidden
 * NEVER prevents IntersectionObserver from firing on any browser or scroll speed.
 */
export function MaskedHeading({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });

  return (
    <div ref={ref} className="overflow-hidden py-0.5">
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={inView ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: 0.65, delay, ease: LUXURY_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function DrawGoldRule({ className = '', delay = 0.06 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });

  return (
    <div ref={ref} className="w-full">
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.78, delay, ease: LUXURY_EASE }}
        className={`origin-left h-[2px] w-full bg-gradient-to-r from-[#E83E8C] via-[#F7C6DB] to-transparent ${className}`}
      />
    </div>
  );
}

export function EditorialRise({ children, className = '', delay = 0, y = 20 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.58, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
