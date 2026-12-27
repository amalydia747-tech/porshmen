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
  Sun,
  Moon,
  Image as ImageIcon,
  Copy,
  Flame,
  ShieldCheck,
  Gift,
  Wand2,
  Zap,
  Users,
  SlidersHorizontal,
  Eye,
  Phone,
  MapPin,
  CreditCard,
  Bell,
  BellRing,
  CheckCheck,
  Fingerprint,
  HelpCircle,
  Layers,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import DeleteConfirmModal from './DeleteConfirmModal';
import { BRAND, WHOLESALE_TIERS } from '../data/catalog';
import {
  DEFAULT_STORE,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_TRUST_PILLARS,
  DEFAULT_WHOLESALE_BRANDS,
  buildStoreWhatsAppUrl,
  compressImageFile,
  extractVideoThumbnail,
  generateOrderCode,
} from '../lib/storeSync';
import { removeBackgroundAI, removeSolidBackgroundFast } from '../utils/bgRemover';
import {
  resolveCloudinaryConfig,
  uploadToCloudinary,
  getCloudinaryVideoPoster,
  isCloudinaryUrl,
  optimizeCloudinaryUrl,
  PHOTO_STUDIO_PRESETS,
  applyPhotoStudioPreset,
} from '../utils/cloudinary';
import InstallAppButton from './InstallAppButton';
import TurnstileWidget, { verifyTurnstileToken } from './TurnstileWidget';
import {
  isPushSupported,
  isIosBrowserNotInstalled,
  getActivePushSubscription,
  enableBackgroundPush,
  disableBackgroundPush,
  playNotificationChime,
  formatRelativeTime,
} from '../utils/adminPush';
import {
  isBiometricSupported,
  getBiometricLabel,
  hasLocalDevicePasskey,
  registerAdminBiometric,
  loginWithAdminBiometric,
} from '../utils/adminPasskey';

const PAYSTACK_GH_FEE_RATE = 0.0195;
const LIVE_STORE_ORIGIN =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? ''
    : 'https://porshmensperfume.com';

function calcPriceWithPaystackFee(baseGhs) {
  const n = Number(baseGhs);
  if (!Number.isFinite(n) || n <= 0) return '';
  return String(Math.ceil(n / (1 - PAYSTACK_GH_FEE_RATE)));
}

function calcPaystackFee(grossGhs) {
  const n = Number(grossGhs);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Number((n * PAYSTACK_GH_FEE_RATE).toFixed(2));
}

const IMAGE_SIZE_GUIDES = {
  banner: {
    label: 'Hero Banners',
    ratio: '16:9 Wide',
    dimensions: '1920 × 1080 px',
    mobileTip:
      'Keep your perfume bottle, gift box, or main subject near the center-right. Leave breathing room on the left and bottom so the title and buttons never cover your product on phones or laptops.',
    prompts: [
      {
        title: 'Dark Gold Perfume Campaign Banner',
        desc: 'Best for Lattafa, Afnan, Armaf & new bottle drops',
        text: 'Wide 16:9 luxury perfume advertising banner (1920x1080) for Porshmens Perfume boutique. Place [YOUR PERFUME BOTTLE NAME] on the right side atop dark obsidian black marble with soft warm metallic gold rim lighting and subtle golden bokeh glow. Leave clean dark empty space on the left half for website headline text. Ultra-sharp studio commercial photography, rich black and champagne gold palette, no text, no watermark, landscape 16:9.',
      },
      {
        title: 'Birthday Surprise Box & Gift Banner',
        desc: 'Best for holiday, birthday, Valentine & Mother’s Day promos',
        text: 'Wide 16:9 luxury gift boutique banner (1920x1080) featuring an open matte black rigid perfume gift box tied with a satin champagne-gold ribbon, velvet interior holding a gold perfume flacon and dainty 18k gold jewelry, surrounded by soft blush-rose and warm gold lighting on the right side. Clean darker gradient space on the left for text overlay. High-end editorial photography, crisp details, no text, landscape 16:9.',
      },
      {
        title: 'Clean Editorial Sale / New Arrivals Banner',
        desc: 'Best for bright seasonal offers & multi-bottle displays',
        text: 'Wide 16:9 modern luxury fragrance storefront banner (1920x1080) showing three Middle Eastern luxury perfume bottles arranged cleanly on warm travertine stone with soft golden hour sunlight shadows on the right side and smooth uncluttered space on the left for storefront headlines. Magazine-quality studio lighting, minimalist luxury aesthetic, no text, no logos, landscape 16:9.',
      },
    ],
  },
  product: {
    label: 'Product Photos',
    ratio: '1:1 Square',
    dimensions: '1000 × 1000 px',
    mobileTip:
      'Use a centered square photo with a clean solid white or light grey backdrop and a little space around the cap and base. Then tap "Remove Background" in the editor for a crisp floating look.',
    prompts: [
      {
        title: 'Clean Floating Studio Perfume Shot',
        desc: 'Ideal for Scent Bar & All Products catalog grid',
        text: 'Square 1:1 e-commerce product photography (1000x1000) of [YOUR PERFUME BOTTLE NAME] standing upright and centered on a pure solid white background, soft natural shadow directly beneath the bottle, crisp glass reflections, studio softbox lighting, full bottle visible with generous margin around all four sides, no props, no text, no watermark, 1:1 square.',
      },
      {
        title: 'Gold Jewelry / Giftset Studio Shot',
        desc: 'Ideal for necklaces, bracelets, anklets & mini gift sets',
        text: 'Square 1:1 luxury jewelry e-commerce photo (1000x1000) of [YOUR ITEM, e.g. 18k champagne gold cuff bangle] neatly centered on a pure clean white studio backdrop with subtle soft contact shadow, bright realistic metallic shine, ultra-sharp macro focus, plenty of breathing room around edges, no hands, no text, 1:1 square.',
      },
    ],
  },
  reel: {
    label: 'Video Reels',
    ratio: '9:16 Vertical',
    dimensions: '1080 × 1920 px',
    mobileTip:
      'Film upright on your phone (5 to 20 seconds, MP4) in bright daylight or ring-light. After uploading, tap "Auto-Grab Frame" to pull the sharpest thumbnail straight from your video.',
    prompts: [
      {
        title: 'Vertical Reel Cover / Story Poster',
        desc: 'If you want a custom vertical cover image for a video',
        text: 'Vertical 9:16 luxury fragrance reel cover photo (1080x1920) of [YOUR PERFUME / GIFT BOX] resting on polished black marble with warm metallic gold glow and crisp glass highlights, centered composition with clean space at top and bottom, luxury editorial style, no text, portrait 9:16.',
      },
    ],
  },
};

const HERO_CTA_TARGETS = [
  { value: 'scent-bar', label: 'The Scent Bar (Perfumes)' },
  { value: 'gift-atelier', label: 'Birthday Surprise Box Studio' },
  { value: 'sprays-jewelry', label: 'Body Sprays, Jewelry & Wholesale' },
  { value: 'reviews', label: 'Customer Reviews & Reels' },
];

const EMPTY_PRODUCT = {
  id: null,
  category: 'perfume',
  sub_category: '',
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
  in_surprise_box: true,
  box_slot: 'auto',
  stock_qty: '',
  display_order: 10,
};

const AURA_SWATCHES = [
  { name: 'Liquid Gold', hex: '#D4AF37' },
  { name: 'Warm Amber', hex: '#D4842A' },
  { name: 'Ruby Night', hex: '#B92838' },
  { name: 'Royal Sapphire', hex: '#28589C' },
  { name: 'Bronze Oud', hex: '#9C5B34' },
  { name: 'Obsidian Silver', hex: '#8C96A0' },
  { name: 'Blush Rose', hex: '#C7798A' },
  { name: 'Emerald', hex: '#1E6B52' },
];

const ORDER_STATUSES = [
  {
    id: 'new',
    label: 'New',
    dark: 'bg-[#B45309] text-white border-[#D97706]',
    light: 'bg-[#B45309] text-white border-[#92400E]',
  },
  {
    id: 'paid',
    label: 'MoMo Paid',
    dark: 'bg-[#047857] text-white border-[#059669]',
    light: 'bg-[#047857] text-white border-[#065F46]',
  },
  {
    id: 'packed',
    label: 'Packed',
    dark: 'bg-[#1D4ED8] text-white border-[#2563EB]',
    light: 'bg-[#1E40AF] text-white border-[#1E3A8A]',
  },
  {
    id: 'delivered',
    label: 'Delivered',
    dark: 'bg-[#27272A] text-[#F6E2A5] border-[#D4AF37]/60',
    light: 'bg-[#111114] text-[#F6E2A5] border-[#111114]',
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    dark: 'bg-[#9F1239] text-white border-[#BE123C]',
    light: 'bg-[#9F1239] text-white border-[#881337]',
  },
];

const ORDER_TYPE_META = {
  retail: { label: 'Store Order', dark: 'bg-[#27272A] text-white', light: 'bg-[#1F2937] text-white' },
  surprise_box: {
    label: 'Birthday Box',
    dark: 'bg-[#B45309] text-white',
    light: 'bg-[#B45309] text-white',
  },
  wholesale: {
    label: 'Wholesale Lead',
    dark: 'bg-[#047857] text-white',
    light: 'bg-[#047857] text-white',
  },
  restock: {
    label: 'Restock Alert',
    dark: 'bg-[#9F1239] text-white',
    light: 'bg-[#9F1239] text-white',
  },
};

const BANNER_PRESETS = [
  'Nationwide Delivery Across Ghana · Free Birthday Gift Card on All Surprise Boxes',
  'New Dubai Stock Just Landed · Retail & Wholesale Orders Open Now',
  'Birthday & Surprise Week · Extra 5% Off Custom Velvet Gift Boxes',
  '',
];

