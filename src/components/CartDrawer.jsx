import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, MessageCircle, Tag } from 'lucide-react';
import { BRAND, formatPrice } from '../data/catalog';
import {
  buildStoreWhatsAppUrl,
  generateOrderCode,
  logOrderToSupabase,
  validateCouponCode,
} from '../lib/storeSync';
import { LUXURY_EASE } from './ShowroomReveal';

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
  const [deliveryZone, setDeliveryZone] = useState('Kumasi (Same-Day)');
  const [customerNote, setCustomerNote] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountGhs, label }
  const [couponError, setCouponError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotalGhs = items.reduce((sum, it) => sum + it.priceGhs * it.qty, 0);
  const couponDiscountGhs = appliedCoupon ? Math.min(subtotalGhs, appliedCoupon.discountGhs) : 0;
  const deliveryFeeGhs =
    deliveryZone.startsWith('Atonsu')
      ? 0
      : deliveryZone.startsWith('Kumasi')
        ? Number(settings?.delivery_kumasi_ghs ?? 30)
        : Number(settings?.delivery_nationwide_ghs ?? 50);
  const grandTotalGhs = Math.max(0, subtotalGhs - couponDiscountGhs);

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

  const handleCheckoutWhatsApp = async () => {
    if (submitting || items.length === 0) return;
    setSubmitting(true);
    const hasCustomBox = items.some((it) => String(it.id).startsWith('custom-box'));
    const orderCode = generateOrderCode(hasCustomBox ? 'BX' : 'PP');

    await logOrderToSupabase({
      orderCode,
      orderType: hasCustomBox ? 'surprise_box' : 'retail',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryZone,
      deliveryNote: customerNote.trim(),
      couponCode: appliedCoupon?.code || '',
      discountGhs: couponDiscountGhs,
      items: items.map((it) => ({
        id: it.id,
        name: it.name,
        qty: it.qty,
        priceGhs: it.priceGhs,
        subtitle: it.subtitle || '',
      })),
      totalGhs: grandTotalGhs,
      currency,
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
      `Order Total: GHS ${grandTotalGhs.toLocaleString()}`,
      `Delivery Option: ${deliveryZone}${deliveryFeeGhs > 0 ? ` (~GHS ${deliveryFeeGhs})` : ' (Free Pickup)'}`,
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
            className="w-full max-w-[440px] h-full bg-[#08080A] text-white border-l border-[#D4AF37]/25 flex flex-col"
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  Porshmens Luxury Bag
                </p>
                <h2 className="font-royal text-2xl text-white mt-0.5">
                  Your Selection ({items.reduce((s, x) => s + x.qty, 0)})
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-[#D4AF37] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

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
                  <div
                    key={item.id}
                    className="flex gap-4 pb-4 border-b border-white/10 items-center"
                  >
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
              <div className="p-6 border-t border-white/12 bg-[#050505] space-y-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/50 mb-2">
                    Delivery / Pickup
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {['Kumasi (Same-Day)', 'Accra / Nationwide', 'Atonsu Pickup'].map((zone) => (
                      <button
                        key={zone}
                        onClick={() => setDeliveryZone(zone)}
                        className={`py-2 px-2 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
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
                    placeholder="Your name"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12.5px] text-white"
                  />
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone / MoMo no."
                    className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3 py-2 text-[12.5px] text-white"
                  />
                </div>

                <input
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Delivery area / recipient phone or gift note..."
                  className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none px-3.5 py-2 text-[12.5px] text-white"
                />

                {/* Promo / Coupon Code Bar */}
                <div className="space-y-1.5">
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Promo code (e.g. PORSHMENS5)"
                        className="w-full rounded-xl bg-white/[0.05] border border-white/15 focus:border-[#D4AF37] focus:outline-none pl-8 pr-3 py-2 text-[12px] text-white uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="rounded-xl border border-[#D4AF37]/50 text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505] px-3.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <p className="text-[11px] text-red-300">{couponError}</p>}
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1.5">
                      <span>
                        ✓ <strong>{appliedCoupon.code}</strong> ({appliedCoupon.label}) — -{formatPrice(couponDiscountGhs, currency)}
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

                <div className="flex items-center justify-between pt-1">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                      Order Total {deliveryFeeGhs > 0 ? `(+~GHS ${deliveryFeeGhs} delivery)` : '(Free Pickup)'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {['GHS', 'USD', 'GBP'].map((cur) => (
                        <button
                          key={cur}
                          onClick={() => onCurrencyChange(cur)}
                          className={`text-[11px] font-semibold cursor-pointer ${
                            currency === cur ? 'text-[#F6E2A5] underline' : 'text-white/40'
                          }`}
                        >
                          {cur}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="font-royal text-3xl font-semibold text-gold-gradient">
                    {formatPrice(grandTotalGhs, currency)}
                  </p>
                </div>

                <button
                  onClick={handleCheckoutWhatsApp}
                  disabled={submitting}
                  className="w-full rounded-full bg-gold-gradient text-[#050505] py-3.5 text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(212,175,55,0.28)] cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  {submitting ? 'Saving Order...' : 'Complete Order on WhatsApp →'}
                </button>

                <button
                  onClick={onClear}
                  className="w-full text-[11.5px] font-medium text-white/45 hover:text-white/80 transition-colors cursor-pointer"
                >
                  Clear Bag
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
