import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';
import { BRAND } from '../data/catalog';

const PHRASES = [
  'PORSHMENS PERFUME',
  '100% ORIGINAL SEALED',
  'LATTAFA · AFNAN · ARMAF',
  'LUXURY GIFT BOXES',
  'RETAIL & WHOLESALE',
  'ATONSU · KUMASI',
  'NATIONWIDE DELIVERY',
];

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export default function KineticScentRibbon() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 4.2], { clamp: false });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionRef.current * -1.3 * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionRef.current = -1;
    else if (vf > 0) directionRef.current = 1;
    moveBy += directionRef.current * moveBy * Math.min(3.4, Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  return (
    <div
      aria-hidden="true"
      className="w-full bg-[#050505] text-[#F2D98D] border-y border-[#D4AF37]/30 py-4 overflow-hidden select-none"
    >
      <motion.div style={{ x }} className="flex whitespace-nowrap will-change-transform">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center flex-shrink-0">
            {PHRASES.map((phrase) => (
              <span key={`${dup}-${phrase}`} className="inline-flex items-center">
                <span className="font-royal text-[12px] sm:text-[13px] tracking-[0.28em] px-6 sm:px-9">
                  {phrase}
                </span>
                <img src={BRAND.assets.ribbonDiamondSvg} alt="" className="w-3.5 h-3.5 opacity-90" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
