import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '../data/catalog';
import { fragranceSound } from '../utils/soundEngine';

export default function MistBagDropOverlay({ dropEvent, onFinish }) {
  const [caught, setCaught] = useState(false);

  useEffect(() => {
    if (!dropEvent) return;
    setCaught(false);
    fragranceSound.playAtomizerMist();

    const catchTimer = setTimeout(() => {
      setCaught(true);
      fragranceSound.playVelvetCatch();
    }, 540);
    const doneTimer = setTimeout(() => {
      onFinish?.();
    }, 1420);

    return () => {
      clearTimeout(catchTimer);
      clearTimeout(doneTimer);
    };
  }, [dropEvent, onFinish]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const bagWidth = vw < 640 ? 205 : 255;
  const bagHeight = Math.round(bagWidth * (920 / 535));
  const bagBottom = 16;
  const bagCenterX = vw / 2;
  const bagMouthY = vh - bagBottom - bagHeight * 0.72;
  const bagDeepInsideY = vh - bagBottom - bagHeight * 0.42;

  const startX = dropEvent?.startRect
    ? dropEvent.startRect.left + dropEvent.startRect.width / 2
    : vw * 0.5;
  const startY = dropEvent?.startRect
    ? dropEvent.startRect.top + dropEvent.startRect.height / 2
    : vh * 0.4;
  const startSize = dropEvent?.startRect
    ? Math.min(200, Math.max(105, dropEvent.startRect.width * 0.85))
    : 145;

  return (
    <AnimatePresence>
      {dropEvent && (
        <div
          key={dropEvent.id}
          className="fixed inset-0 z-[95] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          {/* Golden Atomizer Mist Burst */}
          <motion.div
            initial={{ opacity: 0.9, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.35 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: startX - 90, top: startY - 90, width: 180, height: 180 }}
            className="fixed rounded-full bg-[radial-gradient(circle,rgba(246,226,165,0.75)_0%,rgba(212,175,55,0.28)_42%,rgba(212,175,55,0)_74%)]"
          />

          {/* LAYER 1 (BACK): Handles + Open Dark Interior */}
          <motion.div
            initial={{ y: bagHeight + 60, opacity: 0, scale: 0.92 }}
            animate={
              caught
                ? { y: [0, 10, -2, 0], scaleX: [1, 1.045, 0.985, 1], scaleY: [1, 0.945, 1.02, 1], opacity: 1 }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: bagHeight + 80, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.42, ease: 'easeOut' } : { type: 'spring', stiffness: 320, damping: 24 }
            }
            style={{ width: bagWidth, height: bagHeight, bottom: bagBottom, left: '50%', marginLeft: -bagWidth / 2, zIndex: 1 }}
            className="fixed"
          >
            <img
              src={BRAND.assets.bagBack}
              alt=""
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.7)]"
            />
          </motion.div>

          {/* LAYER 2 (MIDDLE): Flying Bottle / Gift */}
          <motion.div
            initial={{ x: startX - startSize / 2, y: startY - startSize / 2, width: startSize, height: startSize, scale: 1, rotate: -5, opacity: 1 }}
            animate={{
              x: [startX - startSize / 2, (startX + bagCenterX) / 2 - startSize / 2, bagCenterX - startSize / 2, bagCenterX - startSize / 2],
              y: [startY - startSize / 2, Math.min(startY, bagMouthY) - 105, bagMouthY - startSize * 0.42, bagDeepInsideY - startSize * 0.25],
              scale: [1, 0.92, 0.64, 0.48],
              rotate: [-5, 7, -2, 0],
              opacity: [1, 1, 1, 0],
            }}
            transition={{ duration: 0.68, times: [0, 0.34, 0.72, 1], ease: [0.22, 0.85, 0.36, 1] }}
            className="fixed top-0 left-0 flex items-center justify-center"
            style={{ zIndex: 2 }}
          >
            <img src={dropEvent.image} alt="" className="w-full h-full object-contain drop-shadow-[0_14px_24px_rgba(212,175,55,0.35)]" />
          </motion.div>

          {/* LAYER 3 (FRONT): Obsidian Front Face with Gold PP Crest */}
          <motion.div
            initial={{ y: bagHeight + 60, opacity: 0, scale: 0.92 }}
            animate={
              caught
                ? { y: [0, 10, -2, 0], scaleX: [1, 1.045, 0.985, 1], scaleY: [1, 0.945, 1.02, 1], opacity: 1 }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: bagHeight + 80, opacity: 0, transition: { duration: 0.38, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.42, ease: 'easeOut' } : { type: 'spring', stiffness: 320, damping: 24 }
            }
            style={{ width: bagWidth, height: bagHeight, bottom: bagBottom, left: '50%', marginLeft: -bagWidth / 2, zIndex: 3 }}
            className="fixed"
          >
            <img src={BRAND.assets.bagFront} alt="" className="absolute inset-0 w-full h-full object-contain" />

            <AnimatePresence>
              {caught && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: -16 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-gradient text-[#050505] px-4 py-1.5 text-[11px] font-semibold tracking-wide shadow-2xl"
                >
                  ✓ {dropEvent.label || 'Added to Bag'}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
