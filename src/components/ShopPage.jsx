import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Search,
  ShoppingBag,
  Plus,
  SlidersHorizontal,
  Flame,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import { DEFAULT_CATEGORIES } from '../lib/storeSync';
import { MaskedHeading, LUXURY_EASE } from './ShowroomReveal';

const GENDER_OPTIONS = [
  { id: 'all', label: 'All Genders' },
  { id: 'him', label: 'For Him' },
  { id: 'her', label: 'For Her' },
  { id: 'unisex', label: 'Unisex' },
];

const MOOD_OPTIONS = [
  { id: 'all', label: 'All Styles' },
  { id: 'big-boss', label: 'Strong & Rich' },
  { id: 'sweet-gourmand', label: 'Sweet & Warm' },
  { id: 'night-intense', label: 'Night Out' },
  { id: 'fresh-everyday', label: 'Fresh & Daily' },
];

export default function ShopPage({
  liveStore,
  initialCategory = 'all',
  initialQuery = '',
  currency,
  onCurrencyChange,
  bagCount,
  onOpenBag,
  onAddToBag,
  onNavigate,
}) {
  const categories =
    Array.isArray(liveStore.categories) && liveStore.categories.length > 0
      ? liveStore.categories
      : DEFAULT_CATEGORIES;
  const allProducts = liveStore.allProducts || [];

  const [category, setCategory] = useState(initialCategory || 'all');
  const [gender, setGender] = useState('all');
  const [mood, setMood] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState(initialQuery || '');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const imgRefs = useRef({});

  useEffect(() => {
    setCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const categoryCounts = useMemo(() => {
    const map = { all: allProducts.length };
    allProducts.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [allProducts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (gender !== 'all') {
        if (gender === 'him' && p.genderFilter !== 'him' && p.genderFilter !== 'unisex') return false;
        if (gender === 'her' && p.genderFilter !== 'her' && p.genderFilter !== 'unisex') return false;
        if (gender === 'unisex' && p.genderFilter !== 'unisex') return false;
      }
      if (mood !== 'all' && p.mood !== mood) return false;
      if (inStockOnly && !p.inStock) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.house} ${p.category} ${p.subCategory || ''} ${p.tagline || ''} ${(p.notes?.top || []).join(' ')} ${(p.notes?.heart || []).join(' ')} ${(p.notes?.base || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceGhs - b.priceGhs);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceGhs - a.priceGhs);
    if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [allProducts, category, gender, mood, inStockOnly, sortBy, query]);

  const activeCategoryObj = categories.find((c) => c.slug === category);

  const handleQuickAdd = (e, item) => {
    e.stopPropagation();
    const rect = imgRefs.current[item.id]?.getBoundingClientRect();
    onAddToBag(
      {
        id: item.id,
        name: item.house ? `${item.name} (${item.house})` : item.name,
        priceGhs: item.priceGhs,
        image: item.images?.flacon || item.image,
        subtitle: item.concentration || item.subCategory || item.category,
      },
      rect
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#1F1218] pb-28 md:pb-16">
      {/* Top Boutique E-Commerce Header */}
      <header className="sticky top-0 z-40 bg-white  text-[#1F1218] border-b border-neutral-200 shadow-[0_4px_18px_rgba(232,62,140,0.06)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => onNavigate('/')}
              className="w-9 h-9 rounded-full border border-neutral-200 bg-neutral-50 text-[#B81D65] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer flex-shrink-0 transition-colors"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer min-w-0">
              <img
                src="/assets/brand/pp-crest-pink.svg"
                alt="Porshmens"
                className="w-8 h-8 object-contain"
              />
              <div className="text-left min-w-0">
                <p className="font-royal text-sm tracking-[0.16em] text-[#1F1218] font-bold truncate">
                  PORSHMENS SHOP
                </p>
                <p className="text-[10px] text-[#E83E8C] font-semibold hidden sm:block">All Scents, Gift Sets &amp; Luxury Jewelry</p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-0.5 text-[10.5px] font-bold">
              {['GHS', 'USD', 'GBP'].map((c) => (
                <button
                  key={c}
                  onClick={() => onCurrencyChange(c)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                    currency === c ? 'bg-[#E83E8C] text-white' : 'text-[#64505A] hover:text-[#1F1218]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              onClick={onOpenBag}
              className="rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-[0_6px_16px_rgba(239,35,42,0.25)]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Storefront Banner */}
      <div className="bg-neutral-50 text-[#1F1218] border-b border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-7 sm:py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#E83E8C] mb-1">
              All Products · {filtered.length} Items
            </p>
            <MaskedHeading className="font-royal text-3xl sm:text-5xl font-semibold leading-tight text-[#1F1218]">
              {activeCategoryObj ? (
                <>
                  Shop <span className="font-editorial italic text-[#E83E8C]">{activeCategoryObj.name}</span>
                </>
              ) : (
                <>
                  All <span className="font-editorial italic text-[#E83E8C]">Perfumes &amp; Gifts</span>
                </>
              )}
            </MaskedHeading>
            {activeCategoryObj?.description && (
              <p className="text-xs sm:text-sm text-[#64505A] mt-1.5 max-w-xl">
                {activeCategoryObj.description}
              </p>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#E83E8C] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search perfume, body spray, or jewelry..."
              className="w-full rounded-full bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none pl-11 pr-9 py-2.5 text-xs sm:text-sm text-[#1F1218] placeholder:text-[#8E6F7D]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64505A] hover:text-[#EF232A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Category Pills + Filter Bar */}
      <div className="sticky top-16 z-30 bg-white  border-b border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setCategory('all')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                category === 'all'
                  ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                  : 'bg-neutral-50 text-[#64505A] border-neutral-200 hover:border-[#E83E8C] hover:text-[#B81D65]'
              }`}
            >
              All Products ({categoryCounts.all || 0})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setCategory(cat.slug)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  category === cat.slug
                    ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                    : 'bg-neutral-50 text-[#64505A] border-neutral-200 hover:border-[#E83E8C] hover:text-[#B81D65]'
                }`}
              >
                {cat.name} ({categoryCounts[cat.slug] || 0})
              </button>
            ))}
          </div>

          {/* Secondary Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setFiltersOpen((v) => !v)}
                className="sm:hidden inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 text-[#B81D65] px-3 py-1.5 text-[11px] font-bold cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#E83E8C]" />
                Filters
              </button>

              <div className={`${filtersOpen ? 'flex' : 'hidden sm:flex'} flex-wrap items-center gap-2`}>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="rounded-full border border-neutral-200 bg-neutral-50 text-[#1F1218] px-3 py-1.5 text-[11.5px] font-bold cursor-pointer focus:border-[#E83E8C] focus:outline-none"
                >
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>

                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="rounded-full border border-neutral-200 bg-neutral-50 text-[#1F1218] px-3 py-1.5 text-[11.5px] font-bold cursor-pointer focus:border-[#E83E8C] focus:outline-none"
                >
                  {MOOD_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 text-[#1F1218] px-3 py-1.5 text-[11.5px] font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#E83E8C]"
                  />
                  In Stock Only
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <span className="hidden md:inline text-[11px] text-[#64505A]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-neutral-200 bg-neutral-50 text-[#1F1218] px-3 py-1.5 text-[11.5px] font-bold cursor-pointer focus:border-[#E83E8C] focus:outline-none"
              >
                <option value="featured">Popular First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A – Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid — 2-Column Native Mobile / 4-Column Desktop */}
      <main className="max-w-[1440px] mx-auto px-3.5 sm:px-8 pt-6">
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-neutral-50 border border-neutral-200 p-12 text-center space-y-3">
            <p className="font-royal text-2xl font-semibold text-[#1F1218]">No matching products found</p>
            <p className="text-xs text-[#64505A]">Try switching category or clearing your filters.</p>
            <button
              onClick={() => {
                setCategory('all');
                setGender('all');
                setMood('all');
                setInStockOnly(false);
                setQuery('');
              }}
              className="rounded-full bg-[#EF232A] text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((item, idx) => {
              const primaryImg = item.images?.flacon || item.image;
              const secondaryImg = item.images?.boxed && item.images.boxed !== primaryImg ? item.images.boxed : null;
              const saveAmt = item.compareAtGhs && item.compareAtGhs > item.priceGhs ? item.compareAtGhs - item.priceGhs : 0;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.48, delay: Math.min(idx % 4, 3) * 0.06, ease: LUXURY_EASE }}
                  onClick={() => onNavigate(`/product/${item.id}`)}
                  className="group rounded-2xl sm:rounded-3xl bg-white border border-neutral-200 hover:border-[#E83E8C] overflow-hidden shadow-[0_6px_22px_rgba(232,62,140,0.06)] hover:shadow-[0_14px_34px_rgba(232,62,140,0.14)] transition-colors flex flex-col justify-between cursor-pointer"
                >
                  {/* Visual Stage */}
                  <div className="relative aspect-[4/4.3] bg-neutral-50 p-3 sm:p-5 flex items-center justify-center overflow-hidden">
                    <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-white border border-neutral-200 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#B81D65] truncate max-w-[55%]">
                        {item.subCategory || item.categoryName || item.category}
                      </span>

                      {!item.inStock ? (
                        <span className="rounded-full bg-[#1F1218] text-white px-2 py-0.5 text-[9px] font-bold">
                          Restocking
                        </span>
                      ) : item.stockQty !== null && item.stockQty !== undefined && item.stockQty > 0 && item.stockQty <= 3 ? (
                        <span className="rounded-full bg-[#EF232A] text-white px-2 py-0.5 text-[9px] font-bold">
                          Only {item.stockQty} left
                        </span>
                      ) : saveAmt > 0 ? (
                        <span className="rounded-full bg-[#EF232A] text-white px-2 py-0.5 text-[9px] font-bold">
                          Save GHS {saveAmt}
                        </span>
                      ) : item.badge ? (
                        <span className="rounded-full bg-[#E83E8C] text-white px-2 py-0.5 text-[9px] font-bold inline-flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5" />
                          {item.badge}
                        </span>
                      ) : null}
                    </div>

                    <img
                      ref={(el) => (imgRefs.current[item.id] = el)}
                      src={primaryImg}
                      alt={item.name}
                      className={`max-h-[82%] max-w-[85%] object-contain transition-all duration-500 ${
                        secondaryImg ? 'group-hover:opacity-0 group-hover:scale-95' : 'group-hover:scale-105'
                      }`}
                    />
                    {secondaryImg && (
                      <img
                        src={secondaryImg}
                        alt={`${item.name} real box`}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
                      />
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#E83E8C] truncate">
                        {item.house}
                      </p>
                      <h2 className="font-editorial text-[15.5px] sm:text-xl text-[#1F1218] leading-snug mt-0.5 line-clamp-1 group-hover:text-[#B81D65] transition-colors">
                        {item.name}
                      </h2>
                      <p className="text-[10.5px] sm:text-xs text-[#64505A] truncate mt-0.5">
                        {item.concentration || item.tagline}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[13.5px] sm:text-base font-extrabold text-[#1F1218]">
                          {formatPrice(item.priceGhs, currency)}
                        </span>
                        {saveAmt > 0 && (
                          <span className="text-[10.5px] text-[#8E6F7D] line-through">
                            {formatPrice(item.compareAtGhs, currency)}
                          </span>
                        )}
                      </div>

                      {item.inStock ? (
                        <button
                          onClick={(e) => handleQuickAdd(e, item)}
                          aria-label={`Add ${item.name} to bag`}
                          className="w-8 h-8 sm:w-auto sm:h-auto sm:px-3.5 sm:py-1.5 rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white transition-colors flex items-center justify-center gap-1 text-[11px] font-bold cursor-pointer flex-shrink-0 shadow-[0_6px_14px_rgba(239,35,42,0.22)]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Add</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#EF232A] inline-flex items-center gap-0.5">
                          Details <ArrowUpRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
