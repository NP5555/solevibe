'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatPkr } from '@/lib/format';

export function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, subtotalPkr } = useCart();

  if (!drawerOpen) return null;

  const freeThreshold = 3500;
  const remainingForFree = Math.max(0, freeThreshold - subtotalPkr);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setDrawerOpen(false)}
      />
      <aside className="relative w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col z-10">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#C48341]" />
            <h2 className="font-serif text-lg font-bold">Your Bag ({items.length})</h2>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg hover:bg-stone-200 text-stone-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-stone-100 border-b border-stone-200 text-xs text-stone-700">
          {remainingForFree === 0 ? (
            <span className="text-emerald-700 font-semibold">
              You unlocked FREE nationwide shipping!
            </span>
          ) : (
            <span>
              Add <strong>{formatPkr(remainingForFree)}</strong> more for free shipping across Pakistan.
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Your bag is empty</p>
              <Link
                href="/shop"
                onClick={() => setDrawerOpen(false)}
                className="inline-block mt-4 px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium"
              >
                Explore Footwear
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-4 p-3 rounded-xl bg-white border border-stone-200/80"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover bg-stone-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="text-sm font-semibold text-stone-900 line-clamp-1 hover:text-[#C48341]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {item.color} · EU {item.size}
                  </p>
                  <p className="text-sm font-bold text-stone-900 mt-1">
                    {formatPkr(item.pricePkr * item.qty)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-stone-300 rounded-full">
                      <button
                        onClick={() => updateQty(item.variantId, item.qty - 1)}
                        className="p-1.5 hover:bg-stone-100 rounded-l-full"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.variantId, item.qty + 1)}
                        className="p-1.5 hover:bg-stone-100 rounded-r-full"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="text-stone-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-stone-200 bg-white space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-stone-600">Subtotal</span>
              <span className="font-bold text-lg text-stone-900">{formatPkr(subtotalPkr)}</span>
            </div>
            <p className="text-xs text-stone-500">
              COD Allow-to-Open inspection included · Apply coupons at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="block w-full text-center py-3.5 rounded-full bg-[#141413] text-white font-semibold hover:bg-[#C48341] transition"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
