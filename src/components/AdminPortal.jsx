import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  Check,
  LogOut,
  Package,
  Film,
  Settings,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { BRAND } from '../data/catalog';
import { DEFAULT_STORE } from '../lib/storeSync';

const EMPTY_PRODUCT = {
  category: 'perfume',
  name: '',
  house: 'Lattafa',
  concentration: 'Eau de Parfum · 100ml',
  price_ghs: '',
  compare_at_ghs: '',
  gender_label: 'Unisex',
  gender_filter: 'unisex',
  mood: 'big-boss',
  mood_label: 'Big Boss & Oud',
  badge: 'New Arrival',
  tagline: '',
  aura_color: '#D4AF37',
  flacon_url: '',
  boxed_url: '',
  in_stock: true,
};

export default function AdminPortal() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState('products'); // products | reels | settings
  const [products, setProducts] = useState([]);
  const [reels, setReels] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_STORE.settings);
  const [statusMsg, setStatusMsg] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);

  const [reelForm, setReelForm] = useState({
    title: '',
    tag: 'TIKTOK UNBOXING',
    product_name: '',
    price_ghs: '',
    video_url: '',
  });

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      if (data.session) loadAdminData();
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, sess) => {
      setSession(sess);
      if (sess) loadAdminData();
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const flash = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3200);
  };

  const loadAdminData = async () => {
    if (!supabase) return;
    setLoading(true);
    const [p, r, s] = await Promise.all([
      supabase.from('porshmens_products').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_reels').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (!p.error) setProducts(p.data || []);
    if (!r.error) setReels(r.data || []);
    if (!s.error && s.data) setSettings(s.data);
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) setAuthError(error.message);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const uploadMedia = async (file, folder = 'products') => {
    if (!supabase || !file) return '';
    setUploading(true);
    const ext = file.name.split('.').pop() || 'webp';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from('porshmens-media').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    setUploading(false);
    if (error) {
      flash(`Upload error: ${error.message}`);
      return '';
    }
    const { data } = supabase.storage.from('porshmens-media').getPublicUrl(path);
    return data.publicUrl;
  };

  const seedInitialCatalog = async () => {
    if (!supabase) return;
    setLoading(true);
    const rows = [
      ...DEFAULT_STORE.perfumes.map((p, i) => ({
        slug: p.id,
        category: 'perfume',
        name: p.name,
        house: p.house,
        concentration: p.concentration,
        price_ghs: p.priceGhs,
        gender_label: p.gender,
        gender_filter: p.genderFilter || 'unisex',
        mood: p.mood,
        mood_label: p.moodLabel,
        in_stock: p.inStock,
        badge: p.badge || '',
        tagline: p.tagline,
        aura_color: p.auraColor,
        longevity: p.longevity,
        projection: p.projection,
        notes: p.notes,
        flacon_url: p.images.flacon,
        boxed_url: p.images.boxed,
        display_order: i + 1,
      })),
      ...DEFAULT_STORE.sprays.map((s, i) => ({
        slug: s.id,
        category: 'spray',
        name: s.name,
        house: s.house,
        concentration: s.concentration,
        price_ghs: s.priceGhs,
        gender_label: s.gender,
        gender_filter: 'unisex',
        mood: s.mood,
        mood_label: 'Fresh & Everyday',
        in_stock: s.inStock,
        tagline: s.tagline,
        aura_color: s.auraColor,
        notes: s.notes,
        flacon_url: s.images.flacon,
        boxed_url: s.images.boxed,
        display_order: 20 + i,
      })),
      ...DEFAULT_STORE.giftsets.map((g, i) => ({
        slug: g.id,
        category: 'giftset',
        name: g.name,
        house: g.house,
        price_ghs: g.priceGhs,
        compare_at_ghs: g.compareAtGhs || null,
        gender_label: g.gender,
        gender_filter: 'unisex',
        in_stock: g.inStock,
        tagline: g.tagline,
        flacon_url: g.images.studio,
        boxed_url: g.images.boxed,
        display_order: 30 + i,
      })),
      ...DEFAULT_STORE.accessories.map((a, i) => ({
        slug: a.id,
        category: 'accessory',
        name: a.name,
        house: a.category,
        price_ghs: a.priceGhs,
        gender_label: 'Unisex',
        gender_filter: 'unisex',
        in_stock: a.inStock,
        tagline: a.tagline,
        flacon_url: a.image,
        display_order: 40 + i,
      })),
    ];

    const { error } = await supabase.from('porshmens_products').upsert(rows, { onConflict: 'slug' });
    setLoading(false);
    if (error) flash(`Seed error: ${error.message}`);
    else {
      flash('Starter catalog synced to Supabase!');
      loadAdminData();
    }
  };

  const toggleStock = async (prod) => {
    if (!supabase) return;
    const next = !prod.in_stock;
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, in_stock: next } : p)));
    await supabase.from('porshmens_products').update({ in_stock: next }).eq('id', prod.id);
    flash(`${prod.name} marked ${next ? 'In Stock' : 'Sold Out / Restocking'}`);
  };

  const updatePrice = async (prod, newPrice) => {
    if (!supabase) return;
    const num = Number(newPrice);
    if (!Number.isFinite(num) || num <= 0) return;
    await supabase.from('porshmens_products').update({ price_ghs: num }).eq('id', prod.id);
    flash(`Updated ${prod.name} price to GHS ${num}`);
  };

  const deleteProduct = async (prod) => {
    if (!supabase || !window.confirm(`Delete "${prod.name}"?`)) return;
    await supabase.from('porshmens_products').delete().eq('id', prod.id);
    setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    flash(`Removed ${prod.name}`);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!supabase || !form.name.trim() || !form.flacon_url) {
      flash('Please add a product name and photo first.');
      return;
    }
    const slug = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const { error } = await supabase.from('porshmens_products').insert({
      ...form,
      slug,
      price_ghs: Number(form.price_ghs || 0),
      compare_at_ghs: form.compare_at_ghs ? Number(form.compare_at_ghs) : null,
      display_order: products.length + 1,
    });
    if (error) flash(`Error: ${error.message}`);
    else {
      setForm(EMPTY_PRODUCT);
      setShowAddForm(false);
      flash('Product published live!');
      loadAdminData();
    }
  };

  const handleSaveReel = async (e) => {
    e.preventDefault();
    if (!supabase || !reelForm.title.trim() || !reelForm.video_url) {
      flash('Please add a title and upload/paste a video.');
      return;
    }
    const { error } = await supabase.from('porshmens_reels').insert({
      title: reelForm.title.trim(),
      tag: reelForm.tag || 'TIKTOK UNBOXING',
      product_name: reelForm.product_name.trim(),
      price_ghs: Number(reelForm.price_ghs || 0),
      video_url: reelForm.video_url,
      display_order: reels.length + 1,
    });
    if (error) flash(`Error: ${error.message}`);
    else {
      setReelForm({ title: '', tag: 'TIKTOK UNBOXING', product_name: '', price_ghs: '', video_url: '' });
      flash('TikTok Reel published live!');
      loadAdminData();
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from('porshmens_settings').upsert({
      id: 1,
      announcement_text: settings.announcement_text,
      whatsapp_number: settings.whatsapp_number,
      usd_rate: Number(settings.usd_rate || 15.2),
      gbp_rate: Number(settings.gbp_rate || 19.4),
    });
    if (error) flash(`Error: ${error.message}`);
    else flash('Store banner & settings updated live!');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-16">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-[#050505]/95 backdrop-blur-xl border-b border-[#D4AF37]/25 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center"
            title="Back to Storefront"
          >
            <ArrowLeft className="w-4 h-4" />
          </a>
          <div className="flex items-center gap-2.5">
            <img src={BRAND.assets.crestGoldSvg} alt="" className="w-8 h-8" />
            <div>
              <p className="font-royal text-sm tracking-[0.16em] text-gold-gradient font-semibold">
                PORSHMENS STUDIO
              </p>
              <p className="text-[10px] text-white/55">Mobile Store Manager</p>
            </div>
          </div>
        </div>
        {session && (
          <button
            onClick={handleLogout}
            className="rounded-full border border-white/15 hover:border-[#D4AF37] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 pt-8">
        {statusMsg && (
          <div className="mb-5 rounded-2xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F6E2A5] px-4 py-3 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" />
            {statusMsg}
          </div>
        )}

        {!isSupabaseConfigured ? (
          <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#0D0D10] p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37]/15 text-[#F6E2A5] px-3.5 py-1 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              Waiting for Supabase Credentials
            </div>
            <h1 className="font-royal text-2xl sm:text-3xl text-white">
              Connect Your Supabase Project
            </h1>
            <p className="text-sm text-white/70 leading-relaxed">
              Your mobile-first Porshmens Admin Portal is built and ready! As soon as you add{' '}
              <code className="text-[#F6E2A5]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[#F6E2A5]">VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code className="text-[#F6E2A5]">.env.local</code> and run{' '}
              <code className="text-[#F6E2A5]">supabase/schema.sql</code>, Portia can log in from her
              phone to toggle stock, edit GHS prices, upload new bottles &amp; TikTok videos, and
              control the top promo banner live.
            </p>
            <a
              href="/"
              className="inline-block rounded-full bg-gold-gradient text-[#050505] px-6 py-3 text-xs font-semibold"
            >
              Return to Storefront →
            </a>
          </div>
        ) : !session ? (
          <form
            onSubmit={handleLogin}
            className="max-w-md mx-auto rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-6 sm:p-8 space-y-5 mt-8"
          >
            <div className="text-center space-y-2">
              <img src={BRAND.assets.crestGoldSvg} alt="" className="w-14 h-14 mx-auto" />
              <h1 className="font-royal text-2xl text-gold-gradient">Studio Login</h1>
              <p className="text-xs text-white/60">Sign in to manage Porshmens Perfume stock &amp; reels</p>
            </div>
            {authError && (
              <p className="rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 px-3 py-2 text-xs">
                {authError}
              </p>
            )}
            <div className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                className="w-full rounded-2xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm focus:border-[#D4AF37] focus:outline-none"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-2xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-sm font-semibold cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Enter Studio Portal'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* 3 Mobile Tabs */}
            <div className="grid grid-cols-3 gap-1.5 rounded-full bg-white/[0.05] border border-white/10 p-1">
              {[
                { id: 'products', label: 'Products', icon: Package },
                { id: 'reels', label: 'TikTok Reels', icon: Film },
                { id: 'settings', label: 'Promo Banner', icon: Settings },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      tab === t.id ? 'bg-gold-gradient text-[#050505]' : 'text-white/70'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-white/70">{products.length} live products</p>
                  <div className="flex items-center gap-2">
                    {products.length === 0 && (
                      <button
                        onClick={seedInitialCatalog}
                        className="rounded-full border border-[#D4AF37]/50 text-[#F6E2A5] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Import Starter 14 Items
                      </button>
                    )}
                    <button
                      onClick={() => setShowAddForm((v) => !v)}
                      className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Product
                    </button>
                  </div>
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleSaveProduct}
                    className="rounded-3xl border border-[#D4AF37]/35 bg-[#0D0D10] p-5 space-y-3"
                  >
                    <h2 className="font-royal text-lg text-[#F6E2A5]">Add New Perfume / Gift / Jewelry</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="rounded-xl bg-[#16161A] border border-white/15 px-3 py-2.5 text-sm"
                      >
                        <option value="perfume">Perfume</option>
                        <option value="giftset">Gift Set</option>
                        <option value="spray">Body Spray / Duo</option>
                        <option value="accessory">Jewelry / Accessory</option>
                      </select>
                      <select
                        value={form.gender_filter}
                        onChange={(e) => setForm({ ...form, gender_filter: e.target.value })}
                        className="rounded-xl bg-[#16161A] border border-white/15 px-3 py-2.5 text-sm"
                      >
                        <option value="unisex">Unisex</option>
                        <option value="him">For Him</option>
                        <option value="her">For Her</option>
                      </select>
                      <input
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Product Name (e.g. Lattafa Eclaire)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={form.house}
                        onChange={(e) => setForm({ ...form, house: e.target.value })}
                        placeholder="Brand / House (e.g. Lattafa)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        required
                        type="number"
                        value={form.price_ghs}
                        onChange={(e) => setForm({ ...form, price_ghs: e.target.value })}
                        placeholder="Price in GHS (e.g. 380)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={form.badge}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        placeholder="Badge (Trending / Best Seller / New)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <input
                      value={form.tagline}
                      onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                      placeholder="Short scent description..."
                      className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/50 p-4 text-xs font-semibold text-[#F6E2A5] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploading
                        ? 'Uploading photo...'
                        : form.flacon_url
                          ? '✓ Photo Uploaded (Tap to replace)'
                          : 'Upload Product Photo From Phone'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'products');
                          if (url) setForm((f) => ({ ...f, flacon_url: url, boxed_url: url }));
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-xs font-bold cursor-pointer"
                    >
                      Publish Product Live
                    </button>
                  </form>
                )}

                <div className="space-y-2.5">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-2xl border border-white/10 bg-[#0D0D10] p-3.5 flex items-center gap-3.5"
                    >
                      <img
                        src={prod.flacon_url}
                        alt={prod.name}
                        className="w-12 h-14 object-contain rounded-lg bg-white/[0.04] p-1 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-editorial text-lg leading-tight truncate">{prod.name}</p>
                        <p className="text-[11px] text-white/55">
                          {prod.house} · {prod.category}
                        </p>
                      </div>
                      <input
                        type="number"
                        defaultValue={prod.price_ghs}
                        onBlur={(e) => updatePrice(prod, e.target.value)}
                        className="w-20 rounded-xl bg-white/[0.06] border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-[#F6E2A5] text-right"
                      />
                      <button
                        onClick={() => toggleStock(prod)}
                        className={`rounded-full px-3 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                          prod.in_stock
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-[#9E1B32]/40 text-red-200 border border-red-400/40'
                        }`}
                      >
                        {prod.in_stock ? 'In Stock' : 'Sold Out'}
                      </button>
                      <button
                        onClick={() => deleteProduct(prod)}
                        aria-label="Delete"
                        className="text-white/40 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REELS TAB */}
            {tab === 'reels' && (
              <div className="space-y-5">
                <form
                  onSubmit={handleSaveReel}
                  className="rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-5 space-y-3"
                >
                  <h2 className="font-royal text-lg text-[#F6E2A5]">Add TikTok Unboxing / Review Video</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={reelForm.title}
                      onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                      placeholder="Reel Title (e.g. Birthday Box Unboxing)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={reelForm.product_name}
                      onChange={(e) => setReelForm({ ...reelForm, product_name: e.target.value })}
                      placeholder="Tagged Product (e.g. Khamrah Lattafa)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="number"
                      value={reelForm.price_ghs}
                      onChange={(e) => setReelForm({ ...reelForm, price_ghs: e.target.value })}
                      placeholder="Price in GHS (optional)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={reelForm.tag}
                      onChange={(e) => setReelForm({ ...reelForm, tag: e.target.value })}
                      placeholder="Tag (CLIENT REVIEW / UNBOXING)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/50 p-4 text-xs font-semibold text-[#F6E2A5] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploading
                      ? 'Uploading video...'
                      : reelForm.video_url
                        ? '✓ Video Uploaded'
                        : 'Upload 9:16 MP4 Video From Phone'}
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={async (e) => {
                        const url = await uploadMedia(e.target.files?.[0], 'reels');
                        if (url) setReelForm((f) => ({ ...f, video_url: url }));
                      }}
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-xs font-bold cursor-pointer"
                  >
                    Publish Reel Live
                  </button>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {reels.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-white/10 bg-[#0D0D10] p-3 space-y-2">
                      <video src={r.video_url} muted playsInline className="w-full aspect-[9/16] rounded-xl object-cover" />
                      <p className="text-xs font-semibold truncate">{r.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SETTINGS / PROMO BANNER TAB */}
            {tab === 'settings' && (
              <form
                onSubmit={handleSaveSettings}
                className="rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-6 space-y-4"
              >
                <h2 className="font-royal text-xl text-[#F6E2A5]">Live Promo Banner &amp; Store Settings</h2>
                <div>
                  <label className="text-xs text-white/60 block mb-1.5">
                    Top Announcement Bar (leave blank to hide)
                  </label>
                  <input
                    type="text"
                    value={settings.announcement_text || ''}
                    onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                    placeholder="e.g. Same-Day Kumasi Delivery · Free Gift Card This Week!"
                    className="w-full rounded-2xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-white/60 block mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={settings.whatsapp_number || ''}
                      onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                      className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 block mb-1">USD Rate (GHS)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={settings.usd_rate || 15.2}
                      onChange={(e) => setSettings({ ...settings, usd_rate: e.target.value })}
                      className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 block mb-1">GBP Rate (GHS)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={settings.gbp_rate || 19.4}
                      onChange={(e) => setSettings({ ...settings, gbp_rate: e.target.value })}
                      className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-gold-gradient text-[#050505] px-7 py-3 text-xs font-bold cursor-pointer"
                >
                  Save Live Settings
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
