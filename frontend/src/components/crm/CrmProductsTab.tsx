'use client';

import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatPkr } from '@/lib/format';
import { Category, Product } from '@/lib/types';

export function CrmProductsTab({
  token,
  products,
  categories,
  onReload,
}: {
  token: string;
  products: Product[];
  categories: Category[];
  onReload: () => Promise<void>;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [skuPrefix, setSkuPrefix] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [pricePkr, setPricePkr] = useState(3200);
  const [compareAtPkr, setCompareAtPkr] = useState(4500);
  const [costPkr, setCostPkr] = useState(1850);
  const [imageUrl, setImageUrl] = useState('https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg');
  const [shortDescription, setShortDescription] = useState('Cushioned insole everyday comfort footwear.');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/catalog/products', {
      method: 'POST',
      token,
      body: JSON.stringify({
        categoryId: categoryId || categories[0]?.id,
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        skuPrefix,
        shortDescription,
        description: shortDescription,
        pricePkr: Number(pricePkr),
        compareAtPkr: Number(compareAtPkr),
        costPkr: Number(costPkr),
        imageUrl,
        isFeatured: true,
      }),
    });
    setShowCreate(false);
    setName('');
    setSlug('');
    setSkuPrefix('');
    await onReload();
  };

  const toggleProductFlag = async (p: Product, field: 'isActive' | 'isFeatured') => {
    await apiFetch(`/catalog/products/${p.id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ [field]: !p[field] }),
    });
    await onReload();
  };

  const updatePrice = async (p: Product, nextPrice: number) => {
    await apiFetch(`/catalog/products/${p.id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ pricePkr: nextPrice }),
    });
    await onReload();
  };

  const updateVariantStock = async (variantId: string, stockQty: number) => {
    await apiFetch(`/catalog/variants/${variantId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ stockQty: Math.max(0, stockQty) }),
    });
    await onReload();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-bold">Products &amp; EU Size/Color Variant Matrix</h3>
          <p className="text-xs text-stone-500">{products.length} products in PostgreSQL catalog</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-semibold hover:bg-[#C48341]"
        >
          <Plus className="w-4 h-4" /> New Product
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-stone-200 p-5 grid sm:grid-cols-3 gap-3 text-sm"
        >
          <input
            required
            placeholder="Product Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            required
            placeholder="SKU Prefix (e.g. Lo-NEW-17)"
            value={skuPrefix}
            onChange={(e) => setSkuPrefix(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300 font-mono"
          />
          <select
            value={categoryId || categories[0]?.id}
            onChange={(e) => setCategoryId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Sale Price (PKR)"
            value={pricePkr}
            onChange={(e) => setPricePkr(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            type="number"
            placeholder="Compare At (PKR)"
            value={compareAtPkr}
            onChange={(e) => setCompareAtPkr(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            type="number"
            placeholder="Unit Cost (PKR)"
            value={costPkr}
            onChange={(e) => setCostPkr(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-stone-300"
          />
          <input
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-stone-300"
          />
          <button
            type="submit"
            className="py-2 rounded-xl bg-[#C48341] text-white font-semibold"
          >
            Save + Auto-Generate EU 39–44 Variants
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="divide-y divide-stone-200">
          {products.map((p) => {
            const totalStock = p.variants.reduce((s, v) => s + v.stockQty, 0);
            const margin = p.pricePkr - p.costPkr;
            const expanded = expandedId === p.id;
            return (
              <div key={p.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={p.imageUrl}
                      alt=""
                      className="w-12 h-12 rounded-lg object-cover bg-stone-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-stone-900 truncate">{p.name}</div>
                      <div className="text-xs text-stone-500">
                        <span className="font-mono">{p.skuPrefix}</span> · {p.category?.name} ·{' '}
                        {totalStock} pairs across {p.variants.length} SKUs · Margin:{' '}
                        <span className="text-emerald-700 font-semibold">{formatPkr(margin)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      onClick={() => {
                        const val = prompt('New sale price (PKR):', String(p.pricePkr));
                        if (val && Number(val) > 0) updatePrice(p, Number(val));
                      }}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 font-bold hover:border-stone-900"
                    >
                      {formatPkr(p.pricePkr)}
                    </button>
                    <button
                      onClick={() => toggleProductFlag(p, 'isFeatured')}
                      className={`px-3 py-1.5 rounded-lg font-semibold ${
                        p.isFeatured
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {p.isFeatured ? 'Featured' : 'Standard'}
                    </button>
                    <button
                      onClick={() => toggleProductFlag(p, 'isActive')}
                      className={`px-3 py-1.5 rounded-lg font-semibold ${
                        p.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {p.isActive ? 'Published' : 'Hidden'}
                    </button>
                    <button
                      onClick={() => setExpandedId(expanded ? null : p.id)}
                      className="px-3 py-1.5 rounded-lg bg-stone-900 text-white inline-flex items-center gap-1"
                    >
                      Variants {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    {p.variants.map((v) => (
                      <div
                        key={v.id}
                        className="p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs space-y-1.5"
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>
                            {v.color} · {v.size}
                          </span>
                          <span
                            className="w-3 h-3 rounded-full border border-stone-300"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        </div>
                        <div className="font-mono text-[10px] text-stone-500 truncate">{v.sku}</div>
                        <div className="flex items-center justify-between gap-1">
                          <button
                            onClick={() => updateVariantStock(v.id, v.stockQty - 1)}
                            className="px-2 py-0.5 rounded bg-white border border-stone-300 font-bold"
                          >
                            -
                          </button>
                          <span className="font-bold">{v.stockQty}</span>
                          <button
                            onClick={() => updateVariantStock(v.id, v.stockQty + 1)}
                            className="px-2 py-0.5 rounded bg-white border border-stone-300 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
