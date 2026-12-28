import React, { useEffect, useState } from 'react';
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
  Smartphone,
  RefreshCw,
} from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
  validateCouponCode,
  verifyPaystackOrder,
  initiateDirectMomoCharge,
  submitMomoChargeOtp,
  checkMomoChargeStatus,
} from '../lib/storeSync';
import { LUXURY_EASE } from './ShowroomReveal';
import TurnstileWidget, { verifyTurnstileToken } from './TurnstileWidget';
import PaymentProcessingOverlay from './PaymentProcessingOverlay';
import { friendlyErrorMessage, reportDevError } from '../utils/errorMonitor';

const MOMO_PROVIDERS = [
  { id: 'mtn', label: 'MTN MoMo', logo: '/icons/payments/mtn.jpg', activeClass: 'bg-[#FFCC00] text-[#050505] border-[#FFCC00]' },
  { id: 'vod', label: 'Telecel', logo: '/icons/payments/telecel.jpg', activeClass: 'bg-white text-[#E11D48] border-[#E11D48]' },
  { id: 'atl', label: 'AT Money', logo: '/icons/payments/airtel.webp', activeClass: 'bg-white text-[#DC2626] border-[#DC2626]' },
];

function detectGhanaMomoProvider(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  const local = digits.startsWith('233') ? '0' + digits.slice(3) : digits;
  const prefix = local.slice(0, 3);
  if (['024', '054', '055', '059', '053', '025'].includes(prefix)) return 'mtn';
  if (['020', '050'].includes(prefix)) return 'vod';
  if (['027', '057', '026', '056'].includes(prefix)) return 'atl';
  return null;
}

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

const CUSTOMER_PROFILE_STORAGE_KEY = 'porshmens_customer_profile_v1';

