'use client';

import { apiFetch } from '@/lib/api';
import { RmaRequest, RmaStatus, SupportTicket } from '@/lib/types';

const RMA_STATUSES: RmaStatus[] = [
  'SUBMITTED',
  'APPROVED',
  'IN_TRANSIT',
  'INSPECTED',
  'COMPLETED',
  'REJECTED',
];

export function CrmRmaTicketsTab({
  token,
  rmas,
  tickets,
  onReload,
}: {
  token: string;
  rmas: RmaRequest[];
  tickets: SupportTicket[];
  onReload: () => Promise<void>;
}) {
  const updateRma = async (id: string, status: RmaStatus, issueStoreCredit = false) => {
    await apiFetch(`/rma/crm/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status, issueStoreCredit }),
    });
    await onReload();
  };

  const resolveTicket = async (id: string) => {
    const resolution = prompt('Resolution note for customer:');
    if (!resolution) return;
    await apiFetch(`/policies/tickets/crm/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status: 'RESOLVED', resolution }),
    });
    await onReload();
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-3">
        <h3 className="font-serif text-xl font-bold">7-Day Return &amp; Exchange Requests (RMA)</h3>
        {rmas.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-sm">{r.rmaNumber}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                {r.status}
              </span>
            </div>
            <div className="text-stone-700">
              <strong>{r.requestType}</strong> ({r.reason}) · Order{' '}
              <span className="font-mono">{r.order?.orderNumber}</span> · Return shipping paid by:{' '}
              <strong className="uppercase">{r.returnShippingPaidBy}</strong>
            </div>
            {r.requestedSize && (
              <div className="text-stone-600">Requested replacement: EU {r.requestedSize}</div>
            )}
            {r.evidenceNote && <div className="text-stone-500 italic">&ldquo;{r.evidenceNote}&rdquo;</div>}
            <div className="flex flex-wrap gap-2 pt-2">
              <select
                value={r.status}
                onChange={(e) => updateRma(r.id, e.target.value as RmaStatus)}
                className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold"
              >
                {RMA_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {r.status !== 'COMPLETED' && (
                <button
                  onClick={() => updateRma(r.id, 'COMPLETED', true)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold"
                >
                  Complete &amp; Issue Store Credit
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="font-serif text-xl font-bold">Omnichannel Support Desk</h3>
        {tickets.map((t) => (
          <div key={t.id} className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-900 text-sm">{t.subject}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  t.status === 'RESOLVED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {t.status}
              </span>
            </div>
            <div className="text-stone-600">
              {t.customerName} ({t.contact}) via {t.channel}
            </div>
            <p className="text-stone-700">{t.message}</p>
            {t.resolution && (
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800">
                Resolution: {t.resolution}
              </div>
            )}
            {t.status !== 'RESOLVED' && (
              <button
                onClick={() => resolveTicket(t.id)}
                className="px-3 py-1.5 rounded-lg bg-stone-900 text-white font-semibold"
              >
                Resolve Ticket
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
