'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';

const SIZES = ['39', '40', '41', '42', '43', '44'];
const COLORS = ['Black', 'Brown', 'Tan'];

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') ?? 'all';

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setCategory(searchParams.get('category') ?? 'all');
  }, [searchParams]);

  useEffect(() => {
    apiFetch<Category[]>('/catalog/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (size) params.set('size', size);
    if (color) params.set('color', color);
    if (search.trim()) params.set('search', search.trim());
    if (sort) params.set('sort', sort);

    apiFetch<Product[]>(`/catalog/products?${params.toString()}`)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, size, color, search, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C48341]">
            Men&apos;s Footwear Catalog
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">Shop All Styles</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search loafers, SKU, chappal..."
              className="pl-10 pr-4 py-2.5 rounded-full border border-stone-300 bg-white text-sm focus:outline-none focus:border-[#C48341] w-64"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-stone-300 bg-white text-sm font-medium"
          >
            <option value="newest">Sort: Featured / Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Filters bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 mb-8 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">
          <SlidersHorizontal className="w-4 h-4" /> Filters:
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              category === 'all'
                ? 'bg-[#141413] text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                category === c.slug
                  ? 'bg-[#141413] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="h-5 w-px bg-stone-200 hidden sm:block" />

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-stone-500 font-medium">EU Size:</span>
          {SIZES.map((s) => (
            <button
              key={s}
              onClick={() => setSize(size === s ? '' : s)}
              className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                size === s
                  ? 'bg-[#C48341] border-[#C48341] text-white'
                  : 'border-stone-300 text-stone-700 hover:border-stone-900'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-stone-500 font-medium">Color:</span>
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(color === c ? '' : c)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                color === c
                  ? 'bg-stone-900 border-stone-900 text-white'
                  : 'border-stone-300 text-stone-700 hover:border-stone-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {(category !== 'all' || size || color || search) && (
          <button
            onClick={() => {
              setCategory('all');
              setSize('');
              setColor('');
              setSearch('');
            }}
            className="text-xs font-semibold text-red-600 hover:underline ml-auto"
          >
            Reset Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-stone-200/70 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
          <p className="text-lg font-semibold text-stone-800">No footwear matched your filters.</p>
          <p className="text-sm text-stone-500 mt-1">Try clearing size, color, or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10 text-stone-500">Loading catalog...</div>}>
      <ShopContent />
    </Suspense>
  );
}
