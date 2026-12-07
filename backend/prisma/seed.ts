import { PrismaClient, UserRole, CustomerSegment, PaymentMethod, PaymentStatus, OrderStatus, RmaType, RmaReason, RmaStatus, DiscountType, TicketChannel, TicketStatus } from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

const COLOR_HEX: Record<string, string> = {
  Black: '#1C1917',
  Brown: '#6B3E26',
  Tan: '#C48341',
  'Coffee Brown': '#4A2C1D',
};

const REAL_PRODUCTS = [
  {
    name: "Men's Tan Slip-On Comfort Shoes – Cushioned Sole | Everyday Office & Casual",
    slug: 'mens-tan-slip-on-shoes',
    skuPrefix: 'Lo-MTSCS-16',
    categorySlug: 'loafers',
    pricePkr: 4199,
    compareAtPkr: 5600,
    costPkr: 2450,
    badge: 'New Drop',
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 4,
    material: 'Smooth Tan Full-Grain Finish with Elastic Side Gussets & Anti-Slip Rubber Sole',
    shortDescription: 'Comfort-first tan slip-ons with cushioned sole, breathable lining, and anti-slip rubber outsole.',
    description: 'Built for 9-to-5 and beyond. Smooth tan upper sits on a shock-absorbing cushioned midsole with stretch side gussets for effortless slip-on wear.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-17.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-16.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-6-11.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Gentleman's Luxe Leather Loafers – Classic Edition",
    slug: 'gentlemans-luxe-leather-loafers-classic-edition',
    skuPrefix: 'Lo-GLLL-15',
    categorySlug: 'loafers',
    pricePkr: 3899,
    compareAtPkr: 6500,
    costPkr: 2250,
    badge: 'Luxe',
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 3,
    material: 'Hand-Burnished Leather Upper & Memory Foam Footbed',
    shortDescription: 'Sleek formal-to-smart-casual loafers crafted with soft breathable lining.',
    description: 'Tailored silhouette designed for weddings, executive boardrooms, and evening wear without sacrificing all-day comfort.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-6-10.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-6-10.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-18.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-5-10.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-16.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Heritage Woven Buckle Loafers – Rich Brown',
    slug: 'mens-woven-buckle-loafers',
    skuPrefix: 'Lo-HWBL-14',
    categorySlug: 'loafers',
    pricePkr: 3150,
    compareAtPkr: 4500,
    costPkr: 1850,
    badge: 'Crafted',
    isFeatured: true,
    ratingAvg: 4.8,
    reviewCount: 2,
    material: 'Woven Textured Leather Upper with Metallic Buckle Strap',
    shortDescription: 'Artisanal woven vamp paired with cushioned arch support.',
    description: 'Signature rich brown woven leather loafer engineered for breathable summer-to-winter versatility.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-15.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-15.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-17.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-16.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-14.jpg',
    ],
    colors: ['Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Premium Brown Leather Loafers with Gold Buckle Accent",
    slug: 'mens-premium-brown-leather-loafers-with-gold-buckle-accent',
    skuPrefix: 'Lo-MPBL-13',
    categorySlug: 'loafers',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1650,
    badge: 'Best Value',
    isFeatured: true,
    ratingAvg: 4.7,
    reviewCount: 2,
    material: 'Supple Matte Leather with Gold-Tone Bit Accent',
    shortDescription: 'Statement gold buckle loafer built for effortless semi-formal elegance.',
    description: 'Pairs sharply with dress trousers or dark denim while keeping heel fatigue away.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-16.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-16.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-15.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-14.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-7-3.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Chevron Classic Tassel Loafers – Luxe Edition',
    slug: 'chevron-classic-tassel-loafers-luxe-edition',
    skuPrefix: 'Lo-CBGL-05-1',
    categorySlug: 'loafers',
    pricePkr: 2449,
    compareAtPkr: 3500,
    costPkr: 1450,
    badge: '5.0 ★ Rated',
    isFeatured: true,
    ratingAvg: 5.0,
    reviewCount: 1,
    material: 'Hand-Stitched Leather Upper with Double Tassel Trim',
    shortDescription: 'Timeless tassel loafers with lightweight flexible sole.',
    description: 'Clean almond-toe tassel profile built for smart casual Fridays and formal gatherings.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-8.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-8.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-6.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-5.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-6.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Classic Brown Formal Loafers with Bee Emblem",
    slug: 'mens-classic-brown-formal-loafers-bee-emblem',
    skuPrefix: 'Lo-ZBSL-06B',
    categorySlug: 'loafers',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1600,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 1,
    material: 'Polished Faux-Grain Leather with Metallic Crest',
    shortDescription: 'Distinguished bee-emblem loafer with padded collar.',
    description: 'Designed to stand out cleanly with understated metallic detailing and anti-slip outsole.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-22.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-22.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-20.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-3.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-4.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Zircon Black Slip-On Loafers – Formal Edition',
    slug: 'zircon-black-slip-on-loafers-formal-edition',
    skuPrefix: 'Lo-ZBSL-06',
    categorySlug: 'loafers',
    pricePkr: 2475,
    compareAtPkr: 3300,
    costPkr: 1450,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.7,
    reviewCount: 2,
    material: 'Glossy Dress Upper with Cushioned Inner Heel',
    shortDescription: 'Crisp black slip-on engineered for daily office wear.',
    description: 'Low-maintenance wipe-clean upper with shock-absorbing heel pad.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/new-1-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-1-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-2-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-3-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-4.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Classic Brown Genuine Leather Loafers for Men',
    slug: 'classic-brown-genuine-leather-loafers-for-men',
    skuPrefix: 'Lo-CBGL-05',
    categorySlug: 'loafers',
    pricePkr: 2949,
    compareAtPkr: 4199,
    costPkr: 1750,
    badge: '5.0 ★ Rated',
    isFeatured: true,
    ratingAvg: 5.0,
    reviewCount: 1,
    material: 'Genuine Cowhide Leather Upper & Breathable Lining',
    shortDescription: 'Everyday genuine leather penny/moc loafer with stitched welt.',
    description: 'Hand-finished genuine leather molds to your foot over time for custom comfort.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-4-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Classic Comfort Slip-On Shoes",
    slug: 'men-classic-comfort-slip-on-shoes-brown',
    skuPrefix: 'FS-SLO-003',
    categorySlug: 'formal-shoes',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1650,
    badge: 'Bestseller',
    isFeatured: true,
    ratingAvg: 4.83,
    reviewCount: 6,
    material: 'Soft Grain Leather & Ergonomic Padded Insole',
    shortDescription: 'Top-reviewed office slip-on built for 10-hour standing comfort.',
    description: 'Our highest-reviewed formal slip-on with deep heel cushioning and flexible outsole.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-13.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-13.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/new-1-15.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-12.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-5-7.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Slip-On Comfort Formal Shoes",
    slug: 'mens-brown-slip-on-formal-shoes',
    skuPrefix: 'FS-SLO-002',
    categorySlug: 'formal-shoes',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1650,
    badge: '4.8 ★ Rated',
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 5,
    material: 'Textured Formal Upper with Anti-Skid Sole',
    shortDescription: 'Refined slip-on silhouette for corporate & formal occasions.',
    description: 'Balanced arch geometry keeps strides stable on polished marble and office floors.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-11.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-11.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-3.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-12.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-5-6.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Classic Brown Leather Loafers with Gunmetal Buckle",
    slug: 'mens-classic-brown-leather-loafers-with-gunmetal-buckle',
    skuPrefix: 'Lo-MCBL-04',
    categorySlug: 'loafers',
    pricePkr: 3499,
    compareAtPkr: 4999,
    costPkr: 2050,
    badge: '5.0 ★ Rated',
    isFeatured: false,
    ratingAvg: 5.0,
    reviewCount: 2,
    material: 'Full-Grain Brown Leather with Brushed Gunmetal Hardware',
    shortDescription: 'Sleek gunmetal bit loafer with double-stitched apron toe.',
    description: 'Crafted for men who prefer understated hardware over bright gold accents.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-12.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-12.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-14.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-10.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-5-5.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Premium Woven Leather Loafers with Gold LV Buckle – Coffee Brown",
    slug: 'mens-premium-woven-leather-loafers-with-gold-lv-buckle',
    skuPrefix: 'Lo-MPWL-03',
    categorySlug: 'loafers',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1650,
    badge: null,
    isFeatured: false,
    ratingAvg: 5.0,
    reviewCount: 1,
    material: 'Coffee-Brown Basketweave Upper & Cushioned Footbed',
    shortDescription: 'Breathable woven loafer in deep coffee tone.',
    description: 'Standout basketweave texture designed for summer events and festive wear.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-10.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-10.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-9.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-11.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-13.jpg',
    ],
    colors: ['Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Regal Bee Embellished Loafers – Black Edition',
    slug: 'men-black-loafers-with-bee-emblem',
    skuPrefix: 'Lo-RBEL-02',
    categorySlug: 'loafers',
    pricePkr: 2475,
    compareAtPkr: 3300,
    costPkr: 1450,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.5,
    reviewCount: 1,
    material: 'Jet Black Velvet-Touch Upper with Metallic Bee Motif',
    shortDescription: 'Evening statement loafer in rich black.',
    description: 'Ideal for formal dinners, festive celebrations, and black-tie smart looks.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-10.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-10.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-3-8.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-4-9.jpg',
    ],
    colors: ['Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Premium Dual-Tone Leather Sandals – Brown & Orange',
    slug: 'dual-tone-leather-sandals',
    skuPrefix: 'SA-DT-01',
    categorySlug: 'sandals',
    pricePkr: 1749,
    compareAtPkr: 2499,
    costPkr: 1050,
    badge: 'Summer Pick',
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 2,
    material: 'Dual-Tone Stitched Leather Straps & Contoured EVA Footbed',
    shortDescription: 'Breezy dual-tone leather sandals with cushioned heel pad.',
    description: 'Built for Pakistani summers with sweat-resistant footbed lining and firm ankle grip.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-30-2025-01_17_45-AM.png',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-30-2025-01_17_45-AM.png',
      'https://thesolevibe.com/wp-content/uploads/2025/04/IMG_20250422_19043522.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/IMG_20250422_190521.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43'],
  },
  {
    name: 'Regal Black Loafers – Elite Formal Edition',
    slug: 'regal-black-loafers-elite-formal-edition',
    skuPrefix: 'Lo-RBL-01',
    categorySlug: 'loafers',
    pricePkr: 2475,
    compareAtPkr: 3300,
    costPkr: 1450,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.7,
    reviewCount: 1,
    material: 'Polished Dress Upper & Cushioned Leatherette Insole',
    shortDescription: 'Clean minimalist black dress loafer for everyday office wear.',
    description: 'Minimalist silhouette that pairs effortlessly with suits and shalwar kameez alike.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-29-2025-11_39_14-PM.png',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-29-2025-11_39_14-PM.png',
      'https://thesolevibe.com/wp-content/uploads/2025/04/IMG_20250422_19021544-1.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Classic Woven Leather Peshawari Chappal – Black & Brown',
    slug: 'classic-woven-leather-peshawari-chappal-black-brown',
    skuPrefix: 'PC-WL-01',
    categorySlug: 'peshawari-chappal',
    pricePkr: 3150,
    compareAtPkr: 4200,
    costPkr: 1900,
    badge: 'Handcrafted',
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 4,
    material: 'Genuine Woven Cowhide Leather with Soft Foam Padding & Tyre-Grip Sole',
    shortDescription: 'Traditional woven Peshawari chappal upgraded with soft inner padding.',
    description: 'Hand-lasted by master artisans with modern cushioned sole comfort for Eid, Jummah, and daily wear.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-4.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-4.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-2-4.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-4-7.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Premium Leather Loafers – Classic Black & Elegant Brown',
    slug: 'premium-leather-shoes-classic-black-elegant-brown',
    skuPrefix: 'Lo-PL-01',
    categorySlug: 'loafers',
    pricePkr: 3499,
    compareAtPkr: 5000,
    costPkr: 2050,
    badge: '5.0 ★ Rated',
    isFeatured: false,
    ratingAvg: 5.0,
    reviewCount: 1,
    material: 'Full-Grain Leather Upper with Stitched Outsole',
    shortDescription: 'Refined penny-style loafer with reinforced heel counter.',
    description: 'Balances formal polish with cushioned flexibility for all-day movement.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-4-6.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-4-6.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-3.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-2-3.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Premium Handcrafted Brown Peshawari Chappal – Nourozi',
    slug: 'premium-handcrafted-brown-peshawari-chappal-nourozi',
    skuPrefix: 'PC-003',
    categorySlug: 'peshawari-chappal',
    pricePkr: 1575,
    compareAtPkr: 2100,
    costPkr: 950,
    badge: 'Value Heritage',
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 2,
    material: 'Handcrafted Leather Straps & Durable Rubber Sole',
    shortDescription: 'Authentic Nourozi cut Peshawari chappal with adjustable brass buckle.',
    description: 'Lightweight heritage silhouette featuring breathable leather lining and sturdy stitching.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04316-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04316-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04290-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04303-1.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Classic Black Cross-Strap Slippers – Premium Comfort & Style",
    slug: 'mens-classic-black-cross-strap-slippers-premium-comfort',
    skuPrefix: 'SL-BL-001',
    categorySlug: 'slippers',
    pricePkr: 1400,
    compareAtPkr: 2000,
    costPkr: 820,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.6,
    reviewCount: 2,
    material: 'Cross-Strap Cushioned Upper & Anti-Slip Textured Sole',
    shortDescription: 'Everyday cross-strap comfort slides for indoor and casual outdoor wear.',
    description: 'Easy slip-in support with soft footbed padding and water-friendly traction.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04321-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04321-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04285-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04298-1.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Premium Men's Brown Leather Strap Sandals",
    slug: 'premium-mens-brown-leather-strap-sandals',
    skuPrefix: 'SA-LS-BR-001',
    categorySlug: 'sandals',
    pricePkr: 1820,
    compareAtPkr: 2600,
    costPkr: 1100,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.7,
    reviewCount: 1,
    material: 'Multi-Strap Leather Upper with Cushioned Sole',
    shortDescription: 'Open-toe leather sandals built for warm weather comfort.',
    description: 'Secure heel strap and soft cushioned bed make long summer walks effortless.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04315-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04315-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04291-2.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04301-1.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: "Men's Premium Brown Lace-Up Leather Shoes – Comfort & Style Combined",
    slug: 'mens-premium-brown-lace-up-leather-shoes-comfort-style',
    skuPrefix: 'PQ-FS-001',
    categorySlug: 'formal-shoes',
    pricePkr: 3499,
    compareAtPkr: 5000,
    costPkr: 2100,
    badge: 'Executive',
    isFeatured: true,
    ratingAvg: 5.0,
    reviewCount: 1,
    material: 'Textured Full-Grain Lace-Up Leather & Cushioned Insole',
    shortDescription: 'Signature derby lace-up dress shoe engineered for office and weddings.',
    description: 'Featured hero lace-up with hand-burnished toe cap, waxed cotton laces, and cushioned arch.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-2.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-2.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-2-2.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-3-2.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Premium Handmade Peshawari Chappal – Classic Black',
    slug: 'premium-handmade-peshawari-chappal-classic-black',
    skuPrefix: 'PC-002',
    categorySlug: 'peshawari-chappal',
    pricePkr: 2240,
    compareAtPkr: 3200,
    costPkr: 1350,
    badge: 'Handmade',
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 3,
    material: 'Genuine Leather Double-Sole with Inner Cushioning',
    shortDescription: 'Classic double-strap handmade black Peshawari chappal.',
    description: 'Traditional craftsmanship with modern foam-padded footbed so you can wear it all day.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-13-2025-01_17_03-AM-1.png',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-13-2025-01_17_03-AM-1.png',
      'https://thesolevibe.com/wp-content/uploads/2025/04/ChatGPT-Image-Apr-13-2025-01_27_20-AM.png',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Premium Black Peshawari Chappal – Fusion Edition',
    slug: 'premium-black-peshawari-chappal-a-fusion-of-tradition',
    skuPrefix: 'PC-001',
    categorySlug: 'peshawari-chappal',
    pricePkr: 2240,
    compareAtPkr: 2800,
    costPkr: 1350,
    badge: null,
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 2,
    material: 'Soft Grain Leather with Anti-Slip Outsole',
    shortDescription: 'Modern clean-edge Peshawari chappal bridging heritage and contemporary style.',
    description: 'Pairs equally well with traditional kurta shalwar or smart summer chinos.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-2-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-3-1.jpg',
    ],
    colors: ['Black', 'Brown'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Classic Brown Slip-On Formal Shoes for Men',
    slug: 'classic-brown-slip-on-formal-shoes-for-men',
    skuPrefix: 'FS-SLO-001',
    categorySlug: 'formal-shoes',
    pricePkr: 2795,
    compareAtPkr: 4300,
    costPkr: 1650,
    badge: '5.0 ★ Rated',
    isFeatured: false,
    ratingAvg: 5.0,
    reviewCount: 4,
    material: 'Rich Brown Dress Leather with Cushioned Heel',
    shortDescription: 'Everyday slip-on dress shoe with sleek moc-stitched toe.',
    description: 'Consistent 5-star customer favorite for weddings, office commutes, and formal wear.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-1.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-2.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/04/New-3.jpg',
    ],
    colors: ['Brown', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
  {
    name: 'Urban Stride Breathable Everyday Sneakers',
    slug: 'urban-stride-breathable-everyday-sneakers',
    skuPrefix: 'SN-URB-001',
    categorySlug: 'sneakers',
    pricePkr: 3650,
    compareAtPkr: 4900,
    costPkr: 2150,
    badge: 'New Category',
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 3,
    material: 'Engineered Knit Mesh & Phylon Bounce Outsole',
    shortDescription: 'Featherlight daily sneakers crafted for city commutes and weekend walks.',
    description: 'Breathable knit upper with responsive EVA/Phylon cushioning so your feet stay cool all day.',
    imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg',
    galleryJson: [
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg',
      'https://thesolevibe.com/wp-content/uploads/2025/10/New-2-17.jpg',
    ],
    colors: ['Black', 'Tan'],
    sizes: ['39', '40', '41', '42', '43', '44'],
  },
];

