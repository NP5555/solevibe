'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, PackageCheck, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Category, Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { CarouselSlide, HeroCarousel } from '@/components/HeroCarousel';

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<Category[]>('/catalog/categories'),
      apiFetch<Product[]>('/catalog/products?featured=true'),
    ])
      .then(([cats, prods]) => {
        setCategories(cats);
        setFeatured(prods.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Multiple catalog photos joining the scrolling header carousel
  const extraSlides: CarouselSlide[] = featured
    .filter((p) => p.imageUrl)
    .slice(0, 6)
    .map((p) => ({
      src: p.imageUrl,
      alt: p.name,
      caption: p.name,
      tag: p.badge ?? p.category?.name ?? 'SoleVibe',
    }));

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#141413] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(196,131,65,0.28),_transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center relative">
          <div className="space-y-6">
            <div className="animate-fade-up stagger-1 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#D99B52]">
              <PackageCheck className="w-4 h-4" />
              ALLOW TO OPEN PARCEL BEFORE COD PAYMENT
            </div>
            <h1 className="animate-fade-up stagger-2 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight">
              Step Into Comfort. <span className="text-[#D99B52]">Walk Your Vibe.</span>
            </h1>
            <p className="animate-fade-up stagger-3 text-stone-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Handcrafted Peshawari chappals, cushioned leather loafers, executive dress shoes, and
              everyday sneakers—direct from our Lahore workshop to your doorstep across Pakistan.
            </p>
            <div className="animate-fade-up stagger-4 flex flex-wrap gap-3 pt-2">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C48341] hover:bg-[#b57434] text-white font-semibold transition hover:-translate-y-0.5"
              >
                Shop Collection <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-stone-600 hover:border-white text-stone-200 font-medium transition"
              >
                Track Order / 7-Day Exchange
              </Link>
            </div>
            <div className="animate-fade-up stagger-5 grid grid-cols-3 gap-4 pt-6 border-t border-stone-800 max-w-md text-xs text-stone-300">
              <div>
                <div className="text-xl font-bold text-white">2–5 Days</div>
                Nationwide COD
              </div>
              <div>
                <div className="text-xl font-bold text-white">7-Day</div>
                Size Exchange
              </div>
              <div>
                <div className="text-xl font-bold text-white">EU 39–44</div>
                Real-Time Stock
              </div>
            </div>
          </div>

          <div className="animate-fade-up stagger-4 relative">
            {/* Header image section — scrolling carousel, multiple images */}
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-[#141413]">
              <HeroCarousel extraSlides={extraSlides} interval={1600} />
            </div>
            <div className="animate-rise-float hidden sm:flex absolute -bottom-5 -left-5 bg-white text-stone-900 p-4 rounded-2xl shadow-xl border border-stone-200 items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Verified COD Promise
                </div>
                <div className="text-sm font-semibold">Open &amp; inspect before paying</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div className="reveal flex items-center gap-3">
            <Truck className="w-6 h-6 text-[#C48341] shrink-0" />
            <div>
              <div className="font-semibold">Nationwide Express</div>
              <div className="text-xs text-stone-500">Free over Rs. 3,500</div>
            </div>
          </div>
          <div className="reveal flex items-center gap-3">
            <PackageCheck className="w-6 h-6 text-[#C48341] shrink-0" />
            <div>
              <div className="font-semibold">Allow to Open</div>
              <div className="text-xs text-stone-500">Inspect before COD payment</div>
            </div>
          </div>
          <div className="reveal flex items-center gap-3">
            <RefreshCw className="w-6 h-6 text-[#C48341] shrink-0" />
            <div>
              <div className="font-semibold">7-Day Size Exchange</div>
              <div className="text-xs text-stone-500">Self-service RMA portal</div>
            </div>
          </div>
          <div className="reveal flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#C48341] shrink-0" />
            <div>
              <div className="font-semibold">Cushioned Comfort</div>
              <div className="text-xs text-stone-500">Anti-slip &amp; breathable lining</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="reveal flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C48341]">
              Curated Categories
            </p>
            <h2 className="font-serif text-3xl font-bold mt-1">Footwear for Every Occasion</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-stone-800 hover:text-[#C48341]">
            View All →
          </Link>
        </div>

        <div className="reveal grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="lift-on-hover group bg-white rounded-2xl border border-stone-200/80 overflow-hidden hover:border-[#C48341] hover:shadow-lg"
            >
              <div className="aspect-square bg-stone-100 overflow-hidden">
                <img
                  src={cat.imageUrl ?? 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg'}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-3 text-center">
                <div className="font-semibold text-sm text-stone-900">{cat.name}</div>
                <div className="text-xs text-stone-500">{cat._count?.products ?? 0} styles</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="reveal flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C48341]">
              Customer Favorites
            </p>
            <h2 className="font-serif text-3xl font-bold mt-1">Featured Drops</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-stone-800 hover:text-[#C48341]">
            Explore Full Catalog →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-80 rounded-2xl bg-stone-200/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Craftsmanship + Policy CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="reveal rounded-3xl bg-[#241C16] text-stone-100 p-8 sm:p-12 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D99B52]">
              Zero-Risk Shopping
            </span>
            <h2 className="font-serif text-3xl font-bold">
              Open Before You Pay. Exchange Within 7 Days.
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              Every SoleVibe parcel ships from Lahore with Allow-to-Open rider instructions. Need a
              different EU size? Submit an instant exchange request online without waiting on hold.
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-3">
            <Link
              href="/policies/shipping-cod-policy"
              className="px-6 py-3 rounded-full bg-white text-stone-900 text-sm font-semibold hover:bg-[#D99B52] hover:text-white transition hover:-translate-y-0.5"
            >
              Read COD &amp; Shipping Policy
            </Link>
            <Link
              href="/track"
              className="px-6 py-3 rounded-full border border-stone-500 text-white text-sm font-semibold hover:border-white transition hover:-translate-y-0.5"
            >
              Start a 7-Day RMA
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
