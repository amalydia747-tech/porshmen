import React, { useEffect, useMemo, useState } from 'react';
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
  LayoutDashboard,
  ClipboardList,
  RefreshCw,
  Pencil,
  X,
  MessageCircle,
  ExternalLink,
  Search,
  Star,
  ArrowUp,
  ArrowDown,
  Download,
  Tag,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { BRAND, WHOLESALE_TIERS } from '../data/catalog';
import {
  DEFAULT_STORE,
  buildStoreWhatsAppUrl,
  compressImageFile,
  generateOrderCode,
} from '../lib/storeSync';

const EMPTY_PRODUCT = {
  id: null,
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
  longevity: 90,
  projection: 86,
  top_notes: 'Bergamot, Pineapple',
  heart_notes: 'Amber, Jasmine',
  base_notes: 'Musk, Vanilla',
  flacon_url: '',
  boxed_url: '',
  in_stock: true,
  stock_qty: '',
  display_order: 10,
};

const ORDER_STATUSES = [
  { id: 'new', label: 'New', cls: 'bg-[#D4AF37]/20 text-[#F6E2A5] border-[#D4AF37]/50' },
  { id: 'paid', label: 'MoMo Paid', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/45' },
  { id: 'packed', label: 'Packed', cls: 'bg-blue-500/20 text-blue-200 border-blue-400/45' },
  { id: 'delivered', label: 'Delivered', cls: 'bg-white/15 text-white border-white/30' },
  { id: 'cancelled', label: 'Cancelled', cls: 'bg-[#9E1B32]/35 text-red-200 border-red-400/40' },
];

const ORDER_TYPE_META = {
  retail: { label: 'Store Order', cls: 'bg-white/10 text-white' },
  surprise_box: { label: 'Birthday Box', cls: 'bg-[#D4AF37]/25 text-[#F6E2A5]' },
  wholesale: { label: 'Wholesale Lead', cls: 'bg-emerald-500/25 text-emerald-200' },
  restock: { label: 'Restock Alert', cls: 'bg-[#9E1B32]/40 text-red-200' },
};

const BANNER_PRESETS = [
  'Same-Day Kumasi Delivery · Free Birthday Gift Card on All Surprise Boxes',
  'New Dubai Stock Just Landed · Retail & Wholesale Orders Open Now',
  'Birthday & Surprise Week · Extra 5% Off Custom Velvet Gift Boxes',
  '',
];

export default function AdminPortal() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState('overview'); // overview | orders | stock | reels | store
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reels, setReels] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_STORE.settings);
  const [statusMsg, setStatusMsg] = useState('');

  // Stock filters & editor
  const [stockFilter, setStockFilter] = useState('all');
  const [stockSearch, setStockSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState('');

  // Orders filter & manual order modal
  const [orderFilter, setOrderFilter] = useState('all');
  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [manualOrder, setManualOrder] = useState({
    customer_name: '',
    customer_phone: '',
    order_type: 'retail',
    delivery_zone: 'Atonsu Walk-In / Kumasi',
    item_summary: '',
    total_ghs: '',
    gift_note: '',
  });

  // Reels, reviews & coupon forms
  const [reelForm, setReelForm] = useState({
    title: '',
    tag: 'TIKTOK UNBOXING',
    product_name: '',
    price_ghs: '',
    video_url: '',
    poster_url: '',
  });
  const [reviewForm, setReviewForm] = useState({
    customer: '',
    product: '',
    tag: 'VERIFIED BUYER',
    quote: '',
  });
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: '10',
    min_order_ghs: '150',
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
    setTimeout(() => setStatusMsg(''), 3400);
  };

  const loadAdminData = async () => {
    if (!supabase) return;
    setLoading(true);
    const [p, o, r, rv, cp, s] = await Promise.all([
      supabase.from('porshmens_products').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_orders').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('porshmens_reels').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_reviews').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('porshmens_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (!p.error) setProducts(p.data || []);
    if (!o.error) setOrders(o.data || []);
    if (!r.error) setReels(r.data || []);
    if (!rv.error) setReviews(rv.data || []);
    if (!cp.error) setCoupons(cp.data || []);
    if (!s.error && s.data) {
      setSettings({
        ...DEFAULT_STORE.settings,
        ...s.data,
        wholesale_tiers:
          Array.isArray(s.data.wholesale_tiers) && s.data.wholesale_tiers.length > 0
            ? s.data.wholesale_tiers
            : WHOLESALE_TIERS,
      });
    }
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

  const uploadMedia = async (file, folder = 'products', slot = 'flacon') => {
    if (!supabase || !file) return '';
    setUploading(slot);
    const optimized = file.type.startsWith('image/') ? await compressImageFile(file) : file;
    const ext = optimized.name.split('.').pop() || 'webp';
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from('porshmens-media').upload(path, optimized, {
      cacheControl: '3600',
      upsert: false,
    });
    setUploading('');
    if (error) {
      flash(`Upload error: ${error.message}`);
      return '';
    }
    const { data } = supabase.storage.from('porshmens-media').getPublicUrl(path);
    return data.publicUrl;
  };

  // --- PRODUCTS CRUD & 1-TAP REORDER ---
  const openNewProduct = () => {
    setForm({ ...EMPTY_PRODUCT, display_order: products.length + 1 });
    setEditorOpen(true);
  };

  const openEditProduct = (prod) => {
    setForm({
      id: prod.id,
      category: prod.category || 'perfume',
      name: prod.name || '',
      house: prod.house || 'Porshmens',
      concentration: prod.concentration || 'Eau de Parfum · 100ml',
      price_ghs: prod.price_ghs ?? '',
      compare_at_ghs: prod.compare_at_ghs ?? '',
      gender_label: prod.gender_label || 'Unisex',
      gender_filter: prod.gender_filter || 'unisex',
      mood: prod.mood || 'big-boss',
      mood_label: prod.mood_label || 'Big Boss & Oud',
      badge: prod.badge || '',
      tagline: prod.tagline || '',
      aura_color: prod.aura_color || '#D4AF37',
      longevity: prod.longevity || 90,
      projection: prod.projection || 86,
      top_notes: (prod.notes?.top || []).join(', '),
      heart_notes: (prod.notes?.heart || []).join(', '),
      base_notes: (prod.notes?.base || []).join(', '),
      flacon_url: prod.flacon_url || '',
      boxed_url: prod.boxed_url || '',
      in_stock: prod.in_stock !== false,
      stock_qty: prod.stock_qty === null || prod.stock_qty === undefined ? '' : String(prod.stock_qty),
      display_order: prod.display_order || 10,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!supabase || !form.name.trim() || !form.flacon_url) {
      flash('Product name and main image are required.');
      return;
    }
    const splitNotes = (s) =>
      String(s || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

    const parsedQty = form.stock_qty === '' ? null : Math.max(0, parseInt(form.stock_qty, 10));
    const effectiveStock = parsedQty !== null ? parsedQty > 0 : Boolean(form.in_stock);

    const payload = {
      category: form.category,
      name: form.name.trim(),
      house: form.house.trim() || 'Porshmens',
      concentration: form.concentration.trim(),
      price_ghs: Number(form.price_ghs || 0),
      compare_at_ghs: form.compare_at_ghs ? Number(form.compare_at_ghs) : null,
      gender_label:
        form.gender_filter === 'him' ? 'Men' : form.gender_filter === 'her' ? 'Women' : 'Unisex',
      gender_filter: form.gender_filter,
      mood: form.mood,
      mood_label:
        form.mood === 'big-boss'
          ? 'Big Boss & Oud'
          : form.mood === 'sweet-gourmand'
            ? 'Sweet & Gourmand'
            : form.mood === 'night-intense'
              ? 'Night Out & Intense'
              : 'Fresh & Everyday',
      in_stock: effectiveStock,
      stock_qty: parsedQty,
      badge: form.badge.trim(),
      tagline: form.tagline.trim(),
      aura_color: form.aura_color || '#D4AF37',
      longevity: Number(form.longevity || 90),
      projection: Number(form.projection || 86),
      notes: {
        top: splitNotes(form.top_notes),
        heart: splitNotes(form.heart_notes),
        base: splitNotes(form.base_notes),
      },
      flacon_url: form.flacon_url,
      boxed_url: form.boxed_url || form.flacon_url,
      display_order: Number(form.display_order || 10),
      updated_at: new Date().toISOString(),
    };

    let err;
    if (form.id) {
      ({ error: err } = await supabase.from('porshmens_products').update(payload).eq('id', form.id));
    } else {
      const slug = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
      ({ error: err } = await supabase.from('porshmens_products').insert({ ...payload, slug }));
    }

    if (err) flash(`Save error: ${err.message}`);
    else {
      setEditorOpen(false);
      flash(form.id ? `Updated "${payload.name}" live!` : `Published "${payload.name}" live!`);
      loadAdminData();
    }
  };

  const moveProduct = async (prod, dir) => {
    if (!supabase) return;
    const sameCat = products.filter((p) => p.category === prod.category);
    const idx = sameCat.findIndex((p) => p.id === prod.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sameCat.length) return;
    const other = sameCat[swapIdx];
    const orderA = Number(prod.display_order ?? idx + 1);
    const orderB = Number(other.display_order ?? swapIdx + 1);
    const nextA = orderB === orderA ? orderA + dir : orderB;
    const nextB = orderA;

    await Promise.all([
      supabase.from('porshmens_products').update({ display_order: nextA }).eq('id', prod.id),
      supabase.from('porshmens_products').update({ display_order: nextB }).eq('id', other.id),
    ]);
    flash(`Moved "${prod.name}" ${dir < 0 ? 'up' : 'down'}`);
    loadAdminData();
  };

  const toggleStock = async (prod) => {
    if (!supabase) return;
    const next = !prod.in_stock;
    const nextQty = next && prod.stock_qty === 0 ? 5 : !next && prod.stock_qty > 0 ? 0 : prod.stock_qty;
    setProducts((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, in_stock: next, stock_qty: nextQty } : p))
    );
    await supabase
      .from('porshmens_products')
      .update({ in_stock: next, stock_qty: nextQty })
      .eq('id', prod.id);
    flash(`${prod.name} → ${next ? 'In Stock' : 'Sold Out'}`);
  };

  const updatePrice = async (prod, newPrice) => {
    if (!supabase) return;
    const num = Number(newPrice);
    if (!Number.isFinite(num) || num <= 0 || num === Number(prod.price_ghs)) return;
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, price_ghs: num } : p)));
    await supabase.from('porshmens_products').update({ price_ghs: num }).eq('id', prod.id);
    flash(`${prod.name} price updated to GHS ${num}`);
  };

  const deleteProduct = async (prod) => {
    if (!supabase || !window.confirm(`Delete "${prod.name}" from the live store?`)) return;
    await supabase.from('porshmens_products').delete().eq('id', prod.id);
    setProducts((prev) => prev.filter((p) => p.id !== prod.id));
    flash(`Removed "${prod.name}"`);
  };

  // --- ORDERS CRUD + EXCEL CSV EXPORT ---
  const updateOrderStatus = async (order, nextStatus) => {
    if (!supabase) return;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
    await supabase
      .from('porshmens_orders')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', order.id);
    flash(`Order ${order.order_code} marked ${nextStatus.toUpperCase()}`);
  };

  const deleteOrder = async (order) => {
    if (!supabase || !window.confirm(`Delete order ${order.order_code}?`)) return;
    await supabase.from('porshmens_orders').delete().eq('id', order.id);
    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    flash(`Deleted ${order.order_code}`);
  };

  const exportOrdersCsv = () => {
    const headers = [
      'Order Ref',
      'Date',
      'Type',
      'Status',
      'Customer',
      'Phone',
      'Delivery Zone',
      'Items',
      'Gift Note',
      'Promo Code',
      'Discount GHS',
      'Total GHS',
    ];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredOrders.map((o) => {
      const itemsStr = Array.isArray(o.items)
        ? o.items.map((it) => `${it.qty || 1}x ${it.name}`).join('; ')
        : '';
      return [
        o.order_code,
        new Date(o.created_at).toISOString(),
        o.order_type,
        o.status,
        o.customer_name || 'Web Shopper',
        o.customer_phone || '',
        o.delivery_zone || '',
        itemsStr,
        o.gift_note || '',
        o.coupon_code || '',
        o.discount_ghs || 0,
        o.total_ghs || 0,
      ]
        .map(esc)
        .join(',');
    });
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `porshmens-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${filteredOrders.length} orders to CSV!`);
  };

  const handleCreateManualOrder = async (e) => {
    e.preventDefault();
    if (!supabase || !manualOrder.item_summary.trim()) return;
    const code = generateOrderCode(manualOrder.order_type === 'wholesale' ? 'WH' : 'PP');
    const { error } = await supabase.from('porshmens_orders').insert({
      order_code: code,
      order_type: manualOrder.order_type,
      status: 'paid',
      customer_name: manualOrder.customer_name.trim() || 'Walk-in / WhatsApp Customer',
      customer_phone: manualOrder.customer_phone.trim(),
      delivery_zone: manualOrder.delivery_zone,
      gift_note: manualOrder.gift_note.trim(),
      items: [{ name: manualOrder.item_summary.trim(), qty: 1, priceGhs: Number(manualOrder.total_ghs || 0) }],
      total_ghs: Number(manualOrder.total_ghs || 0),
      currency: 'GHS',
    });
    if (error) flash(`Error: ${error.message}`);
    else {
      setManualOrderOpen(false);
      setManualOrder({
        customer_name: '',
        customer_phone: '',
        order_type: 'retail',
        delivery_zone: 'Atonsu Walk-In / Kumasi',
        item_summary: '',
        total_ghs: '',
        gift_note: '',
      });
      flash(`Logged sale ${code}`);
      loadAdminData();
    }
  };

  // --- REELS (WITH POSTER + REORDER) & REVIEWS ---
  const handleSaveReel = async (e) => {
    e.preventDefault();
    if (!supabase || !reelForm.title.trim() || !reelForm.video_url) {
      flash('Please add a title and upload an MP4 video.');
      return;
    }
    const { error } = await supabase.from('porshmens_reels').insert({
      title: reelForm.title.trim(),
      tag: reelForm.tag || 'TIKTOK UNBOXING',
      product_name: reelForm.product_name.trim(),
      price_ghs: Number(reelForm.price_ghs || 0),
      video_url: reelForm.video_url,
      poster_url: reelForm.poster_url || '',
      display_order: reels.length + 1,
      is_active: true,
    });
    if (error) flash(`Error: ${error.message}`);
    else {
      setReelForm({ title: '', tag: 'TIKTOK UNBOXING', product_name: '', price_ghs: '', video_url: '', poster_url: '' });
      flash('Reel published to storefront!');
      loadAdminData();
    }
  };

  const moveReel = async (reel, dir) => {
    if (!supabase) return;
    const idx = reels.findIndex((r) => r.id === reel.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= reels.length) return;
    const other = reels[swapIdx];
    const orderA = Number(reel.display_order ?? idx + 1);
    const orderB = Number(other.display_order ?? swapIdx + 1);
    await Promise.all([
      supabase.from('porshmens_reels').update({ display_order: orderB === orderA ? orderA + dir : orderB }).eq('id', reel.id),
      supabase.from('porshmens_reels').update({ display_order: orderA }).eq('id', other.id),
    ]);
    flash('Updated reel order');
    loadAdminData();
  };

  const deleteReel = async (reel) => {
    if (!supabase || !window.confirm(`Delete reel "${reel.title}"?`)) return;
    await supabase.from('porshmens_reels').delete().eq('id', reel.id);
    setReels((prev) => prev.filter((r) => r.id !== reel.id));
    flash('Reel removed');
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!supabase || !reviewForm.customer.trim() || !reviewForm.quote.trim()) return;
    const { error } = await supabase.from('porshmens_reviews').insert({
      customer: reviewForm.customer.trim(),
      product: reviewForm.product.trim() || 'Porshmens Perfume',
      tag: reviewForm.tag.trim() || 'VERIFIED BUYER',
      quote: reviewForm.quote.trim(),
      rating: 5,
      display_order: reviews.length + 1,
      is_active: true,
    });
    if (error) flash(`Error: ${error.message}`);
    else {
      setReviewForm({ customer: '', product: '', tag: 'VERIFIED BUYER', quote: '' });
      flash('Client review published live!');
      loadAdminData();
    }
  };

  const deleteReview = async (rev) => {
    if (!supabase) return;
    await supabase.from('porshmens_reviews').delete().eq('id', rev.id);
    setReviews((prev) => prev.filter((r) => r.id !== rev.id));
    flash('Review deleted');
  };

  // --- COUPONS CRUD ---
  const handleAddCoupon = async (e) => {
    e.preventDefault();
    if (!supabase || !couponForm.code.trim()) return;
    const code = couponForm.code.trim().toUpperCase().replace(/\s+/g, '');
    const { error } = await supabase.from('porshmens_coupons').insert({
      code,
      discount_type: couponForm.discount_type,
      discount_value: Number(couponForm.discount_value || 5),
      min_order_ghs: Number(couponForm.min_order_ghs || 0),
      is_active: true,
    });
    if (error) flash(`Coupon error: ${error.message}`);
    else {
      setCouponForm({ code: '', discount_type: 'percent', discount_value: '10', min_order_ghs: '150' });
      flash(`Promo code ${code} is now LIVE!`);
      loadAdminData();
    }
  };

  const toggleCoupon = async (cp) => {
    if (!supabase) return;
    const next = !cp.is_active;
    setCoupons((prev) => prev.map((c) => (c.id === cp.id ? { ...c, is_active: next } : c)));
    await supabase.from('porshmens_coupons').update({ is_active: next }).eq('id', cp.id);
    flash(`${cp.code} ${next ? 'activated' : 'paused'}`);
  };

  const deleteCoupon = async (cp) => {
    if (!supabase) return;
    await supabase.from('porshmens_coupons').delete().eq('id', cp.id);
    setCoupons((prev) => prev.filter((c) => c.id !== cp.id));
    flash(`Deleted ${cp.code}`);
  };

  // --- FULL STORE SETTINGS SAVE ---
  const updateWholesaleTier = (idx, field, val) => {
    const tiers = Array.isArray(settings.wholesale_tiers)
      ? [...settings.wholesale_tiers]
      : [...WHOLESALE_TIERS];
    tiers[idx] = { ...tiers[idx], [field]: val };
    setSettings({ ...settings, wholesale_tiers: tiers });
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from('porshmens_settings').upsert({
      id: 1,
      announcement_text: settings.announcement_text || '',
      whatsapp_number: settings.whatsapp_number || BRAND.whatsappNumber,
      usd_rate: Number(settings.usd_rate || 15.2),
      gbp_rate: Number(settings.gbp_rate || 19.4),
      box_discount_pct: Number(settings.box_discount_pct ?? 5),
      store_hours: settings.store_hours || BRAND.hours,
      store_location: settings.store_location || BRAND.location,
      hero_video_url: settings.hero_video_url || BRAND.assets.heroVideo,
      hero_title: settings.hero_title || 'PORSHMENS PERFUME',
      hero_subtitle: settings.hero_subtitle || '',
      hero_description: settings.hero_description || '',
      contact_email: settings.contact_email || BRAND.email,
      admin_notify_email: settings.admin_notify_email || BRAND.email,
      tiktok_handle: settings.tiktok_handle || BRAND.tiktok,
      instagram_handle: settings.instagram_handle || BRAND.instagram,
      linktree_url: settings.linktree_url || BRAND.linktree,
      delivery_kumasi_ghs: Number(settings.delivery_kumasi_ghs ?? 30),
      delivery_nationwide_ghs: Number(settings.delivery_nationwide_ghs ?? 50),
      delivery_note: settings.delivery_note || '',
      wholesale_tiers: settings.wholesale_tiers || WHOLESALE_TIERS,
      updated_at: new Date().toISOString(),
    });
    if (error) flash(`Error: ${error.message}`);
    else flash('All store settings, Hero, Wholesale & Socials saved live!');
  };

  // --- COMPUTED METRICS & FILTERS ---
  const soldOutProducts = useMemo(
    () => products.filter((p) => !p.in_stock || (p.stock_qty !== null && p.stock_qty === 0)),
    [products]
  );
  const newOrdersCount = useMemo(() => orders.filter((o) => o.status === 'new').length, [orders]);
  const paidRevenueGhs = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'paid' || o.status === 'packed' || o.status === 'delivered')
        .reduce((s, o) => s + Number(o.total_ghs || 0), 0),
    [orders]
  );
  const wholesaleLeadsCount = useMemo(
    () => orders.filter((o) => o.order_type === 'wholesale').length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (stockFilter === 'soldout' && p.in_stock && p.stock_qty !== 0) return false;
      if (stockFilter !== 'all' && stockFilter !== 'soldout' && p.category !== stockFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.house} ${p.category}`.toLowerCase().includes(q);
    });
  }, [products, stockFilter, stockSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'all') return true;
      if (orderFilter === 'surprise_box' || orderFilter === 'wholesale') {
        return o.order_type === orderFilter;
      }
      return o.status === orderFilter;
    });
  }, [orders, orderFilter]);

  const NAV_TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: newOrdersCount },
    { id: 'stock', label: 'Stock', icon: Package, badge: soldOutProducts.length },
    { id: 'reels', label: 'Reels', icon: Film },
    { id: 'store', label: 'Store', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white pb-24 md:pb-12">
      {/* Top Command Header */}
      <header className="sticky top-0 z-30 bg-[#050505]/95 backdrop-blur-xl border-b border-[#D4AF37]/25 px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center"
            title="Back to Live Storefront"
          >
            <ArrowLeft className="w-4 h-4" />
          </a>
          <div className="flex items-center gap-2.5">
            <img src={BRAND.assets.crestGoldSvg} alt="" className="w-8 h-8" />
            <div>
              <p className="font-royal text-sm tracking-[0.16em] text-gold-gradient font-semibold">
                PORSHMENS STUDIO
              </p>
              <p className="text-[10px] text-white/55">Full Boutique Command Board</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 hover:border-[#D4AF37] px-3.5 py-1.5 text-xs font-medium text-white/80"
          >
            Live Store
            <ExternalLink className="w-3 h-3 text-[#D4AF37]" />
          </a>
          {session && (
            <>
              <button
                onClick={loadAdminData}
                aria-label="Refresh live data"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#D4AF37]' : ''}`} />
              </button>
              <button
                onClick={handleLogout}
                className="rounded-full border border-white/15 hover:border-[#D4AF37] px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 pt-6">
        {statusMsg && (
          <div className="mb-4 rounded-2xl bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F6E2A5] px-4 py-3 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4" />
            {statusMsg}
          </div>
        )}

        {!isSupabaseConfigured ? (
          <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#0D0D10] p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37]/15 text-[#F6E2A5] px-3.5 py-1 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4" />
              Supabase Env Missing
            </div>
            <h1 className="font-royal text-2xl text-white">Connect Your Supabase Keys</h1>
          </div>
        ) : !session ? (
          <form
            onSubmit={handleLogin}
            className="max-w-md mx-auto rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-6 sm:p-8 space-y-5 mt-8 shadow-2xl"
          >
            <div className="text-center space-y-2">
              <img src={BRAND.assets.crestGoldSvg} alt="" className="w-16 h-16 mx-auto" />
              <h1 className="font-royal text-2xl text-gold-gradient">Porshmens Studio</h1>
              <p className="text-xs text-white/60">
                Sign in to manage inventory, orders, promo codes, hero video, TikTok reels &amp; wholesale
              </p>
            </div>
            {authError && (
              <p className="rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 px-3.5 py-2.5 text-xs">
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
              className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-sm font-bold cursor-pointer shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
            >
              {loading ? 'Signing in...' : 'Enter Management Board'}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            {/* Desktop 5-Tab Bar */}
            <div className="hidden md:grid grid-cols-5 gap-2 rounded-full bg-white/[0.04] border border-white/10 p-1.5">
              {NAV_TABS.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`py-2.5 px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      tab === t.id ? 'bg-gold-gradient text-[#050505]' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                    {t.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                          tab === t.id ? 'bg-[#050505] text-[#F6E2A5]' : 'bg-[#D4AF37]/25 text-[#F6E2A5]'
                        }`}
                      >
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ==================== TAB 1: OVERVIEW ==================== */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div className="rounded-2xl sm:rounded-3xl bg-[#0D0D10] border border-white/10 p-4 sm:p-5">
                    <p className="text-[10.5px] uppercase tracking-wider text-white/55">Live Catalog</p>
                    <p className="font-royal text-3xl text-white mt-1">{products.length}</p>
                    <p className="text-[11px] text-emerald-300 mt-1">
                      {products.length - soldOutProducts.length} in stock
                    </p>
                  </div>
                  <div className="rounded-2xl sm:rounded-3xl bg-[#0D0D10] border border-[#D4AF37]/30 p-4 sm:p-5">
                    <p className="text-[10.5px] uppercase tracking-wider text-[#D4AF37]">New Orders</p>
                    <p className="font-royal text-3xl text-gold-gradient mt-1">{newOrdersCount}</p>
                    <p className="text-[11px] text-white/60 mt-1">{orders.length} total logged</p>
                  </div>
                  <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#061812] to-[#0B251C] border border-emerald-500/25 p-4 sm:p-5">
                    <p className="text-[10.5px] uppercase tracking-wider text-emerald-300">Confirmed Sales</p>
                    <p className="font-royal text-2xl sm:text-3xl text-white mt-1">
                      GHS {paidRevenueGhs.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-emerald-200/70 mt-1">{wholesaleLeadsCount} wholesale leads</p>
                  </div>
                  <div className="rounded-2xl sm:rounded-3xl bg-[#0D0D10] border border-[#9E1B32]/40 p-4 sm:p-5">
                    <p className="text-[10.5px] uppercase tracking-wider text-red-300">Sold Out Alerts</p>
                    <p className="font-royal text-3xl text-white mt-1">{soldOutProducts.length}</p>
                    <p className="text-[11px] text-white/60 mt-1">{coupons.filter((c) => c.is_active).length} active coupons</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <button
                    onClick={() => {
                      setTab('stock');
                      openNewProduct();
                    }}
                    className="rounded-2xl bg-gold-gradient text-[#050505] p-4 text-left font-semibold text-xs flex flex-col gap-2 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                    Add New Scent
                  </button>
                  <button
                    onClick={() => {
                      setTab('orders');
                      setManualOrderOpen(true);
                    }}
                    className="rounded-2xl bg-[#0D0D10] border border-white/12 hover:border-[#D4AF37] p-4 text-left font-semibold text-xs flex flex-col gap-2 cursor-pointer"
                  >
                    <ClipboardList className="w-5 h-5 text-[#D4AF37]" />
                    Log Walk-In Sale
                  </button>
                  <button
                    onClick={() => setTab('reels')}
                    className="rounded-2xl bg-[#0D0D10] border border-white/12 hover:border-[#D4AF37] p-4 text-left font-semibold text-xs flex flex-col gap-2 cursor-pointer"
                  >
                    <Film className="w-5 h-5 text-[#D4AF37]" />
                    Upload TikTok Reel
                  </button>
                  <button
                    onClick={() => setTab('store')}
                    className="rounded-2xl bg-[#0D0D10] border border-white/12 hover:border-[#D4AF37] p-4 text-left font-semibold text-xs flex flex-col gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                    Hero, Promos &amp; Bulk
                  </button>
                </div>

                {soldOutProducts.length > 0 && (
                  <div className="rounded-3xl border border-[#9E1B32]/40 bg-[#140A0D] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-royal text-lg text-white">Restock Queue</h2>
                      <span className="text-[11px] text-red-200">{soldOutProducts.length} items out of stock</span>
                    </div>
                    <div className="space-y-2">
                      {soldOutProducts.map((p) => (
                        <div
                          key={p.id}
                          className="rounded-2xl bg-black/50 border border-white/10 p-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={p.flacon_url} alt="" className="w-10 h-11 object-contain" />
                            <div className="min-w-0">
                              <p className="font-editorial text-base truncate">{p.name}</p>
                              <p className="text-[11px] text-white/55">GHS {p.price_ghs}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => toggleStock(p)}
                            className="rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer flex-shrink-0"
                          >
                            Mark In Stock ✓
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 2: ORDERS & CSV EXPORT ==================== */}
            {tab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {[
                      { id: 'all', label: `All (${orders.length})` },
                      { id: 'new', label: `New (${newOrdersCount})` },
                      { id: 'paid', label: 'MoMo Paid' },
                      { id: 'packed', label: 'Packed' },
                      { id: 'delivered', label: 'Delivered' },
                      { id: 'surprise_box', label: 'Birthday Boxes' },
                      { id: 'wholesale', label: 'Wholesale' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setOrderFilter(f.id)}
                        className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11.5px] font-semibold border cursor-pointer ${
                          orderFilter === f.id
                            ? 'bg-gold-gradient text-[#050505] border-transparent'
                            : 'border-white/15 bg-white/[0.04] text-white/75'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={exportOrdersCsv}
                      disabled={filteredOrders.length === 0}
                      className="rounded-full border border-white/20 hover:border-[#D4AF37] disabled:opacity-40 px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Export CSV
                    </button>
                    <button
                      onClick={() => setManualOrderOpen((v) => !v)}
                      className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Log Sale
                    </button>
                  </div>
                </div>

                {manualOrderOpen && (
                  <form
                    onSubmit={handleCreateManualOrder}
                    className="rounded-3xl border border-[#D4AF37]/35 bg-[#0D0D10] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-royal text-base text-[#F6E2A5]">Log Walk-In or WhatsApp Sale</h3>
                      <button type="button" onClick={() => setManualOrderOpen(false)} className="text-white/50 cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={manualOrder.customer_name}
                        onChange={(e) => setManualOrder({ ...manualOrder, customer_name: e.target.value })}
                        placeholder="Customer Name"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={manualOrder.customer_phone}
                        onChange={(e) => setManualOrder({ ...manualOrder, customer_phone: e.target.value })}
                        placeholder="Phone (e.g. 055...)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        required
                        value={manualOrder.item_summary}
                        onChange={(e) => setManualOrder({ ...manualOrder, item_summary: e.target.value })}
                        placeholder="Items (e.g. Khamrah + Cuff Bracelet)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        required
                        type="number"
                        value={manualOrder.total_ghs}
                        onChange={(e) => setManualOrder({ ...manualOrder, total_ghs: e.target.value })}
                        placeholder="Amount Paid (GHS)"
                        className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-full bg-gold-gradient text-[#050505] px-6 py-2.5 text-xs font-bold cursor-pointer"
                    >
                      Save Confirmed Sale
                    </button>
                  </form>
                )}

                {filteredOrders.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-[#0D0D10] p-10 text-center space-y-2">
                    <ClipboardList className="w-8 h-8 text-[#D4AF37] mx-auto opacity-80" />
                    <p className="font-editorial text-xl">No orders in this filter yet</p>
                    <p className="text-xs text-white/55 max-w-sm mx-auto">
                      Every bag checkout, birthday surprise box, restock reservation, and wholesale
                      request from your storefront automatically lands here live.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map((order) => {
                      const typeMeta = ORDER_TYPE_META[order.order_type] || ORDER_TYPE_META.retail;
                      const cleanCustPhone = String(order.customer_phone || '').replace(/[^\d]/g, '');
                      const waCustomerPhone = cleanCustPhone.startsWith('0')
                        ? `233${cleanCustPhone.slice(1)}`
                        : cleanCustPhone;

                      return (
                        <div
                          key={order.id}
                          className="rounded-3xl border border-white/12 bg-[#0D0D10] p-4 sm:p-5 space-y-3.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-royal text-base font-semibold text-[#F6E2A5]">
                                  {order.order_code}
                                </span>
                                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${typeMeta.cls}`}>
                                  {typeMeta.label}
                                </span>
                                {order.coupon_code && (
                                  <span className="rounded-full bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 text-[10px] font-semibold">
                                    {order.coupon_code} (-GHS {order.discount_ghs || 0})
                                  </span>
                                )}
                                <span className="text-[11px] text-white/45">
                                  {new Date(order.created_at).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-white">
                                {order.customer_name || 'Web Shopper'}
                                {order.customer_phone ? ` · ${order.customer_phone}` : ''}
                              </p>
                              <p className="text-xs text-white/60">
                                {order.delivery_zone}
                                {order.delivery_note ? ` — ${order.delivery_note}` : ''}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="font-royal text-xl text-gold-gradient font-semibold">
                                {Number(order.total_ghs) > 0
                                  ? `GHS ${Number(order.total_ghs).toLocaleString()}`
                                  : 'Quote Lead'}
                              </p>
                              <button
                                onClick={() => deleteOrder(order)}
                                className="text-[11px] text-white/35 hover:text-red-400 mt-1 cursor-pointer"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {Array.isArray(order.items) && order.items.length > 0 && (
                            <div className="rounded-2xl bg-black/45 border border-white/8 p-3 space-y-1 text-xs text-white/80">
                              {order.items.map((it, idx) => (
                                <div key={idx} className="flex justify-between gap-3">
                                  <span>
                                    {it.qty ? `${it.qty}× ` : ''}
                                    {it.name}
                                    {it.subtitle ? ` (${it.subtitle})` : ''}
                                  </span>
                                  {it.priceGhs > 0 && (
                                    <span className="text-[#F6E2A5] flex-shrink-0">
                                      GHS {(it.priceGhs * (it.qty || 1)).toLocaleString()}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {order.gift_note && (
                            <div className="rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 px-3.5 py-2 text-xs text-[#F6E2A5]">
                              <strong>Gift Card Note:</strong> “{order.gift_note}”
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                            <div className="flex flex-wrap gap-1.5">
                              {ORDER_STATUSES.map((st) => (
                                <button
                                  key={st.id}
                                  onClick={() => updateOrderStatus(order, st.id)}
                                  className={`px-3 py-1 rounded-full text-[10.5px] font-semibold border transition-all cursor-pointer ${
                                    order.status === st.id
                                      ? st.cls
                                      : 'border-white/10 text-white/45 hover:text-white'
                                  }`}
                                >
                                  {st.label}
                                </button>
                              ))}
                            </div>

                            {waCustomerPhone && (
                              <a
                                href={buildStoreWhatsAppUrl(
                                  `Hello ${order.customer_name || ''}! Thank you for ordering from Porshmens Perfume (Ref: ${order.order_code}). We've received your order!`,
                                  waCustomerPhone
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 px-3.5 py-1.5 text-[11px] font-semibold inline-flex items-center gap-1.5"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Reply Customer
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 3: STOCK & 1-TAP REORDER ==================== */}
            {tab === 'stock' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={stockSearch}
                      onChange={(e) => setStockSearch(e.target.value)}
                      placeholder="Search bottle, giftset, or brand..."
                      className="w-full rounded-full bg-white/[0.05] border border-white/15 pl-10 pr-4 py-2 text-xs focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={openNewProduct}
                    className="rounded-full bg-gold-gradient text-[#050505] px-5 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Product
                  </button>
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {[
                    { id: 'all', label: `All (${products.length})` },
                    { id: 'perfume', label: 'Perfumes' },
                    { id: 'giftset', label: 'Gift Sets' },
                    { id: 'spray', label: 'Sprays' },
                    { id: 'accessory', label: 'Jewelry' },
                    { id: 'soldout', label: `Sold Out (${soldOutProducts.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setStockFilter(f.id)}
                      className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        stockFilter === f.id
                          ? 'bg-gold-gradient text-[#050505] border-transparent'
                          : 'border-white/15 bg-white/[0.04] text-white/75'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-2xl border border-white/10 bg-[#0D0D10] p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3"
                    >
                      {/* 1-Tap Up/Down Order Arrows */}
                      <div className="flex flex-col gap-0.5 flex-shrink-0">
                        <button
                          onClick={() => moveProduct(prod, -1)}
                          aria-label="Move up"
                          className="w-6 h-6 rounded-md bg-white/[0.04] hover:bg-[#D4AF37]/20 text-white/60 hover:text-[#F6E2A5] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveProduct(prod, 1)}
                          aria-label="Move down"
                          className="w-6 h-6 rounded-md bg-white/[0.04] hover:bg-[#D4AF37]/20 text-white/60 hover:text-[#F6E2A5] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>

                      <img
                        src={prod.flacon_url}
                        alt={prod.name}
                        className="w-11 h-13 object-contain rounded-xl bg-white/[0.04] p-1 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-editorial text-base sm:text-lg leading-tight truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-white/55 truncate">
                          {prod.house} · {prod.category}
                          {prod.stock_qty !== null && prod.stock_qty !== undefined
                            ? ` · Qty: ${prod.stock_qty}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <input
                          type="number"
                          defaultValue={prod.price_ghs}
                          onBlur={(e) => updatePrice(prod, e.target.value)}
                          title="Edit GHS Price"
                          className="w-16 sm:w-20 rounded-xl bg-white/[0.06] border border-white/15 px-2 py-1.5 text-xs font-semibold text-[#F6E2A5] text-right"
                        />
                        <button
                          onClick={() => toggleStock(prod)}
                          className={`rounded-full px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-[11px] font-semibold cursor-pointer ${
                            prod.in_stock && prod.stock_qty !== 0
                              ? prod.stock_qty !== null && prod.stock_qty <= 3
                                ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-[#9E1B32]/40 text-red-200 border border-red-400/40'
                          }`}
                        >
                          {!prod.in_stock || prod.stock_qty === 0
                            ? 'Sold Out'
                            : prod.stock_qty !== null && prod.stock_qty <= 3
                              ? `Left: ${prod.stock_qty}`
                              : 'In Stock'}
                        </button>
                        <button
                          onClick={() => openEditProduct(prod)}
                          aria-label="Edit product"
                          className="w-8 h-8 rounded-full border border-white/15 hover:border-[#D4AF37] flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(prod)}
                          aria-label="Delete product"
                          className="w-8 h-8 rounded-full border border-white/10 hover:border-red-400 text-white/45 hover:text-red-400 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TAB 4: REELS (REORDER + POSTER) & REVIEWS ==================== */}
            {tab === 'reels' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleSaveReel}
                  className="rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-5 space-y-3"
                >
                  <h2 className="font-royal text-lg text-[#F6E2A5]">Upload TikTok Unboxing / Review Video</h2>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/50 p-4 text-xs font-semibold text-[#F6E2A5] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploading === 'reel'
                        ? 'Uploading video...'
                        : reelForm.video_url
                          ? '✓ Video Ready (Tap to replace)'
                          : 'Upload 9:16 MP4 Video'}
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'reels', 'reel');
                          if (url) setReelForm((f) => ({ ...f, video_url: url }));
                        }}
                      />
                    </label>
                    <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-white/25 p-4 text-xs font-semibold text-white/75 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploading === 'reelPoster'
                        ? 'Uploading poster...'
                        : reelForm.poster_url
                          ? '✓ Poster Uploaded'
                          : 'Cover Thumbnail (Optional)'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'reels', 'reelPoster');
                          if (url) setReelForm((f) => ({ ...f, poster_url: url }));
                        }}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-xs font-bold cursor-pointer"
                  >
                    Publish TikTok Reel Live
                  </button>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {reels.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-white/10 bg-[#0D0D10] p-2.5 space-y-2">
                      <video
                        src={r.video_url}
                        poster={r.poster_url || undefined}
                        muted
                        playsInline
                        className="w-full aspect-[9/16] rounded-xl object-cover bg-black"
                      />
                      <p className="text-xs font-semibold truncate">{r.title}</p>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex gap-1">
                          <button
                            onClick={() => moveReel(r, -1)}
                            className="w-6 h-6 rounded bg-white/[0.06] hover:bg-[#D4AF37]/20 flex items-center justify-center cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => moveReel(r, 1)}
                            className="w-6 h-6 rounded bg-white/[0.06] hover:bg-[#D4AF37]/20 flex items-center justify-center cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => deleteReel(r)}
                          className="text-white/40 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Verified Customer Reviews Manager */}
                <form
                  onSubmit={handleSaveReview}
                  className="rounded-3xl border border-white/12 bg-[#0D0D10] p-5 space-y-3"
                >
                  <h2 className="font-royal text-lg text-white flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#D4AF37]" />
                    Add 5-Star Client Review
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      value={reviewForm.customer}
                      onChange={(e) => setReviewForm({ ...reviewForm, customer: e.target.value })}
                      placeholder="Customer (e.g. Ama K. · Kumasi)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={reviewForm.product}
                      onChange={(e) => setReviewForm({ ...reviewForm, product: e.target.value })}
                      placeholder="Product Bought"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <input
                      value={reviewForm.tag}
                      onChange={(e) => setReviewForm({ ...reviewForm, tag: e.target.value })}
                      placeholder="Badge (SURPRISE GIFT)"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <input
                    required
                    value={reviewForm.quote}
                    onChange={(e) => setReviewForm({ ...reviewForm, quote: e.target.value })}
                    placeholder="What did the customer say?"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-white text-[#050505] hover:bg-[#D4AF37] px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Publish Review
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {reviews.map((rv) => (
                    <div key={rv.id} className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4 flex justify-between gap-3">
                      <div>
                        <p className="font-editorial text-base text-white">“{rv.quote}”</p>
                        <p className="text-[11px] text-[#F6E2A5] mt-1.5">
                          {rv.customer} · {rv.product}
                        </p>
                      </div>
                      <button onClick={() => deleteReview(rv)} className="text-white/35 hover:text-red-400 self-start cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TAB 5: FULL STORE, COUPONS, HERO & WHOLESALE ==================== */}
            {tab === 'store' && (
              <div className="space-y-6">
                {/* 1) PROMO / COUPON CODES MANAGER */}
                <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-5 sm:p-7 space-y-4">
                  <h2 className="font-royal text-xl text-[#F6E2A5] flex items-center gap-2">
                    <Tag className="w-5 h-5 text-[#D4AF37]" />
                    Promo &amp; TikTok Discount Codes
                  </h2>
                  <form onSubmit={handleAddCoupon} className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <input
                      required
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                      placeholder="CODE (e.g. BIRTHDAY10)"
                      className="col-span-2 sm:col-span-2 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-xs uppercase"
                    />
                    <select
                      value={couponForm.discount_type}
                      onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                      className="rounded-xl bg-[#16161A] border border-white/15 px-3 py-2.5 text-xs"
                    >
                      <option value="percent">% Off</option>
                      <option value="fixed">GHS Off</option>
                    </select>
                    <input
                      required
                      type="number"
                      value={couponForm.discount_value}
                      onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })}
                      placeholder="Amount"
                      className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="col-span-2 sm:col-span-1 rounded-full bg-gold-gradient text-[#050505] py-2.5 text-xs font-bold cursor-pointer"
                    >
                      + Create
                    </button>
                  </form>

                  <div className="space-y-2">
                    {coupons.map((cp) => (
                      <div
                        key={cp.id}
                        className="rounded-2xl bg-black/45 border border-white/10 px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <span className="font-royal text-sm font-semibold text-[#F6E2A5]">{cp.code}</span>
                          <span className="text-xs text-white/65 ml-2.5">
                            {cp.discount_type === 'fixed' ? `GHS ${cp.discount_value} Off` : `${cp.discount_value}% Off`}
                            {cp.min_order_ghs > 0 ? ` · Min GHS ${cp.min_order_ghs}` : ''} · Used {cp.usage_count || 0}×
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleCoupon(cp)}
                            className={`rounded-full px-3 py-1 text-[10.5px] font-semibold cursor-pointer ${
                              cp.is_active
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-white/10 text-white/50 border border-white/15'
                            }`}
                          >
                            {cp.is_active ? 'Active' : 'Paused'}
                          </button>
                          <button onClick={() => deleteCoupon(cp)} className="text-white/40 hover:text-red-400 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2) FULL STORE, HERO FILM, WHOLESALE & SOCIALS SETTINGS FORM */}
                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-3xl border border-[#D4AF37]/30 bg-[#0D0D10] p-5 sm:p-7 space-y-6"
                >
                  {/* Hero Film & Headline */}
                  <div className="space-y-3 border-b border-white/10 pb-6">
                    <h2 className="font-royal text-xl text-[#F6E2A5]">Hero Cinema Film &amp; Headlines</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Hero Title</label>
                        <input
                          value={settings.hero_title || ''}
                          onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Hero Subtitle</label>
                        <input
                          value={settings.hero_subtitle || ''}
                          onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <input
                      value={settings.hero_description || ''}
                      onChange={(e) => setSettings({ ...settings, hero_description: e.target.value })}
                      placeholder="Hero description..."
                      className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                    />
                    <label className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/45 p-3.5 text-xs font-semibold text-[#F6E2A5] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      {uploading === 'heroVideo'
                        ? 'Uploading new Hero film...'
                        : 'Upload New Seasonal Hero Video (.mp4)'}
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'hero', 'heroVideo');
                          if (url) setSettings((s) => ({ ...s, hero_video_url: url }));
                        }}
                      />
                    </label>
                  </div>

                  {/* Promo Banner */}
                  <div className="space-y-2 border-b border-white/10 pb-6">
                    <h2 className="font-royal text-xl text-[#F6E2A5]">Top Promo Banner &amp; Delivery</h2>
                    <input
                      type="text"
                      value={settings.announcement_text || ''}
                      onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                      placeholder="Announcement bar text (blank to hide)..."
                      className="w-full rounded-2xl bg-white/[0.05] border border-white/15 px-4 py-3 text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {BANNER_PRESETS.map((preset, i) => (
                        <button
                          type="button"
                          key={i}
                          onClick={() => setSettings({ ...settings, announcement_text: preset })}
                          className="rounded-full border border-white/15 hover:border-[#D4AF37] px-3 py-1 text-[10.5px] text-white/70 cursor-pointer"
                        >
                          {preset ? `Preset ${i + 1}` : 'Hide Banner'}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Kumasi Delivery (GHS)</label>
                        <input
                          type="number"
                          value={settings.delivery_kumasi_ghs ?? 30}
                          onChange={(e) => setSettings({ ...settings, delivery_kumasi_ghs: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Nationwide Delivery (GHS)</label>
                        <input
                          type="number"
                          value={settings.delivery_nationwide_ghs ?? 50}
                          onChange={(e) => setSettings({ ...settings, delivery_nationwide_ghs: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Surprise Box Discount (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="30"
                          value={settings.box_discount_pct ?? 5}
                          onChange={(e) => setSettings({ ...settings, box_discount_pct: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact, Order Alert Email, Socials & Exchange Rates */}
                  <div className="space-y-3 border-b border-white/10 pb-6">
                    <h2 className="font-royal text-xl text-[#F6E2A5]">Contact, Order Alerts, Socials &amp; Rates</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-white/60 block mb-1">WhatsApp Business Number</label>
                        <input
                          value={settings.whatsapp_number || ''}
                          onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Order Alert Email (Resend)</label>
                        <input
                          type="email"
                          value={settings.admin_notify_email || ''}
                          onChange={(e) => setSettings({ ...settings, admin_notify_email: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Public Contact Email</label>
                        <input
                          type="email"
                          value={settings.contact_email || ''}
                          onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">TikTok / Linktree URL</label>
                        <input
                          value={settings.linktree_url || ''}
                          onChange={(e) => setSettings({ ...settings, linktree_url: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">TikTok Handle</label>
                        <input
                          value={settings.tiktok_handle || ''}
                          onChange={(e) => setSettings({ ...settings, tiktok_handle: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Instagram Handle</label>
                        <input
                          value={settings.instagram_handle || ''}
                          onChange={(e) => setSettings({ ...settings, instagram_handle: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Store Location</label>
                        <input
                          value={settings.store_location || ''}
                          onChange={(e) => setSettings({ ...settings, store_location: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Opening Hours</label>
                        <input
                          value={settings.store_hours || ''}
                          onChange={(e) => setSettings({ ...settings, store_hours: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Live USD Rate (1 USD in GHS)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={settings.usd_rate || 15.2}
                          onChange={(e) => setSettings({ ...settings, usd_rate: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-white/60 block mb-1">Live GBP Rate (1 GBP in GHS)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={settings.gbp_rate || 19.4}
                          onChange={(e) => setSettings({ ...settings, gbp_rate: e.target.value })}
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Wholesale Tiers Live Editor */}
                  <div className="space-y-3">
                    <h2 className="font-royal text-xl text-[#F6E2A5]">Wholesale &amp; Reseller Tiers</h2>
                    {(settings.wholesale_tiers || WHOLESALE_TIERS).map((tier, idx) => (
                      <div key={tier.id || idx} className="rounded-2xl bg-black/45 border border-white/10 p-4 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            value={tier.title || ''}
                            onChange={(e) => updateWholesaleTier(idx, 'title', e.target.value)}
                            placeholder="Tier Title"
                            className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs font-semibold"
                          />
                          <input
                            value={tier.qty || ''}
                            onChange={(e) => updateWholesaleTier(idx, 'qty', e.target.value)}
                            placeholder="Bottle Range"
                            className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs"
                          />
                          <input
                            value={tier.discount || ''}
                            onChange={(e) => updateWholesaleTier(idx, 'discount', e.target.value)}
                            placeholder="Tier Badge"
                            className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs"
                          />
                        </div>
                        <input
                          value={tier.perks || ''}
                          onChange={(e) => updateWholesaleTier(idx, 'perks', e.target.value)}
                          placeholder="Wholesale benefits..."
                          className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs text-white/80"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto rounded-full bg-gold-gradient text-[#050505] px-8 py-3.5 text-xs font-bold cursor-pointer shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
                  >
                    Save All Live Store Settings
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FULL PRODUCT EDITOR MODAL (WITH LOW-STOCK QTY COUNTER) */}
      {editorOpen && (
        <div
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#0D0D10] border-t sm:border border-[#D4AF37]/35 rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 space-y-4 max-h-[92svh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-royal text-xl text-gold-gradient">
                {form.id ? `Edit ${form.name}` : 'Add New Scent / Gift'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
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
                className="col-span-2 sm:col-span-1 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
              />
              <input
                value={form.house}
                onChange={(e) => setForm({ ...form, house: e.target.value })}
                placeholder="Brand / House (e.g. Lattafa)"
                className="col-span-2 sm:col-span-1 rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                type="number"
                value={form.price_ghs}
                onChange={(e) => setForm({ ...form, price_ghs: e.target.value })}
                placeholder="Price GHS (e.g. 380)"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
              />
              <input
                type="number"
                min="0"
                value={form.stock_qty}
                onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                placeholder="Bottles Left (blank = unlimited)"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
                className="rounded-xl bg-[#16161A] border border-white/15 px-3 py-2.5 text-sm"
              >
                <option value="big-boss">Big Boss &amp; Oud</option>
                <option value="sweet-gourmand">Sweet &amp; Gourmand</option>
                <option value="night-intense">Night Out &amp; Intense</option>
                <option value="fresh-everyday">Fresh &amp; Everyday</option>
              </select>
              <input
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="Badge (Trending / Best Seller)"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
              />
            </div>

            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="Short luxury scent description..."
              className="w-full rounded-xl bg-white/[0.05] border border-white/15 px-3.5 py-2.5 text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                value={form.top_notes}
                onChange={(e) => setForm({ ...form, top_notes: e.target.value })}
                placeholder="Top Notes (comma separated)"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs"
              />
              <input
                value={form.heart_notes}
                onChange={(e) => setForm({ ...form, heart_notes: e.target.value })}
                placeholder="Heart Notes"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs"
              />
              <input
                value={form.base_notes}
                onChange={(e) => setForm({ ...form, base_notes: e.target.value })}
                placeholder="Base Notes"
                className="rounded-xl bg-white/[0.05] border border-white/15 px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/50 p-4 text-xs font-semibold text-[#F6E2A5] cursor-pointer text-center">
                {form.flacon_url ? (
                  <img src={form.flacon_url} alt="" className="h-16 object-contain" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span>
                  {uploading === 'flacon'
                    ? 'Optimizing & uploading...'
                    : form.flacon_url
                      ? 'Replace Main Bottle Photo'
                      : 'Upload Main Bottle Photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const url = await uploadMedia(e.target.files?.[0], 'products', 'flacon');
                    if (url) setForm((f) => ({ ...f, flacon_url: url }));
                  }}
                />
              </label>

              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 p-4 text-xs font-semibold text-white/75 cursor-pointer text-center">
                {form.boxed_url ? (
                  <img src={form.boxed_url} alt="" className="h-16 object-contain rounded" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span>
                  {uploading === 'boxed'
                    ? 'Uploading box photo...'
                    : form.boxed_url
                      ? 'Replace Real Box Photo'
                      : 'Upload Real Box Photo (Optional)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const url = await uploadMedia(e.target.files?.[0], 'products', 'boxed');
                    if (url) setForm((f) => ({ ...f, boxed_url: url }));
                  }}
                />
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.in_stock}
                  onChange={(e) => setForm({ ...form, in_stock: e.target.checked })}
                  className="accent-[#D4AF37]"
                />
                Available In Stock
              </label>
              <button
                type="submit"
                className="rounded-full bg-gold-gradient text-[#050505] px-7 py-3 text-xs font-bold cursor-pointer"
              >
                {form.id ? 'Save Live Changes' : 'Publish to Store'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NATIVE MOBILE BOTTOM TAB BAR (< md) */}
      {session && (
        <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#050505]/96 backdrop-blur-xl border-t border-[#D4AF37]/25 px-2 py-2 grid grid-cols-5 gap-1">
          {NAV_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[#F6E2A5] bg-[#D4AF37]/15' : 'text-white/55'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{t.label}</span>
                {t.badge > 0 && (
                  <span className="absolute top-1 right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D4AF37] text-[#050505] text-[9px] font-bold flex items-center justify-center">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
