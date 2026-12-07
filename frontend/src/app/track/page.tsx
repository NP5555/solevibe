'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PackageSearch, RefreshCw, Truck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatPkr } from '@/lib/format';
import { Order, RmaReason, RmaRequest, RmaType } from '@/lib/types';

function TrackContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') ?? 'SV-20261201-1001');
  const [phone, setPhone] = useState(searchParams.get('phone') ?? '+923331234567');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // RMA form
  const [requestType, setRequestType] = useState<RmaType>('EXCHANGE');
  const [reason, setReason] = useState<RmaReason>('SIZE_FIT');
  const [requestedSize, setRequestedSize] = useState('43');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [bankDetails, setBankDetails] = useState('');
  const [rmaResult, setRmaResult] = useState<RmaRequest | null>(null);
  const [rmaError, setRmaError] = useState('');

  const lookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<Order>(
        `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`,
      );
      setOrder(res);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('order') && searchParams.get('phone')) {
      lookup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitRma = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setRmaError('');
    try {
      const created = await apiFetch<RmaRequest>('/rma', {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: order.orderNumber,
          customerPhone: order.customerPhone,
          requestType,
          reason,
          requestedSize: requestType === 'EXCHANGE' ? requestedSize : undefined,
          refundMethod: requestType === 'RETURN_REFUND' ? 'bank_transfer' : 'store_credit',
          bankDetails: bankDetails || undefined,
          evidenceNote,
        }),
      });
      setRmaResult(created);
      lookup();
    } catch (err) {
      setRmaError(err instanceof Error ? err.message : 'Failed to submit RMA');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C48341]">
          Self-Service Order &amp; RMA Desk
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
          Track Your Order &amp; 7-Day Returns
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Demo seeded order: <span className="font-mono font-semibold">SV-20261201-1001</span> ·
          Phone: <span className="font-mono font-semibold">+923331234567</span>
        </p>
      </div>

      <form
        onSubmit={lookup}
        className="bg-white rounded-2xl border border-stone-200 p-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (e.g. SV-20261201-1001)"
          className="flex-1 px-4 py-3 rounded-xl border border-stone-300 text-sm font-mono"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (+923331234567)"
          className="flex-1 px-4 py-3 rounded-xl border border-stone-300 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-[#141413] hover:bg-[#C48341] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
        >
          <PackageSearch className="w-4 h-4" />
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {order && (
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-stone-500 uppercase font-bold">Order Number</div>
                <div className="font-mono text-xl font-bold">{order.orderNumber}</div>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                {order.orderStatus}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-sm space-y-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <Truck className="w-4 h-4 text-[#C48341]" />
                {order.courierName ? `${order.courierName} · ${order.trackingNumber}` : 'Awaiting Courier Dispatch'}
              </div>
              <div className="text-xs text-stone-600">
                Ship to: {order.customerName}, {order.address}, {order.city}
              </div>
              <div className="text-xs text-emerald-700 font-semibold">
                Allow-to-Open before COD payment: {order.allowToOpen ? 'Authorized' : 'No'}
              </div>
            </div>

            <div className="space-y-2 border-t border-stone-200 pt-4 text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.productName} ({item.color}, EU {item.size}) × {item.qty}
                  </span>
                  <span className="font-semibold">{formatPkr(item.unitPricePkr * item.qty)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-base pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatPkr(order.totalPkr)}</span>
              </div>
            </div>

            {order.rmaRequests && order.rmaRequests.length > 0 && (
              <div className="pt-4 border-t border-stone-200 space-y-2">
                <div className="text-xs font-bold uppercase text-stone-500">Existing RMA Requests</div>
                {order.rmaRequests.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-stone-100 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-mono font-bold">{r.rmaNumber}</span> · {r.requestType} ({r.reason})
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-stone-300 font-semibold">
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={submitRma}
            className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 h-fit"
          >
            <h2 className="font-serif text-xl font-bold flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-[#C48341]" /> Request 7-Day Return / Exchange
            </h2>

            {rmaResult && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                Submitted {rmaResult.rmaNumber}! Return shipping covered by:{' '}
                <strong className="uppercase">{rmaResult.returnShippingPaidBy}</strong>.
              </div>
            )}
            {rmaError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                {rmaError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Request Type</label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as RmaType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="EXCHANGE">Size / Color Exchange</option>
                  <option value="RETURN_REFUND">Return &amp; Refund</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Reason</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as RmaReason)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  <option value="SIZE_FIT">Size didn&apos;t fit</option>
                  <option value="DEFECTIVE">Damaged / Defective</option>
                  <option value="WRONG_ITEM">Wrong item received</option>
                  <option value="CHANGED_MIND">Changed mind</option>
                </select>
              </div>
            </div>

            {requestType === 'EXCHANGE' ? (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Requested Replacement EU Size
                </label>
                <select
                  value={requestedSize}
                  onChange={(e) => setRequestedSize(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  {['39', '40', '41', '42', '43', '44'].map((s) => (
                    <option key={s} value={s}>
                      EU {s}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Bank / JazzCash / Easypaisa Account for COD Refund
                </label>
                <input
                  value={bankDetails}
                  onChange={(e) => setBankDetails(e.target.value)}
                  placeholder="Account Title, Bank/Wallet & IBAN"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Condition / Notes (shoes must be unworn in original box)
              </label>
              <textarea
                rows={3}
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                placeholder="Describe fit issue or defect details..."
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#C48341] text-white text-sm font-semibold transition"
            >
              Submit Return / Exchange Request
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="max-w-5xl mx-auto p-10 text-stone-500">Loading...</div>}>
      <TrackContent />
    </Suspense>
  );
}
