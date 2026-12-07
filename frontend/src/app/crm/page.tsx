'use client';

import {
  FileText,
  LayoutDashboard,
  Lock,
  Package,
  RefreshCw,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import {
  Category,
  Coupon,
  CrmUser,
  Order,
  Policy,
  Product,
  RmaRequest,
  StoreSetting,
  SupportTicket,
} from '@/lib/types';
import { CrmOverviewTab, OverviewPayload } from '@/components/crm/CrmOverviewTab';
import { CrmProductsTab } from '@/components/crm/CrmProductsTab';
import { CrmOrdersTab } from '@/components/crm/CrmOrdersTab';
import { CrmUsersTab } from '@/components/crm/CrmUsersTab';
import { CrmPoliciesTab } from '@/components/crm/CrmPoliciesTab';
import { CrmRmaTicketsTab } from '@/components/crm/CrmRmaTicketsTab';

type TabId = 'overview' | 'products' | 'orders' | 'users' | 'policies' | 'rma';

export default function CrmPage() {
  const { user, token, isStaff, login } = useAuth();
  const [tab, setTab] = useState<TabId>('overview');

  const [email, setEmail] = useState('admin@thesolevibe.com');
  const [password, setPassword] = useState('SoleVibeAdmin!2026');
  const [authError, setAuthError] = useState('');

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<CrmUser[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [settings, setSettings] = useState<StoreSetting[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [rmas, setRmas] = useState<RmaRequest[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const loadCrmData = useCallback(async () => {
    if (!token || !isStaff) return;
    const [ov, prods, cats, ords, usrs, pols, sets, coups, rmaList, tix] = await Promise.all([
      apiFetch<OverviewPayload>('/analytics/crm/overview', { token }),
      apiFetch<Product[]>('/catalog/products?includeInactive=true', { token }),
      apiFetch<Category[]>('/catalog/categories?includeInactive=true', { token }),
      apiFetch<Order[]>('/orders/crm', { token }),
      apiFetch<CrmUser[]>('/users/crm', { token }),
      apiFetch<Policy[]>('/policies/crm/all', { token }),
      apiFetch<StoreSetting[]>('/policies/settings/crm', { token }).catch(() => []),
      apiFetch<Coupon[]>('/policies/coupons/all', { token }).catch(() => []),
      apiFetch<RmaRequest[]>('/rma/crm', { token }),
      apiFetch<SupportTicket[]>('/policies/tickets/crm', { token }),
    ]);
    setOverview(ov);
    setProducts(prods);
    setCategories(cats);
    setOrders(ords);
    setUsers(usrs);
    setPolicies(pols);
    setSettings(sets);
    setCoupons(coups);
    setRmas(rmaList);
    setTickets(tix);
  }, [token, isStaff]);

  useEffect(() => {
    loadCrmData().catch(() => {});
  }, [loadCrmData]);

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await login(email, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  if (!user || !isStaff || !token) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#141413] text-[#D99B52] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold">SoleVibe CRM Portal</h1>
              <p className="text-xs text-stone-500">Staff access required (Admin / Manager / Support)</p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleStaffLogin} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#C48341] text-white font-semibold text-sm transition"
            >
              Sign In to CRM Control Center
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview & Audit', icon: LayoutDashboard },
    { id: 'products', label: 'Products & Variants', icon: Package },
    { id: 'orders', label: 'Orders & COD', icon: ShoppingCart },
    { id: 'users', label: 'Users & RBAC', icon: Users },
    { id: 'policies', label: 'Policies, Settings & Coupons', icon: FileText },
    { id: 'rma', label: '7-Day RMA & Tickets', icon: RefreshCw },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C48341]">
            Unified Commerce Control Center
          </p>
          <h1 className="font-serif text-3xl font-bold">SoleVibe CRM</h1>
        </div>
        <div className="text-xs text-stone-600 bg-white px-4 py-2 rounded-full border border-stone-200">
          Signed in as <strong>{user.name}</strong> ({user.role})
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-[#141413] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-stone-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'overview' && (
        <CrmOverviewTab
          data={overview}
          onQuickRestock={async (variantId, nextQty) => {
            await apiFetch(`/catalog/variants/${variantId}`, {
              method: 'PATCH',
              token,
              body: JSON.stringify({ stockQty: nextQty }),
            });
            await loadCrmData();
          }}
        />
      )}
      {tab === 'products' && (
        <CrmProductsTab
          token={token}
          products={products}
          categories={categories}
          onReload={loadCrmData}
        />
      )}
      {tab === 'orders' && (
        <CrmOrdersTab token={token} orders={orders} onReload={loadCrmData} />
      )}
      {tab === 'users' && (
        <CrmUsersTab token={token} users={users} onReload={loadCrmData} />
      )}
      {tab === 'policies' && (
        <CrmPoliciesTab
          token={token}
          policies={policies}
          settings={settings}
          coupons={coupons}
          onReload={loadCrmData}
        />
      )}
      {tab === 'rma' && (
        <CrmRmaTicketsTab token={token} rmas={rmas} tickets={tickets} onReload={loadCrmData} />
      )}
    </div>
  );
}
