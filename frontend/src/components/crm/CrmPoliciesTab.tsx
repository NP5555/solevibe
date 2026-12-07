'use client';

import { FileText, History, Plus, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Coupon, Policy, StoreSetting } from '@/lib/types';

export function CrmPoliciesTab({
  token,
  policies,
  settings,
  coupons,
  onReload,
}: {
  token: string;
  policies: Policy[];
  settings: StoreSetting[];
  coupons: Coupon[];
  onReload: () => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState(policies[0]?.id ?? '');
  const activePolicy = policies.find((p) => p.id === selectedId) ?? policies[0];

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  // Coupon form
  const [code, setCode] = useState('');
  const [value, setValue] = useState(15);
  const [discountType, setDiscountType] = useState<'PERCENT' | 'FIXED'>('PERCENT');

  useEffect(() => {
    if (activePolicy) {
      setSelectedId(activePolicy.id);
      setTitle(activePolicy.title);
      setSummary(activePolicy.summary);
      setContentMarkdown(activePolicy.contentMarkdown);
      setChangeNote('');
    }
  }, [activePolicy?.id, policies.length]);

  const savePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePolicy) return;
    await apiFetch(`/policies/crm/${activePolicy.id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({
        title,
        summary,
        contentMarkdown,
        changeNote: changeNote || 'Updated in CRM Policy Engine',
      }),
    });
    setSavedMsg(`Published v${activePolicy.version + 1} live to storefront!`);
    await onReload();
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const saveSetting = async (key: string, nextValue: string) => {
    await apiFetch(`/policies/settings/${key}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ value: nextValue }),
    });
    await onReload();
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/policies/coupons', {
      method: 'POST',
      token,
      body: JSON.stringify({ code, discountType, value: Number(value), minOrderPkr: 1500 }),
    });
    setCode('');
    await onReload();
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Policy Versioned Editor */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2 h-fit">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500 px-2">
            Dynamic Policies &amp; CMS
          </div>
          {policies.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedId(p.id);
                setTitle(p.title);
                setSummary(p.summary);
                setContentMarkdown(p.contentMarkdown);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                activePolicy?.id === p.id
                  ? 'bg-[#141413] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              <span className="truncate">{p.title}</span>
              <span className="font-mono opacity-75 ml-2">v{p.version}</span>
            </button>
          ))}
        </div>

        {activePolicy && (
          <form
            onSubmit={savePolicy}
            className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#C48341]" /> Edit Policy ({activePolicy.slug})
              </h3>
              <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-stone-100">
                Current: v{activePolicy.version}
              </span>
            </div>

            {savedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {savedMsg}
              </div>
            )}

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Policy Title"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold"
            />
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Summary"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <textarea
              rows={10}
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-mono"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={changeNote}
                onChange={(e) => setChangeNote(e.target.value)}
                placeholder="Revision change note (audit log)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#C48341] text-white text-xs font-semibold hover:bg-[#141413] transition"
              >
                <Save className="w-4 h-4" /> Publish New Version
              </button>
            </div>

            {activePolicy.revisions && activePolicy.revisions.length > 0 && (
              <div className="pt-4 border-t border-stone-200 space-y-1.5">
                <div className="text-xs font-bold uppercase text-stone-500 flex items-center gap-1">
                  <History className="w-3.5 h-3.5" /> Revision History
                </div>
                {activePolicy.revisions.map((rev) => (
                  <div key={rev.id} className="text-xs text-stone-600 flex justify-between">
                    <span>
                      <strong className="font-mono">v{rev.version}</strong> — {rev.changeNote}
                    </span>
                    <span className="text-stone-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </form>
        )}
      </div>

      {/* Store Operational Rules & Coupons */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3">
          <h3 className="font-serif text-lg font-bold">Store Rules &amp; Operational Settings</h3>
          <div className="divide-y divide-stone-100">
            {settings.map((s) => (
              <div key={s.key} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-stone-900">{s.label}</div>
                  <div className="text-stone-500">{s.description}</div>
                </div>
                <button
                  onClick={() => {
                    const next = prompt(`Update "${s.label}":`, s.value);
                    if (next !== null && next !== s.value) saveSetting(s.key, next);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-900 hover:text-white font-mono font-bold shrink-0"
                >
                  {s.value}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
          <h3 className="font-serif text-lg font-bold">Promotional Coupons</h3>
          <form onSubmit={createCoupon} className="flex gap-2 text-xs">
            <input
              required
              placeholder="CODE (e.g. EID20)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-stone-300 font-mono uppercase"
            />
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as 'PERCENT' | 'FIXED')}
              className="px-2 py-2 rounded-xl border border-stone-300 bg-white"
            >
              <option value="PERCENT">%</option>
              <option value="FIXED">PKR</option>
            </select>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="w-20 px-3 py-2 rounded-xl border border-stone-300"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-[#141413] text-white font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-stone-100 text-xs">
            {coupons.map((cp) => (
              <div key={cp.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-stone-900">{cp.code}</span> ·{' '}
                  {cp.discountType === 'PERCENT' ? `${cp.value}% off` : `Rs. ${cp.value} off`} ·
                  Used {cp.usedCount}/{cp.maxUses}
                </div>
                <button
                  onClick={async () => {
                    await apiFetch(`/policies/coupons/${cp.id}`, {
                      method: 'PATCH',
                      token,
                      body: JSON.stringify({ isActive: !cp.isActive }),
                    });
                    await onReload();
                  }}
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    cp.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {cp.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
