import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ShoppingBag } from 'lucide-react';
import { ALL_SHOPPABLE_ITEMS, formatPrice, buildWhatsAppUrl } from '../data/catalog';
import { LUXURY_EASE } from './ShowroomReveal';

const CATEGORIES = ['All', 'Perfume', 'Gift Set', 'Body Spray & Duo', 'Necklaces', 'Bracelets', 'Anklets'];

export default function CatalogSearchModal({ open, onClose, currency, liveStore, onAddToBag }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const allItems = useMemo(() => {
    if (!liveStore) return ALL_SHOPPABLE_ITEMS;
    return [
      ...(liveStore.perfumes || []).map((p) => ({
        ...p,
        kind: 'Perfume',
        primaryImage: p.images?.flacon || p.image,
      })),
      ...(liveStore.sprays || []).map((s) => ({
        ...s,
        kind: 'Body Spray & Duo',
        primaryImage: s.images?.flacon || s.image,
      })),
      ...(liveStore.giftsets || []).map((g) => ({
        ...g,
        kind: 'Gift Set',
        primaryImage: g.images?.studio || g.images?.flacon || g.image,
      })),
      ...(liveStore.accessories || []).map((a) => ({
        ...a,
        kind: a.house || a.category || 'Accessories',
        primaryImage: a.image || a.images?.flacon,
      })),
    ];
  }, [liveStore]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (category !== 'All' && item.kind !== category) return false;
      if (!q) return true;
      const hay = `${item.name} ${item.house || ''} ${item.kind} ${item.tagline || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allItems, query, category]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-[105] bg-black/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[88svh] rounded-3xl bg-[#0B0B0D] border border-[#D4AF37]/30 text-white flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center gap-3">
              <Search className="w-5 h-5 text-[#D4AF37] flex-shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Khamrah, Supremacy, Club de Nuit, Giftset, Bracelet..."
                className="flex-1 bg-transparent text-base sm:text-lg text-white placeholder:text-white/35 focus:outline-none"
              />
              <button
                onClick={onClose}
                aria-label="Close catalog search"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 sm:px-6 py-3.5 border-b border-white/10 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-gold-gradient text-[#050505] border-transparent'
                      : 'border-white/15 text-white/70 hover:border-[#D4AF37]/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-4 hover:border-[#D4AF37]/50 transition-colors"
                >
                  <div className="h-32 sm:h-44 flex items-center justify-center p-1 sm:p-2">
                    <img
                      src={item.primaryImage}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                  <div className="space-y-1.5 sm:space-y-2 border-t border-white/10 pt-2.5 sm:pt-3">
                    <div className="flex items-center justify-between text-[9.5px] sm:text-[10.5px] font-semibold">
                      <span className="text-[#D4AF37] truncate">{item.house || item.kind}</span>
                      <span className="hidden sm:inline text-white/50">{item.inStock ? 'In Stock' : 'Restocking'}</span>
                    </div>
                    <h4 className="font-editorial text-[15px] sm:text-xl text-white leading-tight line-clamp-1">{item.name}</h4>
                    <div className="flex items-center justify-between pt-0.5 sm:pt-1">
                      <span className="text-xs sm:text-sm font-bold text-[#F6E2A5]">
                        {formatPrice(item.priceGhs, currency)}
                      </span>
                      {item.inStock ? (
                        <button
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            onAddToBag(
                              {
                                id: item.id,
                                name: item.name,
                                priceGhs: item.priceGhs,
                                image: item.primaryImage,
                                subtitle: item.concentration || item.kind,
                              },
                              rect
                            );
                          }}
                          className="rounded-full bg-gold-gradient text-[#050505] px-3.5 py-1.5 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          Add
                        </button>
                      ) : (
                        <a
                          href={buildWhatsAppUrl(
                            `Hello Porshmens Perfume! Please reserve ${item.name} for me when restocked.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-white/25 px-3.5 py-1.5 text-[11px] font-semibold hover:border-[#D4AF37]"
                        >
                          Reserve
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="col-span-full text-center py-12 text-white/55 text-sm">
                  No matching scents found. Try searching “Khamrah”, “Supremacy”, or “Giftset”.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
