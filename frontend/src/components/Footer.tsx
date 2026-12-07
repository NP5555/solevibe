import Link from 'next/link';
import { MapPin, MessageCircle, Mail, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#141413] text-stone-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#C48341] text-white flex items-center justify-center font-serif font-bold">
              SV
            </div>
            <span className="font-serif text-xl font-bold text-white">SoleVibe</span>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed">
            Comfort-first men&apos;s footwear crafted for Pakistan. Direct-to-consumer pricing,
            Allow-to-Open COD parcel inspection, and effortless 7-day size exchanges.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Collections
          </h4>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link href="/shop?category=loafers" className="hover:text-white">Loafers</Link></li>
            <li><Link href="/shop?category=formal-shoes" className="hover:text-white">Formal Shoes</Link></li>
            <li><Link href="/shop?category=peshawari-chappal" className="hover:text-white">Peshawari Chappals</Link></li>
            <li><Link href="/shop?category=sandals" className="hover:text-white">Sandals &amp; Slippers</Link></li>
            <li><Link href="/shop?category=sneakers" className="hover:text-white">Sneakers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Policies &amp; Self-Service
          </h4>
          <ul className="space-y-2 text-sm text-stone-400">
            <li><Link href="/track" className="hover:text-white">Track Order / 7-Day RMA</Link></li>
            <li><Link href="/policies/return-exchange-policy" className="hover:text-white">Return &amp; Exchange Policy</Link></li>
            <li><Link href="/policies/shipping-cod-policy" className="hover:text-white">Shipping &amp; Allow-to-Open COD</Link></li>
            <li><Link href="/policies/privacy-policy" className="hover:text-white">Privacy &amp; Data Policy</Link></li>
            <li><Link href="/policies/faqs" className="hover:text-white">FAQs</Link></li>
            <li><Link href="/policies/about-us" className="hover:text-white">About SoleVibe</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
            Lahore Hub &amp; Support
          </h4>
          <ul className="space-y-3 text-sm text-stone-400">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#D99B52] shrink-0 mt-0.5" />
              <span>1-2, Birdwood Road near Jail Road, Lahore, Pakistan</span>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#D99B52] shrink-0" />
              <span>WhatsApp: +92 345 2300760</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#D99B52] shrink-0" />
              <span>support@thesolevibe.com</span>
            </li>
            <li className="flex items-center gap-2 text-xs text-stone-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Mon–Fri · 09:00 AM – 10:00 PM PKT</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5 px-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} SoleVibe Footwear Pakistan · Powered by NestJS &amp; Next.js Custom Commerce CRM
      </div>
    </footer>
  );
}
