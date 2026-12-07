'use client';

import { Truck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatPkr } from '@/lib/format';
import { Order, OrderStatus } from '@/lib/types';

const ORDER_STATUSES: OrderStatus[] = [
  'PENDING_COD_CONFIRM',
  'CONFIRMED',
  'PACKED',
  'DISPATCHED',
  'DELIVERED',
  'CANCELLED',
  'RTO',
];

export function CrmOrdersTab({
  token,
  orders,
  onReload,
}: {
  token: string;
  orders: Order[];
  onReload: () => Promise<void>;
}) {
  const updateOrder = async (
    id: string,
    patch: { orderStatus?: OrderStatus; courierName?: string; trackingNumber?: string },
  ) => {
    await apiFetch(`/orders/crm/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(patch),
    });
    await onReload();
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-serif text-xl font-bold">Orders, COD Verification &amp; Courier Pipeline</h3>
        <p className="text-xs text-stone-500">
          Setting an order to CANCELLED or RTO automatically restocks variant inventory in PostgreSQL.
        </p>
      </div>

      <div className="space-y-3">
        {orders.map((o) => (
          <div
            key={o.id}
            className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-sm">{o.orderNumber}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-xs font-bold">
                  {o.paymentMethod} ({o.paymentStatus})
                </span>
                <span className="text-xs text-stone-500">
                  {new Date(o.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="text-sm font-semibold text-stone-900">
                {o.customerName} · {o.customerPhone} · {o.city}
              </div>
              <div className="text-xs text-stone-500">{o.address}</div>
              <div className="text-xs text-stone-700 pt-1">
                {o.items.map((i) => `${i.productName} (${i.color}/${i.size}) ×${i.qty}`).join(', ')}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="text-right mr-2">
                <div className="text-base font-bold">{formatPkr(o.totalPkr)}</div>
                {o.trackingNumber && (
                  <div className="text-[11px] font-mono text-stone-500">
                    {o.courierName}: {o.trackingNumber}
                  </div>
                )}
              </div>

              <select
                value={o.orderStatus}
                onChange={(e) => updateOrder(o.id, { orderStatus: e.target.value as OrderStatus })}
                className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold bg-white"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  const courierName = prompt('Courier (Trax / TCS / Leopards / PostEx):', o.courierName ?? 'Trax');
                  if (!courierName) return;
                  const trackingNumber = prompt('Tracking / CN Number:', o.trackingNumber ?? `TRX-${Math.floor(100000 + Math.random() * 900000)}`);
                  if (!trackingNumber) return;
                  updateOrder(o.id, {
                    courierName,
                    trackingNumber,
                    orderStatus: 'DISPATCHED',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-[#C48341]"
              >
                <Truck className="w-3.5 h-3.5" /> Dispatch AWB
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