function readSavedCustomerProfile() {
  try {
    const raw = localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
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
  const savedProfile = readSavedCustomerProfile();
  const [customerName, setCustomerName] = useState(() => savedProfile?.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(() => savedProfile?.customerPhone || '');
  const [customerEmail, setCustomerEmail] = useState(() => savedProfile?.customerEmail || '');
  const [deliveryZone, setDeliveryZone] = useState(
    () => savedProfile?.deliveryZone || 'Nationwide Delivery'
  );
  const [customerNote, setCustomerNote] = useState(() => savedProfile?.customerNote || '');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processingState, setProcessingState] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [paidReceipt, setPaidReceipt] = useState(null);
  const [payMode, setPayMode] = useState('momo'); // 'momo' (direct in-page offline prompt) | 'card' (Paystack modal)
  const [momoProvider, setMomoProvider] = useState(
    () => (savedProfile?.customerPhone && detectGhanaMomoProvider(savedProfile.customerPhone)) || 'mtn'
  );
  const [momoPending, setMomoPending] = useState(null);
  const [momoOtp, setMomoOtp] = useState('');
  const [momoChecking, setMomoChecking] = useState(false);
  const [momoSecondsLeft, setMomoSecondsLeft] = useState(180);

  // Remember customer name, phone & delivery location on this device for 1-tap repeat checkout
  useEffect(() => {
    try {
      if (!customerName && !customerPhone && !customerNote && !customerEmail) return;
      localStorage.setItem(
        CUSTOMER_PROFILE_STORAGE_KEY,
        JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryZone,
          customerNote,
        })
      );
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [customerName, customerPhone, customerEmail, deliveryZone, customerNote]);

  // Auto-poll payment status every 3.5s while buyer approves MoMo PIN on their phone
  useEffect(() => {
    if (!momoPending || momoPending.chargeStatus === 'send_otp') return;
    let active = true;

    const pollInterval = setInterval(async () => {
      const res = await checkMomoChargeStatus(momoPending.reference);
      if (!active) return;
      if (res?.paid) {
        clearInterval(pollInterval);
        setPaidReceipt({
          orderCode: momoPending.orderCode,
          reference: momoPending.reference,
          totalGhs: momoPending.totalGhs,
          deliveryZone: momoPending.deliveryZone,
          items: momoPending.items,
          verified: true,
          channel: `${momoPending.providerLabel} (Direct Prompt)`,
        });
        setMomoPending(null);
        setMomoOtp('');
        setAppliedCoupon(null);
        setCouponInput('');
        onClear();
      } else if (res?.status === 'failed') {
        clearInterval(pollInterval);
        setMomoPending(null);
        setPaymentError(res.message || 'Mobile Money payment was declined or cancelled. Please try again.');
      }
    }, 3500);

    const timerInterval = setInterval(() => {
      setMomoSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    return () => {
      active = false;
      clearInterval(pollInterval);
      clearInterval(timerInterval);
    };
  }, [momoPending, onClear]);

  const paystackKey =
    settings?.paystack_public_key || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '';
  const paystackActive = settings?.paystack_enabled !== false && Boolean(paystackKey);

  const subtotalGhs = items.reduce((sum, it) => sum + it.priceGhs * it.qty, 0);
  const couponDiscountGhs = appliedCoupon ? Math.min(subtotalGhs, appliedCoupon.discountGhs) : 0;
  // Option B: Customers pay only for products online; rider/courier fee is paid directly on delivery (Shop pickup is FREE)
  const isShopPickup = deliveryZone.includes('Pickup');
  const deliveryFeeGhs = 0;
  const itemsNetGhs = Math.max(0, subtotalGhs - couponDiscountGhs);
  const totalPayableGhs = itemsNetGhs;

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

  const launchPaystackCardModal = async (orderCode, paystackRef, paystackEmail, orderItems, orderPayload, channels = ['card', 'bank', 'mobile_money']) => {
    const PaystackPop = await loadPaystackScript();
    if (!PaystackPop) throw new Error('Paystack checkout script failed to load. Check connection.');

    // Pre-save the full pending order (customer name, phone, delivery note, items with photos)
    // before launching Paystack so the order is never lost if the browser closes right after paying.
    await logOrderToSupabase(
      {
        orderCode,
        orderType: orderPayload.order_type,
        status: 'new',
        customerName: orderPayload.customer_name,
        customerPhone: orderPayload.customer_phone,
        customerEmail: orderPayload.customer_email,
        deliveryZone: orderPayload.delivery_zone,
        deliveryNote: orderPayload.delivery_note,
        deliveryFeeGhs: orderPayload.delivery_fee_ghs,
        couponCode: orderPayload.coupon_code,
        discountGhs: orderPayload.discount_ghs,
        items: orderPayload.items,
        totalGhs: orderPayload.total_ghs,
        currency: orderPayload.currency,
        paymentMethod: 'paystack',
        paymentReference: paystackRef,
        paymentStatus: 'unpaid',
      },
      { notify: false }
    );

    const handler = PaystackPop.setup({
      key: paystackKey,
      email: paystackEmail,
      amount: Math.max(100, Math.round(totalPayableGhs * 100)),
      currency: 'GHS',
      ref: paystackRef,
      channels,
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
        setSubmitting(true);
        setProcessingState({
          title: 'Confirming Your Payment',
          subtitle: 'Verifying payment securely with Paystack...',
        });
        verifyPaystackOrder({
          reference: confirmedRef,
          orderCode,
          orderPayload,
        }).then((res) => {
          setProcessingState(null);
          setSubmitting(false);
          setPaidReceipt({
            orderCode,
            reference: confirmedRef,
            totalGhs: totalPayableGhs,
            deliveryZone,
            items: orderItems,
            verified: Boolean(res?.verified),
            channel: res?.channel || 'Card / Mobile Money',
          });
          setAppliedCoupon(null);
          setCouponInput('');
          onClear();
        });
      },
      onClose: () => {
        setProcessingState(null);
        setSubmitting(false);
      },
    });

    setProcessingState(null);
    handler.openIframe();
  };

  const handleDirectMomoCheckout = async () => {
    if (submitting || items.length === 0) return;
    setPaymentError('');

    const cleanPhone = customerPhone.replace(/[^\d]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setPaymentError('Please enter your 10-digit Ghana Mobile Money number (e.g. 055...).');
      return;
    }
    if (!isShopPickup && !customerNote.trim()) {
      setPaymentError('Please enter your delivery town, area, or landmark so our rider knows where to deliver.');
      return;
    }

    setSubmitting(true);
    setProcessingState({
      title: 'Sending MoMo Prompt',
      subtitle: 'Sending secure payment request to your phone...',
    });
    try {
      const check = await verifyTurnstileToken(turnstileToken, 'checkout');
      if (!check.ok) {
        setProcessingState(null);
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
      const paystackRef = `${orderCode}-${Date.now().toString(36).toUpperCase()}`;
      const realCustomerEmail =
        customerEmail.trim() && customerEmail.includes('@') ? customerEmail.trim() : '';
      const paystackEmail = realCustomerEmail || `order.${cleanPhone}@porshmensperfume.com`;

      const orderItems = items.map((it) => ({
        id: it.id,
        name: it.name,
        qty: it.qty,
        priceGhs: it.priceGhs,
        subtitle: it.subtitle || '',
        image: it.image || '',
      }));

      const orderPayload = {
        order_code: orderCode,
        order_type: hasCustomBox ? 'surprise_box' : 'retail',
        customer_name: customerName.trim() || 'MoMo Shopper',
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

      const res = await initiateDirectMomoCharge({
        phone: customerPhone.trim(),
        provider: momoProvider,
        orderCode,
        reference: paystackRef,
        orderPayload,
      });

      if (res?.fallbackToPopup) {
        await launchPaystackCardModal(orderCode, paystackRef, paystackEmail, orderItems, orderPayload, ['mobile_money', 'card', 'bank']);
        return;
      }

      if (!res?.ok) {
        setProcessingState(null);
        setSubmitting(false);
        reportDevError('DirectMomoCheckout', res?.error || 'MoMo charge failed', { orderCode, provider: momoProvider });
        setPaymentError(
          friendlyErrorMessage(
            res?.error,
            'Could not send MoMo prompt right now. Please check your number & network or try Card / WhatsApp.'
          )
        );
        return;
      }

      const providerLabel = MOMO_PROVIDERS.find((p) => p.id === momoProvider)?.label || 'Mobile Money';

      if (res.paid) {
        setProcessingState(null);
        setSubmitting(false);
        setPaidReceipt({
          orderCode,
          reference: res.reference || paystackRef,
          totalGhs: totalPayableGhs,
          deliveryZone,
          items: orderItems,
          verified: true,
          channel: providerLabel,
        });
        setAppliedCoupon(null);
        setCouponInput('');
        onClear();
        return;
      }

      setProcessingState(null);
      setSubmitting(false);
      setMomoSecondsLeft(180);
      setMomoOtp('');
      setMomoPending({
        orderCode,
        reference: res.reference || paystackRef,
        phone: customerPhone.trim(),
        provider: momoProvider,
        providerLabel,
        totalGhs: totalPayableGhs,
        deliveryZone,
        items: orderItems,
        chargeStatus: res.chargeStatus || 'pay_offline',
        displayText:
          res.displayText || 'Check your phone now and enter your Mobile Money PIN to approve.',
      });
    } catch (err) {
      setProcessingState(null);
      setSubmitting(false);
      reportDevError('DirectMomoCheckoutCatch', err);
      setPaymentError(
        friendlyErrorMessage(
          err,
          'Unable to start Mobile Money payment right now. Try Card or WhatsApp below.'
        )
      );
    }
  };

  const handleSubmitMomoOtp = async (e) => {
    e.preventDefault();
    if (!momoPending || !momoOtp.trim() || momoChecking) return;
    setMomoChecking(true);
    setPaymentError('');
    const res = await submitMomoChargeOtp({ reference: momoPending.reference, otp: momoOtp.trim() });
    setMomoChecking(false);
    if (!res?.ok) {
      setPaymentError(res?.error || 'Code did not match. Please try again.');
      return;
    }
    if (res.paid) {
      setPaidReceipt({
        orderCode: momoPending.orderCode,
        reference: momoPending.reference,
        totalGhs: momoPending.totalGhs,
        deliveryZone: momoPending.deliveryZone,
        items: momoPending.items,
        verified: true,
        channel: momoPending.providerLabel,
      });
      setMomoPending(null);
      setMomoOtp('');
      setAppliedCoupon(null);
      setCouponInput('');
      onClear();
      return;
    }
    setMomoPending((prev) =>
      prev
        ? {
            ...prev,
            chargeStatus: res.chargeStatus || 'pay_offline',
            displayText: res.displayText || 'Code accepted! Check your phone and enter your MoMo PIN.',
          }
        : null
    );
  };

  const handleManualMomoCheck = async () => {
    if (!momoPending || momoChecking) return;
    setMomoChecking(true);
    setPaymentError('');
    const res = await checkMomoChargeStatus(momoPending.reference);
    setMomoChecking(false);
    if (res?.paid) {
      setPaidReceipt({
        orderCode: momoPending.orderCode,
        reference: momoPending.reference,
        totalGhs: momoPending.totalGhs,
        deliveryZone: momoPending.deliveryZone,
        items: momoPending.items,
        verified: true,
        channel: momoPending.providerLabel,
      });
      setMomoPending(null);
      setAppliedCoupon(null);
      setCouponInput('');
      onClear();
    } else if (res?.status === 'failed') {
      setMomoPending(null);
      setPaymentError(res.message || 'Payment was declined or cancelled.');
    } else {
      setPaymentError('Still waiting for approval on your phone. Please complete the MoMo PIN prompt.');
    }
  };

  const handlePaystackCheckout = async () => {
    if (submitting || items.length === 0) return;
    setPaymentError('');

    if (!customerPhone.trim() && !customerName.trim()) {
      setPaymentError('Please enter your name & phone number so our rider can reach you.');
      return;
    }
    if (!isShopPickup && !customerNote.trim()) {
      setPaymentError('Please enter your delivery town, area, or landmark so our rider knows where to deliver.');
      return;
    }

    setSubmitting(true);
    setProcessingState({
      title: 'Opening Secure Card Form',
      subtitle: 'Connecting to Paystack Ghana...',
    });
    try {
      const check = await verifyTurnstileToken(turnstileToken, 'checkout');
      if (!check.ok) {
        setProcessingState(null);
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
      const paystackRef = `${orderCode}-${Date.now().toString(36).toUpperCase()}`;

      const cleanDigits = customerPhone.replace(/[^\d]/g, '') || 'guest';
      const realCustomerEmail =
        customerEmail.trim() && customerEmail.includes('@') ? customerEmail.trim() : '';
      const paystackEmail = realCustomerEmail || `order.${cleanDigits}@porshmensperfume.com`;

      const orderItems = items.map((it) => ({
        id: it.id,
        name: it.name,
        qty: it.qty,
        priceGhs: it.priceGhs,
        subtitle: it.subtitle || '',
        image: it.image || '',
      }));

      const orderPayload = {
        order_code: orderCode,
        order_type: hasCustomBox ? 'surprise_box' : 'retail',
        customer_name: customerName.trim() || 'Card Shopper',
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

      await launchPaystackCardModal(orderCode, paystackRef, paystackEmail, orderItems, orderPayload, ['card', 'bank', 'mobile_money']);
    } catch (err) {
      setProcessingState(null);
      setSubmitting(false);
      reportDevError('PaystackCardCheckout', err);
      setPaymentError(
        friendlyErrorMessage(
          err,
          'Unable to open card checkout right now. You can use Mobile Money or WhatsApp below.'
        )
      );
    }
  };

  const handleCheckoutWhatsApp = async () => {
    if (submitting || items.length === 0) return;
    setPaymentError('');
    const cleanPhone = customerPhone.replace(/[^\d]/g, '');
    if (!customerName.trim()) {
      setPaymentError('Please enter your name so Portia knows who is ordering.');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 9) {
      setPaymentError('Please enter your 10-digit Ghana phone / WhatsApp number.');
      return;
    }
    if (!isShopPickup && !customerNote.trim()) {
      setPaymentError('Please enter your delivery town, area, or landmark so our rider knows where to deliver.');
      return;
    }
    setSubmitting(true);
    setProcessingState({
      title: 'Placing Your Order',
      subtitle: 'Saving your order & opening WhatsApp...',
    });

    const check = await verifyTurnstileToken(turnstileToken, 'checkout');
    if (!check.ok) {
      setProcessingState(null);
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
        image: it.image || '',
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
      `Delivery Option: ${deliveryZone} (${isShopPickup ? 'FREE Shop Pickup' : 'Delivery fee paid directly on arrival'})`,
      customerNote.trim() ? `Location / Note: ${customerNote.trim()}` : null,
      '',
      'Please confirm total & MoMo/payment details!',
    ].filter((x) => x !== null);

    setProcessingState(null);
    setSubmitting(false);
    window.open(buildStoreWhatsAppUrl(lines.join('\n'), settings?.whatsapp_number), '_blank', 'noopener,noreferrer');
  };

  return (
    <>
    <PaymentProcessingOverlay
      open={Boolean(processingState)}
      title={processingState?.title}
      subtitle={processingState?.subtitle}
    />
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!submitting && !processingState) onClose();
          }}
          data-lenis-prevent
          className="fixed inset-0 z-[100] bg-[#1F1218]/55  flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[445px] h-full bg-white text-[#1F1218] border-l-2 border-neutral-200 flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E83E8C]">
                  Porshmens Shopping Bag
                </p>
                <h2 className="font-royal text-2xl font-semibold text-[#1F1218] mt-0.5">
                  {paidReceipt
                    ? 'Order Confirmed'
                    : momoPending
                      ? 'Approve on Phone'
                      : `Your Bag (${items.reduce((s, x) => s + x.qty, 0)})`}
                </h2>
              </div>
              <button
                onClick={() => {
                  setPaidReceipt(null);
                  setMomoPending(null);
                  onClose();
                }}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full border border-neutral-200 bg-white text-[#B81D65] hover:bg-[#E83E8C] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* PAID CONFIRMATION RECEIPT SCREEN */}
            {paidReceipt ? (
              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center justify-center text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-400 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                    Payment Successful · Paystack
                  </p>
                  <h3 className="font-royal text-3xl font-bold text-[#E83E8C]">Thank You!</h3>
                  <p className="text-xs text-[#64505A] max-w-xs mx-auto">
                    Your payment went through! Our team is now packing your order for nationwide delivery.
                  </p>
                </div>

                <div className="w-full rounded-2xl bg-neutral-50 border border-neutral-200 p-4 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Order Number</span>
                    <span className="font-royal font-bold text-[#B81D65]">{paidReceipt.orderCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Payment ID</span>
                    <span className="font-mono text-[11px] text-[#1F1218]">{paidReceipt.reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Amount Paid</span>
                    <span className="font-bold text-emerald-700">
                      GHS {Number(paidReceipt.totalGhs).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Delivery</span>
                    <span className="text-[#1F1218] font-medium">{paidReceipt.deliveryZone}</span>
                  </div>
                  {Array.isArray(paidReceipt.items) && paidReceipt.items.length > 0 && (
                    <div className="pt-2 mt-1 border-t border-neutral-200 space-y-1">
                      {paidReceipt.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[11px] text-[#64505A]">
                          <span className="truncate pr-2">{it.qty}× {it.name}</span>
                          <span className="flex-shrink-0 font-semibold text-[#1F1218]">GHS {(it.priceGhs * it.qty).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-[#64505A]">
                  No email? Screenshot this receipt or tap below to save it straight on WhatsApp.
                </p>

                <a
                  href={buildStoreWhatsAppUrl(
                    `Hello Porshmens Perfume! I just PAID via Paystack!\n• Order Ref: *${paidReceipt.orderCode}*\n• Paystack Ref: ${paidReceipt.reference}\n• Paid Total: GHS ${paidReceipt.totalGhs.toLocaleString()}\n• Delivery: ${paidReceipt.deliveryZone}\nPlease arrange my dispatch!`,
                    settings?.whatsapp_number
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3 text-xs font-bold inline-flex items-center justify-center gap-2 shadow-lg"
                >
                  <img
                    src="/icons/payments/whatsapp.jpg"
                    alt="WhatsApp"
                    className="w-5 h-5 rounded-full object-cover bg-white p-0.5"
                  />
                  Send Paid Receipt on WhatsApp →
                </a>

                <button
                  onClick={() => {
                    setPaidReceipt(null);
                    onClose();
                  }}
                  className="text-xs font-semibold text-[#B81D65] hover:underline cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : momoPending ? (
              /* IN-PAGE DIRECT MOMO OFFLINE APPROVAL SCREEN */
              <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center justify-center text-center space-y-5">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-neutral-50 border-2 border-[#E83E8C] text-[#E83E8C] flex items-center justify-center animate-pulse">
                    <Smartphone className="w-8 h-8" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E83E8C]">
                    {momoPending.providerLabel} · {momoPending.phone}
                  </p>
                  <h3 className="font-royal text-2xl sm:text-3xl font-semibold text-[#1F1218]">
                    {momoPending.chargeStatus === 'send_otp'
                      ? 'Enter Confirmation Code'
                      : 'Check Your Phone'}
                  </h3>
                  <p className="text-xs text-[#64505A] max-w-xs mx-auto leading-relaxed">
                    {momoPending.displayText}
                  </p>
                </div>

                <div className="w-full rounded-2xl bg-neutral-50 border border-neutral-200 p-4 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Order Number</span>
                    <span className="font-royal font-bold text-[#B81D65]">{momoPending.orderCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Amount</span>
                    <span className="font-bold text-[#1F1218]">
                      GHS {Number(momoPending.totalGhs).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64505A]">Time Left</span>
                    <span className="font-mono font-bold text-[#EF232A]">
                      {Math.floor(momoSecondsLeft / 60)}:{String(momoSecondsLeft % 60).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {momoPending.chargeStatus === 'send_otp' ? (
                  <form onSubmit={handleSubmitMomoOtp} className="w-full space-y-2.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={momoOtp}
                      onChange={(e) => setMomoOtp(e.target.value)}
                      placeholder="Enter SMS / OTP code..."
                      className="w-full rounded-xl bg-neutral-50 border-2 border-[#E83E8C] px-4 py-3 text-center text-sm font-mono tracking-widest text-[#1F1218] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={momoChecking || !momoOtp.trim()}
                      className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3 text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {momoChecking ? 'Verifying Code...' : 'Confirm Code →'}
                    </button>
                  </form>
                ) : (
                  <>
                    {momoPending.provider === 'mtn' && (
                      <p className="text-[11px] text-[#64505A] bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                        Didn&apos;t see the pop-up? Dial <strong className="text-[#B81D65]">*170#</strong> →{' '}
                        <strong>6 (My Wallet)</strong> → <strong>3 (My Approvals)</strong> to approve.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={handleManualMomoCheck}
                      disabled={momoChecking}
                      className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3.5 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${momoChecking ? 'animate-spin' : ''}`} />
                      {momoChecking ? 'Checking Payment...' : "I've Approved on Phone — Check Now"}
                    </button>
                  </>
                )}

                {paymentError && (
                  <p className="w-full rounded-xl bg-rose-50 border border-rose-300 text-[#EF232A] px-3 py-2 text-[11px] font-semibold">
                    {paymentError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMomoPending(null);
                    setPaymentError('');
                  }}
                  className="text-xs font-semibold text-[#64505A] hover:text-[#1F1218] cursor-pointer"
                >
                  Cancel &amp; Use Another Payment Method
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-10">
                      <img
                        src={
                          !settings?.bag_image_url || settings.bag_image_url.includes('bag-full.webp')
                            ? BRAND.assets.bagFull
                            : settings.bag_image_url
                        }
                        alt="Porshmens Shopping Bag"
                        className="w-40 h-auto object-contain"
                      />
                      <p className="font-editorial text-2xl text-[#1F1218] mt-5">Your bag is empty</p>
                      <p className="text-[13px] text-[#64505A] mt-1 max-w-xs">
                        Browse our perfumes or build a custom birthday surprise box to fill your bag.
                      </p>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div key={item.id} className="flex gap-4 pb-4 border-b border-neutral-100 items-center">
                        <div className="w-18 h-20 rounded-2xl bg-neutral-50 border border-neutral-200 p-2 flex items-center justify-center flex-shrink-0">
                          <img src={item.image} alt={item.name} className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-editorial text-xl text-[#1F1218] leading-tight truncate">{item.name}</p>
                          {item.subtitle && (
                            <p className="text-[11.5px] text-[#64505A] line-clamp-2 mt-0.5">{item.subtitle}</p>
                          )}
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center rounded-full border border-neutral-200 bg-neutral-50 overflow-hidden">
                              <button
                                onClick={() => onUpdateQty(item.id, -1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 hover:bg-neutral-100 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-bold">{item.qty}</span>
                              <button
                                onClick={() => onUpdateQty(item.id, 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 hover:bg-neutral-100 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-extrabold text-[#1F1218]">
                                {formatPrice(item.priceGhs * item.qty, currency)}
                              </span>
                              <button
                                onClick={() => onRemove(item.id)}
                                aria-label="Remove item"
                                className="text-[#8E6F7D] hover:text-[#EF232A] cursor-pointer"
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
                  <div className="p-5 border-t-2 border-neutral-200 bg-white space-y-3 overflow-y-auto max-h-[58svh]">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B81D65] mb-1.5">
                        Delivery / Pickup
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {['Nationwide Delivery', 'Shop Pickup'].map((zone) => (
                          <button
                            key={zone}
                            onClick={() => setDeliveryZone(zone)}
                            className={`py-2 px-3 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                              deliveryZone === zone
                                ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                                : 'bg-white border-neutral-200 text-[#64505A] hover:border-[#E83E8C]'
                            }`}
                          >
                            {zone}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10.5px] text-[#64505A] mt-1.5 leading-snug">
                        {isShopPickup
                          ? 'Shop pickup at our boutique is completely FREE.'
                          : 'We deliver nationwide across Ghana. Pay only for your items now — delivery fare is paid directly to the rider or courier on arrival.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name *"
                        className="w-full rounded-xl bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none px-3 py-2 text-[12px] text-[#1F1218]"
                      />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerPhone(val);
                          const detected = detectGhanaMomoProvider(val);
                          if (detected) setMomoProvider(detected);
                        }}
                        placeholder="Phone / MoMo *"
                        className="w-full rounded-xl bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none px-3 py-2 text-[12px] text-[#1F1218]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={customerNote}
                        onChange={(e) => setCustomerNote(e.target.value)}
                        placeholder={
                          isShopPickup
                            ? 'Pickup time or gift note (optional)'
                            : 'Delivery town, area & landmark *'
                        }
                        className="w-full rounded-xl bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none px-3 py-2 text-[12px] text-[#1F1218]"
                      />
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Email (optional — not required)"
                        className="w-full rounded-xl bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none px-3 py-2 text-[12px] text-[#1F1218]"
                      />
                    </div>

                    {/* Promo / Coupon Code Bar */}
                    <div className="space-y-1">
                      <div className="flex gap-1.5">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-[#E83E8C] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="Promo code (PORSHMENS5)"
                            className="w-full rounded-xl bg-white border border-neutral-200 focus:border-[#E83E8C] focus:outline-none pl-8 pr-3 py-1.5 text-[11.5px] text-[#1F1218] uppercase"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="rounded-xl border border-[#E83E8C] bg-white text-[#B81D65] hover:bg-[#E83E8C] hover:text-white px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-[10.5px] text-[#EF232A] font-semibold">{couponError}</p>}
                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-[10.5px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1">
                          <span>
                            ✓ <strong>{appliedCoupon.code}</strong> (-{formatPrice(couponDiscountGhs, currency)})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedCoupon(null);
                              setCouponInput('');
                            }}
                            className="text-[#64505A] hover:text-[#1F1218] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Totals Breakdown */}
                    <div className="rounded-2xl bg-white border border-neutral-200 p-3 space-y-1 text-xs">
                      <div className="flex justify-between text-[#64505A]">
                        <span>Items Subtotal</span>
                        <span>{formatPrice(subtotalGhs, currency)}</span>
                      </div>
                      {couponDiscountGhs > 0 && (
                        <div className="flex justify-between text-emerald-700 font-semibold">
                          <span>Promo Discount</span>
                          <span>-{formatPrice(couponDiscountGhs, currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#64505A]">
                        <span>Delivery ({isShopPickup ? 'Pickup' : 'Nationwide'})</span>
                        <span className={isShopPickup ? 'text-emerald-700 font-bold' : 'text-[#1F1218]'}>
                          {isShopPickup ? 'FREE (Pickup)' : 'Paid on arrival'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-neutral-100">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1F1218]">Total</span>
                          <div className="flex items-center gap-1.5">
                            {['GHS', 'USD', 'GBP'].map((cur) => (
                              <button
                                key={cur}
                                onClick={() => onCurrencyChange(cur)}
                                className={`text-[10px] font-bold cursor-pointer ${
                                  currency === cur ? 'text-[#E83E8C] underline' : 'text-[#8E6F7D]'
                                }`}
                              >
                                {cur}
                              </button>
                            ))}
                          </div>
                        </div>
                        <span className="font-royal text-2xl font-bold text-[#1F1218]">
                          {formatPrice(totalPayableGhs, currency)}
                        </span>
                      </div>
                    </div>

                    <TurnstileWidget
                      action="checkout"
                      theme="light"
                      size="flexible"
                      resetSignal={turnstileReset}
                      onVerify={setTurnstileToken}
                    />

                    {paymentError && (
                      <p className="rounded-xl bg-rose-50 border border-rose-300 text-[#EF232A] px-3 py-2 text-[11px] font-semibold">
                        {paymentError}
                      </p>
                    )}

                    {/* PRIMARY: IN-PAGE DIRECT MOMO PROMPT OR IN-PAGE CARD OVERLAY */}
                    {paystackActive && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-white p-1 border border-neutral-200">
                          <button
                            type="button"
                            onClick={() => {
                              setPayMode('momo');
                              setPaymentError('');
                            }}
                            className={`rounded-full py-1.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              payMode === 'momo'
                                ? 'bg-[#E83E8C] text-white'
                                : 'text-[#64505A] hover:text-[#1F1218]'
                            }`}
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            Mobile Money
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPayMode('card');
                              setPaymentError('');
                            }}
                            className={`rounded-full py-1.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              payMode === 'card'
                                ? 'bg-[#E83E8C] text-white'
                                : 'text-[#64505A] hover:text-[#1F1218]'
                            }`}
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Visa / Card
                          </button>
                        </div>

                        {payMode === 'momo' ? (
                          <div className="space-y-2">
                            <div className="grid grid-cols-3 gap-1.5">
                              {MOMO_PROVIDERS.map((prov) => (
                                <button
                                  key={prov.id}
                                  type="button"
                                  onClick={() => setMomoProvider(prov.id)}
                                  className={`rounded-xl py-1.5 px-1.5 text-[10px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                    momoProvider === prov.id
                                      ? `${prov.activeClass} ring-2 ring-[#E83E8C]`
                                      : 'border-neutral-200 bg-white text-[#64505A] hover:border-[#E83E8C]'
                                  }`}
                                >
                                  <img
                                    src={prov.logo}
                                    alt={prov.label}
                                    className="w-5 h-5 rounded object-cover bg-white flex-shrink-0"
                                  />
                                  <span className="truncate">{prov.label}</span>
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleDirectMomoCheckout}
                              disabled={submitting || !turnstileToken}
                              className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3.5 text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(239,35,42,0.28)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Smartphone className="w-4 h-4" />
                              {submitting
                                ? 'Sending Prompt to Your Phone...'
                                : !turnstileToken
                                  ? 'Checking...'
                                  : `Pay With MoMo · GHS ${totalPayableGhs.toLocaleString()}`}
                            </button>
                            <p className="text-[10px] text-center text-[#64505A] flex items-center justify-center gap-1">
                              <ShieldCheck className="w-3 h-3 text-[#E83E8C]" />
                              Approve right on your phone — fast &amp; easy, no email needed
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <button
                              type="button"
                              onClick={handlePaystackCheckout}
                              disabled={submitting || !turnstileToken}
                              className="w-full rounded-full bg-[#EF232A] hover:bg-[#D61920] text-white py-3 text-[12.5px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(239,35,42,0.28)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <img
                                src="/icons/payments/card.png"
                                alt="Visa & Mastercard"
                                className="h-5 w-auto rounded bg-white px-1 py-0.5 object-contain"
                              />
                              {submitting
                                ? 'Opening Card Payment...'
                                : !turnstileToken
                                  ? 'Checking...'
                                  : `Pay by Card · GHS ${totalPayableGhs.toLocaleString()}`}
                            </button>
                            <p className="text-[10px] text-center text-[#64505A] flex items-center justify-center gap-1">
                              <ShieldCheck className="w-3 h-3 text-[#E83E8C]" />
                              Visa &amp; Mastercard (Ghana &amp; International) · Secured by Paystack
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* SECONDARY: WHATSAPP MANUAL ORDER */}
                    <button
                      onClick={handleCheckoutWhatsApp}
                      disabled={submitting || !turnstileToken}
                      className="w-full rounded-full bg-white border-2 border-[#E83E8C] hover:bg-neutral-50 text-[#B81D65] py-2.5 text-[12px] font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                    >
                      <img
                        src="/icons/payments/whatsapp.jpg"
                        alt="WhatsApp"
                        className="w-4 h-4 rounded-full object-cover bg-white p-0.5"
                      />
                      {!turnstileToken
                        ? 'Checking...'
                        : 'Or Order on WhatsApp (Pay on Delivery) →'}
                    </button>

                    <button
                      onClick={onClear}
                      className="w-full text-[11px] font-semibold text-[#8E6F7D] hover:text-[#EF232A] transition-colors cursor-pointer"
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
    </>
  );
}
