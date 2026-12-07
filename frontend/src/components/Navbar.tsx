'use client';

import Link from 'next/link';
import { LayoutDashboard, Menu, PackageSearch, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';

export function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const { user, isStaff } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-[#FAF8F5]/95 backdrop-blur-md transition-shadow duration-300 ${
        scrolled
          ? 'border-stone-300/80 shadow-sm'
          : 'border-stone-200/80 shadow-none'
      }`}
    >
      <div className="bg-[#141413] text-stone-100 text-xs py-2 px-4 text-center tracking-wide">
        <span className="font-medium text-[#D99B52]">ALLOW TO OPEN PARCEL</span> before COD payment
        nationwide · Free shipping over Rs. 3,500 · 7-Day Size Exchange · Coupon{' '}
        <span className="font-mono font-semibold text-white">VIBE10</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-[#141413] text-[#D99B52] flex items-center justify-center font-serif font-bold text-lg tracking-tight group-hover:bg-[#C48341] group-hover:text-white transition">
            SV
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-tight text-stone-900">
              SoleVibe
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-stone-500 -mt-1">
              Walk Your Vibe
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-700">
          <Link href="/shop" className="hover:text-[#C48341] transition">
            Shop All
          </Link>
          <Link href="/shop?category=loafers" className="hover:text-[#C48341] transition">
            Loafers
          </Link>
          <Link href="/shop?category=formal-shoes" className="hover:text-[#C48341] transition">
            Formal
          </Link>
          <Link href="/shop?category=peshawari-chappal" className="hover:text-[#C48341] transition">
            Peshawari
          </Link>
          <Link href="/track" className="hover:text-[#C48341] transition flex items-center gap-1">
            <PackageSearch className="w-4 h-4" /> Track & 7-Day RMA
          </Link>
          <Link href="/policies/return-exchange-policy" className="hover:text-[#C48341] transition">
            Policies
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {isStaff ? (
            <Link
              href="/crm"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#141413] text-[#D99B52] text-xs font-semibold hover:bg-stone-800 transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              CRM Portal
            </Link>
          ) : (
            <Link
              href="/crm"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-300 text-stone-700 text-xs font-medium hover:border-stone-900 transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              CRM Login
            </Link>
          )}

          <Link
            href="/account"
            className="p-2 rounded-full hover:bg-stone-200/70 text-stone-700 transition flex items-center gap-1.5"
            title={user ? user.name : 'Account'}
          >
            <User className="w-5 h-5" />
            {user && (
              <span className="hidden lg:inline text-xs font-semibold max-w-[100px] truncate">
                {user.name.split(' ')[0]}
              </span>
            )}
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-full bg-stone-900 text-white hover:bg-[#C48341] transition"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#C48341] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-[#FAF8F5]">
                {itemCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-200"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-slide-down md:hidden border-t border-stone-200 bg-[#FAF8F5] px-4 py-4 space-y-2 text-sm font-medium">
          <Link href="/shop" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Shop All Footwear
          </Link>
          <Link href="/shop?category=loafers" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Loafers
          </Link>
          <Link href="/shop?category=formal-shoes" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Formal Shoes
          </Link>
          <Link href="/shop?category=peshawari-chappal" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Peshawari Chappal
          </Link>
          <Link href="/track" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Track Order & 7-Day Exchange
          </Link>
          <Link href="/policies/return-exchange-policy" onClick={() => setMobileOpen(false)} className="block py-1.5">
            Policies & FAQs
          </Link>
          <Link href="/crm" onClick={() => setMobileOpen(false)} className="block py-1.5 text-[#C48341] font-semibold">
            Admin CRM Portal
          </Link>
        </div>
      )}
    </header>
  );
}
