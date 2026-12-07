# SoleVibe E-Commerce Storefront & Unified CRM

Custom full-stack footwear e-commerce platform and unified CRM built purely with **NestJS + Prisma + PostgreSQL** (backend) and **Next.js App Router + Tailwind CSS + TypeScript** (frontend) — zero WordPress, zero WooCommerce.

## Architecture

- **`backend/` (NestJS 11 + Prisma + PostgreSQL + Swagger)**
  - `auth`: JWT authentication & RBAC (`ADMIN`, `MANAGER`, `SUPPORT`, `WAREHOUSE`, `CUSTOMER`)
  - `catalog`: Categories, Products, color × EU size (`39–44`) SKU variants, stock management, margin tracking
  - `orders`: Transactional checkout, Pakistan COD/Bank/Online payments, coupons, store credit redemption, order tracking, courier dispatch, automatic restock on `CANCELLED`/`RTO`
  - `rma`: Self-service 7-Day Return & Exchange requests, automatic return-shipping responsibility rules (`DEFECTIVE`/`WRONG_ITEM` vs `SIZE_FIT`/`CHANGED_MIND`), store credit issuance
  - `users`: Customer 360 LTV profiles, role assignment, `VIP`/`WHOLESALE`/`FLAGGED_RTO` segmentation, store credit wallet
  - `policies`: Dynamic versioned Policy & CMS engine (`Return & Exchange`, `Shipping & COD`, `Privacy Policy`, `FAQs`, `About Us`) with revision history, store settings, coupons, and omnichannel support tickets
  - `analytics` & `audit`: Live revenue/margin/COD/RTO KPIs, low-stock alerts, immutable audit logs
- **`frontend/` (Next.js 15 App Router + React 19 + Tailwind CSS v4)**
  - Storefront: `/`, `/shop`, `/product/[slug]`, `/checkout`, `/track`, `/policies/[slug]`, `/account`
  - Unified CRM Control Center: `/crm`
  - **Hero carousel** (`frontend/src/components/HeroCarousel.tsx`, branch `feature/hero-carousel-original-ui`):
    original UI preserved; header image section shows multiple scrolling images
    (bundled `public/hero/*.jpg` + live featured catalog), seamless infinite
    loop, auto-advance, prev/next + dots + pause, keyboard/swipe, captions,
    `prefers-reduced-motion`. No other revamp applied.

## Quick Start

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Start NestJS Backend (`http://localhost:4100/api`)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run start:dev
```
Swagger API Docs: `http://localhost:4100/api/docs`

### 3. Start Next.js Frontend (`http://localhost:3100`)
```bash
cd frontend
npm install
npm run dev
```

## Seeded Accounts
- **CRM Admin:** `admin@thesolevibe.com` / `SoleVibeAdmin!2026`
- **Manager:** `manager@thesolevibe.com` / `SoleVibeMgr!2026`
- **Support:** `support@thesolevibe.com` / `SoleVibeSupport!2026`
- **VIP Customer:** `ali.hassan@example.pk` / `Customer!2026`
- **Sample Order for Tracking/RMA:** `SV-20261201-1001` (Phone: `+923331234567`)
- **Coupons:** `VIBE10` (10% off), `WELCOME500` (Rs. 500 off Rs. 3,000+)