export default function AdminPortal() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('porshmens_admin_theme') || 'light';
    } catch {
      return 'light';
    }
  });
  const isLight = theme === 'light';

  const toggleTheme = () => {
    const next = isLight ? 'dark' : 'light';
    setTheme(next);
    try {
      localStorage.setItem('porshmens_admin_theme', next);
    } catch {}
  };

  // Theme tokens for crisp White Theme (default) + Obsidian Dark Theme
  const ui = useMemo(
    () =>
      isLight
        ? {
            page: 'bg-[#F6F6F8] text-[#111114]',
            sidebar: 'bg-white border-r border-black/8',
            header: 'bg-white/95 border-b border-black/8 text-[#111114]',
            card: 'bg-white border border-black/8 shadow-[0_6px_24px_rgba(0,0,0,0.03)]',
            cardSub: 'bg-[#F8F8FA] border border-black/8',
            cardGold: 'bg-gradient-to-br from-[#FFFDF7] to-[#FAF4E4] border border-[#D4AF37]/45',
            cardEmerald: 'bg-gradient-to-br from-[#064E3B] to-[#047857] border border-[#065F46] text-white shadow-md',
            cardAlert: 'bg-white border-2 border-[#BE123C]/40 shadow-[0_6px_24px_rgba(190,18,60,0.06)]',
            textMain: 'text-[#111114]',
            textMuted: 'text-black/55',
            textSoft: 'text-black/45',
            goldText: 'text-[#9C7218]',
            border: 'border-black/10',
            input:
              'bg-white border border-black/15 text-[#111114] placeholder:text-black/40 focus:border-[#B88B24] focus:outline-none',
            select:
              'bg-white border border-black/15 text-[#111114] focus:border-[#B88B24] focus:outline-none',
            pillIdle: 'border-black/12 bg-white text-black/70 hover:border-[#B88B24] hover:text-[#111114]',
            pillActive: 'bg-[#111114] text-[#F6E2A5] border-[#111114]',
            btnOutline:
              'border border-black/15 bg-white text-[#111114] hover:border-[#B88B24] hover:text-[#9C7218]',
            modalBg: 'bg-white border-t sm:border border-black/10 text-[#111114]',
            bottomNav: 'bg-white/95 border-t border-black/10',
            tableHead: 'bg-[#F8F8FA] text-black/55 border-b border-black/8',
            tableRow: 'border-b border-black/6 hover:bg-[#FAF9F5]',
            crest: BRAND.assets.crestDarkSvg,
          }
        : {
            page: 'bg-[#050505] text-white',
            sidebar: 'bg-[#09090B] border-r border-[#D4AF37]/20',
            header: 'bg-[#050505]/95 border-b border-[#D4AF37]/25 text-white',
            card: 'bg-[#0D0D10] border border-white/10',
            cardSub: 'bg-black/45 border border-white/10',
            cardGold: 'bg-[#0D0D10] border border-[#D4AF37]/35',
            cardEmerald: 'bg-gradient-to-br from-[#061812] to-[#0B251C] border border-emerald-500/25',
            cardAlert: 'bg-[#140A0D] border border-[#9E1B32]/40',
            textMain: 'text-white',
            textMuted: 'text-white/60',
            textSoft: 'text-white/45',
            goldText: 'text-[#F6E2A5]',
            border: 'border-white/10',
            input:
              'bg-white/[0.05] border border-white/15 text-white placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none',
            select:
              'bg-[#16161A] border border-white/15 text-white focus:border-[#D4AF37] focus:outline-none',
            pillIdle: 'border-white/15 bg-white/[0.04] text-white/75 hover:border-[#D4AF37]',
            pillActive: 'bg-gold-gradient text-[#050505] border-transparent',
            btnOutline:
              'border border-white/15 bg-white/[0.03] text-white hover:border-[#D4AF37] hover:text-[#F6E2A5]',
            modalBg: 'bg-[#0D0D10] border-t sm:border border-[#D4AF37]/35 text-white',
            bottomNav: 'bg-[#050505]/96 border-t border-[#D4AF37]/25',
            tableHead: 'bg-white/[0.03] text-white/55 border-b border-white/10',
            tableRow: 'border-b border-white/8 hover:bg-white/[0.03]',
            crest: BRAND.assets.crestGoldSvg,
          },
    [isLight]
  );

  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState('overview'); // overview | orders | customers | stock | reels | assets | store
  const [storeSubTab, setStoreSubTab] = useState('general'); // general | hero | promos | wholesale | policies
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [orders, setOrders] = useState([]);
  const [savedCustomers, setSavedCustomers] = useState([]);
  const [reels, setReels] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [assets, setAssets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('all'); // 'all' | 'unread' | 'orders' | 'reviews'
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [biometricReady, setBiometricReady] = useState(() => hasLocalDevicePasskey());
  const biometricLabel = useMemo(() => getBiometricLabel(), []);
  const [settings, setSettings] = useState(DEFAULT_STORE.settings);
  const [statusMsg, setStatusMsg] = useState('');
  const [loadError, setLoadError] = useState('');

  // Customers CRM state
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    id: null,
    full_name: '',
    phone: '',
    email: '',
    city: 'Kumasi',
    vip_tier: 'Regular',
    scent_notes: '',
  });

  // Dynamic Categories Creator
  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [newCat, setNewCat] = useState({
    name: '',
    description: '',
    home_section: 'jewelry',
  });

  // Stock filters & editor
  const [stockFilter, setStockFilter] = useState('all');
  const [stockSearch, setStockSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [autoAddPaystackFee, setAutoAddPaystackFee] = useState(true);
  const [baseTakeHomePrice, setBaseTakeHomePrice] = useState('');
  const [uploading, setUploading] = useState('');
  const [bgStatus, setBgStatus] = useState('');
  const [aiStatus, setAiStatus] = useState('');
  const [cloudinaryUsage, setCloudinaryUsage] = useState(null);
  const [cloudinaryAlert, setCloudinaryAlert] = useState('');
  const [loginTurnstileToken, setLoginTurnstileToken] = useState('');
  const [loginTurnstileReset, setLoginTurnstileReset] = useState(0);

  // Assets filter & upload
  const [assetFilter, setAssetFilter] = useState('all');
  const [assetSearch, setAssetSearch] = useState('');
  const [newAssetFolder, setNewAssetFolder] = useState('flacons');
  const [imageGuideOpen, setImageGuideOpen] = useState(false);
  const [imageGuideTab, setImageGuideTab] = useState('banner');
  const [bannerLibraryOpen, setBannerLibraryOpen] = useState(false);

  // Orders filter & manual order modal
  const [orderFilter, setOrderFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [deletingOrderId, setDeletingOrderId] = useState(null);
  const [bulkDeletingOrders, setBulkDeletingOrders] = useState(false);
  const [selectedCustomerKeys, setSelectedCustomerKeys] = useState([]);
  const [deleteCustomerTarget, setDeleteCustomerTarget] = useState(null);
  const [deletingCustomerBusy, setDeletingCustomerBusy] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [manualOrder, setManualOrder] = useState({
    customer_name: '',
    customer_phone: '',
    order_type: 'retail',
    delivery_zone: 'Nationwide Delivery',
    item_summary: '',
    total_ghs: '',
    gift_note: '',
  });

  // Reels, reviews & coupon forms
  const [reelForm, setReelForm] = useState({
    id: null,
    title: '',
    tag: 'TIKTOK UNBOXING',
    product_name: '',
    price_ghs: '',
    video_url: '',
    poster_url: '',
  });
  const [reviewForm, setReviewForm] = useState({
    id: null,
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

  // Check if this device already has background phone alerts active
  useEffect(() => {
    if (!session) return;
    getActivePushSubscription().then((sub) => setPushEnabled(Boolean(sub)));
  }, [session]);

  // Live Realtime listener for new orders & reviews — updates Bell badge & chimes instantly!
  useEffect(() => {
    if (!supabase || !session) return;
    const channel = supabase
      .channel('porshmens-admin-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'porshmens_notifications' },
        (payload) => {
          const item = payload.new;
          if (!item) return;
          setNotifications((prev) => [item, ...prev.filter((n) => n.id !== item.id)]);
          playNotificationChime();
          flash(`New Alert: ${item.title}`);
          loadAdminData();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  // Deep-link support when admin taps a lock-screen push notification (?tab=orders&ref=PP-123)
  useEffect(() => {
    if (!session || orders.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const targetTab = params.get('tab');
    const ref = params.get('ref');
    if (targetTab && ['overview', 'orders', 'customers', 'stock', 'media', 'assets', 'store'].includes(targetTab)) {
      setTab(targetTab);
    }
    if (ref) {
      const found = orders.find((o) => o.order_code === ref);
      if (found) setSelectedOrder(found);
      window.history.replaceState({}, '', '/admin');
    }
  }, [session, orders.length]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === 'unread') return !n.is_read;
      if (notifFilter === 'orders') return n.target_tab === 'orders' || String(n.type || '').startsWith('order') || n.type === 'wholesale';
      if (notifFilter === 'reviews') return n.type === 'review';
      return true;
    });
  }, [notifications, notifFilter]);

  const handleOpenNotification = async (notif) => {
    if (!notif) return;
    if (!notif.is_read && supabase) {
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
      await supabase.from('porshmens_notifications').update({ is_read: true }).eq('id', notif.id);
    }
    setNotifOpen(false);
    if (notif.target_tab) setTab(notif.target_tab);
    if (notif.ref_code) {
      const match = orders.find((o) => o.order_code === notif.ref_code);
      if (match) setSelectedOrder(match);
    }
  };

  const handleMarkAllNotifsRead = async () => {
    if (!supabase || unreadNotifCount === 0) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await supabase.from('porshmens_notifications').update({ is_read: true }).eq('is_read', false);
    flash('All notifications marked as read.');
  };

  const handleClearReadNotifs = async () => {
    if (!supabase) return;
    setNotifications((prev) => prev.filter((n) => !n.is_read));
    await supabase.from('porshmens_notifications').delete().eq('is_read', true);
    flash('Cleared read notifications.');
  };

  const handleToggleBackgroundPush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    if (pushEnabled) {
      await disableBackgroundPush();
      setPushEnabled(false);
      flash('Phone background alerts turned off for this device.');
    } else {
      const res = await enableBackgroundPush(session?.user?.email || '');
      if (res.ok) {
        setPushEnabled(true);
        flash(`Phone alerts turned on for this ${res.deviceLabel}! Check your screen for a test alert.`);
      } else {
        flash(res.message || 'Could not enable alerts on this device.');
      }
    }
    setPushBusy(false);
  };

  const handleEnableBiometric = async () => {
    if (biometricBusy) return;
    setBiometricBusy(true);
    const res = await registerAdminBiometric();
    setBiometricBusy(false);
    if (res.ok) {
      setBiometricReady(true);
      flash(`${biometricLabel} is now turned on! Next time you can sign in with 1 tap.`);
    } else {
      flash(res.message || `Could not set up ${biometricLabel}.`);
    }
  };

  const handleBiometricLogin = async () => {
    if (biometricBusy || loading) return;
    setAuthError('');
    setBiometricBusy(true);
    const res = await loginWithAdminBiometric();
    setBiometricBusy(false);
    if (!res.ok) {
      setAuthError(res.message || `${biometricLabel} sign-in did not complete.`);
    }
  };

  const flash = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3400);
  };

  const fetchCloudinaryUsage = async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.functions.invoke('cloudinary-usage', {
        body: {},
      });
      if (!error && data?.ok) {
        setCloudinaryUsage(data);
      }
    } catch {
      // keep existing state cleanly
    }
  };

  const recordCloudinaryUsage = async (kind = 'upload') => {
    if (!supabase) return;
    const now = new Date();
    const month = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    const prev = settings.cloudinary_usage_meta || {};
    const nextMeta =
      prev.month === month
        ? {
            ...prev,
            month,
            uploads: Number(prev.uploads || 0) + (kind === 'upload' ? 1 : 0),
            ai_transforms: Number(prev.ai_transforms || 0) + (kind === 'ai' ? 1 : 0),
          }
        : {
            month,
            uploads: kind === 'upload' ? 1 : 0,
            ai_transforms: kind === 'ai' ? 1 : 0,
            last_alert_pct: 0,
            last_alert_at: '',
          };
    setSettings((s) => ({ ...s, cloudinary_usage_meta: nextMeta }));
    await supabase
      .from('porshmens_settings')
      .update({ cloudinary_usage_meta: nextMeta })
      .eq('id', 1);
    fetchCloudinaryUsage();
  };

  const handleApplyPhotoStyle = async (presetId, targetField = 'flacon_url') => {
    const currentUrl = form[targetField];
    if (!currentUrl || aiStatus) return;
    const presetMeta = PHOTO_STUDIO_PRESETS.find((p) => p.id === presetId);
    setAiStatus(`Applying "${presetMeta?.label || 'Studio Polish'}"...`);
    try {
      const { styledUrl, preset } = await applyPhotoStudioPreset(currentUrl, presetId);
      setForm((f) => ({ ...f, [targetField]: styledUrl }));
      setCloudinaryAlert('');
      flash(`Done! "${preset.label}" applied — tap Save Product to publish.`);
      recordCloudinaryUsage('ai');
    } catch (err) {
      if (err?.isLimitError) {
        setCloudinaryAlert(err.message);
      }
      flash(err?.message || 'Could not polish this photo right now.');
    } finally {
      setAiStatus('');
    }
  };

  const handleResetPhotoStyle = (targetField = 'flacon_url') => {
    const currentUrl = form[targetField];
    if (!isCloudinaryUrl(currentUrl)) return;
    const clean = optimizeCloudinaryUrl(currentUrl, 'image');
    setForm((f) => ({ ...f, [targetField]: clean }));
    flash('Photo restored to original.');
  };

  const handlePolishAsset = async (asset) => {
    if (!asset?.public_url || !isCloudinaryUrl(asset.public_url) || aiStatus) return;
    setAiStatus(`Brightening "${asset.name}"...`);
    try {
      const oldUrl = asset.public_url;
      const { styledUrl } = await applyPhotoStudioPreset(oldUrl, 'enhance');
      await supabase
        .from('porshmens_assets')
        .update({ public_url: styledUrl, notes: 'Studio brightened' })
        .eq('id', asset.id);
      // Sync brightened URL to any live product using this exact asset photo
      await Promise.all([
        supabase.from('porshmens_products').update({ flacon_url: styledUrl }).eq('flacon_url', oldUrl),
        supabase.from('porshmens_products').update({ boxed_url: styledUrl }).eq('boxed_url', oldUrl),
      ]);
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, public_url: styledUrl } : a)));
      setProducts((prev) =>
        prev.map((p) => ({
          ...p,
          flacon_url: p.flacon_url === oldUrl ? styledUrl : p.flacon_url,
          boxed_url: p.boxed_url === oldUrl ? styledUrl : p.boxed_url,
        }))
      );
      flash(`"${asset.name}" brightened & synced to your live store!`);
      recordCloudinaryUsage('ai');
    } catch (err) {
      if (err?.isLimitError) setCloudinaryAlert(err.message);
      flash(err?.message || 'Could not brighten photo right now.');
    } finally {
      setAiStatus('');
    }
  };

  const loadAdminData = async () => {
    if (!supabase) return;
    setLoading(true);
    setLoadError('');
    const [p, c, o, cust, r, rv, cp, as, s, nf] = await Promise.all([
      supabase.from('porshmens_products').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_categories').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_orders').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('porshmens_customers').select('*').order('updated_at', { ascending: false }),
      supabase.from('porshmens_reels').select('*').order('display_order', { ascending: true }),
      supabase.from('porshmens_reviews').select('*').order('created_at', { ascending: false }),
      supabase.from('porshmens_coupons').select('*').order('created_at', { ascending: false }),
      supabase.from('porshmens_assets').select('*').order('folder', { ascending: true }).order('name', { ascending: true }),
      supabase.from('porshmens_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('porshmens_notifications').select('*').order('created_at', { ascending: false }).limit(60),
    ]);
    const errs = [p.error, c.error, o.error, cust.error, r.error, rv.error, cp.error, as.error, s.error].filter(Boolean);
    if (errs.length > 0) {
      setLoadError(errs.map((e) => e.message).join(' · '));
    }
    if (!p.error) setProducts(p.data || []);
    if (!c.error && Array.isArray(c.data) && c.data.length > 0) setCategories(c.data);
    if (!o.error) setOrders(o.data || []);
    if (!cust.error) setSavedCustomers(cust.data || []);
    if (!r.error) setReels(r.data || []);
    if (!rv.error) setReviews(rv.data || []);
    if (!cp.error) setCoupons(cp.data || []);
    if (!as.error) setAssets(as.data || []);
    if (!nf.error) setNotifications(nf.data || []);
    if (!s.error && s.data) {
      const hasCityDelivery = (text = '') =>
        /same-day kumasi|outside kumasi|accra,\s*tema|across kumasi|kumasi rider/i.test(String(text));

      const syncedAnnouncement = hasCityDelivery(s.data.announcement_text)
        ? DEFAULT_STORE.settings.announcement_text
        : s.data.announcement_text || DEFAULT_STORE.settings.announcement_text;
      const syncedDeliveryNote = hasCityDelivery(s.data.delivery_note)
        ? DEFAULT_STORE.settings.delivery_note
        : s.data.delivery_note || DEFAULT_STORE.settings.delivery_note;
      const syncedTrustPillars =
        Array.isArray(s.data.trust_pillars) && s.data.trust_pillars.length > 0
          ? s.data.trust_pillars.map((p) =>
              p?.id === 'delivery' && (hasCityDelivery(p.title) || hasCityDelivery(p.desc))
                ? DEFAULT_TRUST_PILLARS.find((d) => d.id === 'delivery') || p
                : p
            )
          : DEFAULT_TRUST_PILLARS;
      const syncedWholesaleTiers =
        Array.isArray(s.data.wholesale_tiers) && s.data.wholesale_tiers.length > 0
          ? s.data.wholesale_tiers.map((t) =>
              hasCityDelivery(t?.perks)
                ? { ...t, perks: String(t.perks).replace(/same-day kumasi delivery/gi, 'Fast nationwide delivery') }
                : t
            )
          : WHOLESALE_TIERS;
      const syncedFaqs =
        Array.isArray(s.data.faqs) && s.data.faqs.length > 0
          ? s.data.faqs.map((f) => {
              if (hasCityDelivery(f?.q) || hasCityDelivery(f?.a)) return DEFAULT_FAQS[1];
              if (/in kumasi or anywhere in ghana/i.test(String(f?.a || ''))) {
                return { ...f, a: String(f.a).replace(/in kumasi or anywhere in ghana/gi, 'anywhere in Ghana') };
              }
              return f;
            })
          : DEFAULT_FAQS;

      const needsLocationOrFeeMigration =
        !s.data.store_location ||
        s.data.store_location.trim() === 'Atonsu, Kumasi · Ashanti, Ghana' ||
        Number(s.data.delivery_kumasi_ghs || 0) > 0 ||
        Number(s.data.delivery_nationwide_ghs || 0) > 0 ||
        syncedAnnouncement !== s.data.announcement_text ||
        syncedDeliveryNote !== s.data.delivery_note ||
        JSON.stringify(syncedTrustPillars) !== JSON.stringify(s.data.trust_pillars) ||
        JSON.stringify(syncedWholesaleTiers) !== JSON.stringify(s.data.wholesale_tiers) ||
        JSON.stringify(syncedFaqs) !== JSON.stringify(s.data.faqs);

      const syncedLocation =
        !s.data.store_location || s.data.store_location.trim() === 'Atonsu, Kumasi · Ashanti, Ghana'
          ? 'Esereso-Atonsu, Kumasi · Ashanti, Ghana'
          : s.data.store_location;

      if (needsLocationOrFeeMigration && supabase) {
        supabase
          .from('porshmens_settings')
          .update({
            store_location: syncedLocation,
            announcement_text: syncedAnnouncement,
            delivery_kumasi_ghs: 0,
            delivery_nationwide_ghs: 0,
            delivery_note: syncedDeliveryNote,
            trust_pillars: syncedTrustPillars,
            wholesale_tiers: syncedWholesaleTiers,
            faqs: syncedFaqs,
            updated_at: new Date().toISOString(),
          })
          .eq('id', 1)
          .then(() => {});
      }

      setSettings({
        ...DEFAULT_STORE.settings,
        ...s.data,
        store_location: syncedLocation,
        announcement_text: syncedAnnouncement,
        delivery_kumasi_ghs: 0,
        delivery_nationwide_ghs: 0,
        delivery_note: syncedDeliveryNote,
        wholesale_tiers: syncedWholesaleTiers,
        wholesale_brands:
          Array.isArray(s.data.wholesale_brands) && s.data.wholesale_brands.length > 0
            ? s.data.wholesale_brands
            : DEFAULT_WHOLESALE_BRANDS,
        trust_pillars: syncedTrustPillars,
        faqs: syncedFaqs,
        hero_mode: s.data.hero_mode === 'banners' ? 'banners' : 'video',
        hero_banners: Array.isArray(s.data.hero_banners) ? s.data.hero_banners : [],
      });
    }
    setLoading(false);
    fetchCloudinaryUsage();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!supabase || !newCat.name.trim()) return;
    const slug = newCat.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug) return;
    const { error } = await supabase.from('porshmens_categories').insert({
      slug,
      name: newCat.name.trim(),
      description: newCat.description.trim(),
      home_section: newCat.home_section || 'jewelry',
      display_order: categories.length + 1,
      is_active: true,
    });
    if (error) flash(`Category error: ${error.message}`);
    else {
      setNewCat({ name: '', description: '', home_section: 'jewelry' });
      flash(`Category "${newCat.name.trim()}" created! Now available in Products & Shop.`);
      loadAdminData();
    }
  };

  const openConfirmDialog = (config) => {
    setConfirmDialog(config);
  };

  const runConfirmDialogAction = async (fn) => {
    if (!fn) return;
    setConfirmBusy(true);
    try {
      await fn();
      setConfirmDialog(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const deleteCategory = (cat) => {
    if (!supabase) return;
    if (['perfume', 'giftset', 'spray'].includes(cat.slug)) {
      flash('Core categories (Perfumes, Gift Sets, Body Sprays) cannot be deleted.');
      return;
    }
    openConfirmDialog({
      eyebrow: 'Delete Category',
      title: `Delete "${cat.name}"?`,
      highlight: `Category · ${cat.name}`,
      description: 'This permanently removes the custom category from your storefront filters.',
      confirmLabel: 'Delete Category',
      onConfirm: async () => {
        await supabase.from('porshmens_categories').delete().eq('id', cat.id);
        flash(`Removed category "${cat.name}"`);
        loadAdminData();
      },
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setLoading(true);
    const check = await verifyTurnstileToken(loginTurnstileToken, 'admin_login');
    if (!check.ok) {
      setLoading(false);
      setAuthError(check.message);
      setLoginTurnstileToken('');
      setLoginTurnstileReset((n) => n + 1);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    setLoginTurnstileToken('');
    setLoginTurnstileReset((n) => n + 1);
    if (error) setAuthError(error.message);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const cloudinaryCfg = useMemo(() => resolveCloudinaryConfig(settings), [settings]);

  const uploadMedia = async (file, folder = 'flacons', slot = 'flacon', displayLabel = '', skipRecompress = false) => {
    if (!supabase || !file) return '';
    setUploading(slot);
    const optimized =
      !skipRecompress && file.type.startsWith('image/') && !file.type.includes('svg')
        ? await compressImageFile(file)
        : file;

    let publicUrl = '';
    let storagePath = '';
    let sizeBytes = optimized.size || 0;
    let providerNote = skipRecompress ? 'Transparent studio cutout' : 'Uploaded from Porshmens Studio';

    if (cloudinaryCfg.enabled) {
      try {
        const res = await uploadToCloudinary(optimized, {
          cloudName: cloudinaryCfg.cloudName,
          uploadPreset: cloudinaryCfg.uploadPreset,
          folder,
        });
        publicUrl = res.publicUrl;
        storagePath = `cloudinary:${res.publicId || `${folder}/${Date.now()}`}`;
        sizeBytes = res.bytes || sizeBytes;
        providerNote = skipRecompress
          ? 'Cloudinary CDN · Transparent studio cutout'
          : 'Hosted on Cloudinary CDN';
      } catch (err) {
        setUploading('');
        if (err?.isLimitError) setCloudinaryAlert(err.message);
        flash(err?.message || 'Could not upload that file. Please try again.');
        return '';
      }
    } else {
      const ext = optimized.name.split('.').pop() || 'webp';
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error } = await supabase.storage.from('porshmens-media').upload(path, optimized, {
        cacheControl: '3600',
        upsert: false,
      });
      if (error) {
        setUploading('');
        flash(`Upload error: ${error.message}`);
        return '';
      }
      const { data } = supabase.storage.from('porshmens-media').getPublicUrl(path);
      publicUrl = data.publicUrl;
      storagePath = path;
    }

    setUploading('');

    const slug = `${folder}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const cleanName = displayLabel || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
    await supabase.from('porshmens_assets').insert({
      slug,
      name: cleanName,
      folder,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: optimized.type || 'image/webp',
      size_bytes: sizeBytes,
      notes: providerNote,
    });
    loadAdminData();
    if (cloudinaryCfg.enabled) recordCloudinaryUsage('upload');
    return publicUrl;
  };

  /**
   * 1-Click Background Remover (AI neural cutout OR fast white-backdrop flood-fill)
   */
  const handleRemoveBg = async (source, mode = 'ai', targetSlot = 'flacon', label = '') => {
    if (!source || bgStatus) return;
    try {
      setBgStatus(mode === 'ai' ? 'Starting AI Cutout...' : 'Cutting white background...');
      const cutoutFile =
        mode === 'ai'
          ? await removeBackgroundAI(source, (msg) => setBgStatus(msg))
          : await removeSolidBackgroundFast(source, 42, (msg) => setBgStatus(msg));

      setBgStatus('Uploading transparent studio cutout...');
      const url = await uploadMedia(
        cutoutFile,
        'flacons',
        targetSlot,
        `${label || 'Studio'} (Transparent)`,
        true
      );
      setBgStatus('');
      if (url && targetSlot === 'flacon') {
        setForm((f) => ({ ...f, flacon_url: url }));
        flash('Background removed! Transparent studio cutout ready.');
      } else if (url) {
        flash('Saved transparent cutout to Cloud Asset Library!');
      }
    } catch (err) {
      setBgStatus('');
      if (err?.isStaleChunk) {
        flash(err.message);
        setTimeout(() => window.location.reload(), 900);
        return;
      }
      flash('Could not remove background on this photo. Try Quick White Cut instead.');
    }
  };

  const toggleSurpriseBox = async (prod) => {
    if (!supabase) return;
    const next = prod.in_surprise_box === false ? true : false;
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? { ...p, in_surprise_box: next } : p)));
    await supabase.from('porshmens_products').update({ in_surprise_box: next }).eq('id', prod.id);
    flash(`${prod.name} ${next ? 'added to' : 'removed from'} Birthday Surprise Box`);
  };

  const deleteAsset = (asset) => {
    if (!supabase) return;
    openConfirmDialog({
      eyebrow: 'Delete Media Asset',
      title: 'Delete image from library?',
      highlight: asset.name || 'Media Asset',
      description: 'This removes the file from your Media Library permanently.',
      confirmLabel: 'Delete Asset',
      onConfirm: async () => {
        if (asset.storage_path && !String(asset.storage_path).startsWith('cloudinary:')) {
          await supabase.storage.from('porshmens-media').remove([asset.storage_path]);
        }
        await supabase.from('porshmens_assets').delete().eq('id', asset.id);
        setAssets((prev) => prev.filter((a) => a.id !== asset.id));
        flash(`Deleted asset "${asset.name}"`);
      },
    });
  };

  const assignAssetToStore = async (asset, field, label) => {
    if (!supabase) return;
    setSettings((s) => ({ ...s, [field]: asset.public_url }));
    const { error } = await supabase
      .from('porshmens_settings')
      .update({ [field]: asset.public_url, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) flash(`Error: ${error.message}`);
    else flash(`Live storefront ${label} updated to "${asset.name}"!`);
  };

  // --- PRODUCTS CRUD & 1-TAP REORDER ---
  const openNewProduct = (defaultCategory = 'perfume') => {
    setForm({
      ...EMPTY_PRODUCT,
      category: defaultCategory,
      concentration:
        defaultCategory === 'giftset'
          ? 'Collector Giftset'
          : defaultCategory === 'spray'
            ? 'EDP + Body Spray Duo'
            : defaultCategory === 'accessory'
              ? '18k Gold-Tone Finish'
              : 'Eau de Parfum · 100ml',
      sub_category: defaultCategory === 'accessory' ? 'Necklaces' : '',
      display_order: products.length + 1,
    });
    setAutoAddPaystackFee(true);
    setBaseTakeHomePrice('');
    setEditorOpen(true);
  };

  const openEditProduct = (prod) => {
    setAutoAddPaystackFee(false);
    setBaseTakeHomePrice(prod.price_ghs ? String(Math.round(Number(prod.price_ghs) * (1 - PAYSTACK_GH_FEE_RATE))) : '');
    setForm({
      id: prod.id,
      category: prod.category || 'perfume',
      sub_category: prod.sub_category || '',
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
      in_surprise_box: prod.in_surprise_box !== false,
      box_slot: prod.box_slot || 'auto',
      stock_qty: prod.stock_qty === null || prod.stock_qty === undefined ? '' : String(prod.stock_qty),
      display_order: prod.display_order || 10,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!supabase || !form.name.trim() || !form.flacon_url) {
      flash('Product name and main studio photo are required.');
      return;
    }
    const splitNotes = (s) =>
      String(s || '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

    const parsedQty = form.stock_qty === '' ? null : Math.max(0, parseInt(form.stock_qty, 10));
    const effectiveStock = parsedQty !== null ? parsedQty > 0 : Boolean(form.in_stock);

    const matchedCat = categories.find((c) => c.slug === form.category);
    const payload = {
      category: form.category,
      sub_category: form.sub_category.trim() || matchedCat?.name || form.category,
      name: form.name.trim(),
      house: form.house.trim() || 'Porshmens',
      concentration: form.concentration.trim() || 'Eau de Parfum · 100ml',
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
      in_surprise_box: Boolean(form.in_surprise_box),
      box_slot: form.box_slot || 'auto',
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

  const updateStockQty = async (prod, val) => {
    if (!supabase) return;
    const nextQty = val === '' ? null : Math.max(0, parseInt(val, 10));
    const nextInStock = nextQty === null ? true : nextQty > 0;
    setProducts((prev) =>
      prev.map((p) => (p.id === prod.id ? { ...p, stock_qty: nextQty, in_stock: nextInStock } : p))
    );
    await supabase
      .from('porshmens_products')
      .update({ stock_qty: nextQty, in_stock: nextInStock })
      .eq('id', prod.id);
    flash(`${prod.name} stock updated`);
  };

  const deleteProduct = (prod) => {
    if (!supabase) return;
    openConfirmDialog({
      eyebrow: 'Remove Product',
      title: 'Delete product from live store?',
      highlight: `${prod.name}${Number(prod.price_ghs || 0) > 0 ? ` · GHS ${Number(prod.price_ghs).toLocaleString()}` : ''}`,
      description: 'This permanently removes this item from your live catalog and storefront.',
      confirmLabel: 'Remove Product',
      onConfirm: async () => {
        await supabase.from('porshmens_products').delete().eq('id', prod.id);
        setProducts((prev) => prev.filter((p) => p.id !== prod.id));
        flash(`Removed "${prod.name}"`);
      },
    });
  };

  // --- ORDERS CRUD + ARKESEL SMS STATUS ALERTS + EXCEL CSV EXPORT ---
  const updateOrderStatus = async (order, nextStatus) => {
    if (!supabase) return;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
    setSelectedOrder((prev) => (prev && prev.id === order.id ? { ...prev, status: nextStatus } : prev));
    await supabase
      .from('porshmens_orders')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', order.id);

    // Send automatic Arkesel SMS & email update to the buyer when status changes
    if (order.customer_phone || order.customer_email) {
      supabase.functions
        .invoke('notify-porshmens-order', {
          body: {
            event_type: 'status_update',
            order: { ...order, status: nextStatus },
          },
        })
        .catch(() => {});
    }

    flash(`Order ${order.order_code} marked ${nextStatus.toUpperCase()} — SMS/email update sent`);
  };

  const runVerifiedDelete = async (table, ids, retriedJwt = false) => {
    const cleanIds = Array.from(new Set((ids || []).filter(Boolean)));
    if (cleanIds.length === 0) return { ok: true, deletedIds: [] };
    const { data, error } = await supabase
      .from(table)
      .delete()
      .in('id', cleanIds)
      .select('id');
    if (error) {
      const isJwtExpired =
        /jwt expired/i.test(error.message || '') || error.code === 'PGRST301';
      if (isJwtExpired && !retriedJwt) {
        const refreshed = await supabase.auth
          .refreshSession()
          .catch(() => ({ data: { session: null }, error: true }));
        if (!refreshed?.error && refreshed?.data?.session) {
          return runVerifiedDelete(table, cleanIds, true);
        }
      }
      return { ok: false, error: error.message, deletedIds: [] };
    }
    const deletedIds = (data || []).map((row) => row.id);
    if (deletedIds.length === 0) {
      return {
        ok: false,
        error: `Database blocked deleting from ${table}. Please run the Supabase DELETE policy SQL or re-login as admin.`,
        deletedIds: [],
      };
    }
    return { ok: true, deletedIds };
  };

  const deleteOrder = (order) => {
    if (!supabase || !order) return;
    openConfirmDialog({
      eyebrow: 'Delete Order',
      title: `Delete order ${order.order_code}?`,
      highlight: `${order.order_code} · ${order.customer_name || 'Web Shopper'}${
        Number(order.total_ghs || 0) > 0 ? ` · GHS ${Number(order.total_ghs).toLocaleString()}` : ''
      }`,
      description: 'This permanently deletes the order from your dashboard and sales totals. This cannot be undone.',
      confirmLabel: `Delete ${order.order_code}`,
      onConfirm: async () => {
        setDeletingOrderId(order.id);
        try {
          const res = await runVerifiedDelete('porshmens_orders', [order.id]);
          if (!res.ok) {
            flash(`Could not delete order: ${res.error}`);
            return;
          }
          setOrders((prev) => prev.filter((o) => o.id !== order.id));
          setSelectedOrderIds((prev) => prev.filter((id) => id !== order.id));
          setSelectedOrder((prev) => (prev && prev.id === order.id ? null : prev));
          flash(`Deleted order ${order.order_code}`);
        } finally {
          setDeletingOrderId(null);
        }
      },
    });
  };

  const toggleSelectOrder = (orderId) => {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const toggleSelectAllFilteredOrders = () => {
    const visibleIds = filteredOrders.map((o) => o.id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedOrderIds.includes(id));
    if (allSelected) {
      setSelectedOrderIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedOrderIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleBulkDeleteOrders = () => {
    if (!supabase) return;
    const visibleSet = new Set(filteredOrders.map((o) => o.id));
    const targetIds = selectedOrderIds.filter((id) => visibleSet.has(id));
    if (targetIds.length === 0) return;
    const totalValue = filteredOrders
      .filter((o) => targetIds.includes(o.id))
      .reduce((sum, o) => sum + Number(o.total_ghs || 0), 0);

    openConfirmDialog({
      eyebrow: 'Bulk Delete Orders',
      title: `Delete ${targetIds.length} selected order${targetIds.length === 1 ? '' : 's'}?`,
      highlight: `${targetIds.length} order${targetIds.length === 1 ? '' : 's'} selected${
        totalValue > 0 ? ` · Combined total GHS ${totalValue.toLocaleString()}` : ''
      }`,
      description: 'Every selected order will be permanently deleted from your database. This cannot be undone.',
      confirmLabel: `Delete ${targetIds.length} Order${targetIds.length === 1 ? '' : 's'}`,
      onConfirm: async () => {
        setBulkDeletingOrders(true);
        try {
          const res = await runVerifiedDelete('porshmens_orders', targetIds);
          if (!res.ok) {
            flash(`Bulk delete failed: ${res.error}`);
            return;
          }
          const deletedSet = new Set(res.deletedIds);
          setOrders((prev) => prev.filter((o) => !deletedSet.has(o.id)));
          setSelectedOrderIds((prev) => prev.filter((id) => !deletedSet.has(id)));
          setSelectedOrder((prev) => (prev && deletedSet.has(prev.id) ? null : prev));
          flash(`Deleted ${res.deletedIds.length} order${res.deletedIds.length === 1 ? '' : 's'}`);
        } finally {
          setBulkDeletingOrders(false);
        }
      },
    });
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
      'Payment Method',
      'Payment Status',
      'Paystack Ref',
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
        o.payment_method || 'whatsapp',
        o.payment_status || 'unpaid',
        o.payment_reference || '',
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
        delivery_zone: 'Nationwide Delivery',
        item_summary: '',
        total_ghs: '',
        gift_note: '',
      });
      flash(`Logged sale ${code}`);
      loadAdminData();
    }
  };

  // --- CUSTOMERS CRM ---
  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    if (!supabase || !customerForm.full_name.trim() || !customerForm.phone.trim()) {
      flash('Customer name and phone number are required.');
      return;
    }
    const payload = {
      full_name: customerForm.full_name.trim(),
      phone: customerForm.phone.trim(),
      email: customerForm.email.trim(),
      city: customerForm.city.trim() || 'Kumasi',
      vip_tier: customerForm.vip_tier || 'Regular',
      scent_notes: customerForm.scent_notes.trim(),
      updated_at: new Date().toISOString(),
    };
    const { error } = customerForm.id
      ? await supabase.from('porshmens_customers').update(payload).eq('id', customerForm.id)
      : await supabase.from('porshmens_customers').upsert(payload, { onConflict: 'phone' });
    if (error) flash(`Customer error: ${error.message}`);
    else {
      setCustomerModalOpen(false);
      setCustomerForm({ id: null, full_name: '', phone: '', email: '', city: 'Kumasi', vip_tier: 'Regular', scent_notes: '' });
      flash(`Saved customer "${payload.full_name}"`);
      loadAdminData();
    }
  };

  const deleteCustomer = (cust) => {
    if (!supabase || !cust) return;
    setDeleteCustomerTarget({ mode: 'single', customer: cust });
  };

  const toggleSelectCustomer = (key) => {
    setSelectedCustomerKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleSelectAllCustomers = () => {
    const visibleKeys = mergedCustomers.map((c) => c.key);
    const allSelected =
      visibleKeys.length > 0 && visibleKeys.every((k) => selectedCustomerKeys.includes(k));
    if (allSelected) {
      setSelectedCustomerKeys((prev) => prev.filter((k) => !visibleKeys.includes(k)));
    } else {
      setSelectedCustomerKeys((prev) => Array.from(new Set([...prev, ...visibleKeys])));
    }
  };

  const confirmDeleteCustomerAction = async (deleteLinkedOrders = true) => {
    if (!supabase || !deleteCustomerTarget) return;
    setDeletingCustomerBusy(true);
    try {
      const targets =
        deleteCustomerTarget.mode === 'bulk'
          ? deleteCustomerTarget.customers
          : [deleteCustomerTarget.customer];

      const savedIds = targets.filter((c) => c.dbId).map((c) => c.dbId);
      const linkedOrderIds = deleteLinkedOrders
        ? targets.flatMap((c) => c.orderIds || [])
        : [];

      if (savedIds.length > 0) {
        const cRes = await runVerifiedDelete('porshmens_customers', savedIds);
        if (!cRes.ok) {
          flash(`Could not delete customer: ${cRes.error}`);
          return;
        }
        const delCustSet = new Set(cRes.deletedIds);
        setSavedCustomers((prev) => prev.filter((c) => !delCustSet.has(c.id)));
      }

      let deletedOrderCount = 0;
      if (linkedOrderIds.length > 0) {
        const oRes = await runVerifiedDelete('porshmens_orders', linkedOrderIds);
        if (!oRes.ok) {
          flash(`Could not delete linked orders: ${oRes.error}`);
          loadAdminData();
          return;
        }
        deletedOrderCount = oRes.deletedIds.length;
        const delOrdSet = new Set(oRes.deletedIds);
        setOrders((prev) => prev.filter((o) => !delOrdSet.has(o.id)));
        setSelectedOrderIds((prev) => prev.filter((id) => !delOrdSet.has(id)));
        setSelectedOrder((prev) => (prev && delOrdSet.has(prev.id) ? null : prev));
      }

      const removedKeys = new Set(targets.map((c) => c.key));
      setSelectedCustomerKeys((prev) => prev.filter((k) => !removedKeys.has(k)));
      setDeleteCustomerTarget(null);

      if (deleteCustomerTarget.mode === 'bulk') {
        flash(
          `Deleted ${targets.length} customer${targets.length === 1 ? '' : 's'}${
            deletedOrderCount > 0
              ? ` and ${deletedOrderCount} linked order${deletedOrderCount === 1 ? '' : 's'}`
              : ''
          }`
        );
      } else {
        const name = targets[0]?.full_name || 'customer';
        flash(
          deletedOrderCount > 0
            ? `Deleted "${name}" and ${deletedOrderCount} linked order${deletedOrderCount === 1 ? '' : 's'}`
            : `Deleted CRM profile for "${name}"`
        );
      }
    } finally {
      setDeletingCustomerBusy(false);
    }
  };

  const exportCustomersCsv = () => {
    const headers = ['Name', 'Phone', 'Email', 'City', 'Tier', 'Orders', 'Total Spent GHS', 'Last Order', 'Notes'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = mergedCustomers.map((c) =>
      [c.full_name, c.phone, c.email, c.city, c.vip_tier, c.orderCount, c.totalSpent, c.lastOrder || '', c.scent_notes]
        .map(esc)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `porshmens-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${mergedCustomers.length} customers to CSV!`);
  };

  // --- REELS (ADD + EDIT + REORDER + DELETE) & REVIEWS (APPROVE / REJECT / EDIT) ---
  const handleSaveReel = async (e) => {
    e.preventDefault();
    if (!supabase || !reelForm.title.trim() || !reelForm.video_url) {
      flash('Please add a title and upload an MP4 video.');
      return;
    }
    const payload = {
      title: reelForm.title.trim(),
      tag: reelForm.tag || 'TIKTOK UNBOXING',
      product_name: reelForm.product_name.trim(),
      price_ghs: Number(reelForm.price_ghs || 0),
      video_url: reelForm.video_url,
      poster_url: reelForm.poster_url || '',
      is_active: true,
    };
    const { error } = reelForm.id
      ? await supabase.from('porshmens_reels').update(payload).eq('id', reelForm.id)
      : await supabase.from('porshmens_reels').insert({ ...payload, display_order: reels.length + 1 });

    if (error) flash(`Error: ${error.message}`);
    else {
      setReelForm({ id: null, title: '', tag: 'TIKTOK UNBOXING', product_name: '', price_ghs: '', video_url: '', poster_url: '' });
      flash(reelForm.id ? 'Reel updated live!' : 'Reel published to storefront!');
      loadAdminData();
    }
  };

  const approveReview = async (rev) => {
    if (!supabase) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === rev.id ? { ...r, is_active: true, status: 'approved' } : r))
    );
    await supabase
      .from('porshmens_reviews')
      .update({ is_active: true, status: 'approved' })
      .eq('id', rev.id);
    flash(`Approved review from ${rev.customer} — now live on Home!`);
  };

  const hideReview = async (rev) => {
    if (!supabase) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === rev.id ? { ...r, is_active: false, status: 'pending' } : r))
    );
    await supabase
      .from('porshmens_reviews')
      .update({ is_active: false, status: 'pending' })
      .eq('id', rev.id);
    flash(`Moved ${rev.customer}'s review back to pending`);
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

  const deleteReel = (reel) => {
    if (!supabase) return;
    openConfirmDialog({
      eyebrow: 'Delete TikTok Reel',
      title: 'Remove this video reel?',
      highlight: reel.title || 'In-Motion Reel',
      description: 'This removes the video reel from your live storefront showcase.',
      confirmLabel: 'Delete Reel',
      onConfirm: async () => {
        await supabase.from('porshmens_reels').delete().eq('id', reel.id);
        setReels((prev) => prev.filter((r) => r.id !== reel.id));
        flash('Reel removed');
      },
    });
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!supabase || !reviewForm.customer.trim() || !reviewForm.quote.trim()) return;
    const payload = {
      customer: reviewForm.customer.trim(),
      product: reviewForm.product.trim() || 'Porshmens Perfume',
      tag: reviewForm.tag.trim() || 'VERIFIED BUYER',
      quote: reviewForm.quote.trim(),
      rating: 5,
      status: 'approved',
      is_active: true,
    };
    const { error } = reviewForm.id
      ? await supabase.from('porshmens_reviews').update(payload).eq('id', reviewForm.id)
      : await supabase.from('porshmens_reviews').insert({ ...payload, display_order: reviews.length + 1 });

    if (error) flash(`Error: ${error.message}`);
    else {
      setReviewForm({ id: null, customer: '', product: '', tag: 'VERIFIED BUYER', quote: '' });
      flash(reviewForm.id ? 'Client review updated!' : 'Client review published live!');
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

  const updateTrustPillar = (idx, field, val) => {
    const pillars = Array.isArray(settings.trust_pillars)
      ? [...settings.trust_pillars]
      : [...DEFAULT_TRUST_PILLARS];
    pillars[idx] = { ...pillars[idx], [field]: val };
    setSettings({ ...settings, trust_pillars: pillars });
  };

  const updateFaq = (idx, field, val) => {
    const list = Array.isArray(settings.faqs) ? [...settings.faqs] : [...DEFAULT_FAQS];
    list[idx] = { ...list[idx], [field]: val };
    setSettings({ ...settings, faqs: list });
  };

  const addFaq = () => {
    const list = Array.isArray(settings.faqs) ? [...settings.faqs] : [...DEFAULT_FAQS];
    list.push({ q: '', a: '' });
    setSettings({ ...settings, faqs: list });
  };

  const removeFaq = (idx) => {
    const list = Array.isArray(settings.faqs) ? [...settings.faqs] : [...DEFAULT_FAQS];
    list.splice(idx, 1);
    setSettings({ ...settings, faqs: list });
  };

  // --- HERO BANNER CAROUSEL HELPERS ---
  const openImageGuide = (tabKey = 'banner') => {
    setImageGuideTab(tabKey);
    setImageGuideOpen(true);
  };

  const persistHeroDisplay = async (nextMode, nextBanners, msg) => {
    setSettings((s) => ({
      ...s,
      hero_mode: nextMode,
      hero_banners: nextBanners,
    }));
    if (!supabase) return;
    const { error } = await supabase
      .from('porshmens_settings')
      .update({
        hero_mode: nextMode,
        hero_banners: nextBanners,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);
    if (error) flash(`Could not save banner update: ${error.message}`);
    else if (msg) flash(msg);
  };

  const handleUploadHeroBanners = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f && f.type.startsWith('image/'));
    if (files.length === 0) return;
    const current = Array.isArray(settings.hero_banners) ? [...settings.hero_banners] : [];
    const added = [];
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      const label = `Hero Banner ${current.length + added.length + 1}`;
      const url = await uploadMedia(f, 'brand', 'heroBanner', label);
      if (url) {
        added.push({
          id: `banner-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          image_url: url,
          title: '',
          subtitle: '',
          cta_label: '',
          cta_target: 'scent-bar',
        });
      }
    }
    if (added.length > 0) {
      const nextBanners = [...current, ...added];
      await persistHeroDisplay(
        'banners',
        nextBanners,
        `${added.length} banner${added.length > 1 ? 's' : ''} added and live on your storefront!`
      );
    }
  };

  const addHeroBannerFromAsset = async (asset) => {
    if (!asset?.public_url) return;
    const current = Array.isArray(settings.hero_banners) ? [...settings.hero_banners] : [];
    const nextBanners = [
      ...current,
      {
        id: `banner-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        image_url: asset.public_url,
        title: '',
        subtitle: '',
        cta_label: '',
        cta_target: 'scent-bar',
      },
    ];
    setBannerLibraryOpen(false);
    await persistHeroDisplay('banners', nextBanners, `"${asset.name}" added to your Hero Banner Carousel!`);
  };

  const updateHeroBannerField = (idx, field, value) => {
    const list = Array.isArray(settings.hero_banners) ? [...settings.hero_banners] : [];
    if (!list[idx]) return;
    list[idx] = { ...list[idx], [field]: value };
    setSettings((s) => ({ ...s, hero_banners: list }));
  };

  const moveHeroBanner = async (idx, dir) => {
    const list = Array.isArray(settings.hero_banners) ? [...settings.hero_banners] : [];
    const swap = idx + dir;
    if (swap < 0 || swap >= list.length) return;
    [list[idx], list[swap]] = [list[swap], list[idx]];
    await persistHeroDisplay(settings.hero_mode || 'banners', list, 'Banner order updated live!');
  };

  const removeHeroBanner = async (idx) => {
    const list = Array.isArray(settings.hero_banners) ? [...settings.hero_banners] : [];
    list.splice(idx, 1);
    await persistHeroDisplay(
      settings.hero_mode || 'banners',
      list,
      list.length === 0
        ? 'Banner removed. Storefront will show your Hero Video until you add a banner.'
        : 'Banner removed from carousel.'
    );
  };

  const handleSaveSettings = async (e) => {
    e?.preventDefault?.();
    if (!supabase) return;
    const brandsArray = Array.isArray(settings.wholesale_brands)
      ? settings.wholesale_brands
      : String(settings.wholesale_brands || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

    const { error } = await supabase.from('porshmens_settings').upsert({
      id: 1,
      announcement_text: settings.announcement_text || '',
      whatsapp_number: settings.whatsapp_number || BRAND.whatsappNumber,
      usd_rate: Number(settings.usd_rate || 15.2),
      gbp_rate: Number(settings.gbp_rate || 19.4),
      box_discount_pct: Number(settings.box_discount_pct ?? 5),
      box_base_fee_ghs: Number(settings.box_base_fee_ghs ?? 0),
      store_hours: settings.store_hours || BRAND.hours,
      store_location: settings.store_location || BRAND.location,
      store_theme: 'obsidian-gold',
      hero_mode: settings.hero_mode === 'banners' ? 'banners' : 'video',
      hero_banners: Array.isArray(settings.hero_banners) ? settings.hero_banners : [],
      hero_video_url: settings.hero_video_url || BRAND.assets.heroVideo,
      hero_title: settings.hero_title || 'PORSHMENS PERFUME',
      hero_subtitle: settings.hero_subtitle || '',
      hero_description: settings.hero_description || '',
      contact_email: settings.contact_email || BRAND.email,
      admin_notify_email: settings.admin_notify_email || BRAND.email,
      tiktok_handle: settings.tiktok_handle || BRAND.tiktok,
      instagram_handle: settings.instagram_handle || BRAND.instagram,
      linktree_url: settings.linktree_url || BRAND.linktree,
      delivery_kumasi_ghs: 0,
      delivery_nationwide_ghs: 0,
      delivery_note: settings.delivery_note || '',
      wholesale_tiers: settings.wholesale_tiers || WHOLESALE_TIERS,
      wholesale_brands: brandsArray.length > 0 ? brandsArray : DEFAULT_WHOLESALE_BRANDS,
      trust_pillars: settings.trust_pillars || DEFAULT_TRUST_PILLARS,
      logo_url: settings.logo_url || BRAND.assets.crestGoldSvg,
      gift_box_url: settings.gift_box_url || BRAND.assets.giftBoxOpen,
      bag_image_url: settings.bag_image_url || BRAND.assets.bagFull,
      paystack_enabled: settings.paystack_enabled !== false,
      paystack_public_key: settings.paystack_public_key || '',
      cloudinary_cloud_name: (settings.cloudinary_cloud_name || '').trim(),
      cloudinary_upload_preset: (settings.cloudinary_upload_preset || '').trim(),
      about_headline: settings.about_headline || '',
      about_story: settings.about_story || '',
      faqs: (settings.faqs || DEFAULT_FAQS).filter((f) => f.q?.trim() && f.a?.trim()),
      shipping_cutoff_kumasi: settings.shipping_cutoff_kumasi || '4:30 PM GMT',
      shipping_cutoff_nationwide: settings.shipping_cutoff_nationwide || '3:00 PM GMT',
      shipping_extra_note: settings.shipping_extra_note || '',
      return_window_hours: Number(settings.return_window_hours || 48),
      returns_extra_note: settings.returns_extra_note || '',
      updated_at: new Date().toISOString(),
    });
    if (error) flash(`Error: ${error.message}`);
    else flash('All store settings, Hero, Trust Pillars, Wholesale & Brand Assets saved live!');
  };

  // --- COMPUTED METRICS & FILTERS ---
  const soldOutProducts = useMemo(
    () => products.filter((p) => !p.in_stock || (p.stock_qty !== null && p.stock_qty === 0)),
    [products]
  );
  const newOrdersCount = useMemo(() => orders.filter((o) => o.status === 'new').length, [orders]);
  const confirmedOrders = useMemo(
    () => orders.filter((o) => o.status === 'paid' || o.status === 'packed' || o.status === 'delivered'),
    [orders]
  );
  const paidRevenueGhs = useMemo(
    () => confirmedOrders.reduce((s, o) => s + Number(o.total_ghs || 0), 0),
    [confirmedOrders]
  );
  const totalPaystackFeesGhs = useMemo(
    () =>
      Number(
        confirmedOrders
          .filter((o) => o.payment_method === 'paystack' && o.payment_status === 'paid')
          .reduce((s, o) => s + calcPaystackFee(o.total_ghs), 0)
          .toFixed(2)
      ),
    [confirmedOrders]
  );
  const netRevenueGhs = useMemo(
    () => Math.max(0, Number((paidRevenueGhs - totalPaystackFeesGhs).toFixed(2))),
    [paidRevenueGhs, totalPaystackFeesGhs]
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
      return `${p.name} ${p.house} ${p.category} ${p.sub_category || ''}`.toLowerCase().includes(q);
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

  const filteredAssets = useMemo(() => {
    const q = assetSearch.trim().toLowerCase();
    return assets.filter((a) => {
      if (assetFilter !== 'all' && a.folder !== assetFilter) return false;
      if (!q) return true;
      return `${a.name} ${a.folder} ${a.linked_product_slug || ''} ${a.notes || ''}`.toLowerCase().includes(q);
    });
  }, [assets, assetFilter, assetSearch]);

  const imageAssets = useMemo(() => assets.filter((a) => !String(a.mime_type || '').startsWith('video/')), [assets]);

  const pendingReviews = useMemo(
    () => reviews.filter((r) => !r.is_active || r.status === 'pending'),
    [reviews]
  );
  const liveReviews = useMemo(
    () => reviews.filter((r) => r.is_active && r.status !== 'pending'),
    [reviews]
  );

  const resolveOrderItemImage = (item) => {
    if (!item) return '';
    if (item.image) return item.image;
    if (item.image_url) return item.image_url;
    const match = products.find(
      (p) =>
        (item.id && (p.id === item.id || p.slug === item.id)) ||
        (item.name && p.name?.toLowerCase() === String(item.name).toLowerCase())
    );
    return match?.flacon_url || match?.boxed_url || '';
  };

  // Merge saved CRM customers + automatic order buyers by normalized phone/name
  const mergedCustomers = useMemo(() => {
    const map = new Map();
    const normPhone = (p) => String(p || '').replace(/[^\d]/g, '').slice(-9);

    savedCustomers.forEach((c) => {
      const key = normPhone(c.phone) || c.full_name.toLowerCase();
      map.set(key, {
        key,
        dbId: c.id,
        full_name: c.full_name,
        phone: c.phone,
        email: c.email || '',
        city: c.city || 'Nationwide',
        vip_tier: c.vip_tier || 'Regular',
        scent_notes: c.scent_notes || '',
        orderCount: 0,
        orderIds: [],
        orderHistory: [],
        lastDeliveryNote: '',
        totalSpent: 0,
        lastOrder: null,
      });
    });

    orders.forEach((o) => {
      const pKey = normPhone(o.customer_phone);
      const nKey = String(o.customer_name || '').trim().toLowerCase();
      const key = pKey || nKey || `ord-${o.id}`;
      if (!key) return;
      const existing = map.get(key) || {
        key,
        dbId: null,
        full_name: o.customer_name || 'Storefront Buyer',
        phone: o.customer_phone || '',
        email: o.customer_email || '',
        city: o.delivery_zone || 'Nationwide',
        vip_tier: o.order_type === 'wholesale' ? 'Wholesale' : 'Regular',
        scent_notes: '',
        orderCount: 0,
        orderIds: [],
        orderHistory: [],
        lastDeliveryNote: '',
        totalSpent: 0,
        lastOrder: null,
      };
      existing.orderCount += 1;
      if (o.id) existing.orderIds.push(o.id);
      existing.orderHistory.push(o);
      if (!existing.lastDeliveryNote && o.delivery_note) existing.lastDeliveryNote = o.delivery_note;
      if (!existing.email && o.customer_email) existing.email = o.customer_email;
      if (o.status !== 'cancelled') existing.totalSpent += Number(o.total_ghs || 0);
      if (!existing.lastOrder || new Date(o.created_at) > new Date(existing.lastOrder)) {
        existing.lastOrder = o.created_at;
      }
      if (!existing.dbId && (existing.totalSpent >= 1000 || existing.orderCount >= 2)) {
        existing.vip_tier = 'VIP';
      }
      map.set(key, existing);
    });

    const q = customerSearch.trim().toLowerCase();
    return Array.from(map.values())
      .filter((c) => !q || `${c.full_name} ${c.phone} ${c.city} ${c.vip_tier} ${c.scent_notes}`.toLowerCase().includes(q))
      .sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);
  }, [savedCustomers, orders, customerSearch]);

  const NAV_TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: newOrdersCount },
    { id: 'customers', label: 'Customers', shortLabel: 'Clients', icon: Users, badge: mergedCustomers.length },
    { id: 'stock', label: 'Inventory', icon: Package, badge: soldOutProducts.length },
    { id: 'reels', label: 'Reels & Reviews', shortLabel: 'Reels', icon: Film, badge: pendingReviews.length },
    { id: 'assets', label: 'Asset Library', shortLabel: 'Assets', icon: ImageIcon, badge: assets.length },
    { id: 'store', label: 'Store & Home', shortLabel: 'Store', icon: Settings },
  ];

  // ==================== LOGIN SCREEN (Portia Full-Bleed Left-Desktop + Frosted Glass Form) ====================
  if (!isSupabaseConfigured || !session) {
    return (
      <div className="relative min-h-screen overflow-hidden flex flex-col justify-between p-4 sm:p-8 bg-[#1A1115]">
        {/* Full-bleed background portrait: centered on mobile, framed cleanly on left on desktop */}
        <img
          src="/assets/brand/portia-boutique.jpg"
          alt="Portia — Founder, Porshmens Perfume"
          className="absolute inset-0 w-full h-full object-cover object-top lg:object-[22%_18%]"
        />
        {/* Gentle editorial gradient so text & glass form stay effortlessly readable while showing Portia clearly */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/25 to-black/55 lg:bg-gradient-to-r lg:from-black/15 lg:via-black/25 lg:to-[#1A1115]/75 pointer-events-none" />

        {/* Top Bar */}
        <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-2">
          <a
            href={`${LIVE_STORE_ORIGIN}/`}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold bg-white/85 backdrop-blur-md text-[#1A1115] border border-white/60 hover:bg-white transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Shop
          </a>
          <div className="flex items-center gap-2">
            <InstallAppButton mode="admin" />
          </div>
        </div>

        {/* Main Split Row: Portia visible on the left, Frosted Glass Login Form on the right (centered on mobile) */}
        <div className="relative z-10 max-w-6xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Desktop Left Founder Caption (keeps Portia's full portrait open & unobstructed above) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-end min-h-[460px] pb-4 pr-6">
            <div className="inline-flex items-center gap-2.5 self-start bg-white/85 backdrop-blur-md border border-white/60 px-4 py-2.5 shadow-lg">
              <img
                src="/assets/brand/portia-original.jpg"
                alt="Portia"
                className="w-9 h-9 rounded-full object-cover object-top border-2 border-[#E83E8C]"
              />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E83E8C]">
                  Founder &amp; Owner
                </p>
                <p className="font-royal text-sm font-bold text-[#1A1115]">
                  Portia · Porshmens Perfume Kumasi
                </p>
              </div>
            </div>
          </div>

          {/* Glass Login Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            {!isSupabaseConfigured ? (
              <div className="rounded-3xl p-8 space-y-3 bg-white/80 backdrop-blur-xl border border-white/50 text-[#1A1115] shadow-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#B45309] text-white px-3.5 py-1 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  Supabase Env Missing
                </div>
                <h1 className="font-royal text-2xl">Connect Your Supabase Keys</h1>
              </div>
            ) : (
              <form
                onSubmit={handleLogin}
                className="rounded-3xl p-6 sm:p-8 space-y-5 bg-white/75 backdrop-blur-xl border border-white/60 text-[#1A1115] shadow-[0_24px_60px_rgba(0,0,0,0.32)]"
              >
                <div className="text-center space-y-2">
                  <img src="/assets/brand/pp-crest-pink.svg" alt="Porshmens Perfume" className="w-14 h-14 mx-auto" />
                  <h1 className="font-royal text-2xl font-bold text-[#1A1115]">
                    Porshmens Studio
                  </h1>
                  <p className="text-xs text-[#1A1115]/75 font-medium">
                    Sign in to manage products, orders, photos, promo codes &amp; wholesale
                  </p>
                </div>
                {authError && (
                  <p className="rounded-xl bg-[#9F1239] border border-[#881337] text-white px-3.5 py-2.5 text-xs font-semibold shadow-sm">
                    {authError}
                  </p>
                )}

                {isBiometricSupported() && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={biometricBusy || loading}
                      onClick={handleBiometricLogin}
                      className="w-full rounded-full bg-[#D81B60] hover:bg-[#B81D65] text-white py-3.5 px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-50 transition-colors"
                    >
                      <Fingerprint className="w-4 h-4" />
                      {biometricBusy ? `Scanning ${biometricLabel}...` : `Sign In with ${biometricLabel}`}
                    </button>
                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1 bg-black/15" />
                      <span className="text-[10.5px] uppercase tracking-wider font-bold text-[#1A1115]/60">
                        or use password
                      </span>
                      <div className="h-px flex-1 bg-black/15" />
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <input
                    type="email"
                    name="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Admin Email"
                    className="w-full rounded-2xl px-4 py-3 text-sm bg-white/85 border border-black/15 text-[#1A1115] placeholder:text-black/45 focus:outline-none focus:border-[#E83E8C] focus:bg-white"
                  />
                  <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full rounded-2xl px-4 py-3 text-sm bg-white/85 border border-black/15 text-[#1A1115] placeholder:text-black/45 focus:outline-none focus:border-[#E83E8C] focus:bg-white"
                  />
                  <TurnstileWidget
                    action="admin_login"
                    theme="light"
                    resetSignal={loginTurnstileReset}
                    onVerify={setLoginTurnstileToken}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !loginTurnstileToken}
                  className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3.5 text-sm font-bold cursor-pointer shadow-[0_10px_28px_rgba(239,35,42,0.3)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading
                    ? 'Signing in...'
                    : !loginTurnstileToken
                      ? 'Checking...'
                      : 'Sign In to Dashboard'}
                </button>
              </form>
            )}
          </div>
        </div>
        <p className="relative z-10 text-center text-[11px] font-semibold text-white/85 drop-shadow-sm">
          Porshmens Perfume · Esereso-Atonsu, Kumasi · Ghana
        </p>
      </div>
    );
  }

  // ==================== AUTHENTICATED DESKTOP SIDEBAR + MOBILE SHELL ====================
  const activeTabMeta = NAV_TABS.find((t) => t.id === tab) || NAV_TABS[0];

  return (
    <div className={`min-h-screen ${ui.page} flex transition-colors`}>
      {/* DESKTOP FIXED SIDEBAR (lg+) */}
      <aside className={`hidden lg:flex lg:flex-col w-64 xl:w-72 flex-shrink-0 sticky top-0 h-screen ${ui.sidebar} p-5 justify-between`}>
        <div className="space-y-6">
          {/* Brand Crest + Portia Avatar */}
          <div className="flex items-center gap-3 px-2 pt-1">
            <img
              src="/assets/brand/portia-original.jpg"
              alt="Portia"
              className="w-11 h-11 rounded-full object-cover object-top border-2 border-[#E83E8C] flex-shrink-0"
            />
            <div className="min-w-0">
              <p className={`font-royal text-sm tracking-[0.16em] font-semibold truncate ${isLight ? 'text-[#111114]' : 'text-gold-gradient'}`}>
                PORSHMENS
              </p>
              <p className={`text-[11px] ${ui.textMuted}`}>Portia&apos;s Shop Desk</p>
            </div>
          </div>

          {/* Primary Quick Add CTA */}
          <button
            onClick={() => {
              setTab('stock');
              openNewProduct('perfume');
            }}
            className="w-full rounded-2xl bg-gold-gradient text-[#050505] py-3 px-4 text-xs font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(212,175,55,0.26)] cursor-pointer hover:brightness-105 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>

          {/* Sidebar Nav Links */}
          <nav className="space-y-1">
            {NAV_TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    active
                      ? isLight
                        ? 'bg-[#111114] text-[#F6E2A5] shadow-sm'
                        : 'bg-gold-gradient text-[#050505]'
                      : `${ui.textMuted} hover:${ui.textMain} ${isLight ? 'hover:bg-black/[0.04]' : 'hover:bg-white/[0.05]'}`
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </span>
                  {t.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? isLight
                            ? 'bg-[#D4AF37] text-[#111114]'
                            : 'bg-[#050505] text-[#F6E2A5]'
                          : isLight
                            ? 'bg-black/8 text-[#111114]'
                            : 'bg-[#D4AF37]/25 text-[#F6E2A5]'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className={`space-y-2.5 pt-4 border-t ${ui.border}`}>
          <InstallAppButton mode="admin" variant="sidebar" />
          {isBiometricSupported() && (
            <button
              type="button"
              disabled={biometricBusy}
              onClick={handleEnableBiometric}
              className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between cursor-pointer disabled:opacity-50 ${
                biometricReady
                  ? 'bg-[#047857] text-white'
                  : ui.btnOutline
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Fingerprint className={`w-4 h-4 flex-shrink-0 ${biometricReady ? 'text-[#A7F3D0]' : 'text-[#B88B24]'}`} />
                <span className="truncate">{biometricBusy ? 'Setting up...' : biometricReady ? `${biometricLabel} On ✓` : `Turn On ${biometricLabel}`}</span>
              </span>
            </button>
          )}
          <button
            onClick={toggleTheme}
            className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between cursor-pointer ${ui.btnOutline}`}
          >
            <span className="flex items-center gap-2">
              {isLight ? <Sun className="w-4 h-4 text-[#B88B24]" /> : <Moon className="w-4 h-4 text-[#D4AF37]" />}
              {isLight ? 'White Theme' : 'Obsidian Dark'}
            </span>
            <span className={`text-[10px] ${ui.textSoft}`}>Switch</span>
          </button>

          <a
            href={`${LIVE_STORE_ORIGIN}/`}
            target="_blank"
            rel="noreferrer"
            className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between ${ui.btnOutline}`}
          >
            <span>Open Live Store</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#B88B24]" />
          </a>

          <div className="flex items-center justify-between px-2 pt-1">
            <span className={`text-[11px] truncate max-w-[140px] ${ui.textSoft}`}>
              {session.user?.email}
            </span>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className={`inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${ui.textMuted} hover:text-rose-500`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT WORKSPACE COLUMN */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-10">
        {/* Sticky Top Bar (Desktop Breadcrumb + Mobile Header) */}
        <header className={`sticky top-0 z-30 backdrop-blur-xl h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3 ${ui.header}`}>
          <div className="flex items-center gap-3 min-w-0">
            <a
              href={`${LIVE_STORE_ORIGIN}/`}
              className={`lg:hidden w-9 h-9 rounded-full flex items-center justify-center ${ui.btnOutline}`}
              title="Back to Storefront"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
            <div className="min-w-0">
              <p className="font-royal text-base sm:text-lg font-semibold truncate">
                {activeTabMeta.label}
              </p>
              <p className={`text-[11px] hidden sm:block ${ui.textMuted}`}>
                Live store connected · {products.length} products · {assets.length} photos &amp; videos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="lg:hidden">
              <InstallAppButton mode="admin" className="!px-2.5 !py-1.5 !text-[10.5px]" />
            </div>
            {/* Notification Bell Icon + Unread Count */}
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Open notifications"
              className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
              title="Notifications & Phone Alerts"
            >
              {unreadNotifCount > 0 ? (
                <BellRing className="w-4 h-4 text-[#B45309]" />
              ) : (
                <Bell className="w-4 h-4" />
              )}
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#9F1239] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                </span>
              )}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${ui.btnOutline}`}
            >
              {isLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-[#D4AF37]" />}
              <span className="hidden sm:inline">{isLight ? 'Dark' : 'White'}</span>
            </button>
            <button
              onClick={loadAdminData}
              aria-label="Refresh live data"
              className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#B88B24]' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className={`lg:hidden w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Main Wide Desktop Canvas */}
        <main className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 space-y-6">
          {loadError && (
            <div className="rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 bg-[#9F1239] border border-[#881337] text-white shadow-md">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              Connection issue — tap refresh at the top right to try again.
            </div>
          )}
          {(cloudinaryAlert || cloudinaryUsage?.alertLevel === 'critical' || cloudinaryUsage?.alertLevel === 'warning') && (
            <div
              className={`rounded-2xl px-4 py-3 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 text-white shadow-md ${
                cloudinaryAlert || cloudinaryUsage?.alertLevel === 'critical'
                  ? 'bg-[#9F1239] border border-[#881337]'
                  : 'bg-[#B45309] border border-[#92400E]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-[#FDE68A]" />
                <span>
                  {cloudinaryAlert
                    ? cloudinaryAlert
                    : cloudinaryUsage?.alertLevel === 'critical'
                      ? `Photo & video space is almost full (${cloudinaryUsage?.usedPercent}% used). Please contact your website manager soon so uploads do not pause.`
                      : `Heads up: Your photo & video space is ${cloudinaryUsage?.usedPercent}% full. Use smaller photos or let your website manager know before space runs out.`}
                </span>
              </div>
              {cloudinaryAlert && (
                <button
                  type="button"
                  onClick={() => setCloudinaryAlert('')}
                  className="rounded-full bg-black/25 px-3 py-1 text-[10.5px] font-bold cursor-pointer"
                >
                  Okay
                </button>
              )}
            </div>
          )}
          {aiStatus && !editorOpen && (
            <div className="rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 bg-[#1E40AF] border border-[#1E3A8A] text-white shadow-md animate-pulse">
              <Sun className="w-4 h-4 flex-shrink-0 text-[#FDE68A]" />
              {aiStatus}
            </div>
          )}
          {bgStatus && !editorOpen && (
            <div className="rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 bg-[#92400E] border border-[#78350F] text-white shadow-md animate-pulse">
              <Wand2 className="w-4 h-4 flex-shrink-0 text-[#F6E2A5]" />
              {bgStatus}
            </div>
          )}
          {statusMsg && (
            <div className="rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 bg-[#065F46] border border-[#047857] text-white shadow-md">
              <Check className="w-4 h-4 flex-shrink-0 text-[#6EE7B7]" />
              {statusMsg}
            </div>
          )}

          {/* ==================== TAB 1: OVERVIEW ==================== */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* 1-Tap Face ID / Fingerprint Setup Prompt (Hides Automatically Once Enabled on This Phone!) */}
              {isBiometricSupported() && !biometricReady && (
                <div className={`rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 ${ui.cardGold}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#111114] text-[#F6E2A5] flex items-center justify-center flex-shrink-0">
                      <Fingerprint className="w-5 h-5 text-[#D4AF37]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold">
                        Skip typing your password next time
                      </p>
                      <p className={`text-[11px] sm:text-xs ${ui.textMuted}`}>
                        Turn on {biometricLabel} on this device for instant 1-tap sign-in.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={biometricBusy}
                    onClick={handleEnableBiometric}
                    className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {biometricBusy ? 'Setting up...' : `Turn On ${biometricLabel}`}
                  </button>
                </div>
              )}

              {/* 4-Column Desktop KPI Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <div className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 ${ui.card}`}>
                  <p className={`text-[10.5px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Live Catalog
                  </p>
                  <p className="font-royal text-3xl sm:text-4xl font-semibold mt-1">{products.length}</p>
                  <p className={`text-[11.5px] font-semibold mt-1 ${isLight ? 'text-[#047857]' : 'text-[#34D399]'}`}>
                    {products.length - soldOutProducts.length} in stock · {assets.length} assets
                  </p>
                </div>

                <div className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 ${ui.cardGold}`}>
                  <p className={`text-[10.5px] font-semibold uppercase tracking-wider ${ui.goldText}`}>
                    New Orders
                  </p>
                  <p className="font-royal text-3xl sm:text-4xl font-semibold mt-1">{newOrdersCount}</p>
                  <p className={`text-[11.5px] mt-1 ${ui.textMuted}`}>{orders.length} total logged</p>
                </div>

                <div className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white ${ui.cardEmerald}`}>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
                    Net Revenue (Take-Home)
                  </p>
                  <p className="font-royal text-2xl sm:text-3xl xl:text-4xl font-semibold text-white mt-1">
                    GHS {netRevenueGhs.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-white/85 mt-1">
                    Gross: GHS {paidRevenueGhs.toLocaleString()}
                    {totalPaystackFeesGhs > 0 ? ` · Fees: -GHS ${totalPaystackFeesGhs.toLocaleString()}` : ` · ${wholesaleLeadsCount} wholesale`}
                  </p>
                </div>

                <div className={`rounded-2xl sm:rounded-3xl p-4 sm:p-6 ${ui.cardAlert}`}>
                  <p className={`text-[10.5px] font-bold uppercase tracking-wider ${isLight ? 'text-[#9F1239]' : 'text-[#FDA4AF]'}`}>
                    Sold Out Alerts
                  </p>
                  <p className="font-royal text-3xl sm:text-4xl font-semibold mt-1">{soldOutProducts.length}</p>
                  <p className={`text-[11.5px] mt-1 ${ui.textMuted}`}>
                    {coupons.filter((c) => c.is_active).length} active promo codes
                  </p>
                </div>
              </div>

              {/* Quick Actions Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={() => {
                    setTab('stock');
                    openNewProduct('perfume');
                  }}
                  className="rounded-2xl bg-gold-gradient text-[#050505] p-4 text-left font-bold text-xs flex items-center gap-3 cursor-pointer shadow-sm"
                >
                  <Plus className="w-5 h-5 flex-shrink-0" />
                  <span>Add New Scent / Gift</span>
                </button>
                <button
                  onClick={() => {
                    setTab('orders');
                    setManualOrderOpen(true);
                  }}
                  className={`rounded-2xl p-4 text-left font-semibold text-xs flex items-center gap-3 cursor-pointer ${ui.card} hover:border-[#D4AF37]`}
                >
                  <ClipboardList className="w-5 h-5 text-[#B88B24] flex-shrink-0" />
                  <span>Log Walk-In Sale</span>
                </button>
                <button
                  onClick={() => setTab('assets')}
                  className={`rounded-2xl p-4 text-left font-semibold text-xs flex items-center gap-3 cursor-pointer ${ui.card} hover:border-[#D4AF37]`}
                >
                  <ImageIcon className="w-5 h-5 text-[#B88B24] flex-shrink-0" />
                  <span>Browse {assets.length} Photos &amp; Videos</span>
                </button>
                <button
                  onClick={() => setTab('store')}
                  className={`rounded-2xl p-4 text-left font-semibold text-xs flex items-center gap-3 cursor-pointer ${ui.card} hover:border-[#D4AF37]`}
                >
                  <SlidersHorizontal className="w-5 h-5 text-[#B88B24] flex-shrink-0" />
                  <span>Hero, Promos &amp; Bulk</span>
                </button>
              </div>

              {/* Desktop 2-Column Split: Recent Orders + Restock Queue */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className={`lg:col-span-7 rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-royal text-lg font-semibold">Latest Orders &amp; Leads</h2>
                    <button
                      onClick={() => setTab('orders')}
                      className={`text-xs font-semibold cursor-pointer ${ui.goldText}`}
                    >
                      View All →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className={`text-xs py-6 text-center ${ui.textMuted}`}>
                      No orders yet — storefront bag checkouts, surprise boxes, and wholesale leads will stream in here automatically.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.slice(0, 5).map((o) => {
                        const typeMeta = ORDER_TYPE_META[o.order_type] || ORDER_TYPE_META.retail;
                        return (
                          <button
                            type="button"
                            key={o.id}
                            onClick={() => setSelectedOrder(o)}
                            className={`w-full text-left rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-[#D4AF37] transition-colors ${ui.cardSub}`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className={`font-royal text-sm font-semibold ${ui.goldText}`}>
                                  {o.order_code}
                                </span>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${isLight ? typeMeta.light : typeMeta.dark}`}>
                                  {typeMeta.label}
                                </span>
                              </div>
                              <p className="text-xs font-medium truncate mt-0.5">
                                {o.customer_name || 'Web Shopper'} · {o.delivery_zone}
                              </p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="font-royal text-sm font-bold">
                                {Number(o.total_ghs) > 0 ? `GHS ${Number(o.total_ghs).toLocaleString()}` : 'Quote'}
                              </p>
                              <p className={`text-[10px] uppercase ${ui.textSoft}`}>{o.status} · View →</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className={`lg:col-span-5 rounded-3xl p-5 sm:p-6 space-y-4 ${ui.cardAlert}`}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-royal text-lg font-semibold">Restock Queue</h2>
                    <span className="rounded-full bg-[#9F1239] text-white px-2.5 py-0.5 text-[10.5px] font-bold">
                      {soldOutProducts.length} out of stock
                    </span>
                  </div>
                  {soldOutProducts.length === 0 ? (
                    <p className={`text-xs py-6 text-center ${ui.textMuted}`}>
                      All products are currently in stock!
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {soldOutProducts.map((p) => (
                        <div
                          key={p.id}
                          className={`rounded-2xl p-3 flex items-center justify-between gap-3 ${ui.card}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={p.flacon_url} alt="" className="w-10 h-11 object-contain" />
                            <div className="min-w-0">
                              <p className="font-editorial text-base truncate">{p.name}</p>
                              <p className={`text-[11px] ${ui.textMuted}`}>GHS {p.price_ghs}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => toggleStock(p)}
                            className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700 px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer flex-shrink-0"
                          >
                            Restock ✓
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: ORDERS (DESKTOP TABLE + MOBILE CARDS) ==================== */}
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
                        orderFilter === f.id ? ui.pillActive : ui.pillIdle
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {filteredOrders.length > 0 && (() => {
                    const visibleSelectedCount = filteredOrders.filter((o) =>
                      selectedOrderIds.includes(o.id)
                    ).length;
                    const allSelected = visibleSelectedCount === filteredOrders.length;
                    return (
                      <>
                        <label
                          className={`rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer select-none ${ui.btnOutline}`}
                        >
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAllFilteredOrders}
                            className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                          />
                          <span>{allSelected ? 'Clear All' : 'Select All'}</span>
                        </label>
                        {visibleSelectedCount > 0 && (
                          <button
                            type="button"
                            disabled={bulkDeletingOrders}
                            onClick={handleBulkDeleteOrders}
                            className="rounded-full bg-[#9F1239] hover:bg-[#881337] disabled:opacity-50 text-white px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {bulkDeletingOrders ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                            Delete ({visibleSelectedCount})
                          </button>
                        )}
                      </>
                    );
                  })()}
                  <button
                    onClick={exportOrdersCsv}
                    disabled={filteredOrders.length === 0}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${ui.btnOutline}`}
                  >
                    <Download className="w-3.5 h-3.5 text-[#B88B24]" />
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
                <form onSubmit={handleCreateManualOrder} className={`rounded-3xl p-5 space-y-3 ${ui.cardGold}`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`font-royal text-base font-semibold ${ui.goldText}`}>
                      Log Walk-In or WhatsApp Sale
                    </h3>
                    <button type="button" onClick={() => setManualOrderOpen(false)} className={`${ui.textMuted} cursor-pointer`}>
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      value={manualOrder.customer_name}
                      onChange={(e) => setManualOrder({ ...manualOrder, customer_name: e.target.value })}
                      placeholder="Customer Name"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      value={manualOrder.customer_phone}
                      onChange={(e) => setManualOrder({ ...manualOrder, customer_phone: e.target.value })}
                      placeholder="Phone (e.g. 055...)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      required
                      value={manualOrder.item_summary}
                      onChange={(e) => setManualOrder({ ...manualOrder, item_summary: e.target.value })}
                      placeholder="Items (e.g. Khamrah + Cuff)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      required
                      type="number"
                      value={manualOrder.total_ghs}
                      onChange={(e) => setManualOrder({ ...manualOrder, total_ghs: e.target.value })}
                      placeholder="Amount Paid (GHS)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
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

              {/* Live Gross Sales, Payment Fees & Net Take-Home Strip */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                <div className={`rounded-2xl p-3.5 sm:p-4 ${ui.card}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Gross Sales
                  </p>
                  <p className="font-royal text-lg sm:text-2xl font-bold mt-0.5">
                    GHS {paidRevenueGhs.toLocaleString()}
                  </p>
                  <p className={`text-[10.5px] ${ui.textSoft}`}>
                    {confirmedOrders.length} confirmed {confirmedOrders.length === 1 ? 'order' : 'orders'}
                  </p>
                </div>
                <div className={`rounded-2xl p-3.5 sm:p-4 ${ui.card}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Paystack Fees (1.95%)
                  </p>
                  <p className={`font-royal text-lg sm:text-2xl font-bold mt-0.5 ${isLight ? 'text-[#B45309]' : 'text-[#FBBF24]'}`}>
                    -GHS {totalPaystackFeesGhs.toLocaleString()}
                  </p>
                  <p className={`text-[10.5px] ${ui.textSoft}`}>MoMo &amp; Card orders only</p>
                </div>
                <div className={`rounded-2xl p-3.5 sm:p-4 text-white ${ui.cardEmerald}`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A7F3D0]">
                    Your Net Take-Home
                  </p>
                  <p className="font-royal text-lg sm:text-2xl font-bold text-white mt-0.5">
                    GHS {netRevenueGhs.toLocaleString()}
                  </p>
                  <p className="text-[10.5px] text-white/80">Real payout after fees</p>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className={`rounded-3xl p-10 text-center space-y-2 ${ui.card}`}>
                  <ClipboardList className="w-8 h-8 text-[#B88B24] mx-auto opacity-80" />
                  <p className="font-editorial text-xl">No orders in this filter yet</p>
                  <p className={`text-xs max-w-sm mx-auto ${ui.textMuted}`}>
                    Every bag checkout, birthday surprise box, restock reservation, and wholesale inquiry automatically appears here live.
                  </p>
                </div>
              ) : (
                <>
                  {/* DESKTOP DATA TABLE (lg+) */}
                  <div className={`hidden lg:block rounded-3xl overflow-hidden ${ui.card}`}>
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={`text-[10.5px] uppercase tracking-wider font-semibold ${ui.tableHead}`}>
                          <th className="py-3.5 px-3 w-10">
                            <input
                              type="checkbox"
                              checked={
                                filteredOrders.length > 0 &&
                                filteredOrders.every((o) => selectedOrderIds.includes(o.id))
                              }
                              onChange={toggleSelectAllFilteredOrders}
                              aria-label="Select all orders"
                              className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                            />
                          </th>
                          <th className="py-3.5 px-4">Order Ref</th>
                          <th className="py-3.5 px-4">Customer &amp; Zone</th>
                          <th className="py-3.5 px-4">Items &amp; Notes</th>
                          <th className="py-3.5 px-4">Total</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => {
                          const typeMeta = ORDER_TYPE_META[order.order_type] || ORDER_TYPE_META.retail;
                          const cleanCustPhone = String(order.customer_phone || '').replace(/[^\d]/g, '');
                          const waCustomerPhone = cleanCustPhone.startsWith('0')
                            ? `233${cleanCustPhone.slice(1)}`
                            : cleanCustPhone;
                          const isSelected = selectedOrderIds.includes(order.id);
                          const isDeleting = deletingOrderId === order.id;
                          return (
                            <tr
                              key={order.id}
                              className={`text-xs ${ui.tableRow} ${isSelected ? 'bg-rose-500/10' : ''}`}
                            >
                              <td className="py-3.5 px-3 align-top">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectOrder(order.id)}
                                  aria-label={`Select order ${order.order_code}`}
                                  className="mt-0.5 w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(order)}
                                  className={`font-royal text-sm font-semibold underline decoration-dotted underline-offset-2 cursor-pointer ${ui.goldText}`}
                                >
                                  {order.order_code}
                                </button>
                                <div>
                                  <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${isLight ? typeMeta.light : typeMeta.dark}`}>
                                    {typeMeta.label}
                                  </span>
                                </div>
                                <p className={`text-[10px] mt-1 ${ui.textSoft}`}>
                                  {new Date(order.created_at).toLocaleDateString()}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 align-top">
                                <p className="font-semibold text-sm">{order.customer_name || 'Web Shopper'}</p>
                                {order.customer_phone && <p className={ui.textMuted}>{order.customer_phone}</p>}
                                <p className={`text-[11px] mt-0.5 ${ui.textSoft}`}>{order.delivery_zone}</p>
                              </td>
                              <td className="py-3.5 px-4 align-top max-w-xs">
                                {Array.isArray(order.items) &&
                                  order.items.map((it, idx) => (
                                    <p key={idx} className="truncate">
                                      {it.qty ? `${it.qty}× ` : ''}
                                      {it.name}
                                    </p>
                                  ))}
                                {order.gift_note && (
                                  <p className={`text-[11px] italic mt-1 ${ui.goldText}`}>
                                    Note: “{order.gift_note}”
                                  </p>
                                )}
                                {order.coupon_code && (
                                  <span className="inline-block mt-1 rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10px] font-bold">
                                    {order.coupon_code} (-GHS {order.discount_ghs || 0})
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                <p className="font-royal text-base font-bold">
                                  {Number(order.total_ghs) > 0
                                    ? `GHS ${Number(order.total_ghs).toLocaleString()}`
                                    : 'Quote'}
                                </p>
                                {order.payment_status === 'paid' || order.status === 'paid' ? (
                                  <span className="inline-block mt-1 rounded-full bg-[#047857] text-white border border-[#065F46] px-2.5 py-0.5 text-[9.5px] font-bold">
                                    {order.payment_method === 'paystack'
                                      ? `Paystack ${order.payment_channel || 'MoMo'} · PAID`
                                      : 'PAID'}
                                  </span>
                                ) : order.payment_status === 'paid_test' ? (
                                  <span className="inline-block mt-1 rounded-full bg-amber-600 text-white px-2.5 py-0.5 text-[9.5px] font-bold">
                                    Test Paid (Sandbox)
                                  </span>
                                ) : order.payment_method === 'paystack' ? (
                                  <span className="inline-block mt-1 rounded-full bg-[#B45309] text-white px-2.5 py-0.5 text-[9.5px] font-bold">
                                    Paystack · Unpaid
                                  </span>
                                ) : (
                                  <span className="inline-block mt-1 rounded-full bg-neutral-200 text-neutral-700 px-2.5 py-0.5 text-[9.5px] font-bold">
                                    Unpaid / On Delivery
                                  </span>
                                )}
                                {order.payment_reference && (
                                  <p className={`text-[9.5px] font-mono mt-0.5 ${ui.textSoft}`}>
                                    {order.payment_reference}
                                  </p>
                                )}
                              </td>
                              <td className="py-3.5 px-4 align-top">
                                <select
                                  value={order.status}
                                  onChange={(e) => updateOrderStatus(order, e.target.value)}
                                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${ui.select}`}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st.id} value={st.id}>
                                      {st.label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3.5 px-4 align-top text-right whitespace-nowrap space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(order)}
                                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${ui.btnOutline}`}
                                >
                                  <Eye className="w-3 h-3 text-[#B88B24]" />
                                  View
                                </button>
                                {waCustomerPhone && (
                                  <a
                                    href={buildStoreWhatsAppUrl(
                                      `Hello ${order.customer_name || ''}! Thank you for ordering from Porshmens Perfume (Ref: ${order.order_code}).`,
                                      waCustomerPhone
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 text-[11px] font-semibold"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    WhatsApp
                                  </a>
                                )}
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => deleteOrder(order)}
                                  className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 hover:bg-[#9F1239] text-rose-500 hover:text-white disabled:opacity-50 px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors"
                                  title="Delete Order"
                                >
                                  {isDeleting ? (
                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                  Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* MOBILE ORDER CARDS (< lg) */}
                  <div className="lg:hidden space-y-3">
                    {filteredOrders.map((order) => {
                      const typeMeta = ORDER_TYPE_META[order.order_type] || ORDER_TYPE_META.retail;
                      const isSelected = selectedOrderIds.includes(order.id);
                      const isDeleting = deletingOrderId === order.id;
                      return (
                        <div
                          key={order.id}
                          className={`rounded-3xl p-4 space-y-3 ${ui.card} ${
                            isSelected ? 'ring-2 ring-rose-500/70' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectOrder(order.id)}
                                aria-label={`Select order ${order.order_code}`}
                                className="mt-1 w-4 h-4 accent-rose-600 cursor-pointer shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className={`font-royal text-base font-semibold ${ui.goldText}`}>
                                    {order.order_code}
                                  </span>
                                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${isLight ? typeMeta.light : typeMeta.dark}`}>
                                    {typeMeta.label}
                                  </span>
                                  {order.payment_status === 'paid' || order.status === 'paid' ? (
                                    <span className="rounded-full bg-[#047857] text-white px-2 py-0.5 text-[9.5px] font-bold uppercase">
                                      PAID
                                    </span>
                                  ) : order.payment_status === 'paid_test' ? (
                                    <span className="rounded-full bg-amber-600 text-white px-2 py-0.5 text-[9.5px] font-bold uppercase">
                                      Test Paid
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-[#B45309] text-white px-2 py-0.5 text-[9.5px] font-bold uppercase">
                                      Unpaid
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm font-semibold mt-0.5">
                                  {order.customer_name || 'Web Shopper'} {order.customer_phone ? `· ${order.customer_phone}` : ''}
                                </p>
                                <p className={`text-[11px] mt-0.5 ${ui.textMuted}`}>
                                  {Array.isArray(order.items) ? `${order.items.length} item${order.items.length === 1 ? '' : 's'}` : 'Order'} · {order.delivery_zone}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-royal text-lg font-bold">
                                {Number(order.total_ghs) > 0 ? `GHS ${Number(order.total_ghs).toLocaleString()}` : 'Quote'}
                              </p>
                              <div className="mt-1 flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(order)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/50 px-2.5 py-1 text-[10.5px] font-bold cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" />
                                  View
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => deleteOrder(order)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#9F1239] hover:bg-[#881337] disabled:opacity-50 text-white px-2.5 py-1 text-[10.5px] font-bold cursor-pointer"
                                  aria-label={`Delete order ${order.order_code}`}
                                >
                                  {isDeleting ? (
                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-3 h-3" />
                                  )}
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-black/10">
                            {ORDER_STATUSES.map((st) => (
                              <button
                                key={st.id}
                                onClick={() => updateOrderStatus(order, st.id)}
                                className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border cursor-pointer ${
                                  order.status === st.id
                                    ? isLight
                                      ? st.light
                                      : st.dark
                                    : ui.pillIdle
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== TAB 2B: CUSTOMERS CRM ==================== */}
          {tab === 'customers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${ui.textSoft}`} />
                  <input
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search client name, phone, city, or scent preference..."
                    className={`w-full rounded-full pl-10 pr-4 py-2.5 text-xs ${ui.input}`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {mergedCustomers.length > 0 && (() => {
                    const visibleSelected = mergedCustomers.filter((c) =>
                      selectedCustomerKeys.includes(c.key)
                    );
                    const allSelected = visibleSelected.length === mergedCustomers.length;
                    return (
                      <>
                        <label
                          className={`rounded-full px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer select-none ${ui.btnOutline}`}
                        >
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={toggleSelectAllCustomers}
                            className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                          />
                          <span>{allSelected ? 'Clear All' : 'Select All'}</span>
                        </label>
                        {visibleSelected.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteCustomerTarget({ mode: 'bulk', customers: visibleSelected })
                            }
                            className="rounded-full bg-[#9F1239] hover:bg-[#881337] text-white px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete ({visibleSelected.length})
                          </button>
                        )}
                      </>
                    );
                  })()}
                  <button
                    onClick={exportCustomersCsv}
                    disabled={mergedCustomers.length === 0}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 ${ui.btnOutline}`}
                  >
                    <Download className="w-3.5 h-3.5 text-[#B88B24]" />
                    Export CSV
                  </button>
                  <button
                    onClick={() => {
                      setCustomerForm({ id: null, full_name: '', phone: '', email: '', city: 'Kumasi', vip_tier: 'Regular', scent_notes: '' });
                      setCustomerModalOpen((v) => !v);
                    }}
                    className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Client
                  </button>
                </div>
              </div>

              {customerModalOpen && (
                <form onSubmit={handleSaveCustomer} className={`rounded-3xl p-5 space-y-3 ${ui.cardGold}`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`font-royal text-base font-semibold ${ui.goldText}`}>
                      {customerForm.id ? `Edit ${customerForm.full_name}` : 'Save Customer / VIP Profile'}
                    </h3>
                    <button type="button" onClick={() => setCustomerModalOpen(false)} className={`${ui.textMuted} cursor-pointer`}>
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      required
                      value={customerForm.full_name}
                      onChange={(e) => setCustomerForm({ ...customerForm, full_name: e.target.value })}
                      placeholder="Full Name *"
                      className={`rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                    />
                    <input
                      required
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      placeholder="Phone (e.g. 055...) *"
                      className={`rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                    />
                    <input
                      value={customerForm.city}
                      onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                      placeholder="City / Area"
                      className={`rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                    />
                    <select
                      value={customerForm.vip_tier}
                      onChange={(e) => setCustomerForm({ ...customerForm, vip_tier: e.target.value })}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${ui.select}`}
                    >
                      <option value="Regular">Regular</option>
                      <option value="VIP">VIP Client</option>
                      <option value="Wholesale">Wholesale Reseller</option>
                    </select>
                    <input
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      placeholder="Email (optional)"
                      className={`rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                    />
                  </div>
                  <input
                    value={customerForm.scent_notes}
                    onChange={(e) => setCustomerForm({ ...customerForm, scent_notes: e.target.value })}
                    placeholder="Preferences & Notes (e.g. Loves Khamrah & sweet vanilla, birthday in October...)"
                    className={`w-full rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-gold-gradient text-[#050505] px-6 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Save Client Profile
                  </button>
                </form>
              )}

              {mergedCustomers.length === 0 ? (
                <div className={`rounded-3xl p-10 text-center space-y-2 ${ui.card}`}>
                  <Users className="w-8 h-8 text-[#B88B24] mx-auto opacity-80" />
                  <p className="font-editorial text-xl">Your Customer Directory Starts Here</p>
                  <p className={`text-xs max-w-md mx-auto ${ui.textMuted}`}>
                    Every shopper who places an order on your storefront is automatically added here with their spend &amp; order history — or click “Add Client” to save VIP &amp; walk-in buyers.
                  </p>
                </div>
              ) : (
                <>
                  {/* DESKTOP CUSTOMERS TABLE (>= md) */}
                  <div className={`hidden md:block rounded-3xl overflow-x-auto ${ui.card}`}>
                    <table className="w-full text-left border-collapse min-w-[680px]">
                      <thead>
                        <tr className={`text-[10.5px] uppercase tracking-wider font-semibold ${ui.tableHead}`}>
                          <th className="py-3.5 px-3 w-10">
                            <input
                              type="checkbox"
                              checked={
                                mergedCustomers.length > 0 &&
                                mergedCustomers.every((c) => selectedCustomerKeys.includes(c.key))
                              }
                              onChange={toggleSelectAllCustomers}
                              aria-label="Select all customers"
                              className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                            />
                          </th>
                          <th className="py-3.5 px-4">Customer</th>
                          <th className="py-3.5 px-4">Tier</th>
                          <th className="py-3.5 px-4">Orders</th>
                          <th className="py-3.5 px-4">Total Spent</th>
                          <th className="py-3.5 px-4">Preferences / Notes</th>
                          <th className="py-3.5 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mergedCustomers.map((c) => {
                          const cleanPhone = String(c.phone || '').replace(/[^\d]/g, '');
                          const waPhone = cleanPhone.startsWith('0') ? `233${cleanPhone.slice(1)}` : cleanPhone;
                          const isSelected = selectedCustomerKeys.includes(c.key);
                          return (
                            <tr
                              key={c.key}
                              className={`text-xs ${ui.tableRow} ${isSelected ? 'bg-rose-500/10' : ''}`}
                            >
                              <td className="py-3.5 px-3">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleSelectCustomer(c.key)}
                                  aria-label={`Select customer ${c.full_name}`}
                                  className="w-3.5 h-3.5 accent-rose-600 cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomer(c)}
                                  className="font-semibold text-sm text-left underline decoration-dotted underline-offset-2 hover:text-[#D4AF37] cursor-pointer"
                                >
                                  {c.full_name}
                                </button>
                                <p className={`text-[11px] ${ui.textMuted}`}>
                                  {c.phone || 'No phone'} · {c.lastDeliveryNote || c.city}
                                </p>
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                    c.vip_tier === 'VIP'
                                      ? 'bg-[#B45309] text-white'
                                      : c.vip_tier === 'Wholesale'
                                        ? 'bg-[#047857] text-white'
                                        : isLight
                                          ? 'bg-[#1F2937] text-white'
                                          : 'bg-[#27272A] text-white'
                                  }`}
                                >
                                  {c.vip_tier}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-semibold">{c.orderCount}</td>
                              <td className="py-3.5 px-4 font-royal text-sm font-bold">
                                GHS {Number(c.totalSpent || 0).toLocaleString()}
                              </td>
                              <td className={`py-3.5 px-4 max-w-xs truncate ${ui.textMuted}`}>
                                {c.scent_notes || '—'}
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomer(c)}
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold cursor-pointer ${ui.btnOutline}`}
                                >
                                  <Eye className="w-3 h-3 text-[#B88B24]" />
                                  View
                                </button>
                                {cleanPhone && (
                                  <a
                                    href={`tel:${cleanPhone}`}
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold ${ui.btnOutline}`}
                                  >
                                    <Phone className="w-3 h-3 text-[#B88B24]" />
                                    Call
                                  </a>
                                )}
                                {waPhone && (
                                  <a
                                    href={buildStoreWhatsAppUrl(
                                      `Hello ${c.full_name}! New original Dubai scents just arrived at Porshmens Perfume — wanted to share first with you!`,
                                      waPhone
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 text-[10.5px] font-semibold"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    WhatsApp
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCustomerForm({
                                      id: c.dbId,
                                      full_name: c.full_name,
                                      phone: c.phone,
                                      email: c.email || '',
                                      city: c.city || 'Nationwide',
                                      vip_tier: c.vip_tier || 'Regular',
                                      scent_notes: c.scent_notes || '',
                                    });
                                    setCustomerModalOpen(true);
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold cursor-pointer ${ui.btnOutline}`}
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteCustomer(c)}
                                  className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 hover:bg-[#9F1239] text-rose-500 hover:text-white px-2.5 py-1.5 text-[10.5px] font-semibold cursor-pointer transition-colors"
                                  title={`Delete ${c.full_name}`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* MOBILE CUSTOMERS CARDS (< md) */}
                  <div className="md:hidden space-y-3">
                    {mergedCustomers.map((c) => {
                      const cleanPhone = String(c.phone || '').replace(/[^\d]/g, '');
                      const waPhone = cleanPhone.startsWith('0') ? `233${cleanPhone.slice(1)}` : cleanPhone;
                      const isSelected = selectedCustomerKeys.includes(c.key);
                      return (
                        <div
                          key={c.key}
                          className={`rounded-3xl p-4 space-y-3 ${ui.card} ${
                            isSelected ? 'ring-2 ring-rose-500/70' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectCustomer(c.key)}
                                aria-label={`Select customer ${c.full_name}`}
                                className="mt-1 w-4 h-4 accent-rose-600 cursor-pointer shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCustomer(c)}
                                    className="font-semibold text-sm truncate text-left underline decoration-dotted underline-offset-2 cursor-pointer"
                                  >
                                    {c.full_name}
                                  </button>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                                      c.vip_tier === 'VIP'
                                        ? 'bg-[#B45309] text-white'
                                        : c.vip_tier === 'Wholesale'
                                          ? 'bg-[#047857] text-white'
                                          : isLight
                                            ? 'bg-[#1F2937] text-white'
                                            : 'bg-[#27272A] text-white'
                                    }`}
                                  >
                                    {c.vip_tier}
                                  </span>
                                </div>
                                <p className={`text-[11px] mt-0.5 ${ui.textMuted}`}>
                                  {c.phone || 'No phone'} · {c.city}
                                </p>
                                {c.scent_notes && (
                                  <p className={`text-[11px] mt-1 ${ui.textSoft}`}>{c.scent_notes}</p>
                                )}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-royal text-base font-bold">
                                GHS {Number(c.totalSpent || 0).toLocaleString()}
                              </p>
                              <p className={`text-[10.5px] ${ui.textMuted}`}>
                                {c.orderCount} order{c.orderCount === 1 ? '' : 's'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-black/10">
                            <button
                              type="button"
                              onClick={() => setSelectedCustomer(c)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/50 px-3 py-1.5 text-[10.5px] font-bold cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              Details
                            </button>
                            {cleanPhone && (
                              <a
                                href={`tel:${cleanPhone}`}
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-semibold ${ui.btnOutline}`}
                              >
                                <Phone className="w-3 h-3 text-[#B88B24]" />
                                Call
                              </a>
                            )}
                            {waPhone && (
                              <a
                                href={buildStoreWhatsAppUrl(
                                  `Hello ${c.full_name}! New original Dubai scents just arrived at Porshmens Perfume — wanted to share first with you!`,
                                  waPhone
                                )}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-3 py-1.5 text-[10.5px] font-semibold"
                              >
                                <MessageCircle className="w-3 h-3" />
                                WhatsApp
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setCustomerForm({
                                  id: c.dbId,
                                  full_name: c.full_name,
                                  phone: c.phone,
                                  email: c.email || '',
                                  city: c.city || 'Nationwide',
                                  vip_tier: c.vip_tier || 'Regular',
                                  scent_notes: c.scent_notes || '',
                                });
                                setCustomerModalOpen(true);
                              }}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-semibold cursor-pointer ${ui.btnOutline}`}
                            >
                              <Pencil className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCustomer(c)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#9F1239] hover:bg-[#881337] text-white px-3 py-1.5 text-[10.5px] font-bold cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== TAB 3: INVENTORY (DESKTOP TABLE + FULL SYNC) ==================== */}
          {tab === 'stock' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${ui.textSoft}`} />
                  <input
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="Search bottle, giftset, jewelry, or brand..."
                    className={`w-full rounded-full pl-10 pr-4 py-2.5 text-xs ${ui.input}`}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setCatManagerOpen((v) => !v)}
                    className={`rounded-full px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${ui.btnOutline}`}
                  >
                    <Tag className="w-3.5 h-3.5 text-[#B88B24]" />
                    Manage Categories ({categories.length})
                  </button>
                  <button
                    onClick={() => openNewProduct('perfume')}
                    className="rounded-full bg-gold-gradient text-[#050505] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Product
                  </button>
                </div>
              </div>

              {/* DYNAMIC CATEGORIES CREATOR & MANAGER */}
              {catManagerOpen && (
                <div className={`rounded-3xl p-5 space-y-4 ${ui.cardGold}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`font-royal text-base font-semibold ${ui.goldText}`}>
                        Storefront Categories (Unlimited)
                      </h3>
                      <p className={`text-[11px] ${ui.textMuted}`}>
                        Add new categories (e.g. Watches, Body Oils, Oud Diffusers, Earrings) — they appear immediately on Home, Shop All &amp; Product Editor.
                      </p>
                    </div>
                    <button onClick={() => setCatManagerOpen(false)} className={`${ui.textMuted} cursor-pointer`}>
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleCreateCategory} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <input
                      required
                      value={newCat.name}
                      onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                      placeholder="New Category (e.g. Body Oils)"
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${ui.input}`}
                    />
                    <input
                      value={newCat.description}
                      onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                      placeholder="Short subtitle (optional)"
                      className={`rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                    />
                    <select
                      value={newCat.home_section}
                      onChange={(e) => setNewCat({ ...newCat, home_section: e.target.value })}
                      className={`rounded-xl px-3 py-2 text-xs ${ui.select}`}
                    >
                      <option value="jewelry">Show in Accents &amp; Shop</option>
                      <option value="scent-bar">Show in Scent Bar &amp; Shop</option>
                      <option value="gift-atelier">Show in Gift Atelier &amp; Shop</option>
                      <option value="sprays">Show in Body Sprays &amp; Shop</option>
                      <option value="custom">Show in Custom Tabs &amp; Shop</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-full bg-gold-gradient text-[#050505] py-2 text-xs font-bold cursor-pointer"
                    >
                      + Add Category
                    </button>
                  </form>

                  <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <div
                        key={c.slug}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${ui.card}`}
                      >
                        <span>{c.name}</span>
                        <span className={`text-[10px] ${ui.textSoft}`}>
                          ({products.filter((p) => p.category === c.slug).length})
                        </span>
                        {!['perfume', 'giftset', 'spray'].includes(c.slug) && (
                          <button
                            onClick={() => deleteCategory(c)}
                            className={`${ui.textSoft} hover:text-rose-500 cursor-pointer`}
                            title={`Delete ${c.name}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'all', label: `All (${products.length})` },
                  ...categories.map((c) => ({
                    id: c.slug,
                    label: `${c.name} (${products.filter((p) => p.category === c.slug).length})`,
                  })),
                  { id: 'soldout', label: `Sold Out (${soldOutProducts.length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setStockFilter(f.id)}
                    className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      stockFilter === f.id ? ui.pillActive : ui.pillIdle
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* DESKTOP FULL INVENTORY TABLE (lg+) */}
              <div className={`hidden lg:block rounded-3xl overflow-hidden ${ui.card}`}>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className={`text-[10.5px] uppercase tracking-wider font-semibold ${ui.tableHead}`}>
                      <th className="py-3.5 px-3 w-16">Order</th>
                      <th className="py-3.5 px-3">Product &amp; Dual Photos</th>
                      <th className="py-3.5 px-3">Category &amp; Aura</th>
                      <th className="py-3.5 px-3">GHS Price</th>
                      <th className="py-3.5 px-3">Qty Left</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 px-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className={`text-xs ${ui.tableRow}`}>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => moveProduct(prod, -1)}
                              className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => moveProduct(prod, 1)}
                              className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <img
                                src={prod.flacon_url}
                                alt={prod.name}
                                className={`w-11 h-12 object-contain rounded-xl p-1 ${ui.cardSub}`}
                                title="Studio Cutout"
                              />
                              {prod.boxed_url && prod.boxed_url !== prod.flacon_url && (
                                <img
                                  src={prod.boxed_url}
                                  alt="Box"
                                  className="w-10 h-12 object-cover rounded-xl border border-black/10"
                                  title="Real Box Photo"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-editorial text-base font-medium leading-tight">
                                {prod.name}
                              </p>
                              <p className={`text-[11px] ${ui.textMuted}`}>
                                {prod.house} · {prod.concentration}
                              </p>
                              {prod.badge && (
                                <span className="inline-block mt-0.5 rounded-full px-2.5 py-0.5 text-[9.5px] font-bold bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/50">
                                  {prod.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <p className="capitalize font-semibold">
                            {prod.category}
                            {prod.sub_category ? ` · ${prod.sub_category}` : ''}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span
                              style={{ backgroundColor: prod.aura_color || '#D4AF37' }}
                              className="w-3 h-3 rounded-full border border-black/20"
                            />
                            <span className={`text-[11px] ${ui.textMuted}`}>
                              {prod.gender_label || 'Unisex'} · {prod.mood_label || 'Signature'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="number"
                            defaultValue={prod.price_ghs}
                            onBlur={(e) => updatePrice(prod, e.target.value)}
                            className={`w-20 rounded-xl px-2.5 py-1.5 text-xs font-bold text-right ${ui.input}`}
                          />
                          {prod.compare_at_ghs && (
                            <p className={`text-[10px] line-through mt-0.5 ${ui.textSoft}`}>
                              Was {prod.compare_at_ghs}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="number"
                            min="0"
                            placeholder="∞"
                            defaultValue={prod.stock_qty ?? ''}
                            onBlur={(e) => updateStockQty(prod, e.target.value)}
                            className={`w-16 rounded-xl px-2 py-1.5 text-xs text-center ${ui.input}`}
                          />
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => toggleStock(prod)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-bold cursor-pointer shadow-xs ${
                              prod.in_stock && prod.stock_qty !== 0
                                ? prod.stock_qty !== null && prod.stock_qty <= 3
                                  ? 'bg-[#B45309] text-white border border-[#92400E]'
                                  : 'bg-[#047857] text-white border border-[#065F46]'
                                : 'bg-[#9F1239] text-white border border-[#881337]'
                            }`}
                          >
                            {!prod.in_stock || prod.stock_qty === 0
                              ? 'Sold Out'
                              : prod.stock_qty !== null && prod.stock_qty <= 3
                                ? `Only ${prod.stock_qty} left`
                                : 'In Stock'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            onClick={() => toggleSurpriseBox(prod)}
                            title={prod.in_surprise_box !== false ? 'In Birthday Surprise Box (click to exclude)' : 'Excluded from Surprise Box (click to include)'}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold cursor-pointer border ${
                              prod.in_surprise_box !== false
                                ? 'bg-[#111114] border-[#D4AF37] text-[#F6E2A5]'
                                : `${ui.btnOutline} opacity-65`
                            }`}
                          >
                            <Gift className="w-3 h-3" />
                            Box
                          </button>
                          <button
                            onClick={() => openEditProduct(prod)}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${ui.btnOutline}`}
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            onClick={() => deleteProduct(prod)}
                            className={`p-1.5 rounded-full cursor-pointer ${ui.textSoft} hover:text-rose-500`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE PRODUCT CARDS (< lg) */}
              <div className="lg:hidden space-y-2.5">
                {filteredProducts.map((prod) => (
                  <div key={prod.id} className={`rounded-2xl p-3 flex items-center gap-2.5 ${ui.card}`}>
                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                      <button onClick={() => moveProduct(prod, -1)} className={`w-6 h-6 rounded flex items-center justify-center ${ui.btnOutline}`}>
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button onClick={() => moveProduct(prod, 1)} className={`w-6 h-6 rounded flex items-center justify-center ${ui.btnOutline}`}>
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                    <img src={prod.flacon_url} alt={prod.name} className={`w-11 h-12 object-contain rounded-xl p-1 ${ui.cardSub}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-editorial text-base leading-tight truncate">{prod.name}</p>
                      <p className={`text-[11px] truncate ${ui.textMuted}`}>
                        {prod.house} · {prod.sub_category || prod.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <input
                        type="number"
                        defaultValue={prod.price_ghs}
                        onBlur={(e) => updatePrice(prod, e.target.value)}
                        className={`w-16 rounded-xl px-2 py-1.5 text-xs font-bold text-right ${ui.input}`}
                      />
                      <button
                        onClick={() => toggleStock(prod)}
                        className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold cursor-pointer ${
                          prod.in_stock && prod.stock_qty !== 0
                            ? 'bg-[#047857] text-white'
                            : 'bg-[#9F1239] text-white'
                        }`}
                      >
                        {!prod.in_stock || prod.stock_qty === 0 ? 'Out' : 'In'}
                      </button>
                      <button onClick={() => openEditProduct(prod)} className={`w-8 h-8 rounded-full flex items-center justify-center ${ui.btnOutline}`}>
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: REELS & REVIEWS (DESKTOP 2-COLUMN) ==================== */}
          {tab === 'reels' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left: TikTok Reels */}
              <div className="xl:col-span-7 space-y-5">
                <form onSubmit={handleSaveReel} className={`rounded-3xl p-5 sm:p-6 space-y-3 ${ui.card}`}>
                  <div className="flex items-center justify-between">
                    <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                      {reelForm.id ? `Edit Reel: ${reelForm.title}` : 'Upload TikTok Unboxing / Review Video'}
                    </h2>
                    {reelForm.id && (
                      <button
                        type="button"
                        onClick={() =>
                          setReelForm({ id: null, title: '', tag: 'TIKTOK UNBOXING', product_name: '', price_ghs: '', video_url: '', poster_url: '' })
                        }
                        className={`text-xs font-semibold cursor-pointer ${ui.textMuted}`}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      value={reelForm.title}
                      onChange={(e) => setReelForm({ ...reelForm, title: e.target.value })}
                      placeholder="Reel Title (e.g. Birthday Box Unboxing)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      value={reelForm.product_name}
                      onChange={(e) => setReelForm({ ...reelForm, product_name: e.target.value })}
                      placeholder="Tagged Product (e.g. Khamrah Lattafa)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      type="number"
                      value={reelForm.price_ghs}
                      onChange={(e) => setReelForm({ ...reelForm, price_ghs: e.target.value })}
                      placeholder="Price in GHS (optional)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      value={reelForm.tag}
                      onChange={(e) => setReelForm({ ...reelForm, tag: e.target.value })}
                      placeholder="Tag (CLIENT REVIEW / UNBOXING)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#D4AF37]/60 p-4 text-xs font-semibold cursor-pointer text-center ${ui.goldText}`}>
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploading === 'reel'
                          ? 'Uploading video & auto-capturing cover...'
                          : reelForm.video_url
                            ? '✓ Video Ready (Tap to replace)'
                            : 'Upload 9:16 MP4 Video (Auto-Thumb!)'}
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadMedia(file, 'video', 'reel', reelForm.title || 'TikTok Reel');
                          if (url) {
                            setReelForm((f) => ({ ...f, video_url: url }));
                            const cdnPoster = getCloudinaryVideoPoster(url);
                            if (cdnPoster) {
                              setReelForm((f) => ({ ...f, poster_url: cdnPoster }));
                              flash('Video uploaded & cover photo created automatically!');
                            } else {
                              // Auto-capture crisp cover thumbnail from the uploaded video!
                              setUploading('reelPoster');
                              const thumbFile = await extractVideoThumbnail(file, 0.6);
                              if (thumbFile) {
                                const thumbUrl = await uploadMedia(
                                  thumbFile,
                                  'boxed',
                                  'reelPoster',
                                  `${reelForm.title || 'Reel'} Cover`,
                                  true
                                );
                                if (thumbUrl) {
                                  setReelForm((f) => ({ ...f, poster_url: thumbUrl }));
                                  flash('Video uploaded & cover thumbnail captured automatically!');
                                }
                              } else {
                                setUploading('');
                              }
                            }
                          }
                        }}
                      />
                    </label>
                    <div className={`rounded-2xl border border-dashed p-3 flex flex-col items-center justify-center gap-2 text-center ${ui.border}`}>
                      {reelForm.poster_url ? (
                        <img
                          src={reelForm.poster_url}
                          alt="Reel Cover"
                          className="h-20 w-14 object-cover rounded-lg border border-black/15"
                        />
                      ) : null}
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <label className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${ui.btnOutline}`}>
                          <Upload className="w-3 h-3" />
                          {uploading === 'reelPoster'
                            ? 'Capturing...'
                            : reelForm.poster_url
                              ? 'Replace Cover'
                              : 'Custom Cover'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const url = await uploadMedia(e.target.files?.[0], 'boxed', 'reelPoster', `${reelForm.title || 'Reel'} Cover`);
                              if (url) setReelForm((f) => ({ ...f, poster_url: url }));
                            }}
                          />
                        </label>
                        {reelForm.video_url && (
                          <button
                            type="button"
                            disabled={uploading === 'reelPoster'}
                            onClick={async () => {
                              const cdnPoster = getCloudinaryVideoPoster(reelForm.video_url);
                              if (cdnPoster) {
                                // Cycle frame timestamp if already using a video frame so owner can pick their favorite moment!
                                const nextSec = reelForm.poster_url?.includes('so_0.8')
                                  ? '1.8'
                                  : reelForm.poster_url?.includes('so_1.8')
                                    ? '3.0'
                                    : '0.8';
                                const freshPoster = cdnPoster.replace('so_0.8', `so_${nextSec}`);
                                setReelForm((f) => ({ ...f, poster_url: freshPoster }));
                                flash(`Grabbed real video frame at ${nextSec}s!`);
                                return;
                              }
                              setUploading('reelPoster');
                              const thumbFile = await extractVideoThumbnail(reelForm.video_url, 1.0);
                              if (thumbFile) {
                                const thumbUrl = await uploadMedia(
                                  thumbFile,
                                  'boxed',
                                  'reelPoster',
                                  `${reelForm.title || 'Reel'} Cover`,
                                  true
                                );
                                if (thumbUrl) {
                                  setReelForm((f) => ({ ...f, poster_url: thumbUrl }));
                                  flash('Auto-captured fresh cover frame from video!');
                                }
                              } else {
                                setUploading('');
                                flash('Could not capture frame from this video URL.');
                              }
                            }}
                            className="rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60 px-3 py-1 text-[11px] font-bold cursor-pointer"
                          >
                            Auto-Grab Frame
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-gold-gradient text-[#050505] py-3 text-xs font-bold cursor-pointer"
                  >
                    {reelForm.id ? 'Save Reel Changes' : 'Publish TikTok Reel Live'}
                  </button>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {reels.map((r) => (
                    <div key={r.id} className={`rounded-2xl p-2.5 space-y-2 ${ui.card}`}>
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
                          <button onClick={() => moveReel(r, -1)} className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${ui.btnOutline}`}>
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button onClick={() => moveReel(r, 1)} className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${ui.btnOutline}`}>
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              setReelForm({
                                id: r.id,
                                title: r.title || '',
                                tag: r.tag || 'TIKTOK UNBOXING',
                                product_name: r.product_name || '',
                                price_ghs: r.price_ghs ?? '',
                                video_url: r.video_url || '',
                                poster_url: r.poster_url || '',
                              })
                            }
                            title="Edit reel"
                            className={`w-6 h-6 rounded flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button onClick={() => deleteReel(r)} className={`${ui.textSoft} hover:text-rose-500 cursor-pointer`}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Pending Customer Review Approvals + Live Reviews */}
              <div className="xl:col-span-5 space-y-5">
                {pendingReviews.length > 0 && (
                  <div className={`rounded-3xl p-5 space-y-3 ${ui.cardGold}`}>
                    <div className="flex items-center justify-between">
                      <h2 className={`font-royal text-base font-semibold ${ui.goldText}`}>
                        Pending Customer Reviews ({pendingReviews.length})
                      </h2>
                      <span className="rounded-full bg-[#B45309] text-white px-2.5 py-0.5 text-[10px] font-bold">
                        Needs Approval
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {pendingReviews.map((rv) => (
                        <div key={rv.id} className={`rounded-2xl p-3.5 space-y-2.5 ${ui.card}`}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">{rv.customer}</span>
                            <span className="text-[11px] font-semibold text-[#D4AF37]">
                              {'★'.repeat(rv.rating || 5)}
                            </span>
                          </div>
                          <p className="font-editorial text-sm">“{rv.quote}”</p>
                          <p className={`text-[10.5px] ${ui.textMuted}`}>Product: {rv.product}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => approveReview(rv)}
                              className="flex-1 rounded-full bg-[#047857] hover:bg-[#065F46] text-white py-1.5 text-[11px] font-bold cursor-pointer"
                            >
                              Approve Live ✓
                            </button>
                            <button
                              onClick={() => deleteReview(rv)}
                              className="rounded-full bg-[#9F1239] hover:bg-[#881337] text-white px-3.5 py-1.5 text-[11px] font-bold cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={handleSaveReview} className={`rounded-3xl p-5 sm:p-6 space-y-3 ${ui.card}`}>
                  <div className="flex items-center justify-between">
                    <h2 className="font-royal text-lg font-semibold flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#D4AF37]" />
                      {reviewForm.id ? 'Edit Client Review' : 'Add 5-Star Client Review'}
                    </h2>
                    {reviewForm.id && (
                      <button
                        type="button"
                        onClick={() => setReviewForm({ id: null, customer: '', product: '', tag: 'VERIFIED BUYER', quote: '' })}
                        className={`text-xs ${ui.textMuted} cursor-pointer`}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    required
                    value={reviewForm.customer}
                    onChange={(e) => setReviewForm({ ...reviewForm, customer: e.target.value })}
                    placeholder="Customer (e.g. Ama K. · Kumasi)"
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      value={reviewForm.product}
                      onChange={(e) => setReviewForm({ ...reviewForm, product: e.target.value })}
                      placeholder="Product Bought"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                    <input
                      value={reviewForm.tag}
                      onChange={(e) => setReviewForm({ ...reviewForm, tag: e.target.value })}
                      placeholder="Badge (SURPRISE GIFT)"
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={reviewForm.quote}
                    onChange={(e) => setReviewForm({ ...reviewForm, quote: e.target.value })}
                    placeholder="What did the customer say?"
                    className={`w-full rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-gold-gradient text-[#050505] px-6 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    {reviewForm.id ? 'Update Review' : 'Publish Review'}
                  </button>
                </form>

                <div className="space-y-3">
                  <p className={`text-[11px] font-bold uppercase tracking-wider px-1 ${ui.textMuted}`}>
                    Live Approved Reviews ({liveReviews.length})
                  </p>
                  {liveReviews.map((rv) => (
                    <div key={rv.id} className={`rounded-2xl p-4 flex justify-between gap-3 ${ui.card}`}>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="inline-block rounded-full px-2.5 py-0.5 text-[9.5px] font-bold bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/50">
                            {rv.tag}
                          </span>
                          <span className="text-[11px] text-[#D4AF37]">{'★'.repeat(rv.rating || 5)}</span>
                        </div>
                        <p className="font-editorial text-base">“{rv.quote}”</p>
                        <p className={`text-[11px] mt-1.5 ${ui.textMuted}`}>
                          {rv.customer} · {rv.product}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5 flex-shrink-0">
                        <button
                          onClick={() =>
                            setReviewForm({
                              id: rv.id,
                              customer: rv.customer,
                              product: rv.product,
                              tag: rv.tag,
                              quote: rv.quote,
                            })
                          }
                          title="Edit review"
                          className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => hideReview(rv)}
                          title="Unpublish to pending"
                          className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer text-[10px] font-bold ${ui.btnOutline}`}
                        >
                          ⏸
                        </button>
                        <button
                          onClick={() => deleteReview(rv)}
                          title="Delete review"
                          className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer ${ui.textSoft} hover:text-rose-500`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: CLOUD ASSET LIBRARY (ALL 34+ SUPABASE ASSETS) ==================== */}
          {tab === 'assets' && (
            <div className="space-y-5">
              <div className={`rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${ui.cardGold}`}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                      Photo &amp; Video Library ({assets.length} Files)
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full text-white px-2.5 py-0.5 text-[10px] font-bold ${
                        cloudinaryUsage?.alertLevel === 'critical'
                          ? 'bg-[#9F1239]'
                          : cloudinaryUsage?.alertLevel === 'warning'
                            ? 'bg-[#B45309]'
                            : 'bg-[#047857]'
                      }`}
                    >
                      {cloudinaryUsage?.alertLevel === 'critical'
                        ? `Space almost full (${cloudinaryUsage.usedPercent}%)`
                        : cloudinaryUsage?.alertLevel === 'warning'
                          ? `Space getting full (${cloudinaryUsage.usedPercent}%)`
                          : cloudinaryUsage
                            ? `Plenty of space · ${cloudinaryUsage.storageMb} MB used`
                            : 'Ready for uploads'}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${ui.textMuted}`}>
                    All your product photos, box shots, jewelry pieces, brand logos, gift box images &amp; store videos in one place.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={newAssetFolder}
                    onChange={(e) => setNewAssetFolder(e.target.value)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold ${ui.select}`}
                  >
                    <option value="flacons">Folder: Flacons</option>
                    <option value="boxed">Folder: Real Boxes</option>
                    <option value="accessories">Folder: Jewelry</option>
                    <option value="brand">Folder: Brand Kit</option>
                    <option value="video">Folder: Videos</option>
                  </select>
                  <label className="rounded-full bg-gold-gradient text-[#050505] px-5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading === 'assetLib' ? 'Uploading...' : 'Upload New Asset'}
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadMedia(file, newAssetFolder, 'assetLib');
                        if (url) flash(`Saved "${file.name}" to your Photo & Video Library!`);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {[
                    { id: 'all', label: `All (${assets.length})` },
                    { id: 'flacons', label: `Flacons (${assets.filter((a) => a.folder === 'flacons').length})` },
                    { id: 'boxed', label: `Real Boxes (${assets.filter((a) => a.folder === 'boxed').length})` },
                    { id: 'accessories', label: `Jewelry (${assets.filter((a) => a.folder === 'accessories').length})` },
                    { id: 'brand', label: `Brand Kit (${assets.filter((a) => a.folder === 'brand').length})` },
                    { id: 'video', label: `Videos (${assets.filter((a) => a.folder === 'video').length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setAssetFilter(f.id)}
                      className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        assetFilter === f.id ? ui.pillActive : ui.pillIdle
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${ui.textSoft}`} />
                  <input
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder="Filter assets..."
                    className={`w-full rounded-full pl-9 pr-3.5 py-2 text-xs ${ui.input}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {filteredAssets.map((asset) => {
                  const isVid = String(asset.mime_type || '').startsWith('video/');
                  return (
                    <div key={asset.id} className={`rounded-2xl p-3 flex flex-col justify-between gap-2.5 ${ui.card}`}>
                      <div className={`relative h-36 rounded-xl flex items-center justify-center overflow-hidden p-2 ${asset.folder === 'brand' && asset.slug.includes('gold') ? 'bg-[#0B0B0E]' : ui.cardSub}`}>
                        {isVid ? (
                          <video src={asset.public_url} muted playsInline loop autoPlay className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <img src={asset.public_url} alt={asset.name} className="max-h-full max-w-full object-contain" />
                        )}
                        <span className="absolute top-1.5 left-1.5 rounded-full bg-black/75 text-[#F6E2A5] px-2 py-0.5 text-[9px] font-semibold uppercase">
                          {asset.folder}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold leading-snug line-clamp-1" title={asset.name}>
                          {asset.name}
                        </p>
                        <p className={`text-[10px] mt-0.5 truncate ${ui.textSoft}`}>
                          {Math.max(1, Math.round((asset.size_bytes || 0) / 1024))} KB
                          {asset.linked_product_slug ? ` · ${asset.linked_product_slug}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1 pt-2 border-t border-black/8">
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(asset.public_url);
                            flash(`Copied URL for "${asset.name}"`);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold cursor-pointer ${ui.btnOutline}`}
                        >
                          <Copy className="w-3 h-3" />
                          Copy
                        </button>
                        {!isVid && !String(asset.mime_type || '').includes('svg') && (
                          <button
                            disabled={Boolean(bgStatus)}
                            onClick={() => handleRemoveBg(asset.public_url, 'ai', 'assetLib', asset.name)}
                            className="inline-flex items-center gap-1 rounded-full bg-gold-gradient text-[#050505] px-2 py-1 text-[10px] font-bold cursor-pointer disabled:opacity-50"
                            title="Remove background cleanly"
                          >
                            <Wand2 className="w-2.5 h-2.5" />
                            Cut BG
                          </button>
                        )}
                        {!isVid && !String(asset.mime_type || '').includes('svg') && isCloudinaryUrl(asset.public_url) && (
                          <button
                            disabled={Boolean(aiStatus)}
                            onClick={() => handlePolishAsset(asset)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#1E40AF] text-white px-2 py-1 text-[10px] font-bold cursor-pointer disabled:opacity-50"
                            title="Brighten and sharpen this photo"
                          >
                            <Sun className="w-2.5 h-2.5" />
                            Brighten
                          </button>
                        )}
                        {isVid ? (
                          <button
                            onClick={() => assignAssetToStore(asset, 'hero_video_url', 'Hero Video')}
                            className="rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60 px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                          >
                            Use Hero
                          </button>
                        ) : asset.folder === 'brand' ? (
                          <button
                            onClick={() => assignAssetToStore(asset, 'gift_box_url', 'Gift Box Image')}
                            className="rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60 px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                            title="Set as Gift Atelier Box Image"
                          >
                            Use Box
                          </button>
                        ) : null}
                        <button
                          onClick={() => deleteAsset(asset)}
                          className={`p-1 rounded cursor-pointer ${ui.textSoft} hover:text-rose-500`}
                          title="Delete asset"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 6: ORGANIZED 5-SUBTAB STORE & HOME HUB ==================== */}
          {tab === 'store' && (
            <div className="space-y-5">
              {/* Clean Sub-Tab Switcher + Always-Visible Save CTA */}
              <div className={`rounded-3xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${ui.card}`}>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {[
                    { id: 'general', label: 'General & Paystack' },
                    { id: 'hero', label: 'Hero & Trust' },
                    { id: 'promos', label: 'Promos & Gift Box' },
                    { id: 'wholesale', label: 'Wholesale' },
                    { id: 'policies', label: 'About, FAQs & Policies' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStoreSubTab(st.id)}
                      className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        storeSubTab === st.id ? ui.pillActive : ui.pillIdle
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="rounded-full bg-gold-gradient text-[#050505] px-6 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_8px_22px_rgba(212,175,55,0.28)] flex-shrink-0"
                >
                  <Check className="w-4 h-4" />
                  Save Store Settings
                </button>
              </div>

              {/* SUB-TAB 1: GENERAL, DELIVERY, CONTACT, RATES & PAYSTACK */}
              {storeSubTab === 'general' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  {/* Left: Banner & Delivery Fees */}
                  <div className={`xl:col-span-6 rounded-3xl p-5 sm:p-6 space-y-5 ${ui.card}`}>
                    <div className="space-y-2.5">
                      <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                        Top Announcement Banner
                      </h2>
                      <input
                        type="text"
                        value={settings.announcement_text || ''}
                        onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
                        placeholder="Announcement bar text (blank to hide)..."
                        className={`w-full rounded-xl px-3.5 py-2.5 text-xs sm:text-sm ${ui.input}`}
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {BANNER_PRESETS.map((preset, i) => (
                          <button
                            type="button"
                            key={i}
                            onClick={() => setSettings({ ...settings, announcement_text: preset })}
                            className={`rounded-full border px-3 py-1 text-[10.5px] font-medium cursor-pointer ${ui.pillIdle}`}
                          >
                            {preset ? `Preset ${i + 1}` : 'Hide Banner'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={`pt-4 border-t space-y-3 ${ui.border}`}>
                      <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                        Delivery &amp; Exchange Rates
                      </h2>
                      <div className={`rounded-2xl p-3.5 border ${ui.border} ${ui.cardSub}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">Pay Rider Directly on Delivery</span>
                          <span className="rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10px] font-bold">
                            Active · GHS 0 at Checkout
                          </span>
                        </div>
                        <p className={`text-[11px] mt-1 leading-relaxed ${ui.textMuted}`}>
                          Shoppers pay only for their perfumes online (no Paystack fee lost on rider fares!). Shop pickup is FREE, and nationwide delivery fares are paid directly to the rider or courier on arrival.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>1 USD in GHS</label>
                          <input
                            type="number"
                            step="0.1"
                            value={settings.usd_rate || 15.2}
                            onChange={(e) => setSettings({ ...settings, usd_rate: e.target.value })}
                            className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${ui.input}`}
                          />
                        </div>
                        <div>
                          <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>1 GBP in GHS</label>
                          <input
                            type="number"
                            step="0.1"
                            value={settings.gbp_rate || 19.4}
                            onChange={(e) => setSettings({ ...settings, gbp_rate: e.target.value })}
                            className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${ui.input}`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Delivery Summary Note</label>
                        <input
                          value={settings.delivery_note || ''}
                          onChange={(e) => setSettings({ ...settings, delivery_note: e.target.value })}
                          placeholder="Shop pickup is FREE. Nationwide delivery fare paid directly on arrival."
                          className={`w-full rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                    </div>

                    {/* Paystack Checkout Box */}
                    <div className={`rounded-2xl p-4 space-y-3 ${ui.cardSub}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold">Paystack Checkout (MTN MoMo · Telecel · Card)</p>
                          <p className={`text-[11px] ${ui.textMuted}`}>
                            Switch from Test (`pk_test_...`) to Live (`pk_live_...`) anytime.
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settings.paystack_enabled !== false}
                            onChange={(e) => setSettings({ ...settings, paystack_enabled: e.target.checked })}
                            className="accent-[#D4AF37]"
                          />
                          Enabled
                        </label>
                      </div>
                      <input
                        value={settings.paystack_public_key || ''}
                        onChange={(e) => setSettings({ ...settings, paystack_public_key: e.target.value.trim() })}
                        placeholder="pk_test_... or pk_live_..."
                        className={`w-full rounded-xl px-3.5 py-2 text-xs font-mono ${ui.input}`}
                      />
                    </div>
                  </div>

                  {/* Right: Contact, Boutique Info & Socials */}
                  <div className={`xl:col-span-6 rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                    <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                      Boutique Contact, Order Alerts &amp; Socials
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>WhatsApp Number</label>
                        <input
                          value={settings.whatsapp_number || ''}
                          onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Public Support Email</label>
                        <input
                          type="email"
                          value={settings.contact_email || ''}
                          onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Order Alert Email (Private Inbox)</label>
                        <input
                          type="email"
                          value={settings.admin_notify_email || ''}
                          onChange={(e) => setSettings({ ...settings, admin_notify_email: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Store Location</label>
                        <input
                          value={settings.store_location || ''}
                          onChange={(e) => setSettings({ ...settings, store_location: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Opening Hours</label>
                        <input
                          value={settings.store_hours || ''}
                          onChange={(e) => setSettings({ ...settings, store_hours: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>TikTok Handle</label>
                        <input
                          value={settings.tiktok_handle || ''}
                          onChange={(e) => setSettings({ ...settings, tiktok_handle: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Instagram Handle</label>
                        <input
                          value={settings.instagram_handle || ''}
                          onChange={(e) => setSettings({ ...settings, instagram_handle: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Linktree / Social Hub URL</label>
                        <input
                          value={settings.linktree_url || ''}
                          onChange={(e) => setSettings({ ...settings, linktree_url: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: HERO CINEMA / BANNER CAROUSEL & HOME TRUST PILLARS */}
              {storeSubTab === 'hero' && (
                <div className="space-y-5">
                  {/* HERO DISPLAY MODE SWITCHER + BANNER CAROUSEL MANAGER */}
                  <div className={`rounded-3xl p-5 sm:p-6 space-y-5 ${ui.card}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                          Homepage Top Hero Style
                        </h2>
                        <p className={`text-xs mt-0.5 ${ui.textMuted}`}>
                          Choose between sliding photo banners or your luxury hero video. Both stay compact on phones.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openImageGuide('banner')}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold cursor-pointer transition-colors ${
                          isLight
                            ? 'bg-[#111114] text-[#F6E2A5] hover:bg-black'
                            : 'bg-[#D4AF37]/20 text-[#F6E2A5] border border-[#D4AF37]/45 hover:bg-[#D4AF37]/30'
                        }`}
                        title="See exact banner sizes and copy-paste AI prompts"
                      >
                        <HelpCircle className="w-4 h-4 text-[#D4AF37]" />
                        Image Size &amp; AI Prompts
                      </button>
                    </div>

                    {/* Mode Toggle Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          persistHeroDisplay(
                            'banners',
                            Array.isArray(settings.hero_banners) ? settings.hero_banners : [],
                            'Switched Hero to Banner Carousel mode!'
                          )
                        }
                        className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                          settings.hero_mode === 'banners'
                            ? isLight
                              ? 'border-[#B88B24] bg-[#FFFDF5] shadow-sm'
                              : 'border-[#D4AF37] bg-[#D4AF37]/12'
                            : `${ui.cardSub} border-transparent hover:border-[#D4AF37]/45`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-bold">
                            <Layers className="w-4 h-4 text-[#D4AF37]" />
                            Banner Carousel
                          </span>
                          {settings.hero_mode === 'banners' && (
                            <span className="rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10px] font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <p className={`text-[11.5px] mt-1.5 leading-relaxed ${ui.textMuted}`}>
                          Show 1 or many campaign banners. Auto-slides smoothly on laptops and lets phone shoppers swipe left &amp; right in a compact frame.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          persistHeroDisplay(
                            'video',
                            Array.isArray(settings.hero_banners) ? settings.hero_banners : [],
                            'Switched Hero to Cinema Video mode!'
                          )
                        }
                        className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                          settings.hero_mode !== 'banners'
                            ? isLight
                              ? 'border-[#B88B24] bg-[#FFFDF5] shadow-sm'
                              : 'border-[#D4AF37] bg-[#D4AF37]/12'
                            : `${ui.cardSub} border-transparent hover:border-[#D4AF37]/45`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-bold">
                            <Film className="w-4 h-4 text-[#D4AF37]" />
                            Cinema Video
                          </span>
                          {settings.hero_mode !== 'banners' && (
                            <span className="rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10px] font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <p className={`text-[11.5px] mt-1.5 leading-relaxed ${ui.textMuted}`}>
                          Play your silent auto-looping luxury brand film with a 1-tap sound button on mobile and desktop.
                        </p>
                      </button>
                    </div>

                    {/* BANNER CAROUSEL MANAGER */}
                    {settings.hero_mode === 'banners' ? (
                      <div className={`rounded-2xl p-4 sm:p-5 space-y-4 border ${ui.border} ${ui.cardSub}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div>
                            <h3 className="text-sm font-bold flex items-center gap-2">
                              Banner Slides ({(settings.hero_banners || []).length})
                            </h3>
                            <p className={`text-[11px] mt-0.5 ${ui.textMuted}`}>
                              Recommended size: <strong>1920 × 1080 px (16:9 wide)</strong>. Upload 1 for a clean hero banner or 2+ for a sliding carousel.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openImageGuide('banner')}
                              className={`rounded-full px-3 py-2 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${ui.btnOutline}`}
                              title="Get exact banner size & AI prompts"
                            >
                              <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Size &amp; AI Tip
                            </button>
                            <button
                              type="button"
                              onClick={() => setBannerLibraryOpen(true)}
                              className={`rounded-full px-3 py-2 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${ui.btnOutline}`}
                            >
                              <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Pick from Library
                            </button>
                            <label className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm">
                              <Upload className="w-3.5 h-3.5" />
                              {uploading === 'heroBanner' ? 'Uploading...' : 'Upload Banner(s)'}
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                  handleUploadHeroBanners(e.target.files);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        {(!settings.hero_banners || settings.hero_banners.length === 0) ? (
                          <div className={`rounded-2xl border border-dashed border-[#D4AF37]/55 p-6 text-center space-y-2 ${ui.card}`}>
                            <ImageIcon className="w-8 h-8 text-[#D4AF37] mx-auto" />
                            <p className="text-sm font-bold">No hero banners uploaded yet</p>
                            <p className={`text-xs max-w-md mx-auto ${ui.textMuted}`}>
                              Tap <strong>Upload Banner(s)</strong> above to add 1 or more wide photos. Until you add your first banner, visitors safely see your Hero Video.
                            </p>
                            <button
                              type="button"
                              onClick={() => openImageGuide('banner')}
                              className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold cursor-pointer ${ui.btnOutline}`}
                            >
                              <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                              Need help making a banner? Copy our AI prompts
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {(settings.hero_banners || []).map((banner, idx) => (
                              <div
                                key={banner.id || idx}
                                className={`rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-[210px_1fr] gap-4 items-start ${ui.card}`}
                              >
                                <div className="space-y-2">
                                  <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-black border border-[#D4AF37]/30">
                                    <img
                                      src={banner.image_url}
                                      alt={`Banner ${idx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                    <span className="absolute top-2 left-2 rounded-full bg-black/75 text-[#F6E2A5] px-2.5 py-0.5 text-[10px] font-bold">
                                      Slide {idx + 1}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between gap-1.5">
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={idx === 0}
                                        onClick={() => moveHeroBanner(idx, -1)}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer disabled:opacity-35 ${ui.btnOutline}`}
                                        title="Move earlier"
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === (settings.hero_banners || []).length - 1}
                                        onClick={() => moveHeroBanner(idx, 1)}
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer disabled:opacity-35 ${ui.btnOutline}`}
                                        title="Move later"
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeHeroBanner(idx)}
                                      className="rounded-lg bg-[#9F1239] hover:bg-[#881337] text-white px-2.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Remove
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-2.5">
                                  <p className={`text-[11px] font-semibold ${ui.textMuted}`}>
                                    Optional slide caption &amp; button (leave blank to use your default Hero text below)
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <input
                                      value={banner.title || ''}
                                      onChange={(e) => updateHeroBannerField(idx, 'title', e.target.value)}
                                      placeholder="Slide Headline (e.g. New Lattafa Drops)"
                                      className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                                    />
                                    <input
                                      value={banner.subtitle || ''}
                                      onChange={(e) => updateHeroBannerField(idx, 'subtitle', e.target.value)}
                                      placeholder="Short Subtitle (e.g. Nationwide Ghana Delivery)"
                                      className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                                    />
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <input
                                      value={banner.cta_label || ''}
                                      onChange={(e) => updateHeroBannerField(idx, 'cta_label', e.target.value)}
                                      placeholder="Button Text (e.g. Shop Perfumes)"
                                      className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                                    />
                                    <select
                                      value={banner.cta_target || 'scent-bar'}
                                      onChange={(e) => updateHeroBannerField(idx, 'cta_target', e.target.value)}
                                      className={`w-full rounded-xl px-3 py-2 text-xs ${ui.select}`}
                                    >
                                      {HERO_CTA_TARGETS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          Button opens: {opt.label}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              </div>
                            ))}
                            <p className={`text-[11px] ${ui.textSoft}`}>
                              Tip: After editing slide text or button labels, tap <strong>Save All Changes</strong> at the bottom to publish those captions live.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <label className={`flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D4AF37]/60 p-4 text-xs font-semibold cursor-pointer ${ui.goldText}`}>
                        <Upload className="w-4 h-4" />
                        {uploading === 'heroVideo' ? 'Uploading new Hero film...' : 'Upload New Seasonal Hero Video (.mp4 / .webm)'}
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={async (e) => {
                            const url = await uploadMedia(e.target.files?.[0], 'video', 'heroVideo', 'Hero Cinema Video');
                            if (url) setSettings((s) => ({ ...s, hero_video_url: url }));
                          }}
                        />
                      </label>
                    )}

                    {/* Default Hero Headlines (used by Video mode & any Banner without custom caption) */}
                    <div className={`pt-3 border-t space-y-3 ${ui.border}`}>
                      <p className={`text-xs font-bold ${ui.goldText}`}>
                        Default Hero Headlines {settings.hero_mode === 'banners' ? '(shown when a banner has no custom text)' : ''}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={`text-xs block mb-1 ${ui.textMuted}`}>Hero Title</label>
                          <input
                            value={settings.hero_title || ''}
                            onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                            className={`w-full rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                          />
                        </div>
                        <div>
                          <label className={`text-xs block mb-1 ${ui.textMuted}`}>Hero Subtitle</label>
                          <input
                            value={settings.hero_subtitle || ''}
                            onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                            className={`w-full rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={`text-xs block mb-1 ${ui.textMuted}`}>Hero Description</label>
                        <textarea
                          rows={2}
                          value={settings.hero_description || ''}
                          onChange={(e) => setSettings({ ...settings, hero_description: e.target.value })}
                          className={`w-full rounded-xl px-3.5 py-2.5 text-sm ${ui.input}`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                    <h2 className={`font-royal text-lg font-semibold flex items-center gap-2 ${ui.goldText}`}>
                      <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                      Home Trust Pillars (3 Promise Cards)
                    </h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                      {(settings.trust_pillars || DEFAULT_TRUST_PILLARS).map((pillar, idx) => (
                        <div key={pillar.id || idx} className={`rounded-2xl p-4 space-y-2 ${ui.cardSub}`}>
                          <input
                            value={pillar.short || ''}
                            onChange={(e) => updateTrustPillar(idx, 'short', e.target.value)}
                            placeholder="Mobile Short Label"
                            className={`w-full rounded-xl px-3 py-1.5 text-xs font-semibold ${ui.input}`}
                          />
                          <input
                            value={pillar.title || ''}
                            onChange={(e) => updateTrustPillar(idx, 'title', e.target.value)}
                            placeholder="Desktop Heading"
                            className={`w-full rounded-xl px-3 py-1.5 text-xs ${ui.input}`}
                          />
                          <textarea
                            rows={2}
                            value={pillar.desc || ''}
                            onChange={(e) => updateTrustPillar(idx, 'desc', e.target.value)}
                            placeholder="Promise description..."
                            className={`w-full rounded-xl px-3 py-1.5 text-xs ${ui.input}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 3: PROMO CODES & BIRTHDAY SURPRISE BOX CURATION */}
              {storeSubTab === 'promos' && (
                <div className="space-y-5">
                  <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                    <h2 className={`font-royal text-lg font-semibold flex items-center gap-2 ${ui.goldText}`}>
                      <Tag className="w-5 h-5 text-[#D4AF37]" />
                      Promo &amp; TikTok Discount Codes
                    </h2>
                    <form onSubmit={handleAddCoupon} className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                      <input
                        required
                        value={couponForm.code}
                        onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                        placeholder="CODE (e.g. BIRTHDAY10)"
                        className={`col-span-2 rounded-xl px-3.5 py-2.5 text-xs uppercase ${ui.input}`}
                      />
                      <select
                        value={couponForm.discount_type}
                        onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                        className={`rounded-xl px-3 py-2.5 text-xs ${ui.select}`}
                      >
                        <option value="percent">% Off</option>
                        <option value="fixed">GHS Off</option>
                      </select>
                      <input
                        required
                        type="number"
                        value={couponForm.discount_value}
                        onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })}
                        placeholder="Discount"
                        className={`rounded-xl px-3.5 py-2.5 text-xs ${ui.input}`}
                      />
                      <input
                        type="number"
                        min="0"
                        value={couponForm.min_order_ghs}
                        onChange={(e) => setCouponForm({ ...couponForm, min_order_ghs: e.target.value })}
                        placeholder="Min GHS (0=none)"
                        className={`rounded-xl px-3.5 py-2.5 text-xs ${ui.input}`}
                      />
                      <button
                        type="submit"
                        className="col-span-2 sm:col-span-1 rounded-full bg-gold-gradient text-[#050505] py-2.5 text-xs font-bold cursor-pointer"
                      >
                        + Create
                      </button>
                    </form>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {coupons.map((cp) => (
                        <div key={cp.id} className={`rounded-2xl px-4 py-3 flex items-center justify-between gap-3 ${ui.cardSub}`}>
                          <div>
                            <span className={`font-royal text-sm font-semibold ${ui.goldText}`}>{cp.code}</span>
                            <span className={`text-xs ml-2.5 ${ui.textMuted}`}>
                              {cp.discount_type === 'fixed' ? `GHS ${cp.discount_value} Off` : `${cp.discount_value}% Off`}
                              {cp.min_order_ghs > 0 ? ` · Min GHS ${cp.min_order_ghs}` : ''} · Used {cp.usage_count || 0}×
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleCoupon(cp)}
                              className={`rounded-full px-3 py-1 text-[10.5px] font-bold cursor-pointer ${
                                cp.is_active
                                  ? 'bg-[#047857] text-white border border-[#065F46]'
                                  : 'bg-[#4B5563] text-white border border-[#374151]'
                              }`}
                            >
                              {cp.is_active ? 'Active' : 'Paused'}
                            </button>
                            <button onClick={() => deleteCoupon(cp)} className={`${ui.textSoft} hover:text-rose-500 cursor-pointer`}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Birthday Surprise Box Pricing & Product Curation */}
                  <div className={`rounded-3xl p-5 sm:p-6 space-y-5 ${ui.cardGold}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className={`font-royal text-lg font-semibold flex items-center gap-2 ${ui.goldText}`}>
                          <Gift className="w-5 h-5 text-[#D4AF37]" />
                          Birthday Surprise Box Settings &amp; Products
                        </h2>
                        <p className={`text-xs mt-0.5 ${ui.textMuted}`}>
                          Set your bundle discount, optional velvet box fee, and toggle which items appear in each step.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setTab('stock');
                          openNewProduct('box-addons');
                        }}
                        className="rounded-full bg-gold-gradient text-[#050505] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Box Add-On
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Bundle Discount (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="30"
                          value={settings.box_discount_pct ?? 5}
                          onChange={(e) => setSettings({ ...settings, box_discount_pct: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Velvet Box Fee (GHS)</label>
                        <input
                          type="number"
                          min="0"
                          value={settings.box_base_fee_ghs ?? 0}
                          onChange={(e) => setSettings({ ...settings, box_base_fee_ghs: e.target.value })}
                          placeholder="0 = Free"
                          className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${ui.input}`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { title: 'Step 1 · Hero Perfumes', items: products.filter((p) => p.category === 'perfume') },
                        { title: 'Step 2 · Body Sprays', items: products.filter((p) => p.category === 'spray') },
                        {
                          title: 'Step 3 · Jewelry & Box Add-Ons',
                          items: products.filter((p) => !['perfume', 'spray', 'giftset'].includes(p.category)),
                        },
                      ].map((col) => (
                        <div key={col.title} className={`rounded-2xl p-4 space-y-2 ${ui.card}`}>
                          <p className={`text-[11px] font-bold uppercase tracking-wider ${ui.goldText}`}>
                            {col.title}
                          </p>
                          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                            {col.items.map((p) => {
                              const included = p.in_surprise_box !== false;
                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => toggleSurpriseBox(p)}
                                  className={`w-full rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-left text-xs border transition-all cursor-pointer ${
                                    included
                                      ? isLight
                                        ? 'border-[#047857] bg-[#ECFDF5] text-[#064E3B]'
                                        : 'border-[#059669] bg-[#064E3B]/55 text-white'
                                      : `${ui.cardSub} opacity-65`
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <img src={p.flacon_url} alt="" className="w-7 h-7 object-contain flex-shrink-0" />
                                    <span className="font-semibold truncate">{p.name}</span>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${
                                      included ? 'bg-[#047857] text-white' : 'bg-[#4B5563] text-white'
                                    }`}
                                  >
                                    {included ? 'In Box' : 'Hidden'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: WHOLESALE DESK */}
              {storeSubTab === 'wholesale' && (
                <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                  <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                    Wholesale &amp; Reseller Tiers
                  </h2>
                  <div>
                    <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>
                      Wholesale Brand Focus Pills (comma separated)
                    </label>
                    <input
                      value={
                        Array.isArray(settings.wholesale_brands)
                          ? settings.wholesale_brands.join(', ')
                          : settings.wholesale_brands || ''
                      }
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          wholesale_brands: e.target.value.split(',').map((s) => s.trim()),
                        })
                      }
                      className={`w-full rounded-xl px-3.5 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {(settings.wholesale_tiers || WHOLESALE_TIERS).map((tier, idx) => (
                      <div key={tier.id || idx} className={`rounded-2xl p-4 space-y-2.5 ${ui.cardSub}`}>
                        <input
                          value={tier.title || ''}
                          onChange={(e) => updateWholesaleTier(idx, 'title', e.target.value)}
                          placeholder="Tier Title"
                          className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${ui.input}`}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={tier.qty || ''}
                            onChange={(e) => updateWholesaleTier(idx, 'qty', e.target.value)}
                            placeholder="Qty Range"
                            className={`rounded-xl px-2.5 py-1.5 text-xs ${ui.input}`}
                          />
                          <input
                            value={tier.discount || ''}
                            onChange={(e) => updateWholesaleTier(idx, 'discount', e.target.value)}
                            placeholder="Tier Tag"
                            className={`rounded-xl px-2.5 py-1.5 text-xs ${ui.input}`}
                          />
                        </div>
                        <textarea
                          rows={3}
                          value={tier.perks || ''}
                          onChange={(e) => updateWholesaleTier(idx, 'perks', e.target.value)}
                          placeholder="Wholesale benefits..."
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 5: ABOUT US, FAQS & SHIPPING/RETURN RULES */}
              {storeSubTab === 'policies' && (
                <div className="space-y-5">
                  <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                    <div>
                      <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                        About Story, Shipping Cutoffs &amp; Return Window
                      </h2>
                      <p className={`text-[11px] ${ui.textMuted}`}>
                        Updates `/about`, `/shipping`, and `/returns` live while keeping Privacy &amp; Terms legally protected.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="space-y-2.5">
                        <label className={`text-[11px] font-semibold block ${ui.textMuted}`}>About Page Headline</label>
                        <input
                          value={settings.about_headline || ''}
                          onChange={(e) => setSettings({ ...settings, about_headline: e.target.value })}
                          placeholder="Your Destination for Original Scents & Heartfelt Gifts..."
                          className={`w-full rounded-xl px-3.5 py-2.5 text-xs font-semibold ${ui.input}`}
                        />
                        <label className={`text-[11px] font-semibold block ${ui.textMuted}`}>About Porshmens Brand Story</label>
                        <textarea
                          rows={5}
                          value={settings.about_story || ''}
                          onChange={(e) => setSettings({ ...settings, about_story: e.target.value })}
                          placeholder="Share your Kumasi story, brands, and values..."
                          className={`w-full rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${ui.input}`}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Express Cutoff</label>
                            <input
                              value={settings.shipping_cutoff_kumasi || ''}
                              onChange={(e) => setSettings({ ...settings, shipping_cutoff_kumasi: e.target.value })}
                              placeholder="4:30 PM GMT"
                              className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                            />
                          </div>
                          <div>
                            <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Nationwide Cutoff</label>
                            <input
                              value={settings.shipping_cutoff_nationwide || ''}
                              onChange={(e) => setSettings({ ...settings, shipping_cutoff_nationwide: e.target.value })}
                              placeholder="3:00 PM GMT"
                              className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                            />
                          </div>
                          <div>
                            <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>Return Window (hrs)</label>
                            <input
                              type="number"
                              min="12"
                              max="336"
                              value={settings.return_window_hours ?? 48}
                              onChange={(e) => setSettings({ ...settings, return_window_hours: e.target.value })}
                              className={`w-full rounded-xl px-3 py-2 text-xs ${ui.input}`}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>
                            Seasonal / Special Shipping Notice (highlights on /shipping)
                          </label>
                          <input
                            value={settings.shipping_extra_note || ''}
                            onChange={(e) => setSettings({ ...settings, shipping_extra_note: e.target.value })}
                            placeholder="e.g. Festive Week: Order before 2 PM for same-day dispatch"
                            className={`w-full rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                          />
                        </div>

                        <div>
                          <label className={`text-[11px] block mb-1 ${ui.textMuted}`}>
                            Additional Return / Policy Note (highlights on /returns)
                          </label>
                          <input
                            value={settings.returns_extra_note || ''}
                            onChange={(e) => setSettings({ ...settings, returns_extra_note: e.target.value })}
                            placeholder="e.g. Clearance items & personalized ribbon boxes are final sale"
                            className={`w-full rounded-xl px-3.5 py-2 text-xs ${ui.input}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive FAQ Manager Card */}
                  <div className={`rounded-3xl p-5 sm:p-6 space-y-4 ${ui.card}`}>
                    <div className="flex items-center justify-between">
                      <h2 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                        Frequently Asked Questions ({(settings.faqs || DEFAULT_FAQS).length})
                      </h2>
                      <button
                        type="button"
                        onClick={addFaq}
                        className="rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/60 px-3.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add FAQ
                      </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {(settings.faqs || DEFAULT_FAQS).map((faq, idx) => (
                        <div key={idx} className={`rounded-2xl p-3.5 space-y-2 ${ui.cardSub}`}>
                          <div className="flex items-center gap-2">
                            <input
                              value={faq.q || ''}
                              onChange={(e) => updateFaq(idx, 'q', e.target.value)}
                              placeholder="Customer question..."
                              className={`flex-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${ui.input}`}
                            />
                            <button
                              type="button"
                              onClick={() => removeFaq(idx)}
                              title="Remove FAQ"
                              className={`p-1.5 rounded-full cursor-pointer ${ui.textSoft} hover:text-rose-500`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={faq.a || ''}
                            onChange={(e) => updateFaq(idx, 'a', e.target.value)}
                            placeholder="Clear answer..."
                            className={`w-full rounded-xl px-3 py-1.5 text-xs ${ui.input}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* SPLIT-SCREEN PRODUCT EDITOR MODAL (LEFT: FULL SYNC FORM, RIGHT: LIVE HOME PREVIEW!) */}
      {editorOpen && (
        <div
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-5xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 max-h-[93svh] overflow-y-auto shadow-2xl ${ui.modalBg}`}
          >
            <div className={`flex items-center justify-between border-b pb-3 mb-5 ${ui.border}`}>
              <div>
                <h2 className={`font-royal text-xl font-semibold ${isLight ? 'text-[#111114]' : 'text-gold-gradient'}`}>
                  {form.id ? `Edit ${form.name}` : 'Add New Product to Storefront'}
                </h2>
                <p className={`text-[11px] ${ui.textMuted}`}>
                  Matches every field rendered on the Home page — live preview on the right
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT: COMPLETE CATEGORY-AWARE FIELDS */}
              <div className="lg:col-span-8 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Section / Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => {
                        const slug = e.target.value;
                        const match = categories.find((c) => c.slug === slug);
                        setForm({
                          ...form,
                          category: slug,
                          sub_category: match ? match.name : form.sub_category,
                        });
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 text-xs font-semibold ${ui.select}`}
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {form.category === 'accessory' ? (
                    <div>
                      <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Jewelry Type</label>
                      <input
                        value={form.sub_category}
                        onChange={(e) => setForm({ ...form, sub_category: e.target.value })}
                        placeholder="Necklaces / Bracelets / Anklets"
                        className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                      />
                    </div>
                  ) : (
                    <div>
                      <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Gender Filter</label>
                      <select
                        value={form.gender_filter}
                        onChange={(e) => setForm({ ...form, gender_filter: e.target.value })}
                        className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.select}`}
                      >
                        <option value="unisex">Unisex</option>
                        <option value="him">For Him</option>
                        <option value="her">For Her</option>
                      </select>
                    </div>
                  )}

                  <div className="col-span-2 sm:col-span-1">
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Badge</label>
                    <input
                      value={form.badge}
                      onChange={(e) => setForm({ ...form, badge: e.target.value })}
                      placeholder="Trending / Best Seller"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Product Name *</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Lattafa Eclaire"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Brand / House</label>
                    <input
                      value={form.house}
                      onChange={(e) => setForm({ ...form, house: e.target.value })}
                      placeholder="Lattafa / Afnan / Armaf"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Size / Concentration</label>
                    <input
                      value={form.concentration}
                      onChange={(e) => setForm({ ...form, concentration: e.target.value })}
                      placeholder="Eau de Parfum · 100ml"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>
                      {autoAddPaystackFee ? 'Your Price (GHS) *' : 'Store Price (GHS) *'}
                    </label>
                    <input
                      required
                      type="number"
                      value={autoAddPaystackFee ? baseTakeHomePrice : form.price_ghs}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (autoAddPaystackFee) {
                          setBaseTakeHomePrice(raw);
                          setForm({ ...form, price_ghs: calcPriceWithPaystackFee(raw) });
                        } else {
                          setForm({ ...form, price_ghs: raw });
                        }
                      }}
                      placeholder="380"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs font-bold ${ui.input}`}
                    />
                  </div>
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Compare-At (Was GHS)</label>
                    <input
                      type="number"
                      value={form.compare_at_ghs}
                      onChange={(e) => setForm({ ...form, compare_at_ghs: e.target.value })}
                      placeholder="Optional sale strike"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                  <div>
                    <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Qty Left (Blank = ∞)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.stock_qty}
                      onChange={(e) => setForm({ ...form, stock_qty: e.target.value })}
                      placeholder="e.g. 3"
                      className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                    />
                  </div>
                </div>

                {/* Smart Auto-Add 1.95% Paystack Fee Helper */}
                <div className={`rounded-2xl p-3.5 space-y-1.5 ${ui.cardGold}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoAddPaystackFee}
                        onChange={(e) => {
                          const nextOn = e.target.checked;
                          setAutoAddPaystackFee(nextOn);
                          if (nextOn) {
                            const seed = baseTakeHomePrice || form.price_ghs;
                            setBaseTakeHomePrice(seed);
                            if (seed) setForm((f) => ({ ...f, price_ghs: calcPriceWithPaystackFee(seed) }));
                          }
                        }}
                        className="accent-[#D4AF37]"
                      />
                      Auto-add 1.95% online payment charge to store price
                    </label>
                    {Number(form.price_ghs) > 0 && (
                      <span className="rounded-full bg-[#047857] text-white px-2.5 py-0.5 text-[10.5px] font-bold">
                        Customer Pays: GHS {Number(form.price_ghs).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {Number(form.price_ghs) > 0 && (() => {
                    const gross = Number(form.price_ghs);
                    const fee = calcPaystackFee(gross);
                    const net = Number((gross - fee).toFixed(2));
                    return (
                      <p className={`text-[11px] ${ui.textMuted}`}>
                        On online MoMo/Card orders: Paystack fee is ~<strong>GHS {fee.toLocaleString()}</strong> →{' '}
                        <strong className={isLight ? 'text-[#047857]' : 'text-[#34D399]'}>
                          You take home GHS {net.toLocaleString()}
                        </strong>{' '}
                        (on Cash/WhatsApp orders you keep the full GHS {gross.toLocaleString()}).
                      </p>
                    );
                  })()}
                </div>

                <div>
                  <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Short Tagline</label>
                  <input
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Warm spiced cinnamon, sweet dates & praline poured into cut crystal..."
                    className={`w-full rounded-xl px-3 py-2.5 text-xs ${ui.input}`}
                  />
                </div>

                {/* Perfume & Spray Specific Controls: Mood, Aura Glow, Longevity/Projection & Scent Notes */}
                {(form.category === 'perfume' || form.category === 'spray') && (
                  <div className={`rounded-2xl p-4 space-y-3.5 ${ui.cardSub}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>Scent Mood Vault</label>
                        <select
                          value={form.mood}
                          onChange={(e) => setForm({ ...form, mood: e.target.value })}
                          className={`w-full rounded-xl px-3 py-2 text-xs ${ui.select}`}
                        >
                          <option value="big-boss">Big Boss &amp; Oud</option>
                          <option value="sweet-gourmand">Sweet &amp; Gourmand</option>
                          <option value="night-intense">Night Out &amp; Intense</option>
                          <option value="fresh-everyday">Fresh &amp; Everyday</option>
                        </select>
                      </div>
                      <div>
                        <label className={`text-[11px] font-semibold block mb-1 ${ui.textMuted}`}>
                          Card Aura Glow Color ({form.aura_color})
                        </label>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {AURA_SWATCHES.map((sw) => (
                            <button
                              key={sw.hex}
                              type="button"
                              title={sw.name}
                              onClick={() => setForm({ ...form, aura_color: sw.hex })}
                              style={{ backgroundColor: sw.hex }}
                              className={`w-6 h-6 rounded-full cursor-pointer border-2 ${
                                form.aura_color === sw.hex
                                  ? isLight
                                    ? 'border-[#111114] scale-110'
                                    : 'border-white scale-110'
                                  : 'border-transparent'
                              }`}
                            />
                          ))}
                          <input
                            type="color"
                            value={form.aura_color || '#D4AF37'}
                            onChange={(e) => setForm({ ...form, aura_color: e.target.value })}
                            className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className={ui.textMuted}>Longevity</span>
                          <span className={`font-bold ${ui.goldText}`}>{form.longevity}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="100"
                          value={form.longevity}
                          onChange={(e) => setForm({ ...form, longevity: Number(e.target.value) })}
                          className="w-full accent-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className={ui.textMuted}>Projection</span>
                          <span className={`font-bold ${ui.goldText}`}>{form.projection}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="100"
                          value={form.projection}
                          onChange={(e) => setForm({ ...form, projection: Number(e.target.value) })}
                          className="w-full accent-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className={`text-[10.5px] block mb-1 ${ui.textMuted}`}>Top Notes</label>
                        <input
                          value={form.top_notes}
                          onChange={(e) => setForm({ ...form, top_notes: e.target.value })}
                          className={`w-full rounded-xl px-2.5 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[10.5px] block mb-1 ${ui.textMuted}`}>Heart Notes</label>
                        <input
                          value={form.heart_notes}
                          onChange={(e) => setForm({ ...form, heart_notes: e.target.value })}
                          className={`w-full rounded-xl px-2.5 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                      <div>
                        <label className={`text-[10.5px] block mb-1 ${ui.textMuted}`}>Base Notes</label>
                        <input
                          value={form.base_notes}
                          onChange={(e) => setForm({ ...form, base_notes: e.target.value })}
                          className={`w-full rounded-xl px-2.5 py-2 text-xs ${ui.input}`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Dual Image Uploads + Pick From Cloud Asset Library */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className={`text-xs font-bold ${ui.goldText}`}>Product Photos</span>
                  <button
                    type="button"
                    onClick={() => openImageGuide('product')}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${ui.btnOutline}`}
                    title="See best photo size & copy-paste AI prompts"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Photo Size &amp; AI Tip
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className={`rounded-2xl p-3 space-y-2.5 ${ui.cardSub}`}>
                    <label
                      className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D4AF37]/60 p-3 text-xs font-semibold cursor-pointer text-center ${ui.goldText}`}
                    >
                      {form.flacon_url ? (
                        <div
                          style={{
                            backgroundImage:
                              'linear-gradient(45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.16) 75%)',
                            backgroundSize: '12px 12px',
                            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
                          }}
                          className="rounded-lg p-2"
                        >
                          <img src={form.flacon_url} alt="" className="h-20 object-contain" />
                        </div>
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                      <span>
                        {uploading === 'flacon'
                          ? 'Uploading...'
                          : form.flacon_url
                            ? 'Replace Studio Photo'
                            : 'Upload Main Studio Photo *'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'flacons', 'flacon', `${form.name || 'Product'} Studio`);
                          if (url) setForm((f) => ({ ...f, flacon_url: url }));
                        }}
                      />
                    </label>

                    {/* 1-CLICK BACKGROUND REMOVER + PHOTO STUDIO POLISH */}
                    {form.flacon_url && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={Boolean(bgStatus) || Boolean(aiStatus)}
                            onClick={() => handleRemoveBg(form.flacon_url, 'ai', 'flacon', form.name)}
                            className="rounded-xl bg-gold-gradient text-[#050505] py-2 px-2 text-[10.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                            title="Removes any phone photo background cleanly"
                          >
                            <Wand2 className="w-3 h-3" />
                            Remove Background
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(bgStatus) || Boolean(aiStatus)}
                            onClick={() => handleRemoveBg(form.flacon_url, 'fast', 'flacon', form.name)}
                            className={`rounded-xl py-2 px-2 text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 ${ui.btnOutline}`}
                            title="Fast cut for plain white backgrounds"
                          >
                            <Zap className="w-3 h-3 text-[#B88B24]" />
                            Quick White Cut
                          </button>
                        </div>

                        {isCloudinaryUrl(form.flacon_url) && (
                          <div className={`rounded-xl p-2.5 space-y-2 border ${ui.border}`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${isLight ? 'text-[#1E40AF]' : 'text-[#93C5FD]'}`}>
                                <Sun className="w-3 h-3" />
                                Photo Studio Polish
                              </span>
                              <button
                                type="button"
                                onClick={() => handleResetPhotoStyle('flacon_url')}
                                className={`text-[10px] font-semibold underline cursor-pointer ${ui.textMuted}`}
                              >
                                Undo
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {PHOTO_STUDIO_PRESETS.map((preset) => (
                                <button
                                  key={preset.id}
                                  type="button"
                                  disabled={Boolean(aiStatus) || Boolean(bgStatus)}
                                  onClick={() => handleApplyPhotoStyle(preset.id, 'flacon_url')}
                                  title={preset.shortDesc}
                                  className="rounded-lg bg-[#111114] text-[#F6E2A5] hover:bg-[#1E293B] border border-[#D4AF37]/40 py-1.5 px-2 text-[10px] font-bold text-center cursor-pointer disabled:opacity-50"
                                >
                                  {preset.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {(bgStatus || aiStatus) && (
                          <p className={`text-[10.5px] font-semibold text-center animate-pulse ${ui.goldText}`}>
                            {aiStatus || bgStatus}
                          </p>
                        )}
                      </div>
                    )}

                    <select
                      value=""
                      onChange={(e) => e.target.value && setForm((f) => ({ ...f, flacon_url: e.target.value }))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-[11px] ${ui.select}`}
                    >
                      <option value="">Or pick from Cloud Assets ({imageAssets.length})...</option>
                      {imageAssets.map((a) => (
                        <option key={a.id} value={a.public_url}>
                          [{a.folder}] {a.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={`rounded-2xl p-3 space-y-2 ${ui.cardSub}`}>
                    <label className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed p-3 text-xs font-semibold cursor-pointer text-center ${ui.border} ${ui.textMuted}`}>
                      {form.boxed_url ? (
                        <img src={form.boxed_url} alt="" className="h-16 object-contain rounded" />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                      <span>
                        {uploading === 'boxed' ? 'Uploading...' : form.boxed_url ? 'Replace Real Box Photo' : 'Upload Real Box Photo (Optional)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const url = await uploadMedia(e.target.files?.[0], 'boxed', 'boxed', `${form.name || 'Product'} Box`);
                          if (url) setForm((f) => ({ ...f, boxed_url: url }));
                        }}
                      />
                    </label>
                    {form.boxed_url && isCloudinaryUrl(form.boxed_url) && (
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          disabled={Boolean(aiStatus)}
                          onClick={() => handleApplyPhotoStyle('enhance', 'boxed_url')}
                          className="rounded-lg bg-[#111114] text-[#F6E2A5] py-1.5 px-1.5 text-[9.5px] font-bold cursor-pointer disabled:opacity-50"
                        >
                          Brighten
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(aiStatus)}
                          onClick={() => handleApplyPhotoStyle('upscale', 'boxed_url')}
                          className="rounded-lg bg-[#111114] text-[#F6E2A5] py-1.5 px-1.5 text-[9.5px] font-bold cursor-pointer disabled:opacity-50"
                        >
                          Make HD
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResetPhotoStyle('boxed_url')}
                          className={`rounded-lg py-1.5 px-1.5 text-[9.5px] font-semibold cursor-pointer ${ui.btnOutline}`}
                        >
                          Undo
                        </button>
                      </div>
                    )}
                    <select
                      value=""
                      onChange={(e) => e.target.value && setForm((f) => ({ ...f, boxed_url: e.target.value }))}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-[11px] ${ui.select}`}
                    >
                      <option value="">Or pick Box photo from Cloud Assets...</option>
                      {imageAssets.map((a) => (
                        <option key={a.id} value={a.public_url}>
                          [{a.folder}] {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* RIGHT: LIVE HOME STOREFRONT CARD PREVIEW */}
              <div className="lg:col-span-4 space-y-4">
                <p className={`text-[11px] font-semibold uppercase tracking-wider ${ui.goldText}`}>
                  Live Home Card Preview
                </p>
                <div
                  className={`relative rounded-3xl p-5 flex flex-col items-center overflow-hidden border ${
                    form.category === 'perfume'
                      ? 'bg-[#08080A] text-white border-[#D4AF37]/40'
                      : form.category === 'spray'
                        ? 'bg-gradient-to-br from-[#0B192C] to-[#122D52] text-white border-blue-400/30'
                        : 'bg-[#FAF9F6] text-[#050505] border-black/10'
                  }`}
                >
                  {form.category === 'perfume' && (
                    <div
                      style={{
                        background: `radial-gradient(circle at 50% 42%, ${form.aura_color || '#D4AF37'}55 0%, transparent 72%)`,
                      }}
                      className="absolute inset-0 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 w-full flex items-center justify-between text-[10px] font-semibold mb-3">
                    <span className="opacity-70 uppercase tracking-wider">
                      {form.category === 'accessory' ? form.sub_category || 'Gold Jewelry' : form.house || 'House'}
                    </span>
                    {!form.in_stock || form.stock_qty === '0' ? (
                      <span className="rounded-full bg-[#9E1B32] text-white px-2.5 py-0.5 text-[9.5px]">
                        Restocking
                      </span>
                    ) : form.stock_qty !== '' && Number(form.stock_qty) <= 3 ? (
                      <span className="rounded-full bg-[#B45309] text-white px-2.5 py-0.5 text-[9.5px] font-bold">
                        Only {form.stock_qty} left
                      </span>
                    ) : form.compare_at_ghs && Number(form.compare_at_ghs) > Number(form.price_ghs) ? (
                      <span className="rounded-full bg-[#9E1B32] text-white px-2.5 py-0.5 text-[9.5px]">
                        Save GHS {Number(form.compare_at_ghs) - Number(form.price_ghs)}
                      </span>
                    ) : form.badge ? (
                      <span className="rounded-full bg-[#D4AF37]/25 text-[#F6E2A5] px-2.5 py-0.5 text-[9.5px] inline-flex items-center gap-0.5">
                        <Flame className="w-2.5 h-2.5" />
                        {form.badge}
                      </span>
                    ) : null}
                  </div>

                  <div className="relative z-10 h-44 flex items-center justify-center my-2">
                    {form.flacon_url ? (
                      <img
                        src={form.flacon_url}
                        alt="Preview"
                        className="max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
                      />
                    ) : (
                      <div className="text-center opacity-40 text-xs">
                        <Gift className="w-8 h-8 mx-auto mb-1" />
                        Upload or pick a photo
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 w-full pt-3 mt-2 border-t border-current/15 text-center space-y-1">
                    <h3 className="font-editorial text-xl leading-snug">
                      {form.name || 'Product Name'}
                    </h3>
                    <p className="text-[11px] opacity-65">{form.concentration || 'Eau de Parfum · 100ml'}</p>
                    <div className="flex items-baseline justify-center gap-2 pt-1">
                      <span className="text-base font-bold text-[#D4AF37]">
                        GHS {Number(form.price_ghs || 0).toLocaleString()}
                      </span>
                      {form.compare_at_ghs && Number(form.compare_at_ghs) > Number(form.price_ghs) && (
                        <span className="text-xs opacity-45 line-through">
                          GHS {Number(form.compare_at_ghs).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl p-4 space-y-3 ${ui.cardSub}`}>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.in_stock}
                      onChange={(e) => setForm({ ...form, in_stock: e.target.checked })}
                      className="accent-[#D4AF37]"
                    />
                    Available In Stock on Home
                  </label>
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.in_surprise_box}
                      onChange={(e) => setForm({ ...form, in_surprise_box: e.target.checked })}
                      className="accent-[#D4AF37]"
                    />
                    Include in Birthday Surprise Box
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-xs font-bold cursor-pointer shadow-[0_10px_28px_rgba(212,175,55,0.28)]"
                  >
                    {form.id ? 'Save Live Changes' : 'Publish to Storefront'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ==================== ORDER DETAILS MODAL ==================== */}
      {selectedOrder && (() => {
        const typeMeta = ORDER_TYPE_META[selectedOrder.order_type] || ORDER_TYPE_META.retail;
        const cleanPhone = String(selectedOrder.customer_phone || '').replace(/[^\d]/g, '');
        const waPhone = cleanPhone.startsWith('0') ? `233${cleanPhone.slice(1)}` : cleanPhone;
        const displayEmail =
          selectedOrder.customer_email && !String(selectedOrder.customer_email).toLowerCase().startsWith('order.')
            ? selectedOrder.customer_email
            : '';
        const isTestPaid = selectedOrder.payment_status === 'paid_test';
        const isPaid =
          selectedOrder.payment_status === 'paid' ||
          selectedOrder.status === 'paid';
        const orderItems = Array.isArray(selectedOrder.items) ? selectedOrder.items : [];
        const itemsSum = orderItems.reduce(
          (sum, it) => sum + Number(it.priceGhs || 0) * Number(it.qty || 1),
          0
        );

        const copyRiderSlip = () => {
          const slip = [
            `PORSHMENS PERFUME · DISPATCH SLIP`,
            `Order: ${selectedOrder.order_code} (${isPaid ? 'PAID' : isTestPaid ? 'TEST PAYMENT' : 'UNPAID / PAY ON DELIVERY'})`,
            `Customer: ${selectedOrder.customer_name || 'Web Shopper'}`,
            selectedOrder.customer_phone ? `Phone: ${selectedOrder.customer_phone}` : null,
            `Delivery: ${selectedOrder.delivery_zone || 'Nationwide Delivery'}`,
            selectedOrder.delivery_note ? `Location / Note: ${selectedOrder.delivery_note}` : null,
            selectedOrder.gift_note ? `Gift Card Note: "${selectedOrder.gift_note}"` : null,
            '',
            ...orderItems.map(
              (it) =>
                `- ${it.qty || 1}x ${it.name}${it.subtitle ? ` (${it.subtitle})` : ''}${
                  Number(it.priceGhs) > 0 ? ` — GHS ${(Number(it.priceGhs) * Number(it.qty || 1)).toLocaleString()}` : ''
                }`
            ),
            '',
            `Total: ${Number(selectedOrder.total_ghs) > 0 ? `GHS ${Number(selectedOrder.total_ghs).toLocaleString()}` : 'Quote'}`,
          ]
            .filter((x) => x !== null)
            .join('\n');
          navigator.clipboard?.writeText(slip);
          flash(`Copied dispatch summary for ${selectedOrder.order_code}!`);
        };

        return (
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 my-auto shadow-2xl max-h-[90vh] overflow-y-auto ${ui.modalBg}`}
            >
              {/* Header */}
              <div className={`flex items-start justify-between gap-3 pb-4 border-b ${ui.border}`}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`font-royal text-xl sm:text-2xl font-semibold ${ui.goldText}`}>
                      {selectedOrder.order_code}
                    </h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${isLight ? typeMeta.light : typeMeta.dark}`}>
                      {typeMeta.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-white ${
                        isPaid ? 'bg-[#047857]' : isTestPaid ? 'bg-amber-600' : 'bg-[#B45309]'
                      }`}
                    >
                      {isPaid ? 'Paid' : isTestPaid ? 'Test Paid (Not Real Money)' : 'Unpaid / Pay on Delivery'}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${ui.textMuted}`}>
                    Placed {new Date(selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                  aria-label="Close order details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Status Switcher */}
              <div className="space-y-2">
                <p className={`text-[11px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                  Order Status
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => updateOrderStatus(selectedOrder, st.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                        selectedOrder.status === st.id
                          ? isLight
                            ? st.light
                            : st.dark
                          : ui.pillIdle
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer & Delivery Info */}
              <div className={`rounded-2xl p-4 space-y-3 ${ui.cardSub}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className={`text-[10.5px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                      Customer &amp; Delivery
                    </p>
                    <p className="text-base font-bold mt-0.5">
                      {selectedOrder.customer_name || 'Web Shopper'}
                    </p>
                    <p className={`text-xs mt-0.5 ${ui.textMuted}`}>
                      {selectedOrder.customer_phone || 'No phone number'}
                      {displayEmail ? ` · ${displayEmail}` : ' · No email provided'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cleanPhone && (
                      <a
                        href={`tel:${cleanPhone}`}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${ui.btnOutline}`}
                      >
                        <Phone className="w-3.5 h-3.5 text-[#B88B24]" />
                        Call
                      </a>
                    )}
                    {waPhone && (
                      <a
                        href={buildStoreWhatsAppUrl(
                          `Hello ${selectedOrder.customer_name || ''}! Update on your Porshmens Perfume order (${selectedOrder.order_code}): Status is now ${selectedOrder.status.toUpperCase()}.`,
                          waPhone
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className={`pt-2.5 border-t space-y-1.5 text-xs ${ui.border}`}>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B88B24] flex-shrink-0" />
                    <span className="font-semibold">Delivery Option:</span>{' '}
                    <span>{selectedOrder.delivery_zone || 'Nationwide Delivery'}</span>
                  </p>
                  {selectedOrder.delivery_note && (
                    <p className={ui.textMuted}>
                      <span className="font-semibold">Location / Delivery Note:</span> {selectedOrder.delivery_note}
                    </p>
                  )}
                  {selectedOrder.gift_note && (
                    <div
                      className={`rounded-xl border px-3.5 py-2.5 mt-2 ${
                        isLight
                          ? 'bg-[#FEF3C7] border-[#D4AF37] text-[#111114]'
                          : 'bg-[#251E0E] border-[#D4AF37]/55 text-white'
                      }`}
                    >
                      <p className={`text-[10.5px] font-bold uppercase tracking-wider ${ui.goldText}`}>
                        Handwritten Gift Card Note
                      </p>
                      <p className="text-xs italic mt-0.5">“{selectedOrder.gift_note}”</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Ordered Items */}
              <div className="space-y-2.5">
                <p className={`text-[11px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                  Items Ordered ({orderItems.length})
                </p>
                {orderItems.length === 0 ? (
                  <p className={`text-xs ${ui.textMuted}`}>No itemized products attached to this order.</p>
                ) : (
                  <div className={`rounded-2xl divide-y overflow-hidden border ${ui.border}`}>
                    {orderItems.map((it, idx) => {
                      const qty = Number(it.qty || 1);
                      const unitPrice = Number(it.priceGhs || 0);
                      const thumb = resolveOrderItemImage(it);
                      return (
                        <div key={idx} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3 min-w-0">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={it.name || 'Product'}
                                className={`w-14 h-14 rounded-xl object-contain p-1 border flex-shrink-0 ${
                                  isLight ? 'bg-neutral-50 border-neutral-200' : 'bg-white/5 border-white/10'
                                }`}
                              />
                            ) : (
                              <div
                                className={`w-14 h-14 rounded-xl border flex items-center justify-center flex-shrink-0 ${
                                  isLight ? 'bg-neutral-50 border-neutral-200 text-neutral-300' : 'bg-white/5 border-white/10 text-white/25'
                                }`}
                              >
                                <Package className="w-5 h-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-sm">
                                {qty}× {it.name}
                              </p>
                              {it.subtitle && (
                                <p className={`text-[11px] mt-0.5 leading-relaxed ${ui.textMuted}`}>
                                  {it.subtitle}
                                </p>
                              )}
                              {unitPrice > 0 && qty > 1 && (
                                <p className={`text-[10.5px] mt-0.5 ${ui.textSoft}`}>
                                  GHS {unitPrice.toLocaleString()} each
                                </p>
                              )}
                            </div>
                          </div>
                          <p className="font-royal text-sm font-bold flex-shrink-0">
                            {unitPrice > 0 ? `GHS ${(unitPrice * qty).toLocaleString()}` : 'Quote'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Payment & Totals Breakdown */}
              <div className={`rounded-2xl p-4 space-y-2 text-xs ${ui.cardSub}`}>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 ${ui.textMuted}`}>
                    <CreditCard className="w-3.5 h-3.5 text-[#B88B24]" />
                    Payment Method
                  </span>
                  <span className="font-semibold capitalize">
                    {selectedOrder.payment_method === 'paystack'
                      ? `Paystack (${selectedOrder.payment_channel || 'MoMo / Card'})`
                      : selectedOrder.payment_method || 'WhatsApp / Pay on Delivery'}
                  </span>
                </div>
                {selectedOrder.payment_reference && (
                  <div className="flex items-center justify-between gap-2">
                    <span className={ui.textMuted}>Payment Ref</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(selectedOrder.payment_reference);
                        flash('Copied payment reference!');
                      }}
                      className="font-mono text-[11px] inline-flex items-center gap-1 underline cursor-pointer"
                    >
                      {selectedOrder.payment_reference}
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {itemsSum > 0 && (
                  <div className="flex justify-between">
                    <span className={ui.textMuted}>Items Subtotal</span>
                    <span>GHS {itemsSum.toLocaleString()}</span>
                  </div>
                )}
                {selectedOrder.coupon_code && (
                  <div className="flex justify-between text-[#047857] font-semibold">
                    <span>Promo Code ({selectedOrder.coupon_code})</span>
                    <span>-GHS {Number(selectedOrder.discount_ghs || 0).toLocaleString()}</span>
                  </div>
                )}
                {Number(selectedOrder.delivery_fee_ghs || 0) > 0 && (
                  <div className="flex justify-between">
                    <span className={ui.textMuted}>Delivery Fee</span>
                    <span>GHS {Number(selectedOrder.delivery_fee_ghs).toLocaleString()}</span>
                  </div>
                )}
                <div className={`flex items-center justify-between pt-2.5 mt-1 border-t ${ui.border}`}>
                  <span className="font-bold text-sm">Order Total</span>
                  <span className={`font-royal text-2xl font-bold ${ui.goldText}`}>
                    {Number(selectedOrder.total_ghs) > 0
                      ? `GHS ${Number(selectedOrder.total_ghs).toLocaleString()}`
                      : 'Quote'}
                  </span>
                </div>
                {selectedOrder.payment_method === 'paystack' && Number(selectedOrder.total_ghs) > 0 && (() => {
                  const gross = Number(selectedOrder.total_ghs);
                  const fee = calcPaystackFee(gross);
                  const net = Number((gross - fee).toFixed(2));
                  return (
                    <div className={`pt-2 mt-1 border-t space-y-1 text-xs ${ui.border}`}>
                      <div className="flex justify-between">
                        <span className={ui.textMuted}>Paystack Charge (1.95%)</span>
                        <span className={isLight ? 'text-[#B45309] font-semibold' : 'text-[#FBBF24] font-semibold'}>
                          -GHS {fee.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className={isLight ? 'text-[#047857]' : 'text-[#34D399]'}>Your Net Take-Home</span>
                        <span className={isLight ? 'text-[#047857]' : 'text-[#34D399]'}>
                          GHS {net.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={copyRiderSlip}
                  className="rounded-full bg-gold-gradient text-[#050505] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Rider / Dispatch Slip
                </button>
                <button
                  type="button"
                  onClick={() => deleteOrder(selectedOrder)}
                  className="rounded-full bg-[#9F1239] hover:bg-[#881337] text-white px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Order
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== CUSTOMER DETAILS MODAL ==================== */}
      {selectedCustomer && (() => {
        const c = selectedCustomer;
        const cleanPhone = String(c.phone || '').replace(/[^\d]/g, '');
        const waPhone = cleanPhone.startsWith('0') ? `233${cleanPhone.slice(1)}` : cleanPhone;
        const displayEmail =
          c.email && !String(c.email).toLowerCase().startsWith('order.') ? c.email : '';

        return (
          <div
            onClick={() => setSelectedCustomer(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl rounded-3xl p-5 sm:p-7 space-y-5 my-auto shadow-2xl max-h-[90vh] overflow-y-auto ${ui.modalBg}`}
            >
              {/* Header */}
              <div className={`flex items-start justify-between gap-3 pb-4 border-b ${ui.border}`}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`font-royal text-xl sm:text-2xl font-semibold ${ui.goldText}`}>
                      {c.full_name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        c.vip_tier === 'VIP'
                          ? 'bg-[#B45309] text-white'
                          : c.vip_tier === 'Wholesale'
                            ? 'bg-[#047857] text-white'
                            : isLight
                              ? 'bg-[#1F2937] text-white'
                              : 'bg-[#27272A] text-white'
                      }`}
                    >
                      {c.vip_tier}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${ui.textMuted}`}>
                    {c.phone || 'No phone number'}
                    {displayEmail ? ` · ${displayEmail}` : ' · No email provided'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                  aria-label="Close customer details"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Contact & Action Bar */}
              <div className="flex flex-wrap items-center gap-2">
                {cleanPhone && (
                  <a
                    href={`tel:${cleanPhone}`}
                    className={`rounded-full px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 ${ui.btnOutline}`}
                  >
                    <Phone className="w-3.5 h-3.5 text-[#B88B24]" />
                    Call Customer
                  </a>
                )}
                {waPhone && (
                  <a
                    href={buildStoreWhatsAppUrl(
                      `Hello ${c.full_name}! Warm greetings from Porshmens Perfume — reaching out to check on you!`,
                      waPhone
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp Chat
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCustomerForm({
                      id: c.dbId,
                      full_name: c.full_name,
                      phone: c.phone,
                      email: c.email || '',
                      city: c.city || 'Nationwide',
                      vip_tier: c.vip_tier || 'Regular',
                      scent_notes: c.scent_notes || '',
                    });
                    setSelectedCustomer(null);
                    setCustomerModalOpen(true);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${ui.btnOutline}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCustomer(null);
                    deleteCustomer(c);
                  }}
                  className="rounded-full bg-[#9F1239] hover:bg-[#881337] text-white px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className={`rounded-2xl p-3.5 ${ui.cardSub}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Orders
                  </p>
                  <p className="font-royal text-xl font-bold mt-0.5">{c.orderCount}</p>
                </div>
                <div className={`rounded-2xl p-3.5 ${ui.cardSub}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Total Spent
                  </p>
                  <p className={`font-royal text-xl font-bold mt-0.5 ${ui.goldText}`}>
                    GHS {Number(c.totalSpent || 0).toLocaleString()}
                  </p>
                </div>
                <div className={`rounded-2xl p-3.5 ${ui.cardSub}`}>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                    Last Order
                  </p>
                  <p className="text-xs font-bold mt-1.5">
                    {c.lastOrder ? new Date(c.lastOrder).toLocaleDateString() : '—'}
                  </p>
                </div>
              </div>

              {/* Location & Notes */}
              <div className={`rounded-2xl p-4 space-y-1.5 text-xs ${ui.cardSub}`}>
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B88B24] flex-shrink-0 mt-0.5" />
                  <span>
                    <span className="font-semibold">Location:</span>{' '}
                    {[c.lastDeliveryNote, c.city].filter(Boolean).join(' · ') || 'Nationwide'}
                  </span>
                </p>
                {c.scent_notes && (
                  <p className={ui.textMuted}>
                    <span className="font-semibold">Preferences / Notes:</span> {c.scent_notes}
                  </p>
                )}
              </div>

              {/* Customer Order History */}
              <div className="space-y-2.5">
                <p className={`text-[11px] font-semibold uppercase tracking-wider ${ui.textMuted}`}>
                  Order History ({c.orderHistory?.length || 0})
                </p>
                {!c.orderHistory || c.orderHistory.length === 0 ? (
                  <p className={`text-xs ${ui.textMuted}`}>
                    No orders recorded for this customer yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {c.orderHistory.map((ord) => (
                      <div key={ord.id || ord.order_code} className={`rounded-2xl p-3.5 space-y-2 border ${ui.border}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`font-royal text-sm font-bold ${ui.goldText}`}>
                              {ord.order_code}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${ui.pillIdle}`}>
                              {ord.status || 'new'}
                            </span>
                            <span className={`text-[11px] ${ui.textMuted}`}>
                              {new Date(ord.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-royal text-sm font-bold">
                              {Number(ord.total_ghs || 0) > 0
                                ? `GHS ${Number(ord.total_ghs).toLocaleString()}`
                                : 'Quote'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCustomer(null);
                                setSelectedOrder(ord);
                              }}
                              className="rounded-full bg-[#111114] text-[#F6E2A5] border border-[#D4AF37]/50 px-3 py-1 text-[10px] font-bold cursor-pointer"
                            >
                              View Order
                            </button>
                          </div>
                        </div>
                        {(ord.delivery_note || ord.delivery_zone) && (
                          <p className={`text-[11px] flex items-center gap-1 ${ui.textMuted}`}>
                            <MapPin className="w-3 h-3 text-[#B88B24] flex-shrink-0" />
                            <span>
                              {[ord.delivery_zone, ord.delivery_note].filter(Boolean).join(' — ')}
                            </span>
                          </p>
                        )}
                        {Array.isArray(ord.items) && ord.items.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {ord.items.map((it, idx) => {
                              const thumb = resolveOrderItemImage(it);
                              return (
                                <div
                                  key={idx}
                                  className={`inline-flex items-center gap-2 rounded-xl pr-2.5 border text-[11px] ${ui.border}`}
                                >
                                  {thumb ? (
                                    <img
                                      src={thumb}
                                      alt={it.name || 'Item'}
                                      className="w-8 h-8 rounded-l-xl object-contain bg-white/10 p-0.5 flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded-l-xl bg-white/5 flex items-center justify-center text-neutral-400">
                                      <Package className="w-3.5 h-3.5" />
                                    </div>
                                  )}
                                  <span className="font-semibold">
                                    {it.qty || 1}× {it.name}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== CUSTOM ANIMATED DELETE CONFIRMATION MODALS ==================== */}
      <DeleteConfirmModal
        open={Boolean(deleteCustomerTarget)}
        busy={deletingCustomerBusy}
        isLight={isLight}
        eyebrow={
          deleteCustomerTarget?.mode === 'bulk' ? 'Bulk Delete Customers' : 'Delete Customer'
        }
        title={
          deleteCustomerTarget?.mode === 'bulk'
            ? `Delete ${deleteCustomerTarget.customers.length} selected customer${
                deleteCustomerTarget.customers.length === 1 ? '' : 's'
              }?`
            : `Delete ${deleteCustomerTarget?.customer?.full_name || 'customer'}?`
        }
        highlight={
          deleteCustomerTarget?.mode === 'single'
            ? `${deleteCustomerTarget.customer.full_name}${
                deleteCustomerTarget.customer.phone ? ` · ${deleteCustomerTarget.customer.phone}` : ''
              }${
                (deleteCustomerTarget.customer.orderIds?.length || 0) > 0
                  ? ` · ${deleteCustomerTarget.customer.orderIds.length} order${
                      deleteCustomerTarget.customer.orderIds.length === 1 ? '' : 's'
                    } (GHS ${Number(deleteCustomerTarget.customer.totalSpent || 0).toLocaleString()})`
                  : ''
              }`
            : deleteCustomerTarget?.mode === 'bulk'
              ? (() => {
                  const totalLinked = deleteCustomerTarget.customers.reduce(
                    (sum, c) => sum + (c.orderIds?.length || 0),
                    0
                  );
                  return `${deleteCustomerTarget.customers.length} customer${
                    deleteCustomerTarget.customers.length === 1 ? '' : 's'
                  }${
                    totalLinked > 0
                      ? ` · ${totalLinked} linked order${totalLinked === 1 ? '' : 's'}`
                      : ''
                  }`;
                })()
              : ''
        }
        description={
          deleteCustomerTarget?.mode === 'single'
            ? (deleteCustomerTarget.customer.orderIds?.length || 0) > 0
              ? 'Deleting this client completely removes both their customer profile and all linked order(s). This cannot be undone.'
              : 'This permanently removes this customer profile from your CRM directory. This cannot be undone.'
            : 'This permanently deletes every selected customer and their linked orders from your database. This cannot be undone.'
        }
        confirmLabel={
          deleteCustomerTarget?.mode === 'bulk'
            ? 'Delete Customers & Linked Orders'
            : (deleteCustomerTarget?.customer?.orderIds?.length || 0) > 0
              ? `Delete Customer & ${deleteCustomerTarget.customer.orderIds.length} Order${
                  deleteCustomerTarget.customer.orderIds.length === 1 ? '' : 's'
                }`
              : 'Delete Customer Permanently'
        }
        secondaryLabel={
          deleteCustomerTarget?.mode === 'single' &&
          deleteCustomerTarget.customer.dbId &&
          (deleteCustomerTarget.customer.orderIds?.length || 0) > 0
            ? 'Remove Saved CRM Profile Only (Keep Orders)'
            : ''
        }
        onConfirm={() => confirmDeleteCustomerAction(true)}
        onSecondary={() => confirmDeleteCustomerAction(false)}
        onClose={() => !deletingCustomerBusy && setDeleteCustomerTarget(null)}
      />

      <DeleteConfirmModal
        open={Boolean(confirmDialog)}
        busy={confirmBusy}
        isLight={isLight}
        eyebrow={confirmDialog?.eyebrow}
        title={confirmDialog?.title}
        highlight={confirmDialog?.highlight}
        description={confirmDialog?.description}
        confirmLabel={confirmDialog?.confirmLabel}
        secondaryLabel={confirmDialog?.secondaryLabel}
        onConfirm={() => runConfirmDialogAction(confirmDialog?.onConfirm)}
        onSecondary={
          confirmDialog?.onSecondary
            ? () => runConfirmDialogAction(confirmDialog.onSecondary)
            : undefined
        }
        onClose={() => !confirmBusy && setConfirmDialog(null)}
      />

      {/* ==================== NOTIFICATIONS DRAWER / INBOX MODAL ==================== */}
      {notifOpen && (
        <div
          onClick={() => setNotifOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full flex flex-col shadow-2xl ${ui.modalBg}`}
          >
            {/* Header */}
            <div className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${ui.border}`}>
              <div>
                <h3 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                  Notifications {unreadNotifCount > 0 ? `(${unreadNotifCount})` : ''}
                </h3>
                <p className={`text-[11px] ${ui.textMuted}`}>
                  Orders, payments &amp; reviews — tap any item to open it
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Tap Background Phone & Lock-Screen Alerts Banner */}
            <div className={`px-5 py-3.5 border-b ${ui.border}`}>
              <div className={`rounded-2xl p-3.5 space-y-2.5 ${ui.cardGold}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold flex items-center gap-1.5">
                      <BellRing className="w-3.5 h-3.5 text-[#B45309]" />
                      Phone &amp; Lock-Screen Alerts
                    </p>
                    <p className={`text-[11px] mt-0.5 leading-snug ${ui.textMuted}`}>
                      {pushEnabled
                        ? 'This device will buzz whenever a new order or review arrives — even when the app is closed.'
                        : 'Get instant alerts on this phone or computer even when Porshmens Studio is closed.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={handleToggleBackgroundPush}
                    className={`flex-shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                      pushEnabled
                        ? 'bg-[#047857] text-white'
                        : 'bg-gold-gradient text-[#050505]'
                    }`}
                  >
                    {pushBusy ? 'Saving...' : pushEnabled ? 'Alerts On ✓' : 'Turn On'}
                  </button>
                </div>
                {isIosBrowserNotInstalled() && !pushEnabled && (
                  <p className={`text-[10.5px] ${ui.textMuted}`}>
                    iPhone tip: Tap <strong>Share → Add to Home Screen</strong> first, then open the installed Studio icon to turn on lock-screen alerts.
                  </p>
                )}
                {!isPushSupported() && !isIosBrowserNotInstalled() && (
                  <p className={`text-[10.5px] ${ui.textMuted}`}>
                    Live alerts inside this screen are active; use Chrome/Edge or Android/iPhone Home Screen app for lock-screen alerts.
                  </p>
                )}
              </div>
            </div>

            {/* Filter Pills & Mark All Read */}
            <div className={`px-5 py-3 border-b flex items-center justify-between gap-2 ${ui.border}`}>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'unread', label: `Unread (${unreadNotifCount})` },
                  { id: 'orders', label: 'Orders' },
                  { id: 'reviews', label: 'Reviews' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setNotifFilter(f.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer flex-shrink-0 ${
                      notifFilter === f.id ? ui.pillActive : ui.pillIdle
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              {unreadNotifCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllNotifsRead}
                  className={`text-[11px] font-semibold inline-flex items-center gap-1 flex-shrink-0 cursor-pointer ${ui.goldText}`}
                  title="Mark all read"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Read all
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {filteredNotifications.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <Bell className={`w-8 h-8 mx-auto opacity-40 ${ui.textMuted}`} />
                  <p className="font-editorial text-lg">You&apos;re all caught up</p>
                  <p className={`text-xs max-w-xs mx-auto ${ui.textMuted}`}>
                    New paid MoMo/Card orders, WhatsApp orders, wholesale leads, and customer reviews will appear here instantly.
                  </p>
                </div>
              ) : (
                filteredNotifications.map((n) => {
                  const badgeBg =
                    n.type === 'order_paid'
                      ? 'bg-[#047857]'
                      : n.type === 'review'
                        ? 'bg-[#1E40AF]'
                        : n.type === 'wholesale'
                          ? 'bg-[#111114]'
                          : 'bg-[#B45309]';
                  const badgeText =
                    n.type === 'order_paid'
                      ? 'Paid'
                      : n.type === 'review'
                        ? 'Review'
                        : n.type === 'wholesale'
                          ? 'Wholesale'
                          : 'Order';
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => handleOpenNotification(n)}
                      className={`w-full text-left rounded-2xl p-3.5 transition-all cursor-pointer border ${
                        !n.is_read
                          ? isLight
                            ? 'bg-[#FFFDF5] border-[#D4AF37] shadow-sm'
                            : 'bg-[#D4AF37]/10 border-[#D4AF37]/50'
                          : `${ui.cardSub} opacity-80 hover:opacity-100`
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold text-white ${badgeBg}`}>
                            {badgeText}
                          </span>
                          {!n.is_read && (
                            <span className="w-2 h-2 rounded-full bg-[#9F1239]" title="Unread" />
                          )}
                        </div>
                        <span className={`text-[10.5px] flex-shrink-0 ${ui.textSoft}`}>
                          {formatRelativeTime(n.created_at)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold mt-1.5 leading-snug">{n.title}</p>
                      {n.body && (
                        <p className={`text-[11.5px] mt-0.5 leading-relaxed ${ui.textMuted}`}>{n.body}</p>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {notifications.some((n) => n.is_read) && (
              <div className={`px-5 py-3 border-t flex justify-end ${ui.border}`}>
                <button
                  type="button"
                  onClick={handleClearReadNotifs}
                  className={`text-xs font-semibold cursor-pointer ${ui.textMuted} hover:text-rose-500`}
                >
                  Clear Read Notifications
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== IMAGE SIZE & AI PROMPT GUIDE MODAL ==================== */}
      {imageGuideOpen && (() => {
        const currentGuide = IMAGE_SIZE_GUIDES[imageGuideTab] || IMAGE_SIZE_GUIDES.banner;
        return (
          <div
            onClick={() => setImageGuideOpen(false)}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4 my-auto shadow-2xl max-h-[90vh] overflow-y-auto ${ui.modalBg}`}
            >
              <div className={`flex items-start justify-between gap-3 pb-3.5 border-b ${ui.border}`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gold-gradient text-[#050505] flex items-center justify-center flex-shrink-0">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`font-royal text-lg sm:text-xl font-semibold ${ui.goldText}`}>
                      Image Size &amp; AI Prompt Guide
                    </h3>
                    <p className={`text-[11.5px] ${ui.textMuted}`}>
                      Exact sizes for crisp phone &amp; laptop display — plus ready-to-copy prompts for ChatGPT, Gemini, or Canva AI.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImageGuideOpen(false)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer flex-shrink-0 ${ui.btnOutline}`}
                  aria-label="Close guide"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Section Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(IMAGE_SIZE_GUIDES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setImageGuideTab(key)}
                    className={`rounded-2xl py-2.5 px-2 text-center border transition-all cursor-pointer ${
                      imageGuideTab === key ? ui.pillActive : ui.pillIdle
                    }`}
                  >
                    <p className="text-xs font-bold">{item.label}</p>
                    <p className="text-[10px] opacity-75">{item.ratio}</p>
                  </button>
                ))}
              </div>

              {/* Size Spec Card */}
              <div className={`rounded-2xl p-4 space-y-2 ${ui.cardGold}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9C7218]">
                    Recommended Size
                  </span>
                  <span className="rounded-full bg-[#111114] text-[#F6E2A5] px-3 py-1 text-xs font-bold">
                    {currentGuide.dimensions} · {currentGuide.ratio}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${isLight ? 'text-black/75' : 'text-white/80'}`}>
                  {currentGuide.mobileTip}
                </p>
              </div>

              {/* Ready-to-Copy AI Prompts */}
              <div className="space-y-2.5">
                <p className={`text-xs font-bold uppercase tracking-wider ${ui.textMuted}`}>
                  Ready-to-Copy AI Prompts (Paste into ChatGPT, Gemini, or Canva AI)
                </p>
                {currentGuide.prompts.map((promptItem, idx) => (
                  <div key={idx} className={`rounded-2xl p-4 space-y-2.5 ${ui.cardSub}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">{promptItem.title}</p>
                        <p className={`text-[11px] ${ui.textMuted}`}>{promptItem.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(promptItem.text);
                          flash('Prompt copied! Paste it into ChatGPT, Gemini, or Canva AI.');
                        }}
                        className="rounded-full bg-gold-gradient text-[#050505] px-3.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 flex-shrink-0 cursor-pointer shadow-sm"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Prompt
                      </button>
                    </div>
                    <p
                      className={`text-[11.5px] leading-relaxed rounded-xl p-3 border ${
                        isLight
                          ? 'bg-white border-black/10 text-[#111114]'
                          : 'bg-black/40 border-white/10 text-white/85'
                      }`}
                    >
                      {promptItem.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className={`pt-2 border-t flex items-center justify-between gap-3 ${ui.border}`}>
                <p className={`text-[11px] ${ui.textSoft}`}>
                  Tip: Replace the bracketed words like <strong>[YOUR PERFUME BOTTLE NAME]</strong> before generating.
                </p>
                <button
                  type="button"
                  onClick={() => setImageGuideOpen(false)}
                  className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${ui.btnOutline}`}
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== PICK HERO BANNER FROM PHOTO LIBRARY MODAL ==================== */}
      {bannerLibraryOpen && (
        <div
          onClick={() => setBannerLibraryOpen(false)}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4 my-auto shadow-2xl max-h-[85vh] overflow-y-auto ${ui.modalBg}`}
          >
            <div className={`flex items-center justify-between gap-3 pb-3 border-b ${ui.border}`}>
              <div>
                <h3 className={`font-royal text-lg font-semibold ${ui.goldText}`}>
                  Pick a Photo for Your Hero Carousel
                </h3>
                <p className={`text-[11.5px] ${ui.textMuted}`}>
                  Tap any photo below to add it as a new slide in your Hero Banner Carousel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBannerLibraryOpen(false)}
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${ui.btnOutline}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {assets.filter((a) => !String(a.mime_type || '').startsWith('video/')).length === 0 ? (
              <p className={`text-xs text-center py-8 ${ui.textMuted}`}>
                No photos in your library yet. Use Upload Banner(s) to upload directly from your phone or computer.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {assets
                  .filter((a) => !String(a.mime_type || '').startsWith('video/'))
                  .map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => addHeroBannerFromAsset(a)}
                      className={`group rounded-2xl overflow-hidden text-left border transition-all cursor-pointer hover:border-[#D4AF37] ${ui.cardSub}`}
                    >
                      <div className="aspect-[16/10] w-full bg-black overflow-hidden">
                        <img
                          src={a.public_url}
                          alt={a.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="text-[11.5px] font-semibold truncate">{a.name}</p>
                        <p className={`text-[10px] ${ui.textSoft}`}>Tap to add slide</p>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* NATIVE MOBILE BOTTOM TAB BAR (< lg) */}
      <nav className={`fixed bottom-0 inset-x-0 z-40 lg:hidden backdrop-blur-xl px-1 py-2 grid grid-cols-7 gap-0.5 ${ui.bottomNav}`}>
        {NAV_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[9.5px] font-semibold transition-colors cursor-pointer ${
                active
                  ? isLight
                    ? 'text-[#111114] bg-amber-100/80'
                    : 'text-[#F6E2A5] bg-[#D4AF37]/15'
                  : ui.textMuted
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{t.shortLabel || t.label}</span>
              {t.badge > 0 && t.id !== 'assets' && (
                <span className="absolute top-0.5 right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#D4AF37] text-[#050505] text-[8.5px] font-bold flex items-center justify-center">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
