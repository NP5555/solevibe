'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, PackageCheck, RefreshCw, Ruler, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { discountPercent, formatPkr } from '@/lib/format';
import { useCart } from '@/lib/cart-context';
import { Product } from '@/lib/types';
import { SizeGuideModal } from '@/components/SizeGuideModal';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch<Product>(`/catalog/products/${slug}`)
      .then((p) => {
        setProduct(p);
        setActiveImage(p.imageUrl);
        const firstInStock = p.variants.find((v) => v.stockQty > 0) ?? p.variants[0];
        if (firstInStock) {
          setSelectedColor(firstInStock.color);
          setSelectedSize(firstInStock.size);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const colors = useMemo(() => {
    if (!product) return [];
    return Array.from(new Map(product.variants.map((v) => [v.color, v.colorHex])).entries());
  }, [product]);

  const sizesForColor = useMemo(() => {
    if (!product) return [];
    return product.variants.filter((v) => v.color === selectedColor);
  }, [product, selectedColor]);

  const activeVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find((v) => v.color === selectedColor && v.size === selectedSize) ?? null
    );
  }, [product, selectedColor, selectedSize]);

  if (loading) {
    return <div className="max-w-7xl mx-auto p-10 text-stone-500">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center">
        <h1 className="font-serif text-2xl font-bold">Product Not Found</h1>
        <Link href="/shop" className="inline-block mt-4 text-sm text-[#C48341] font-semibold">
          ← Back to Shop
        </Link>
      </div>
    );
  }

  const gallery = product.galleryJson.length > 0 ? product.galleryJson : [product.imageUrl];
  const off = discountPercent(product.pricePkr, product.compareAtPkr);

  const handleAddToCart = () => {
    if (!activeVariant || activeVariant.stockQty < 1) return;
    addItem({
      variantId: activeVariant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      sku: activeVariant.sku,
      color: activeVariant.color,
      size: activeVariant.size,
      pricePkr: activeVariant.priceOverridePkr ?? product.pricePkr,
      imageUrl: product.imageUrl,
      qty,
      maxStock: activeVariant.stockQty,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-white border border-stone-200">
            <img src={activeImage || product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(img)}
                className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                  activeImage === img ? 'border-[#C48341]' : 'border-stone-200'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C48341]">
              <span>{product.category?.name}</span>
              <span>·</span>
              <span className="font-mono text-stone-500">{product.skuPrefix}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-stone-900 mt-2">{product.name}</h1>

            <div className="flex items-center gap-3 mt-3">
              {product.ratingAvg > 0 && (
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {product.ratingAvg.toFixed(1)} ({product.reviewCount} reviews)
                </div>
              )}
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> In Stock &amp; Ready to Ship
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900">{formatPkr(product.pricePkr)}</span>
            {product.compareAtPkr && product.compareAtPkr > product.pricePkr && (
              <>
                <span className="text-lg text-stone-400 line-through">
                  {formatPkr(product.compareAtPkr)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#141413] text-white text-xs font-bold">
                  Save {off}%
                </span>
              </>
            )}
          </div>

          <p className="text-stone-600 text-sm leading-relaxed">{product.shortDescription}</p>

          {/* Color Selector */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
              Color: <span className="text-stone-900">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {colors.map(([color, hex]) => (
                <button
                  key={color}
                  onClick={() => {
                    setSelectedColor(color);
                    const firstAvail = product.variants.find(
                      (v) => v.color === color && v.stockQty > 0,
                    );
                    if (firstAvail) setSelectedSize(firstAvail.size);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold transition ${
                    selectedColor === color
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: hex }}
                  />
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Select EU Size: <span className="text-stone-900">{selectedSize}</span>
              </div>
              <button
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#C48341] hover:underline"
              >
                <Ruler className="w-3.5 h-3.5" /> Interactive Size Guide
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {sizesForColor.map((v) => {
                const disabled = v.stockQty <= 0;
                return (
                  <button
                    key={v.id}
                    disabled={disabled}
                    onClick={() => setSelectedSize(v.size)}
                    className={`py-2.5 rounded-xl border text-sm font-bold transition ${
                      disabled
                        ? 'border-stone-200 bg-stone-100 text-stone-400 line-through cursor-not-allowed'
                        : selectedSize === v.size
                          ? 'border-[#C48341] bg-[#C48341] text-white'
                          : 'border-stone-300 bg-white text-stone-900 hover:border-stone-900'
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
            {activeVariant && (
              <p className="text-xs text-stone-500 mt-2">
                SKU: <span className="font-mono">{activeVariant.sku}</span> ·{' '}
                {activeVariant.stockQty <= activeVariant.lowStockThreshold ? (
                  <span className="text-amber-700 font-semibold">
                    Only {activeVariant.stockQty} left in this size!
                  </span>
                ) : (
                  <span>{activeVariant.stockQty} pairs ready in Lahore warehouse</span>
                )}
              </p>
            )}
          </div>

          {/* Add to Bag */}
          <div className="flex items-center gap-3 pt-2">
            <select
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="px-4 py-3.5 rounded-full border border-stone-300 bg-white font-semibold text-sm"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Qty: {n}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddToCart}
              disabled={!activeVariant || activeVariant.stockQty < 1}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#141413] hover:bg-[#C48341] disabled:bg-stone-300 text-white font-semibold transition"
            >
              <ShoppingBag className="w-5 h-5" /> Add to Bag
            </button>
          </div>

          {/* Guarantees */}
          <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-stone-200 text-xs">
            <div className="p-3 rounded-xl bg-white border border-stone-200 flex items-start gap-2.5">
              <PackageCheck className="w-5 h-5 text-[#C48341] shrink-0" />
              <div>
                <div className="font-bold text-stone-900">Allow to Open Before COD</div>
                <div className="text-stone-500">Check quality &amp; style before paying rider.</div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white border border-stone-200 flex items-start gap-2.5">
              <RefreshCw className="w-5 h-5 text-[#C48341] shrink-0" />
              <div>
                <div className="font-bold text-stone-900">7-Day Easy Size Exchange</div>
                <div className="text-stone-500">Instant RMA request via Track Order portal.</div>
              </div>
            </div>
          </div>

          {/* Material & Care */}
          <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-3 text-sm">
            <div>
              <h3 className="font-bold text-stone-900">Description</h3>
              <p className="text-stone-600 mt-1 leading-relaxed">{product.description}</p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Materials &amp; Sole</h4>
              <p className="text-stone-600 mt-0.5">{product.material}</p>
            </div>
            <div>
              <h4 className="font-bold text-stone-900">Care Tips</h4>
              <p className="text-stone-600 mt-0.5">{product.careTips}</p>
            </div>
          </div>
        </div>
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}
