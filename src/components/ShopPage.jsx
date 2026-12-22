import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const GENDER_OPTIONS = [
  { id: 'all', label: 'All Genders' },
  { id: 'him', label: 'For Him' },
  { id: 'her', label: 'For Her' },
  { id: 'unisex', label: 'Unisex' },
];

const MOOD_OPTIONS = [
  { id: 'all', label: 'All Moods' },
  { id: 'big-boss', label: 'Big Boss & Oud' },
  { id: 'sweet-gourmand', label: 'Sweet & Gourmand' },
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
    <div className="min-h-screen bg-[#F7F7F9] text-[#050505] pb-28 md:pb-16">
      {/* Top Boutique E-Commerce Header */}
      <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-xl text-white border-b border-[#D4AF37]/25">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => onNavigate('/')}
              className="w-9 h-9 rounded-full border border-white/20 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer flex-shrink-0"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={() => onNavigate('/')} className="flex items-center gap-2.5 cursor-pointer min-w-0">
              <img
                src={liveStore.settings?.logo_url || BRAND.assets.crestGoldSvg}
                alt="Porshmens"
                className="w-8 h-8 object-contain"
              />
              <div className="text-left min-w-0">
                <p className="font-royal text-sm tracking-[0.16em] text-gold-gradient font-semibold truncate">
                  PORSHMENS SHOP
                </p>
                <p className="text-[10px] text-white/55 hidden sm:block">All Scents, Gift Sets &amp; Fine Gold</p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] p-0.5 text-[10.5px] font-semibold">
              {['GHS', 'USD', 'GBP'].map((c) => (
                <button
                  key={c}
                  onClick={() => onCurrencyChange(c)}
                  className={`px-2.5 py-1 rounded-full cursor-pointer transition-colors ${
                    currency === c ? 'bg-gold-gradient text-[#050505]' : 'text-white/70 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              onClick={onOpenBag}
              className="rounded-full bg-gold-gradient text-[#050505] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{bagCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Storefront Banner */}
      <div className="bg-[#050505] text-white border-b border-[#D4AF37]/25">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-7 sm:py-11 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37] mb-1">
              Porshmens Complete Catalog · {filtered.length} Items
            </p>
            <h1 className="font-royal text-3xl sm:text-5xl font-medium leading-tight">
              {activeCategoryObj ? (
                <>
                  Shop <span className="text-gold-gradient">{activeCategoryObj.name}</span>
                </>
              ) : (
                <>
                  All <span className="text-gold-gradient">Luxury Collections</span>
                </>
              )}
            </h1>
            {activeCategoryObj?.description && (
              <p className="text-xs sm:text-sm text-white/65 mt-1.5 max-w-xl">
                {activeCategoryObj.description}
              </p>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-white/45 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search perfume, bracelet, note..."
              className="w-full rounded-full bg-white/[0.08] border border-white/15 focus:border-[#D4AF37] focus:outline-none pl-11 pr-9 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/45"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dynamic Category Pills + Filter Bar */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-xl border-b border-black/8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 space-y-2.5">
          {/* Dynamic Categories Strip (Synced live with Supabase porshmens_categories!) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setCategory('all')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                category === 'all'
                  ? 'bg-[#050505] text-[#F6E2A5] border-[#050505]'
                  : 'bg-white text-black/75 border-black/12 hover:border-[#D4AF37]'
              }`}
            >
              All Products ({categoryCounts.all || 0})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setCategory(cat.slug)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  category === cat.slug
                    ? 'bg-[#050505] text-[#F6E2A5] border-[#050505]'
                    : 'bg-white text-black/75 border-black/12 hover:border-[#D4AF37]'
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
                className="sm:hidden inline-flex items-center gap-1.5 rounded-full border border-black/15 px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#B88B24]" />
                Filters
              </button>

              <div className={`${filtersOpen ? 'flex' : 'hidden sm:flex'} flex-wrap items-center gap-2`}>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="rounded-full border border-black/12 bg-[#F8F8FA] px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer focus:border-[#D4AF37] focus:outline-none"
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
                  className="rounded-full border border-black/12 bg-[#F8F8FA] px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer focus:border-[#D4AF37] focus:outline-none"
                >
                  {MOOD_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#F8F8FA] px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#050505]"
                  />
                  In Stock Only
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <span className="hidden md:inline text-[11px] text-black/50">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-full border border-black/12 bg-[#F8F8FA] px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer focus:border-[#D4AF37] focus:outline-none"
              >
                <option value="featured">Featured Order</option>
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
          <div className="rounded-3xl bg-white border border-black/8 p-12 text-center space-y-3">
            <p className="font-royal text-2xl">No matching products found</p>
            <p className="text-xs text-black/55">Try switching category or clearing your filters.</p>
            <button
              onClick={() => {
                setCategory('all');
                setGender('all');
                setMood('all');
                setInStockOnly(false);
                setQuery('');
              }}
              className="rounded-full bg-[#050505] text-[#F6E2A5] px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((item) => {
              const primaryImg = item.images?.flacon || item.image;
              const secondaryImg = item.images?.boxed && item.images.boxed !== primaryImg ? item.images.boxed : null;
              const saveAmt = item.compareAtGhs && item.compareAtGhs > item.priceGhs ? item.compareAtGhs - item.priceGhs : 0;

              return (
                <div
                  key={item.id}
                  onClick={() => onNavigate(`/product/${item.id}`)}
                  className="group rounded-2xl sm:rounded-3xl bg-white border border-black/8 hover:border-[#D4AF37]/70 overflow-hidden shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] transition-all flex flex-col justify-between cursor-pointer"
                >
                  {/* Visual Stage */}
                  <div className="relative aspect-[4/4.3] bg-gradient-to-b from-[#FAF9F7] to-[#F1F0F4] p-3 sm:p-5 flex items-center justify-center overflow-hidden">
                    {/* Top Left Category/House + Top Right Status Badge */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-white/90 border border-black/8 px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-black/70 truncate max-w-[55%]">
                        {item.subCategory || item.categoryName || item.category}
                      </span>

                      {!item.inStock ? (
                        <span className="rounded-full bg-[#9E1B32] text-white px-2 py-0.5 text-[9px] font-semibold">
                          Restocking
                        </span>
                      ) : item.stockQty !== null && item.stockQty !== undefined && item.stockQty > 0 && item.stockQty <= 3 ? (
                        <span className="rounded-full bg-amber-100 border border-amber-300 text-amber-900 px-2 py-0.5 text-[9px] font-semibold">
                          Only {item.stockQty} left
                        </span>
                      ) : saveAmt > 0 ? (
                        <span className="rounded-full bg-[#9E1B32] text-white px-2 py-0.5 text-[9px] font-semibold">
                          Save GHS {saveAmt}
                        </span>
                      ) : item.badge ? (
                        <span className="rounded-full bg-[#050505] text-[#F6E2A5] px-2 py-0.5 text-[9px] font-semibold inline-flex items-center gap-0.5">
                          <Flame className="w-2.5 h-2.5 text-[#D4AF37]" />
                          {item.badge}
                        </span>
                      ) : null}
                    </div>

                    <img
                      ref={(el) => (imgRefs.current[item.id] = el)}
                      src={primaryImg}
                      alt={item.name}
                      className={`max-h-[82%] max-w-[85%] object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.16)] transition-all duration-500 ${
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
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B88B24] truncate">
                        {item.house}
                      </p>
                      <h2 className="font-editorial text-[15.5px] sm:text-xl text-[#050505] leading-snug mt-0.5 line-clamp-1 group-hover:text-[#9C7218] transition-colors">
                        {item.name}
                      </h2>
                      <p className="text-[10.5px] sm:text-xs text-black/50 truncate mt-0.5">
                        {item.concentration || item.tagline}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/8">
                      <div className="flex items-baseline gap-1.5 min-w-0">
                        <span className="text-[13.5px] sm:text-base font-bold text-[#050505]">
                          {formatPrice(item.priceGhs, currency)}
                        </span>
                        {saveAmt > 0 && (
                          <span className="text-[10.5px] text-black/40 line-through">
                            {formatPrice(item.compareAtGhs, currency)}
                          </span>
                        )}
                      </div>

                      {item.inStock ? (
                        <button
                          onClick={(e) => handleQuickAdd(e, item)}
                          aria-label={`Add ${item.name} to bag`}
                          className="w-8 h-8 sm:w-auto sm:h-auto sm:px-3.5 sm:py-1.5 rounded-full bg-[#050505] text-white hover:bg-[#D4AF37] hover:text-[#050505] transition-colors flex items-center justify-center gap-1 text-[11px] font-semibold cursor-pointer flex-shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Add</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-semibold text-[#9E1B32] inline-flex items-center gap-0.5">
                          Details <ArrowUpRight className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
