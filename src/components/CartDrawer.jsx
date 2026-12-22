import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Tag,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
  validateCouponCode,
  verifyPaystackOrder,
} from '../lib/storeSync';
import { LUXURY_EASE } from './ShowroomReveal';
import TurnstileWidget, { verifyTurnstileToken } from './TurnstileWidget';

function loadPaystackScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.PaystackPop) {
      resolve(window.PaystackPop);
      return;
    }
    const existing = document.querySelector('script[src*="js.paystack.co"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.PaystackPop));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => resolve(window.PaystackPop);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function CartDrawer({
  open,
  onClose,
  items,
  currency,
  settings,
  onCurrencyChange,
  onUpdateQty,
  onRemove,
  onClear,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryZone, setDeliveryZone] = useState('Kumasi (Same-Day)');
  const [customerNote, setCustomerNote] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [paidReceipt, setPaidReceipt] = useState(null);

  const paystackKey =
    settings?.paystack_public_key || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '';
  const paystackActive = settings?.paystack_enabled !== false && Boolean(paystackKey);

  const subtotalGhs = items.reduce((sum, it) => sum + it.priceGhs * it.qty, 0);
  const couponDiscountGhs = appliedCoupon ? Math.min(subtotalGhs, appliedCoupon.discountGhs) : 0;
  const deliveryFeeGhs =
    deliveryZone.startsWith('Atonsu')
      ? 0
      : deliveryZone.startsWith('Kumasi')
        ? Number(settings?.delivery_kumasi_ghs ?? 30)
        : Number(settings?.delivery_nationwide_ghs ?? 50);
  const itemsNetGhs = Math.max(0, subtotalGhs - couponDiscountGhs);
  const totalPayableGhs = itemsNetGhs + deliveryFeeGhs;

  const handleApplyCoupon = async () => {
    setCouponError('');
    const res = await validateCouponCode(couponInput, subtotalGhs);
    if (!res.valid) {
      setAppliedCoupon(null);
      setCouponError(res.message);
    } else {
      setAppliedCoupon({ code: res.code, discountGhs: res.discountGhs, label: res.label });
    }
  };

  const handlePaystackCheckout = async () => {
    if (submitting || items.length === 0) return;
    setPaymentError('');

    if (!customerPhone.trim() && !customerName.trim()) {
      setPaymentError('Please enter your name & phone number so our rider can reach you.');
      return;
    }

    setSubmitting(true);
    try {
      const check = await verifyTurnstileToken(turnstileToken, 'checkout');
      if (!check.ok) {
        setSubmitting(false);
        setPaymentError(check.message);
        setTurnstileToken('');
        setTurnstileReset((n) => n + 1);
        return;
      }
      setTurnstileToken('');
      setTurnstileReset((n) => n + 1);

      const PaystackPop = await loadPaystackScript();
      if (!PaystackPop) throw new Error('Paystack checkout script failed to load. Check connection.');

      const hasCustomBox = items.some((it) => String(it.id).startsWith('custom-box'));
      const orderCode = generateOrderCode(hasCustomBox ? 'BX' : 'PP');
      const paystackRef = `${orderCode}-${Date.now().toString(36).toUpperCase()}`;

      const cleanDigits = customerPhone.replace(/[^\d]/g, '') || 'guest';
      const realCustomerEmail =
        customerEmail.trim() && customerEmail.includes('@') ? customerEmail.trim() : '';
      // Paystack requires an email field to open MoMo/Card checkout even for buyers without email
      const paystackEmail = realCustomerEmail || `order.${cleanDigits}@porshmensperfume.com`;

      const orderItems = items.map((it) => ({
        id: it.id,
        name: it.name,
        qty: it.qty,
        priceGhs: it.priceGhs,
        subtitle: it.subtitle || '',
      }));

      const orderPayload = {
        order_code: orderCode,
        order_type: hasCustomBox ? 'surprise_box' : 'retail',
        customer_name: customerName.trim() || 'Paystack Shopper',
        customer_phone: customerPhone.trim(),
        customer_email: realCustomerEmail,
        delivery_zone: deliveryZone,
        delivery_note: customerNote.trim(),
        delivery_fee_ghs: deliveryFeeGhs,
        coupon_code: appliedCoupon?.code || '',
        discount_ghs: couponDiscountGhs,
        items: orderItems,
        total_ghs: totalPayableGhs,
        currency: 'GHS',
      };

      const handler = PaystackPop.setup({
        key: paystackKey,
        email: paystackEmail,
        amount: Math.max(100, Math.round(totalPayableGhs * 100)), // GHS pesewas
        currency: 'GHS',
        ref: paystackRef,
        channels: ['mobile_money', 'card', 'bank'],
        metadata: {
          order_code: orderCode,
          custom_fields: [
            { display_name: 'Customer Name', variable_name: 'customer_name', value: orderPayload.customer_name },
            { display_name: 'Phone', variable_name: 'customer_phone', value: orderPayload.customer_phone },
            { display_name: 'Delivery Zone', variable_name: 'delivery_zone', value: deliveryZone },
          ],
        },
        callback: (response) => {
          const confirmedRef = response?.reference || paystackRef;
          verifyPaystackOrder({
            reference: confirmedRef,
            orderCode,
            orderPayload,
          }).then((res) => {
            setSubmitting(false);
            setPaidReceipt({
              orderCode,
              reference: confirmedRef,
              totalGhs: totalPayableGhs,
              deliveryZone,
              items: orderItems,
              verified: Boolean(res?.verified),
              channel: res?.channel || 'Mobile Money / Card',
            });
            setAppliedCoupon(null);
            setCouponInput('');
            onClear();
          });
        },
        onClose: () => {
          setSubmitting(false);
        },
      });

      handler.openIframe();
    } catch (err) {
      setSubmitting(false);
      setPaymentError(err?.message || 'Unable to launch Paystack. You can use WhatsApp checkout below.');
    }
  };

  const handleCheckoutWhatsApp = async () => {
    if (submitting || items.length === 0) return;
    setPaymentError('');
    setSubmitting(true);

    const check = await verifyTurnstileToken(turnstileToken, 'checkout');
    if (!check.ok) {
      setSubmitting(false);
      setPaymentError(check.message);
      setTurnstileToken('');
      setTurnstileReset((n) => n + 1);
      return;
    }
    setTurnstileToken('');
    setTurnstileReset((n) => n + 1);

    const hasCustomBox = items.some((it) => String(it.id).startsWith('custom-box'));
    const orderCode = generateOrderCode(hasCustomBox ? 'BX' : 'PP');

    await logOrderToSupabase({
      orderCode,
      orderType: hasCustomBox ? 'surprise_box' : 'retail',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      deliveryZone,
      deliveryNote: customerNote.trim(),
      deliveryFeeGhs,
      couponCode: appliedCoupon?.code || '',
      discountGhs: couponDiscountGhs,
      items: items.map((it) => ({
        id: it.id,
        name: it.name,
        qty: it.qty,
        priceGhs: it.priceGhs,
        subtitle: it.subtitle || '',
      })),
      totalGhs: itemsNetGhs,
      currency,
      paymentMethod: 'whatsapp',
      paymentStatus: 'unpaid',
    });

    const lines = [
      `Hello Porshmens Perfume! Order Ref: *${orderCode}*`,
      customerName.trim() ? `Name: ${customerName.trim()}` : null,
      customerPhone.trim() ? `Phone: ${customerPhone.trim()}` : null,
      '',
      ...items.map(
        (it, i) =>
          `${i + 1}. ${it.name} × ${it.qty} — GHS ${(it.priceGhs * it.qty).toLocaleString()}${
            it.subtitle ? ` (${it.subtitle})` : ''
          }`
      ),
      '',
      `Items Subtotal: GHS ${subtotalGhs.toLocaleString()}`,
      appliedCoupon ? `Promo Code (${appliedCoupon.code}): -GHS ${couponDiscountGhs.toLocaleString()}` : null,
      `Order Total: GHS ${itemsNetGhs.toLocaleString()}`,
      `Delivery Option: ${deliveryZone}${deliveryFeeGhs > 0 ? ` (+GHS ${deliveryFeeGhs})` : ' (Free Pickup)'}`,
      customerNote.trim() ? `Location / Note: ${customerNote.trim()}` : null,
      '',
      'Please confirm total & MoMo/payment details!',
    ].filter((x) => x !== null);

    setSubmitting(false);
    window.open(buildStoreWhatsAppUrl(lines.join('\n'), settings?.whatsapp_number), '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[445px] h-full bg-[#08080A] text-white border-l border-[#D4AF37]/25 flex flex-col"
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Porshmens Luxury Bag
                </p>
                <h2 className="font-royal text-2xl text-white mt-0.5">
                  {paidReceipt ? 'Order Confirmed' : `Your Selection (${items.reduce((s, x) => s + x.qty, 0)})`}
                </h2>
              </div>
              <button
                onClick={() => {
                  setPaidReceipt(null);
                  onClose();
                }}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* PAID CONFIRMATION RECEIPT SCREEN */}
            {paidReceipt ? (
              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300">
                    Payment Successful · Paystack
                  </p>
                  <h3 className="font-royal text-3xl text-gold-gradient">Thank You!</h3>
                  <p className="text-xs text-white/65 max-w-xs mx-auto">
                    Your order is paid and logged directly in Porshmens Studio Kumasi for packing &amp; dispatch.
                  </p>
                </div>

                <div className="w-full rounded-2xl bg-white/[0.04] border border-[#D4AF37]/30 p-4 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/55">Order Ref</span>
                    <span className="font-royal font-bold text-[#F6E2A5]">{paidReceipt.orderCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Paystack Ref</span>
                    <span className="font-mono text-[11px] text-white/85">{paidReceipt.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Amount Paid</span>
                    <span className="font-bold text-emerald-300">
                      GHS {Number(paidReceipt.totalGhs).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/55">Delivery</span>
                    <span className="text-white/90">{paidReceipt.deliveryZone}</span>
                  </div>
                  {Array.isArray(paidReceipt.items) && paidReceipt.items.length > 0 && (
                    <div className="pt-2 mt-1 border-t border-white/10 space-y-1">
                      {paidReceipt.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] text-white/75">
                          <span className="truncate pr-2">{it.qty}× {it.name}</span>
                          <span className="flex-shrink-0">GHS {(it.priceGhs * it.qty).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-white/55">
                  No email? Screenshot this receipt or tap below to save it straight on WhatsApp.
                </p>

                <a
                  href={buildStoreWhatsAppUrl(
                    `Hello Porshmens Perfume! I just PAID via Paystack!\n• Order Ref: *${paidReceipt.orderCode}*\n• Paystack Ref: ${paidReceipt.reference}\n• Paid Total: GHS ${paidReceipt.totalGhs.toLocaleString()}\n• Delivery: ${paidReceipt.deliveryZone}\nPlease arrange my dispatch!`,
                    settings?.whatsapp_number
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-xs font-bold inline-flex items-center justify-center gap-2 shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Paid Receipt on WhatsApp →
                </a>

                <button
                  onClick={() => {
                    setPaidReceipt(null);
                    onClose();
                  }}
                  className="text-xs text-white/55 hover:text-white cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-10">
                      <img
                        src={settings?.bag_image_url || BRAND.assets.bagFull}
                        alt="Porshmens Luxury Bag"
                        className="w-36 h-auto object-contain opacity-95 drop-shadow-[0_18px_32px_rgba(0,0,0,0.7)]"
                      />
                      <p className="font-editorial text-2xl text-white mt-5">Your bag is empty</p>
                      <p className="text-[13px] text-white/60 mt-1 max-w-xs">
                        Explore the Scent Bar or build a custom birthday surprise box to fill your bag.
                      </p>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div key={item.id} className="flex gap-4 pb-4 border-b border-white/10 items-center">
                        <div className="w-18 h-20 rounded-2xl bg-white/[0.04] border border-white/10 p-2 flex items-center justify-center flex-shrink-0">
                          <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-editorial text-xl text-white leading-tight truncate">{item.name}</p>
                          {item.subtitle && (
                            <p className="text-[11.5px] text-white/55 line-clamp-2 mt-0.5">{item.subtitle}</p>
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center rounded-full border border-white/18 overflow-hidden">
                              <button
                                onClick={() => onUpdateQty(item.id, -1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 hover:bg-white/10 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-semibold">{item.qty}</span>
                              <button
                                onClick={() => onUpdateQty(item.id, 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 hover:bg-white/10 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-semibold text-[#F6E2A5]">
                                {formatPrice(item.priceGhs * item.qty, currency)}
                              </span>
                              <button
                                onClick={() => onRemove(item.id)}
                                aria-label="Remove item"
                                className="text-white/40 hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {items.length > 0 && (
                  <div className="p-5 border-t border-white/12 bg-[#050505] space-y-3 overflow-y-auto max-h-[58svh]">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50 mb-1.5">
                        Delivery / Pickup
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {['Kumasi (Same-Day)', 'Accra / Nationwide', 'Atonsu Pickup'].map((zone) => (
                          <button
                            key={zone}
                            onClick={() => setDeliveryZone(zone)}
                            className={`py-1.5 px-2 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                              deliveryZone === zone
                                ? 'bg-gold-gradient text-[#050505] border-transparent'
                                : 'border-white/15 text-white/70 hover:border-white/40'
                            }`}
                          >
                            {zone.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name *"
                        className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12px] text-white"
                      />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Phone / MoMo *"
                        className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12px] text-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Email (optional)"
                        className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12px] text-white"
                      />
                      <input
                        type="text"
                        value={customerNote}
                        onChange={(e) => setCustomerNote(e.target.value)}
                        placeholder="Area / gift note..."
                        className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12px] text-white"
                      />
                    </div>

                    {/* Promo / Coupon Code Bar */}
                    <div className="space-y-1">
                      <div className="flex gap-1.5">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="Promo code (PORSHMENS5)"
                            className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none pl-8 pr-3 py-1.5 text-[11.5px] text-white uppercase"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="rounded-xl border border-[#D4AF37]/50 text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505] px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-[10.5px] text-red-300">{couponError}</p>}
                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-[10.5px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1">
                          <span>
                            ✓ <strong>{appliedCoupon.code}</strong> (-{formatPrice(couponDiscountGhs, currency)})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedCoupon(null);
                              setCouponInput('');
                            }}
                            className="text-white/60 hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Totals Breakdown */}
                    <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-1 text-xs">
                      <div className="flex justify-between text-white/65">
                        <span>Items Subtotal</span>
                        <span>{formatPrice(subtotalGhs, currency)}</span>
                      </div>
                      {couponDiscountGhs > 0 && (
                        <div className="flex justify-between text-emerald-300">
                          <span>Promo Discount</span>
                          <span>-{formatPrice(couponDiscountGhs, currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-white/65">
                        <span>Delivery ({deliveryZone.split(' ')[0]})</span>
                        <span>{deliveryFeeGhs > 0 ? formatPrice(deliveryFeeGhs, currency) : 'Free'}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">Total</span>
                          <div className="flex items-center gap-1.5">
                            {['GHS', 'USD', 'GBP'].map((cur) => (
                              <button
                                key={cur}
                                onClick={() => onCurrencyChange(cur)}
                                className={`text-[10px] font-semibold cursor-pointer ${
                                  currency === cur ? 'text-[#F6E2A5] underline' : 'text-white/40'
                                }`}
                              >
                                {cur}
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="font-royal text-2xl font-semibold text-gold-gradient">
                          {formatPrice(totalPayableGhs, currency)}
                        </span>
                      </div>
                    </div>

                    <TurnstileWidget
                      action="checkout"
                      theme="dark"
                      size="flexible"
                      resetSignal={turnstileReset}
                      onVerify={setTurnstileToken}
                    />

                    {paymentError && (
                      <p className="rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 px-3 py-2 text-[11px]">
                        {paymentError}
                      </p>
                    )}

                    {/* PRIMARY: PAYSTACK INSTANT MOMO & CARD CHECKOUT */}
                    {paystackActive && (
                      <div className="space-y-1">
                        <button
                          onClick={handlePaystackCheckout}
                          disabled={submitting}
                          className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(212,175,55,0.28)] cursor-pointer disabled:opacity-50"
                        >
                          <CreditCard className="w-4 h-4" />
                          {submitting
                            ? 'Opening Paystack...'
                            : `Pay Now · MoMo / Card (GHS ${totalPayableGhs.toLocaleString()})`}
                        </button>
                        <p className="text-[10px] text-center text-white/50 flex items-center justify-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
                          Secured by Paystack · MTN MoMo, Telecel, AT Money &amp; Visa/Mastercard
                        </p>
                      </div>
                    )}

                    {/* SECONDARY: WHATSAPP MANUAL ORDER */}
                    <button
                      onClick={handleCheckoutWhatsApp}
                      disabled={submitting}
                      className="w-full rounded-full border border-white/20 hover:border-[#D4AF37] text-white py-2.5 text-[12px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Or Order on WhatsApp (Pay on Delivery) →
                    </button>

                    <button
                      onClick={onClear}
                      className="w-full text-[11px] font-medium text-white/40 hover:text-white/75 transition-colors cursor-pointer"
                    >
                      Clear Bag
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
