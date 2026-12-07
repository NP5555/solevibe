'use client';

import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatPkr } from '@/lib/format';
import { CrmUser, CustomerSegment, UserRole } from '@/lib/types';

export function CrmUsersTab({
  token,
  users,
  onReload,
}: {
  token: string;
  users: CrmUser[];
  onReload: () => Promise<void>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('SUPPORT');

  const updateUser = async (
    id: string,
    patch: { role?: UserRole; segment?: CustomerSegment; storeCreditPkr?: number; notes?: string },
  ) => {
    await apiFetch(`/users/crm/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(patch),
    });
    await onReload();
  };

  const createStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/users/crm', {
      method: 'POST',
      token,
      body: JSON.stringify({ name, email, password, role }),
    });
    setShowAdd(false);
    setName('');
    setEmail('');
    setPassword('');
    await onReload();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-bold">Users, RBAC Roles &amp; Customer 360 CRM</h3>
          <p className="text-xs text-stone-500">
            Manage staff permissions, VIP/RTO segments, store credit wallets, and CRM notes.
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#C48341]"
        >
          <UserPlus className="w-4 h-4" /> Add Staff / User
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={createStaff}
          className="bg-white rounded-2xl border border-stone-200 p-4 grid sm:grid-cols-5 gap-3 text-sm"
        >
          <input
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            required
            type="password"
            placeholder="Temp Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
          >
            {(['ADMIN', 'MANAGER', 'SUPPORT', 'WAREHOUSE', 'CUSTOMER'] as UserRole[]).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-xl bg-[#C48341] text-white font-semibold">
            Create User
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-stone-100 text-stone-600 uppercase">
            <tr>
              <th className="py-3 px-4">User / Customer</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Segment</th>
              <th className="py-3 px-4">Orders / LTV</th>
              <th className="py-3 px-4">Store Credit</th>
              <th className="py-3 px-4">CRM Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-stone-50">
                <td className="py-3 px-4">
                  <div className="font-bold text-stone-900">{u.name}</div>
                  <div className="text-stone-500">
                    {u.email} {u.phone ? `· ${u.phone}` : ''} {u.city ? `· ${u.city}` : ''}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={u.role}
                    onChange={(e) => updateUser(u.id, { role: e.target.value as UserRole })}
                    className="px-2 py-1 rounded-lg border border-stone-300 bg-white font-semibold"
                  >
                    {(['ADMIN', 'MANAGER', 'SUPPORT', 'WAREHOUSE', 'CUSTOMER'] as UserRole[]).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <select
                    value={u.segment}
                    onChange={(e) => updateUser(u.id, { segment: e.target.value as CustomerSegment })}
                    className="px-2 py-1 rounded-lg border border-stone-300 bg-white font-semibold"
                  >
                    {(['REGULAR', 'VIP', 'WHOLESALE', 'FLAGGED_RTO'] as CustomerSegment[]).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3 px-4">
                  <div className="font-bold">{formatPkr(u.lifetimeValuePkr)}</div>
                  <div className="text-stone-500">
                    {u._count.orders} orders · {u._count.rmaRequests} RMAs
                  </div>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => {
                      const next = prompt('Set Store Credit (PKR):', String(u.storeCreditPkr));
                      if (next !== null && !Number.isNaN(Number(next))) {
                        updateUser(u.id, { storeCreditPkr: Number(next) });
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold"
                  >
                    {formatPkr(u.storeCreditPkr)}
                  </button>
                </td>
                <td className="py-3 px-4 max-w-[200px]">
                  <button
                    onClick={() => {
                      const next = prompt('Update CRM Note:', u.notes ?? '');
                      if (next !== null) updateUser(u.id, { notes: next });
                    }}
                    className="text-left text-stone-600 hover:text-stone-900 truncate block w-full"
                  >
                    {u.notes || '+ Add note'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
