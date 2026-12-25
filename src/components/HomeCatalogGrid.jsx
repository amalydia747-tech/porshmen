import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { formatPrice } from '../data/catalog';
import { DEFAULT_CATEGORIES } from '../lib/storeSync';
import { MaskedHeading, DrawGoldRule, LUXURY_EASE } from './ShowroomReveal';

const GENDER_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'her', label: 'For Her' },
  { id: 'him', label: 'For Him' },
  { id: 'unisex', label: 'Unisex' },
];

function getItemMetaLine(item) {
  const notes = [
    ...(item.notes?.top || []).slice(0, 1),
    ...(item.notes?.heart || []).slice(0, 1),
    ...(item.notes?.base || []).slice(0, 1),
  ].filter(Boolean);
  if (notes.length > 0) return notes.join(' · ');
  return item.tagline || item.concentration || item.subCategory || '100% Original';
}

export default function HomeCatalogGrid({
  allProducts = [],
  categories = DEFAULT_CATEGORIES,
  currency = 'GHS',
  onAddToBag,
  onNavigate,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeGender, setActiveGender] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(12);
  const imgRefs = useRef({});

  const catList = useMemo(
    () => (Array.isArray(categories) && categories.length > 0 ? categories : DEFAULT_CATEGORIES),
    [categories]
  );

  const categoryCounts = useMemo(() => {
    const map = { all: allProducts.length };
    allProducts.forEach((p) => {
      const k = p.category || 'perfume';
      map[k] = (map[k] || 0) + 1;
    });
    return map;
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (activeGender !== 'all') {
        if (activeGender === 'him' && p.genderFilter !== 'him' && p.genderFilter !== 'unisex') return false;
        if (activeGender === 'her' && p.genderFilter !== 'her' && p.genderFilter !== 'unisex') return false;
        if (activeGender === 'unisex' && p.genderFilter !== 'unisex') return false;
      }
      if (!q) return true;
      const hay = `${p.name || ''} ${p.house || ''} ${p.category || ''} ${p.subCategory || ''} ${p.tagline || ''} ${(p.notes?.top || []).join(' ')} ${(p.notes?.base || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allProducts, activeCategory, activeGender, searchQuery]);

  const shownProducts = filteredProducts.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredProducts.length - shownProducts.length);

  const handleQuickAdd = (e, item) => {
    e.stopPropagation();
    const img = item.primaryImage || item.images?.flacon || item.images?.studio || item.image || '';
    const rect = imgRefs.current[item.id]?.getBoundingClientRect() || e.currentTarget.getBoundingClientRect();
    onAddToBag(
      {
        id: item.id,
        name: item.house ? `${item.name} (${item.house})` : item.name,
        priceGhs: item.priceGhs,
        image: img,
        subtitle: item.concentration || item.subCategory || item.kind || 'Original',
      },
      rect
    );
  };

  return (
    <section id="catalog" className="bg-white text-[#1A1115] py-10 sm:py-16 md:py-22 border-b border-neutral-200">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 md:px-12">
        {/* Section Header + Minimalist Search Line */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#E83E8C] mb-1.5">
              Shop Online
            </p>
            <MaskedHeading className="font-royal text-2xl sm:text-4xl md:text-[48px] font-semibold leading-[1.06] text-[#1A1115]">
              Shop All <span className="font-editorial italic text-[#E83E8C] font-normal">Perfumes &amp; Gifts</span>
            </MaskedHeading>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-80 border-b border-neutral-300 focus-within:border-[#E83E8C] transition-colors">
              <Search className="w-4 h-4 text-neutral-400 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Search perfume, spray, jewelry..."
                className="w-full bg-transparent pl-7 pr-7 py-2 text-xs sm:text-[13px] text-[#1A1115] placeholder:text-neutral-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#EF232A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="hidden sm:inline-flex items-center gap-1.5 border border-[#1A1115] hover:border-[#E83E8C] hover:text-[#E83E8C] px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-bold text-[#1A1115] whitespace-nowrap cursor-pointer transition-colors"
              >
                See All
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        <DrawGoldRule />

        {/* Editorial Underlined Category Tabs + Crisp Gender Filter */}
        <div className="mt-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-neutral-200 pb-3 xl:pb-0">
          <div className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0 flex-1">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setVisibleCount(12);
              }}
              className={`relative flex-shrink-0 whitespace-nowrap pb-3 text-[11.5px] sm:text-[12px] uppercase tracking-[0.14em] font-bold transition-colors cursor-pointer ${
                activeCategory === 'all' ? 'text-[#1A1115]' : 'text-neutral-400 hover:text-[#1A1115]'
              }`}
            >
              All ({allProducts.length})
              {activeCategory === 'all' && (
                <motion.span
                  layoutId="catalog-cat-underline"
                  className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] bg-[#E83E8C]"
                />
              )}
            </button>

            {catList.map((cat) => {
              const active = activeCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.slug);
                    setVisibleCount(12);
                  }}
                  className={`relative flex-shrink-0 whitespace-nowrap pb-3 text-[11.5px] sm:text-[12px] uppercase tracking-[0.14em] font-bold transition-colors cursor-pointer ${
                    active ? 'text-[#1A1115]' : 'text-neutral-400 hover:text-[#1A1115]'
                  }`}
                >
                  {cat.name} ({categoryCounts[cat.slug] || 0})
                  {active && (
                    <motion.span
                      layoutId="catalog-cat-underline"
                      className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] bg-[#E83E8C]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0 xl:pb-2.5 xl:pl-4 xl:border-l xl:border-neutral-200 overflow-x-auto no-scrollbar">
            {GENDER_FILTERS.map((g) => {
              const active = activeGender === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setActiveGender(g.id);
                    setVisibleCount(12);
                  }}
                  className={`flex-shrink-0 whitespace-nowrap px-3.5 py-1.5 text-[10.5px] uppercase tracking-wider font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EF232A] text-white border-[#EF232A]'
                      : 'bg-white text-neutral-600 border-neutral-200 hover:border-[#E83E8C]'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Col Mobile / 4-Col Desktop Sharp Editorial Product Grid */}
        {shownProducts.length === 0 ? (
          <div className="mt-8 border border-neutral-200 bg-neutral-50 p-10 text-center space-y-3">
            <h3 className="font-royal text-xl font-semibold text-[#1A1115]">No matching products found</h3>
            <p className="text-xs sm:text-sm text-neutral-500">
              Try clearing your filter or searching another scent name.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveGender('all');
                setSearchQuery('');
              }}
              className="bg-[#EF232A] text-white px-5 py-2.5 text-xs uppercase tracking-wider font-bold cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {shownProducts.map((item, idx) => {
              const primaryImg =
                item.primaryImage || item.images?.flacon || item.images?.studio || item.image || '';
              const secondaryImg =
                item.images?.boxed && item.images.boxed !== primaryImg ? item.images.boxed : null;
              const outOfStock = item.inStock === false;
              const saveAmt =
                item.compareAtGhs && item.compareAtGhs > item.priceGhs
                  ? item.compareAtGhs - item.priceGhs
                  : 0;
              const slug = item.slug || item.id;
              const metaLine = getItemMetaLine(item);

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.45, delay: Math.min(idx % 4, 3) * 0.05, ease: LUXURY_EASE }}
                  onClick={() => onNavigate?.(`/product/${encodeURIComponent(slug)}`)}
                  className="group border border-neutral-200 hover:border-[#E83E8C] bg-white transition-colors duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
                >
                  {/* Clean Studio Square with Smooth Bottle ↔ Real Box Cross-Fade */}
                  <div className="relative aspect-[4/4.3] bg-[#F6F6F7] p-3.5 sm:p-5 flex items-center justify-center overflow-hidden">
                    <img
                      ref={(el) => {
                        if (el) imgRefs.current[item.id] = el;
                      }}
                      src={primaryImg}
                      alt={item.name}
                      loading="lazy"
                      className={`max-h-[84%] max-w-[84%] object-contain transition-all duration-500 ${
                        outOfStock
                          ? 'opacity-45 grayscale'
                          : secondaryImg
                            ? 'group-hover:opacity-0 group-hover:scale-95'
                            : 'group-hover:scale-105'
                      }`}
                    />
                    {secondaryImg && !outOfStock && (
                      <img
                        src={secondaryImg}
                        alt={`${item.name} authentic sealed box`}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
                      />
                    )}

                    {/* Minimal Corner Status Tag */}
                    <div className="absolute top-2.5 left-2.5 z-10">
                      {outOfStock ? (
                        <span className="bg-[#1A1115] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                          Sold Out
                        </span>
                      ) : saveAmt > 0 ? (
                        <span className="bg-[#EF232A] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                          Save GHS {saveAmt}
                        </span>
                      ) : item.badge ? (
                        <span className="bg-[#E83E8C] text-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                          {item.badge}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Editorial Card Body */}
                  <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5 bg-white border-t border-neutral-100">
                    <div>
                      <p className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E83E8C] truncate">
                        {item.house || item.subCategory || item.kind || 'Porshmens'}
                      </p>
                      <h3 className="font-editorial text-[15px] sm:text-[18px] text-[#1A1115] group-hover:text-[#E83E8C] transition-colors leading-snug line-clamp-1 mt-0.5">
                        {item.name}
                      </h3>
                      <p className="text-[10.5px] sm:text-[11.5px] text-neutral-500 line-clamp-1 mt-0.5">
                        {metaLine}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13.5px] sm:text-[15px] font-extrabold text-[#1A1115] leading-none">
                          {formatPrice(item.priceGhs, currency)}
                        </p>
                        {saveAmt > 0 && (
                          <p className="text-[10px] text-neutral-400 line-through mt-0.5">
                            {formatPrice(item.compareAtGhs, currency)}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={(e) => handleQuickAdd(e, item)}
                        className={`px-3 sm:px-3.5 py-1.5 text-[10.5px] sm:text-[11px] uppercase tracking-wider font-bold inline-flex items-center gap-1 transition-colors cursor-pointer flex-shrink-0 ${
                          outOfStock
                            ? 'bg-neutral-200 text-neutral-500 cursor-not-allowed'
                            : 'bg-[#EF232A] hover:bg-[#D61920] text-white'
                        }`}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Load More / Full Shop Editorial Action Bar */}
        <div className="mt-9 sm:mt-11 flex flex-wrap items-center justify-center gap-3">
          {remainingCount > 0 && (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 12)}
              className="bg-[#EF232A] hover:bg-[#D61920] text-white px-8 py-3.5 text-xs uppercase tracking-[0.16em] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>See More ({remainingCount} more)</span>
            </button>
          )}
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="bg-white hover:bg-[#E83E8C] border-2 border-[#E83E8C] text-[#E83E8C] hover:text-white px-7 py-3 text-xs uppercase tracking-[0.16em] font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <span>Open Full Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
