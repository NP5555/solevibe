'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FileCheck2, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { renderPolicyMarkdown } from '@/lib/format';
import { Policy } from '@/lib/types';

export default function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const [allPolicies, setAllPolicies] = useState<Policy[]>([]);
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);

  // Support ticket form
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<Policy[]>('/policies'),
      apiFetch<Policy>(`/policies/${slug}`),
    ])
      .then(([list, current]) => {
        setAllPolicies(list);
        setPolicy(current);
      })
      .catch(() => setPolicy(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const sendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/policies/tickets', {
      method: 'POST',
      body: JSON.stringify({
        customerName: name,
        contact,
        subject,
        message,
        channel: 'WEB',
      }),
    });
    setTicketSent(true);
    setName('');
    setContact('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-4 gap-8">
      <aside className="space-y-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-500 px-3 py-1">
            Store Policies &amp; Info
          </div>
          {allPolicies.map((p) => (
            <Link
              key={p.id}
              href={`/policies/${p.slug}`}
              className={`block px-3 py-2 rounded-xl text-sm font-medium transition ${
                p.slug === slug
                  ? 'bg-[#141413] text-white'
                  : 'text-stone-700 hover:bg-stone-100'
              }`}
            >
              {p.title}
            </Link>
          ))}
        </div>

        <form
          onSubmit={sendTicket}
          className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3"
        >
          <div className="font-serif text-lg font-bold">Need Help?</div>
          {ticketSent && (
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold">
              Ticket logged in SoleVibe CRM! Support will reply shortly.
            </div>
          )}
          <input
            required
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
          />
          <input
            required
            placeholder="WhatsApp or Email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
          />
          <input
            required
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
          />
          <textarea
            required
            rows={3}
            placeholder="How can we help?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-full bg-[#141413] hover:bg-[#C48341] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" /> Send to CRM Desk
          </button>
        </form>
      </aside>

      <div className="lg:col-span-3">
        {loading ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-stone-500">
            Loading policy...
          </div>
        ) : !policy ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10">Policy not found.</div>
        ) : (
          <article className="bg-white rounded-3xl border border-stone-200 p-8 sm:p-10 space-y-6">
            <div className="border-b border-stone-200 pb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-xs font-semibold text-stone-700 mb-3">
                <FileCheck2 className="w-3.5 h-3.5 text-[#C48341]" />
                Version v{policy.version} · Effective{' '}
                {new Date(policy.effectiveDate).toLocaleDateString('en-PK')}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
                {policy.title}
              </h1>
              <p className="text-stone-600 mt-2">{policy.summary}</p>
            </div>

            <div
              className="space-y-2 text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: renderPolicyMarkdown(policy.contentMarkdown) }}
            />
          </article>
        )}
      </div>
    </div>
  );
}