async function main() {
  console.log('Seeding SoleVibe database...');

  // 1. Users (Admin, Manager, Support, Warehouse, Customers)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@thesolevibe.com' },
    update: {},
    create: {
      name: 'Naeem Ashraf (Founder & Admin)',
      email: 'admin@thesolevibe.com',
      phone: '+923452300760',
      passwordHash: hashPassword('SoleVibeAdmin!2026'),
      role: UserRole.ADMIN,
      segment: CustomerSegment.VIP,
      city: 'Lahore',
      address: '1-2, Birdwood Road near Jail Road, Lahore',
      storeCreditPkr: 0,
      notes: 'Primary store owner account.',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@thesolevibe.com' },
    update: {},
    create: {
      name: 'Hamza Raza (Catalog & Ops Manager)',
      email: 'manager@thesolevibe.com',
      phone: '+923004112233',
      passwordHash: hashPassword('SoleVibeMgr!2026'),
      role: UserRole.MANAGER,
      segment: CustomerSegment.REGULAR,
      city: 'Lahore',
    },
  });

  const support = await prisma.user.upsert({
    where: { email: 'support@thesolevibe.com' },
    update: {},
    create: {
      name: 'Ayesha Khan (CRM Support Lead)',
      email: 'support@thesolevibe.com',
      phone: '+923215559900',
      passwordHash: hashPassword('SoleVibeSupport!2026'),
      role: UserRole.SUPPORT,
      segment: CustomerSegment.REGULAR,
      city: 'Lahore',
    },
  });

  const customerVip = await prisma.user.upsert({
    where: { email: 'ali.hassan@example.pk' },
    update: {},
    create: {
      name: 'Ali Hassan',
      email: 'ali.hassan@example.pk',
      phone: '+923331234567',
      passwordHash: hashPassword('Customer!2026'),
      role: UserRole.CUSTOMER,
      segment: CustomerSegment.VIP,
      city: 'Karachi',
      address: 'House 14-B, Clifton Block 5, Karachi',
      storeCreditPkr: 500,
      notes: 'Repeat buyer; prefers EU 42 Brown loafers.',
    },
  });

  const customerRegular = await prisma.user.upsert({
    where: { email: 'usman.malik@example.pk' },
    update: {},
    create: {
      name: 'Usman Malik',
      email: 'usman.malik@example.pk',
      phone: '+923129876543',
      passwordHash: hashPassword('Customer!2026'),
      role: UserRole.CUSTOMER,
      segment: CustomerSegment.REGULAR,
      city: 'Islamabad',
      address: 'Street 7, Sector F-10/3, Islamabad',
      storeCreditPkr: 0,
    },
  });

  // 2. Categories
  const categoryDefs = [
    { name: 'Loafers', slug: 'loafers', description: "Men's leather, tassel, woven & buckle loafers in Pakistan", sortOrder: 1, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg' },
    { name: 'Formal Shoes', slug: 'formal-shoes', description: 'Lace-up & slip-on office and wedding dress shoes', sortOrder: 2, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-2.jpg' },
    { name: 'Peshawari Chappal', slug: 'peshawari-chappal', description: 'Handcrafted genuine leather Peshawari chappals with soft padding', sortOrder: 3, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/New-1-4.jpg' },
    { name: 'Sandals', slug: 'sandals', description: 'Breezy leather strap sandals for warm weather', sortOrder: 4, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04315-1.jpg' },
    { name: 'Slippers', slug: 'slippers', description: 'Everyday cushioned cross-strap slippers', sortOrder: 5, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/04/DSC04321-1.jpg' },
    { name: 'Sneakers', slug: 'sneakers', description: 'Lightweight breathable sneakers for daily city strides', sortOrder: 6, imageUrl: 'https://thesolevibe.com/wp-content/uploads/2025/10/New-1-19.jpg' },
  ];

  const categoryMap: Record<string, string> = {};
  for (const c of categoryDefs) {
    const saved = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: c.sortOrder, imageUrl: c.imageUrl },
      create: c,
    });
    categoryMap[c.slug] = saved.id;
  }

  // 3. Products & Variants
  const productBySku: Record<string, { id: string; name: string; pricePkr: number; costPkr: number }> = {};
  for (const p of REAL_PRODUCTS) {
    const categoryId = categoryMap[p.categorySlug] ?? categoryMap['loafers'];
    const prod = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        categoryId,
        pricePkr: p.pricePkr,
        compareAtPkr: p.compareAtPkr,
        costPkr: p.costPkr,
        badge: p.badge,
        isFeatured: p.isFeatured,
        ratingAvg: p.ratingAvg,
        reviewCount: p.reviewCount,
        imageUrl: p.imageUrl,
        galleryJson: p.galleryJson,
      },
      create: {
        categoryId,
        name: p.name,
        slug: p.slug,
        skuPrefix: p.skuPrefix,
        shortDescription: p.shortDescription,
        description: p.description,
        material: p.material,
        pricePkr: p.pricePkr,
        compareAtPkr: p.compareAtPkr,
        costPkr: p.costPkr,
        badge: p.badge,
        isFeatured: p.isFeatured,
        ratingAvg: p.ratingAvg,
        reviewCount: p.reviewCount,
        imageUrl: p.imageUrl,
        galleryJson: p.galleryJson,
      },
    });
    productBySku[p.skuPrefix] = { id: prod.id, name: prod.name, pricePkr: prod.pricePkr, costPkr: prod.costPkr };

    for (const color of p.colors) {
      for (const size of p.sizes) {
        const variantSku = `${p.skuPrefix}-${color.slice(0, 3).toUpperCase()}-${size}`;
        const stock = size === '42' || size === '41' ? 14 : size === '44' ? 3 : 8;
        await prisma.productVariant.upsert({
          where: { sku: variantSku },
          update: {},
          create: {
            productId: prod.id,
            sku: variantSku,
            color,
            colorHex: COLOR_HEX[color] ?? '#5C3A21',
            size,
            stockQty: stock,
            lowStockThreshold: 3,
          },
        });
      }
    }
  }

  // 4. Dynamic Policies (fixing WordPress boilerplate + exposing full CRM version control)
  const policies = [
    {
      slug: 'return-exchange-policy',
      title: 'Return & Exchange Policy (7 Days)',
      summary: 'Hassle-free 7-day size exchange & return policy with Allow-to-Open parcel inspection before COD payment.',
      contentMarkdown: `## 7-Day Return & Exchange Window
You may request a return or size exchange within **7 calendar days of delivery**.

### Eligibility
- Items must be **unworn, unused, and undamaged**, tried only indoors on a clean surface to keep soles mark-free.
- Returned in the **original shoe box/packaging** with all inserts and tags.
- Accompanied by a valid **Order Number** (e.g. \`SV-...\`).

### Non-Returnable Items
- Shoes showing outdoor wear, creasing, dirt, or alteration.
- Final clearance items marked non-returnable at checkout.
- Opened socks or hygiene insoles.

### Return Shipping Responsibility
- **Defective, damaged, or wrong item/size sent by SoleVibe:** SoleVibe covers return pickup/shipping (report within 24 hours of delivery with photos).
- **Size mismatch or change of mind:** Customer covers return courier shipping.

### Refunds & Exchanges
- **COD Orders:** Refunded via **SoleVibe Store Credit** (instant) or **Bank Transfer** within **2–5 business days** after warehouse inspection.
- **Online / Card Orders:** Refunded to the original payment method.
- Shipping fees and COD handling fees are non-refundable.`,
    },
    {
      slug: 'shipping-cod-policy',
      title: 'Shipping, Delivery & Allow-to-Open COD Policy',
      summary: 'Nationwide 2–5 working day courier delivery across Pakistan with Open-Parcel inspection before paying.',
      contentMarkdown: `## Nationwide Delivery Across Pakistan
- **Dispatch Time:** Orders confirmed before 3:00 PM PKT dispatch the same business day from our Lahore fulfillment hub.
- **Transit Time:** **2–5 working days** nationwide via Trax, TCS, Leopards, or PostEx.
- **Shipping Charges:** Standard flat shipping is **PKR 200**; **FREE shipping** on orders of **PKR 3,500+**.
- **Cash on Delivery (COD):** Available nationwide; standard COD handling fee is **PKR 100** (waived on prepaid bank/card orders).

## Allow to Open Before Payment
**English:** Yes, every SoleVibe parcel includes **Allow to Open** instructions so you can verify style, color, and quality before handing cash to the rider.
**Urdu:** Ji haan, parcel payment se pehle open karke check kiya ja sakta hai. Agar koi masla ho to 7-day return aur exchange ka option bhi available hai.`,
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy & Data Protection Policy',
      summary: 'How SoleVibe collects, protects, and uses customer order, delivery, and CRM support information.',
      contentMarkdown: `## 1. Information We Collect
When you browse, place an order, or submit a return/exchange request on **thesolevibe.com**, we collect only the information required to fulfill your order and provide support:
- **Identity & Contact:** Full name, phone number (for courier & WhatsApp delivery coordination), email address, and shipping street/city.
- **Order & RMA Records:** Items purchased, EU shoe sizes, payment method (COD / Bank Transfer / Online), courier tracking numbers, and return inspection photos if submitted.
- **Technical Security Logs:** Essential session cookies and fraud/RTO-prevention audit records.

## 2. How We Use Your Data
- Dispatching orders and sharing delivery details strictly with contracted Pakistani courier partners (TCS, Trax, Leopards, PostEx).
- Sending order confirmation, tracking links, and 7-day exchange updates via SMS, WhatsApp, or email.
- Managing store credit balances and preventing repeated fraudulent COD refusals.

## 3. Data Retention & Your Rights
You may request access, correction, or deletion of your account data at any time by contacting **support@thesolevibe.com** or WhatsApp **+92 345 2300760**. Statutory financial order records are retained as required by law.`,
    },
    {
      slug: 'faqs',
      title: 'Frequently Asked Questions (FAQs)',
      summary: 'Answers on ordering, sizing (EU 39–44), Allow-to-Open COD inspection, and 7-day exchanges.',
      contentMarkdown: `### Ordering & Changes
- **Can I place my order directly on the website?** Yes—ordering directly online gives you real-time size stock, instant order number tracking, and coupon support.
- **Can I update my delivery address after ordering?** Yes, if your order is still in \`Pending COD Confirm\` or \`Confirmed\` status before dispatch.

### Sizing & Quality
- **What sizes are available?** Most collections cover **EU 39 to 44**. Use the interactive EU/UK/CM Size Guide on any product page.
- **What materials do you use?** Genuine cowhide leather on heritage & classic lines, breathable knit/microfiber on comfort editions, and anti-slip rubber outsoles with cushioned insoles.

### Delivery & Allow to Open
- **Can I open the parcel before paying COD?** Yes! Our riders carry Allow-to-Open authorization.
- **How long does delivery take?** **2–5 working days** nationwide.`,
    },
    {
      slug: 'about-us',
      title: 'About SoleVibe – Walk Your Vibe',
      summary: 'Direct-to-consumer men’s footwear brand crafted in Pakistan with cushioned comfort and fair pricing.',
      contentMarkdown: `## Step Into Comfort. Walk With Confidence.
Started as a local passion project in **Lahore, Pakistan** (1-2 Birdwood Road near Jail Road), **The SoleVibe** delivers stylish, comfort-engineered men's footwear directly to your doorstep without retail markups.

### What Sets Us Apart
1. **Comfort-First Craftsmanship:** Cushioned insoles, breathable linings, and anti-slip outsoles.
2. **Heritage Meets Modern:** From handcrafted Peshawari chappals to executive loafers and everyday slip-ons.
3. **Zero-Risk Shopping:** Nationwide COD with **Allow to Open** parcel verification and **7-Day Size Exchanges**.`,
    },
  ];

  for (const pol of policies) {
    const existing = await prisma.policy.findUnique({ where: { slug: pol.slug } });
    if (!existing) {
      const created = await prisma.policy.create({ data: pol });
      await prisma.policyRevision.create({
        data: {
          policyId: created.id,
          version: 1,
          title: created.title,
          contentMarkdown: created.contentMarkdown,
          changeNote: 'Initial policy baseline imported and upgraded for SoleVibe v2',
          editedById: admin.id,
        },
      });
    }
  }

  // 5. Coupons
  const coupons = [
    { code: 'VIBE10', description: '10% off storewide', discountType: DiscountType.PERCENT, value: 10, minOrderPkr: 2000, maxUses: 1000 },
    { code: 'WELCOME500', description: 'PKR 500 off first order above PKR 3,000', discountType: DiscountType.FIXED, value: 500, minOrderPkr: 3000, maxUses: 500 },
  ];
  for (const cp of coupons) {
    await prisma.coupon.upsert({ where: { code: cp.code }, update: {}, create: cp });
  }

  // 6. Store Settings
  const settings = [
    { key: 'store_name', value: 'SoleVibe', group: 'brand', label: 'Store Name', description: 'Public storefront brand title' },
    { key: 'store_tagline', value: 'Walk Your Vibe — Comfort Footwear Pakistan', group: 'brand', label: 'Tagline', description: 'Hero and metadata subtitle' },
    { key: 'support_email', value: 'support@thesolevibe.com', group: 'contact', label: 'Support Email', description: 'Customer support & RMA email' },
    { key: 'whatsapp_number', value: '+923452300760', group: 'contact', label: 'WhatsApp Number', description: 'Order & sizing WhatsApp desk' },
    { key: 'warehouse_address', value: '1-2, Birdwood Road near Jail Road, Lahore, Pakistan', group: 'contact', label: 'Warehouse Address', description: 'Return & dispatch hub' },
    { key: 'free_shipping_threshold_pkr', value: '3500', group: 'shipping', label: 'Free Shipping Threshold (PKR)', description: 'Subtotal above which shipping is free' },
    { key: 'standard_shipping_fee_pkr', value: '200', group: 'shipping', label: 'Standard Shipping Fee (PKR)', description: 'Flat delivery fee below threshold' },
    { key: 'cod_handling_fee_pkr', value: '100', group: 'shipping', label: 'COD Handling Fee (PKR)', description: 'Fee added for Cash on Delivery orders' },
    { key: 'return_window_days', value: '7', group: 'policy', label: 'Return Window (Days)', description: 'Calendar days after delivery allowed for RMA' },
    { key: 'allow_to_open_enabled', value: 'true', group: 'policy', label: 'Allow to Open Parcel', description: 'Enable open-before-payment COD instruction' },
  ];
  for (const s of settings) {
    await prisma.storeSetting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

  // 7. Sample Orders + RMA + Support Ticket (idempotent)
  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: 'SV-20261201-1001' } });
  if (!existingOrder) {
    const p1 = productBySku['Lo-MTSCS-16'];
    const p2 = productBySku['PC-WL-01'];
    const v1 = await prisma.productVariant.findFirst({ where: { productId: p1.id, size: '42', color: 'Brown' } });
    const v2 = await prisma.productVariant.findFirst({ where: { productId: p2.id, size: '42', color: 'Black' } });

    const o1 = await prisma.order.create({
      data: {
        orderNumber: 'SV-20261201-1001',
        userId: customerVip.id,
        customerName: customerVip.name,
        customerEmail: customerVip.email,
        customerPhone: customerVip.phone!,
        city: 'Karachi',
        address: customerVip.address!,
        paymentMethod: PaymentMethod.COD,
        paymentStatus: PaymentStatus.PAID,
        orderStatus: OrderStatus.DELIVERED,
        courierName: 'Trax',
        trackingNumber: 'TRX-88420911',
        subtotalPkr: p1.pricePkr,
        shippingFeePkr: 0,
        codFeePkr: 100,
        discountPkr: 0,
        totalPkr: p1.pricePkr + 100,
        deliveredAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
        items: {
          create: [
            {
              productId: p1.id,
              variantId: v1?.id,
              productName: p1.name,
              sku: v1?.sku ?? 'Lo-MTSCS-16-BRO-42',
              color: 'Brown',
              size: '42',
              qty: 1,
              unitPricePkr: p1.pricePkr,
              costPkr: p1.costPkr,
            },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        orderNumber: 'SV-20261202-1002',
        userId: customerRegular.id,
        customerName: customerRegular.name,
        customerEmail: customerRegular.email,
        customerPhone: customerRegular.phone!,
        city: 'Islamabad',
        address: customerRegular.address!,
        paymentMethod: PaymentMethod.COD,
        paymentStatus: PaymentStatus.UNPAID,
        orderStatus: OrderStatus.PENDING_COD_CONFIRM,
        subtotalPkr: p2.pricePkr,
        shippingFeePkr: 200,
        codFeePkr: 100,
        discountPkr: 0,
        totalPkr: p2.pricePkr + 300,
        items: {
          create: [
            {
              productId: p2.id,
              variantId: v2?.id,
              productName: p2.name,
              sku: v2?.sku ?? 'PC-WL-01-BLA-42',
              color: 'Black',
              size: '42',
              qty: 1,
              unitPricePkr: p2.pricePkr,
              costPkr: p2.costPkr,
            },
          ],
        },
      },
    });

    await prisma.rmaRequest.create({
      data: {
        rmaNumber: 'RMA-2026-001',
        orderId: o1.id,
        userId: customerVip.id,
        customerPhone: customerVip.phone!,
        requestType: RmaType.EXCHANGE,
        reason: RmaReason.SIZE_FIT,
        requestedSize: '43',
        requestedColor: 'Brown',
        refundMethod: 'store_credit',
        evidenceNote: 'Tried indoors on carpet; need one size up to EU 43.',
        status: RmaStatus.SUBMITTED,
        returnShippingPaidBy: 'customer',
      },
    });

    await prisma.supportTicket.create({
      data: {
        userId: customerRegular.id,
        channel: TicketChannel.WHATSAPP,
        customerName: customerRegular.name,
        contact: customerRegular.phone!,
        subject: 'Confirm Allow-to-Open courier instruction for Islamabad order',
        message: 'Please ensure rider allows opening the box before COD payment.',
        status: TicketStatus.OPEN,
        assignedToId: support.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        actorEmail: admin.email,
        action: 'SEED_INITIALIZED',
        entityType: 'System',
        entityId: 'solevibe-v2',
        details: { products: REAL_PRODUCTS.length, policies: policies.length },
      },
    });
  }

  console.log(`Seeded ${REAL_PRODUCTS.length} products, ${categoryDefs.length} categories, ${policies.length} policies. Manager: ${manager.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
