import Link from 'next/link';
import { Star } from 'lucide-react';
import { discountPercent, formatPkr } from '@/lib/format';
import { Product } from '@/lib/types';

export function ProductCard({ product }: { product: Product }) {
  const off = discountPercent(product.pricePkr, product.compareAtPkr);
  const colors = Array.from(
    new Map(product.variants.map((v) => [v.color, v.colorHex])).entries(),
  );

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden hover:shadow-xl hover:border-stone-300 transition-all duration-300 flex flex-col"
    >
      <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {off > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#141413] text-white text-[11px] font-bold">
              -{off}%
            </span>
          )}
          {product.badge && (
            <span className="px-2.5 py-1 rounded-full bg-[#C48341] text-white text-[11px] font-semibold">
              {product.badge}
            </span>
          )}
        </div>
        {product.ratingAvg > 0 && (
          <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur text-xs font-semibold flex items-center gap-1 shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAvg.toFixed(1)}
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
            {product.category?.name}
          </p>
          <h3 className="font-semibold text-stone-900 mt-1 line-clamp-2 group-hover:text-[#C48341] transition">
            {product.name}
          </h3>
        </div>

        <div className="flex items-end justify-between gap-2 pt-2 border-t border-stone-100">
          <div>
            <div className="text-base font-bold text-stone-900">{formatPkr(product.pricePkr)}</div>
            {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
              <div className="text-xs text-stone-400 line-through">
                {formatPkr(product.compareAtPkr)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {colors.slice(0, 3).map(([color, hex]) => (
              <span
                key={color}
                title={color}
                className="w-4 h-4 rounded-full border border-stone-300"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}
