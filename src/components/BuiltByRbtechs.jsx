import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Mail, MessageCircle, Phone, Sparkles, X } from 'lucide-react';

const RBTECHS = {
  name: 'RBTECHS',
  tagline: 'Custom Online Stores, Websites & Business Web Apps',
  phoneDisplay: '024 525 9221',
  phoneTel: '+233245259221',
  whatsappDigits: '233245259221',
  email: 'josephmarfo1998@gmail.com',
};

export default function BuiltByRbtechs({
  siteName = 'Porshmens Perfume',
  siteDomain = 'porshmensperfume.com',
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const waUrl = `https://wa.me/${RBTECHS.whatsappDigits}?text=${encodeURIComponent(
    `Hello ${RBTECHS.name}! I saw the online store you built for ${siteName} (${siteDomain}) and I'm interested in getting a website built for my business.`
  )}`;

  const mailUrl = `mailto:${RBTECHS.email}?subject=${encodeURIComponent(
    `Website Inquiry — Seen on ${siteName}`
  )}&body=${encodeURIComponent(
    `Hello RBTECHS,\n\nI saw the website you built for ${siteName} (${siteDomain}) and would like to discuss a website for my business.\n`
  )}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-[11px] font-semibold text-white/95 hover:text-[#FFE5F1] transition-all cursor-pointer"
        aria-label="Built by RBTECHS — Contact web developer"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#FFE5F1] animate-pulse" />
        <span>
          Built by <strong className="tracking-wider font-extrabold">RBTECHS</strong>
        </span>
        <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3 sm:p-5 text-left"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 26, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl bg-[#141013] text-white border border-[#D4AF37]/35 shadow-[0_28px_70px_rgba(0,0,0,0.6)] overflow-hidden"
            >
              <div className="relative h-1.5 w-full bg-gradient-to-r from-[#D81B60] via-[#D4AF37] to-[#10B981] overflow-hidden">
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-100%' }}
                  animate={{ x: '220%' }}
                  transition={{ repeat: Infinity, repeatDelay: 2.5, duration: 1.9, ease: 'easeInOut' }}
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F6E2A5]">
                      <Sparkles className="w-3 h-3" />
                      Web Studio · Ghana
                    </span>
                    <h3 className="font-royal text-2xl font-bold tracking-wider text-white mt-0.5">
                      {RBTECHS.name}
                    </h3>
                    <p className="text-xs text-white/70 mt-0.5">{RBTECHS.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close RBTECHS card"
                    className="p-1.5 rounded-full text-white/55 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl p-3.5 bg-white/5 border border-[#D4AF37]/30 text-xs text-white/85 leading-relaxed">
                  Want a luxury online store with Paystack MoMo, WhatsApp checkout &amp; Owner Admin like{' '}
                  <strong className="text-[#F6E2A5]">{siteName}</strong>? Let&apos;s build yours.
                </div>

                <div className="space-y-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full rounded-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp RBTECHS</span>
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${RBTECHS.phoneTel}`}
                      className="rounded-full py-2.5 px-3 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#F6E2A5]" />
                      <span>Call Now</span>
                    </a>
                    <a
                      href={mailUrl}
                      className="rounded-full py-2.5 px-3 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#FF8DC2]" />
                      <span>Email Us</span>
                    </a>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-[11px] text-white/60 flex flex-wrap items-center justify-between gap-1">
                  <span>{RBTECHS.phoneDisplay}</span>
                  <span className="truncate">{RBTECHS.email}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
