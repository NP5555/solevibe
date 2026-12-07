'use client';

import Link from 'next/link';
import { CheckCircle2, CreditCard, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { formatPkr } from '@/lib/format';
import { Order, PaymentMethod } from '@/lib/types';

const PK_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
];

export default function CheckoutPage() {
  const { items, subtotalPkr, clearCart } = useCart();
  const { user, token } = useAuth();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPkr: number } | null>(
    null,
  );
  const [couponMsg, setCouponMsg] = useState('');
  const [useStoreCredit, setUseStoreCredit] = useState(false);

  const [settings, setSettings] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    apiFetch<Record<string, string>>('/policies/settings/public')
      .then(setSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name);
      setCustomerEmail((v) => v || user.email);
      setCustomerPhone((v) => v || user.phone || '');
      setCity((v) => user.city || v);
      setAddress((v) => v || user.address || '');
    }
  }, [user]);

  const freeThreshold = Number(settings.free_shipping_threshold_pkr ?? 3500);
  const stdShipping = Number(settings.standard_shipping_fee_pkr ?? 200);
  const codFeeCfg = Number(settings.cod_handling_fee_pkr ?? 100);

  const discountPkr = appliedCoupon?.discountPkr ?? 0;
  const discountedSub = Math.max(0, subtotalPkr - discountPkr);
  const shippingFeePkr = discountedSub >= freeThreshold || items.length === 0 ? 0 : stdShipping;
  const codFeePkr = paymentMethod === 'COD' && items.length > 0 ? codFeeCfg : 0;
  const creditApplied =
    useStoreCredit && user ? Math.min(user.storeCreditPkr, discountedSub + shippingFeePkr + codFeePkr) : 0;
  const grandTotal = Math.max(0, discountedSub + shippingFeePkr + codFeePkr - creditApplied);

  const handleApplyCoupon = async () => {
    setCouponMsg('');
    try {
      const res = await apiFetch<{ code: string; discountPkr: number; description?: string }>(
        '/policies/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({ code: couponInput, subtotalPkr }),
        },
      );
      setAppliedCoupon({ code: res.code, discountPkr: res.discountPkr });
      setCouponMsg(`Applied ${res.code}: -${formatPkr(res.discountPkr)}`);
    } catch (e) {
      setAppliedCoupon(null);
      setCouponMsg(e instanceof Error ? e.message : 'Invalid coupon');
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await apiFetch<Order>('/orders/checkout', {
        method: 'POST',
        token,
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          city,
          address,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          useStoreCredit,
          notes,
          items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
        }),
      });
      setCreatedOrder(order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 text-center shadow-lg">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-bold text-stone-900">Order Confirmed!</h1>
          <p className="text-stone-600 mt-2">
            Thank you, <strong>{createdOrder.customerName}</strong>. Your order number is:
          </p>
          <div className="mt-4 inline-block px-6 py-3 rounded-2xl bg-stone-100 font-mono text-2xl font-bold text-[#141413]">
            {createdOrder.orderNumber}
          </div>
          <div className="mt-6 text-left bg-stone-50 rounded-2xl p-5 text-sm space-y-2 border border-stone-200">
            <div className="flex justify-between">
              <span className="text-stone-500">Status</span>
              <span className="font-semibold">{createdOrder.orderStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Payment Method</span>
              <span className="font-semibold">{createdOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Parcel Inspection</span>
              <span className="font-semibold text-emerald-700">Allow-to-Open Enabled</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-base">
              <span>Total Payable</span>
              <span>{formatPkr(createdOrder.totalPkr)}</span>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/track?order=${createdOrder.orderNumber}&phone=${encodeURIComponent(createdOrder.customerPhone)}`}
              className="px-6 py-3 rounded-full bg-[#141413] text-white text-sm font-semibold hover:bg-[#C48341] transition"
            >
              Track Order Status
            </Link>
            <Link
              href="/shop"
              className="px-6 py-3 rounded-full border border-stone-300 text-sm font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold mb-8">Express Checkout</h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
          <p className="text-stone-600 mb-4">Your shopping bag is currently empty.</p>
          <Link
            href="/shop"
            className="inline-block px-6 py-3 rounded-full bg-[#141413] text-white font-semibold text-sm"
          >
            Browse Footwear
          </Link>
        </div>
      ) : (
        <form onSubmit={handleCheckout} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C48341]" /> Delivery Details (Pakistan)
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Full Name</label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    WhatsApp / Mobile Number
                  </label>
                  <input
                    required
                    placeholder="+923001234567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    {PK_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Complete Street Address &amp; Landmark
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat #, Street, Sector / Block"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Delivery Instructions (Optional)
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Call before arrival, office hours, etc."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#C48341]" /> Payment Method
              </h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { id: 'COD' as const, title: 'Cash on Delivery', sub: 'Allow-to-Open (+Rs. 100)' },
                  { id: 'BACS' as const, title: 'Bank Transfer / IBFT', sub: 'Zero COD fee' },
                  { id: 'CARD_ONLINE' as const, title: 'Online Card / Wallet', sub: 'Instant Confirm' },
                ].map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-4 rounded-xl border text-left transition ${
                      paymentMethod === pm.id
                        ? 'border-[#C48341] bg-amber-50/70 ring-1 ring-[#C48341]'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="font-bold text-sm">{pm.title}</div>
                    <div className="text-xs text-stone-500 mt-1">{pm.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 h-fit space-y-5">
            <h2 className="font-serif text-xl font-bold">Order Summary</h2>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.variantId} className="flex justify-between text-sm gap-2">
                  <div>
                    <div className="font-medium text-stone-900 line-clamp-1">{item.name}</div>
                    <div className="text-xs text-stone-500">
                      {item.color} · EU {item.size} × {item.qty}
                    </div>
                  </div>
                  <div className="font-semibold shrink-0">
                    {formatPkr(item.pricePkr * item.qty)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (try VIBE10)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
              {couponMsg && <p className="text-xs text-stone-600">{couponMsg}</p>}
            </div>

            {user && user.storeCreditPkr > 0 && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs cursor-pointer">
                <span>
                  Use Store Credit (<strong>{formatPkr(user.storeCreditPkr)}</strong> available)
                </span>
                <input
                  type="checkbox"
                  checked={useStoreCredit}
                  onChange={(e) => setUseStoreCredit(e.target.checked)}
                />
              </label>
            )}

            <div className="space-y-2 text-sm pt-3 border-t border-stone-200">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatPkr(subtotalPkr)}</span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>{shippingFeePkr === 0 ? 'FREE' : formatPkr(shippingFeePkr)}</span>
              </div>
              {codFeePkr > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>COD Handling Fee</span>
                  <span>{formatPkr(codFeePkr)}</span>
                </div>
              )}
              {creditApplied > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Store Credit</span>
                  <span>-{formatPkr(creditApplied)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatPkr(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#141413] hover:bg-[#C48341] disabled:bg-stone-400 text-white font-semibold transition"
            >
              {submitting ? 'Placing Order...' : `Place Order · ${formatPkr(grandTotal)}`}
            </button>

            <p className="text-[11px] text-stone-500 flex items-center gap-1.5 justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              7-Day Return &amp; Size Exchange Guarantee
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
