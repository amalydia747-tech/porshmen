import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';

const PHRASES = [
  'PORSHMENS PERFUME',
  '100% ORIGINAL SEALED',
  'LATTAFA · AFNAN · ARMAF',
  'BIRTHDAY SURPRISE BOXES',
  'RETAIL & WHOLESALE',
  'ESERESO-ATONSU · KUMASI',
  'NATIONWIDE DELIVERY',
];

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export default function KineticScentRibbon() {
  const [hovered, setHovered] = useState(false);
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 4.2], { clamp: false });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    if (hovered) return;
    let moveBy = directionRef.current * -1.25 * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionRef.current = -1;
    else if (vf > 0) directionRef.current = 1;
    moveBy += directionRef.current * moveBy * Math.min(3.2, Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  return (
    <div
      aria-hidden="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="w-full bg-[#E83E8C] text-white border-y border-[#D12A76] py-3 overflow-hidden select-none"
    >
      <motion.div style={{ x }} className="flex whitespace-nowrap will-change-transform">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center flex-shrink-0">
            {PHRASES.map((phrase) => (
              <span key={`${dup}-${phrase}`} className="inline-flex items-center">
                <span className="font-royal text-[11px] sm:text-[12px] font-bold tracking-[0.28em] px-6 sm:px-9">
                  {phrase}
                </span>
                <span className="w-1.5 h-1.5 rotate-45 bg-white inline-block flex-shrink-0" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
