'use client';

import { Ruler, X } from 'lucide-react';

const SIZE_ROWS = [
  { eu: '39', uk: '5.5', us: '6.5', cm: '24.6 cm' },
  { eu: '40', uk: '6.5', us: '7.5', cm: '25.4 cm' },
  { eu: '41', uk: '7.5', us: '8.5', cm: '26.2 cm' },
  { eu: '42', uk: '8.0', us: '9.0', cm: '26.8 cm' },
  { eu: '43', uk: '9.0', us: '10.0', cm: '27.6 cm' },
  { eu: '44', uk: '10.0', us: '11.0', cm: '28.4 cm' },
];

export function SizeGuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#C48341]" />
            <h3 className="font-serif text-xl font-bold">SoleVibe Men&apos;s Size Guide</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-stone-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-stone-600 mb-4">
          Measure from heel to longest toe against a wall in centimeters. If between sizes or
          preferring thicker dress socks, size up.
        </p>

        <table className="w-full text-sm border border-stone-200 rounded-xl overflow-hidden">
          <thead className="bg-stone-100 text-stone-700 font-semibold">
            <tr>
              <th className="py-2.5 px-3 text-left">EU</th>
              <th className="py-2.5 px-3 text-left">UK</th>
              <th className="py-2.5 px-3 text-left">US</th>
              <th className="py-2.5 px-3 text-left">Foot Length</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {SIZE_ROWS.map((r) => (
              <tr key={r.eu} className="hover:bg-stone-50">
                <td className="py-2 px-3 font-bold">{r.eu}</td>
                <td className="py-2 px-3">{r.uk}</td>
                <td className="py-2 px-3">{r.us}</td>
                <td className="py-2 px-3 text-stone-600">{r.cm}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>7-Day Fit Guarantee:</strong> Try indoors on a clean carpet/floor first. Size
          exchanges can be requested online within 7 days of delivery.
        </div>
      </div>
    </div>
  );
}
