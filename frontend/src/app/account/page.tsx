'use client';

import Link from 'next/link';
import { LogOut, Package, UserCheck, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatPkr } from '@/lib/format';
import { Order } from '@/lib/types';

interface AccountMe {
  storeCreditPkr: number;
  orders: Order[];
}

export default function AccountPage() {
  const { user, token, login, register, logout, isStaff } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<AccountMe | null>(null);

  useEffect(() => {
    if (token) {
      apiFetch<AccountMe>('/auth/me', { token })
        .then(setProfile)
        .catch(() => {});
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, phone, city });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-sm space-y-6">
          <div className="flex rounded-full bg-stone-100 p-1 text-sm font-semibold">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-full transition ${
                mode === 'login' ? 'bg-[#141413] text-white' : 'text-stone-600'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-full transition ${
                mode === 'register' ? 'bg-[#141413] text-white' : 'text-stone-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <input
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Phone (+92...)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                  <input
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </>
            )}
            <input
              required
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#C48341] text-white font-semibold text-sm transition"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1">
            <div className="font-bold text-stone-800">Demo Accounts:</div>
            <div>Customer VIP: <code>ali.hassan@example.pk</code> / <code>Customer!2026</code></div>
            <div>CRM Admin: <code>admin@thesolevibe.com</code> / <code>SoleVibeAdmin!2026</code></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-stone-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#141413] text-[#D99B52] flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold">{user.name}</h1>
            <p className="text-sm text-stone-500">
              {user.email} · Role: <span className="font-semibold text-stone-800">{user.role}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isStaff && (
            <Link
              href="/crm"
              className="px-4 py-2 rounded-full bg-[#C48341] text-white text-xs font-semibold"
            >
              Open CRM Dashboard
            </Link>
          )}
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stone-300 text-xs font-semibold hover:bg-stone-100"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4">
          <Wallet className="w-8 h-8 text-emerald-600" />
          <div>
            <div className="text-xs uppercase font-bold text-stone-500">Store Credit Wallet</div>
            <div className="text-2xl font-bold">
              {formatPkr(profile?.storeCreditPkr ?? user.storeCreditPkr)}
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex items-center gap-4">
          <Package className="w-8 h-8 text-[#C48341]" />
          <div>
            <div className="text-xs uppercase font-bold text-stone-500">Total Orders</div>
            <div className="text-2xl font-bold">{profile?.orders.length ?? 0}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-serif text-xl font-bold mb-4">Order History</h2>
        {!profile || profile.orders.length === 0 ? (
          <p className="text-sm text-stone-500">No orders placed yet.</p>
        ) : (
          <div className="space-y-3">
            {profile.orders.map((o) => (
              <div
                key={o.id}
                className="p-4 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-4 text-sm"
              >
                <div>
                  <div className="font-mono font-bold">{o.orderNumber}</div>
                  <div className="text-xs text-stone-500">
                    {new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s) ·{' '}
                    {o.paymentMethod}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full bg-stone-100 text-xs font-bold">
                    {o.orderStatus}
                  </span>
                  <span className="font-bold">{formatPkr(o.totalPkr)}</span>
                  <Link
                    href={`/track?order=${o.orderNumber}&phone=${encodeURIComponent(o.customerPhone)}`}
                    className="text-xs font-semibold text-[#C48341] hover:underline"
                  >
                    Track / RMA
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
