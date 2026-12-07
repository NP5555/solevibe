'use client';

import { AlertTriangle, Banknote, ClipboardList, PackageCheck, RefreshCw, Users } from 'lucide-react';
import { formatPkr } from '@/lib/format';

export interface OverviewPayload {
  kpis: {
    totalRevenuePkr: number;
    grossMarginPkr: number;
    totalOrders: number;
    pendingCodCount: number;
    openRmas: number;
    openTickets: number;
    customersCount: number;
    productsCount: number;
    lowStockCount: number;
    rtoRatePct: number;
  };
  lowStockVariants: Array<{
    id: string;
    sku: string;
    productName: string;
    color: string;
    size: string;
    stockQty: number;
    lowStockThreshold: number;
  }>;
  recentAuditLogs: Array<{
    id: string;
    actorEmail?: string | null;
    action: string;
    entityType: string;
    entityId: string;
    createdAt: string;
  }>;
}

export function CrmOverviewTab({
  data,
  onQuickRestock,
}: {
  data: OverviewPayload | null;
  onQuickRestock: (variantId: string, nextQty: number) => Promise<void>;
}) {
  if (!data) return <div className="p-8 text-stone-500">Loading analytics...</div>;
  const { kpis } = data;

  const cards = [
    { label: 'Active Revenue', value: formatPkr(kpis.totalRevenuePkr), sub: `Margin: ${formatPkr(kpis.grossMarginPkr)}`, icon: Banknote },
    { label: 'Pending COD Confirm', value: kpis.pendingCodCount, sub: `${kpis.totalOrders} total orders · ${kpis.rtoRatePct}% RTO`, icon: PackageCheck },
    { label: 'Open RMAs / Tickets', value: `${kpis.openRmas} / ${kpis.openTickets}`, sub: '7-day exchanges & desk', icon: RefreshCw },
    { label: 'Catalog & Customers', value: `${kpis.productsCount} / ${kpis.customersCount}`, sub: `${kpis.lowStockCount} low-stock SKUs`, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-stone-200 p-5">
              <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase tracking-wider">
                <span>{c.label}</span>
                <Icon className="w-4 h-4 text-[#C48341]" />
              </div>
              <div className="text-2xl font-bold text-stone-900 mt-2">{c.value}</div>
              <div className="text-xs text-stone-500 mt-1">{c.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" /> Low-Stock Variant Alerts
            </h3>
            <span className="text-xs text-stone-500">{data.lowStockVariants.length} variants</span>
          </div>
          <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
            {data.lowStockVariants.map((v) => (
              <div key={v.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-stone-900 line-clamp-1">{v.productName}</div>
                  <div className="text-stone-500 font-mono">
                    {v.sku} · {v.color} · EU {v.size}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                    {v.stockQty} left
                  </span>
                  <button
                    onClick={() => onQuickRestock(v.id, v.stockQty + 10)}
                    className="px-2.5 py-1 rounded-lg bg-stone-900 text-white font-semibold hover:bg-[#C48341]"
                  >
                    +10
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-serif text-lg font-bold flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#C48341]" /> Immutable CRM Audit Stream
          </h3>
          <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
            {data.recentAuditLogs.map((log) => (
              <div key={log.id} className="py-2.5 text-xs flex justify-between gap-3">
                <div>
                  <span className="font-mono font-bold text-stone-900">{log.action}</span>
                  <div className="text-stone-500">
                    {log.entityType} ({log.entityId.slice(0, 10)}) · {log.actorEmail ?? 'Guest'}
                  </div>
                </div>
                <div className="text-stone-400 shrink-0">
                  {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
