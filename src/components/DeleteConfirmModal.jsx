import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, RefreshCw, ShieldAlert } from 'lucide-react';

/**
 * Porshmens Luxury Brand-Matched Animated Delete Confirmation Modal
 * Replaces all browser window.confirm() dialogs across Light & Dark admin themes.
 */
export default function DeleteConfirmModal({
  open,
  busy = false,
  isLight = false,
  eyebrow = 'Confirm Permanent Delete',
  title = 'Delete this item?',
  highlight = '',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete Permanently',
  secondaryLabel = '',
  cancelLabel = 'Keep It',
  onConfirm,
  onSecondary,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => !busy && onClose?.()}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-5"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 30, scale: 0.93 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 22, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 410, damping: 29 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-3xl overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.55)] border ${
              isLight
                ? 'bg-white text-[#141414] border-rose-200/90'
                : 'bg-[#121012] text-[#F9F6F0] border-[#D4AF37]/30'
            }`}
          >
            {/* Animated Rose-Gold Top Shimmer Accent */}
            <div className="relative h-1.5 w-full bg-gradient-to-r from-[#9F1239] via-[#E11D48] to-[#D4AF37] overflow-hidden">
              <motion.div
                aria-hidden="true"
                initial={{ x: '-100%' }}
                animate={{ x: '220%' }}
                transition={{ repeat: Infinity, repeatDelay: 2.3, duration: 1.9, ease: 'easeInOut' }}
                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {/* Top Pulsing Icon + Eyebrow + Close */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`relative flex items-center justify-center w-12 h-12 rounded-2xl border shrink-0 ${
                      isLight
                        ? 'bg-rose-50 border-rose-200'
                        : 'bg-rose-950/50 border-rose-500/40'
                    }`}
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.32, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-2xl border-2 border-rose-500/50"
                    />
                    <motion.div
                      initial={{ rotate: -14, scale: 0.85 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.06 }}
                    >
                      <Trash2 className="w-5 h-5 text-rose-500" />
                    </motion.div>
                  </div>

                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500">
                      <ShieldAlert className="w-3 h-3" />
                      {eyebrow}
                    </span>
                    <h3 className="font-royal text-lg sm:text-xl font-bold leading-snug mt-0.5">
                      {title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onClose?.()}
                  aria-label="Close confirmation"
                  className={`p-1.5 rounded-full disabled:opacity-40 transition-colors cursor-pointer ${
                    isLight
                      ? 'text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100'
                      : 'text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Target Summary Pill */}
              {highlight && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 }}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold border break-words ${
                    isLight
                      ? 'bg-[#FDF8F4] border-[#D4AF37]/40 text-[#1A1115]'
                      : 'bg-white/5 border-[#D4AF37]/30 text-[#F6E2A5]'
                  }`}
                >
                  {highlight}
                </motion.div>
              )}

              {/* Warning Message */}
              <p
                className={`text-xs sm:text-[13px] leading-relaxed ${
                  isLight ? 'text-neutral-600' : 'text-white/75'
                }`}
              >
                {description}
              </p>

              {/* Action Buttons */}
              <div className="pt-1 flex flex-col gap-2">
                <motion.button
                  whileTap={{ scale: busy ? 1 : 0.98 }}
                  type="button"
                  disabled={busy}
                  onClick={() => onConfirm?.()}
                  className="w-full rounded-full py-3 px-5 bg-gradient-to-r from-[#9F1239] to-[#BE123C] hover:from-[#881337] hover:to-[#9F1239] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-rose-950/30"
                >
                  {busy ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>{busy ? 'Deleting...' : confirmLabel}</span>
                </motion.button>

                {secondaryLabel && onSecondary && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSecondary?.()}
                    className={`w-full rounded-full py-2.5 px-4 text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                      isLight
                        ? 'border-neutral-300 hover:border-[#1A1115] text-[#1A1115] hover:bg-neutral-50'
                        : 'border-[#D4AF37]/35 hover:border-[#D4AF37] text-[#F6E2A5] hover:bg-white/5'
                    }`}
                  >
                    {secondaryLabel}
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onClose?.()}
                  className={`w-full rounded-full py-2.5 px-4 text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer disabled:opacity-50 ${
                    isLight
                      ? 'border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                      : 'border-white/15 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {cancelLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
