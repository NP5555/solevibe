---
title: "TRD - Technical Requirements and Design"
subtitle: "Full-Stack E-Commerce Store: NestJS backend, Next.js frontend"
date: "2026-12-02"
---

# 1. Architecture Overview
The system is two deployable applications in one repository, backed by PostgreSQL and Redis. Requirement IDs (FR-, NFR-) refer to the SRS.

| Layer | Technology | Notes |
|---|---|---|
| Backend API | NestJS (TypeScript), REST with Swagger/OpenAPI | Modules per domain; global validation pipe |
| ORM and DB | Prisma with PostgreSQL 16 | Migrations in version control |
| Auth | JWT access tokens (short-lived) and refresh tokens in httpOnly cookies | Passport strategies; OTP login for guests |
| Authorization | NestJS guards and a role decorator (ADMIN, MANAGER, SUPPORT, WAREHOUSE, CUSTOMER) | Enforced in controllers and services |
| Background jobs | BullMQ on Redis | Stock release, AWB sync, webhook retries, notifications |
| Cache | Redis | Catalog cache, cart reservations |
| Storefront | Next.js (App Router), TypeScript, Tailwind CSS | SSR/ISR for catalogue; PWA manifest |
| Admin CRM | Next.js route group `/crm` in the same frontend app | Role-gated layouts |
| Validation | Zod on the frontend; class-validator DTOs on the backend | Shared types via a `packages/shared` workspace |
| Media | S3-compatible bucket with CDN; image resize on upload | Signed upload URLs |
| Search | PostgreSQL full-text and trigram indexes | Revisit at about 10,000 SKUs |
| Observability | Sentry, OpenTelemetry, structured logs | Order and payment dashboards |
| Hosting | Docker images on Render or AWS ECS; managed PostgreSQL and Redis | Separate staging and production |

# 2. Repository Layout
```
solevibe/
  backend/        NestJS app (src/modules/*, prisma/schema.prisma)
  frontend/       Next.js app (app/(store)/*, app/crm/*)
  packages/shared/ shared types, enums, Zod schemas
  infra/          Dockerfiles, compose file, CI workflows
  docs/           SRS, TRD, ERD
```

# 3. Backend Module Design

| Module | Responsibilities | Key FRs |
|---|---|---|
| auth | Login, OTP, refresh, password reset, RBAC | FR-40 |
| users | Customers, staff, addresses, segments, support notes | FR-41-43 |
| catalog | Categories, products, variants, media, reviews, back-in-stock alerts | FR-01-08, FR-60-64 |
| inventory | Stock levels, reservations, low-stock alerts, margin | FR-11, FR-61-62 |
| cart | Cart, reservations, coupon and store credit application | FR-10-11, FR-15 |
| orders | Checkout, statuses, kanban transitions, notes | FR-12-14, FR-16, FR-20-24 |
| payments | COD, bank transfer receipts, gateway adapters and webhooks | FR-13 |
| shipping | Courier adapters (Trax, TCS, Leopards, PostEx), AWB, tracking sync | FR-22 |
| returns | RMA requests, evidence, approval, return shipping rule, exchanges | FR-30-35 |
| credit | Store credit ledger | FR-34 |
| cms | Policies with versioning, FAQs (EN/UR), banners, store settings | FR-50-53 |
| coupons | Coupon rules and usage counting | FR-54 |
| reports | Dashboard metrics and exports | FR-70 |
| audit | Immutable audit log writer and query API | FR-80 |

## 3.1 Key business rules
- **Stock reservation**: on add-to-cart, create a reservation row with a 30-minute expiry. A BullMQ job releases expired reservations. Checkout converts the reservation to a sale and decrements stock in one database transaction.
- **COD fee rule**: fee is looked up by city from a `CodFeeRule` table; unknown cities fall back to a default rule.
- **Return shipping payer**: reason codes `defective` and `wrong_item` set the payer to STORE; `size_fit` and `changed_mind` set it to CUSTOMER. The 7-day window is calculated from `Shipment.deliveredAt`.
- **Store credit**: all changes go through the `StoreCreditLedger` as signed entries; the balance is the sum of entries. Balances are never edited directly.
- **Order status transitions**: a state machine in the orders module rejects invalid transitions (for example, Delivered to Packed).

# 4. API Design
- REST under `/api/v1`, with OpenAPI docs at `/api/docs`.
- Public routes: catalog reads, cart, checkout, order tracking, RMA submission (with rate limiting).
- Customer routes: `/me/*` (orders, addresses, returns, store credit).
- Admin routes: `/admin/*`, guarded by role.
- Webhook routes: `/webhooks/payments/:provider` and `/webhooks/couriers/:provider`, verifying signatures and idempotency keys.
- Pagination: cursor-based for orders and audit logs; offset-based for product lists in the admin.
- Errors: RFC 7807 problem-details JSON.

# 5. Frontend Design
- **Storefront** (App Router): `/`, `/shop`, `/product/[slug]`, `/cart`, `/checkout`, `/track`, `/returns`, `/policies/[slug]`, `/account`.
- **Admin CRM** (`/crm`): dashboard, products and variants, orders kanban, customers, RMA desk, policies, coupons, settings, staff, audit log. Each route checks the role server-side.
- Rendering: catalog and product pages use ISR with on-demand revalidation when catalogue data changes; cart, checkout and admin pages are dynamic.
- State: server state through fetch and React Query; cart state persisted in a cookie plus server reservation.
- Forms: React Hook Form with Zod schemas shared with the backend.

# 6. Security
- Password hashing with argon2id; OTP codes expire in 5 minutes and allow 5 attempts.
- Rate limiting on login, OTP, checkout and RMA endpoints.
- CSRF protection on cookie-authenticated mutations (SameSite=Lax plus a double-submit token).
- Upload validation: MIME sniffing, size limits, and virus scanning for return evidence.
- Webhook signatures verified with HMAC; replay protection through stored event IDs.
- Least privilege for database roles; PII columns encrypted at the application layer where stated in the ERD.
- Dependency scanning and secret scanning in CI.

# 7. Performance and Scalability
- Catalog reads served from Redis with cache keys per category and filter set; invalidated on product change.
- Images served through the CDN in WebP/AVIF, with responsive sizes.
- Database indexes on variant `(productId, size, colour)`, order `(status, createdAt)`, and AWB tracking number.
- Worker processes scale independently of the API.

# 8. Testing Strategy
- Unit tests (Jest) for business rules: COD fee, return payer, store credit, state machine.
- Integration tests (Supertest with a test database) for checkout, RMA and webhooks.
- End-to-end tests (Playwright) for guest checkout, return submission and the kanban flow.
- Load test targets from NFR-02 and NFR-03 before launch.

# 9. Deployment and Operations
- CI on every pull request: lint, typecheck, unit and integration tests, build.
- Staging deploys from `main`; production deploys from a tagged release with a manual approval step.
- Prisma migrations run as a pre-deploy job; destructive changes need a two-step plan.
- Runbooks for: courier webhook failure, payment webhook backlog, stock mismatch, database restore.

# 10. Open Decisions
- Choice of courier as primary (Trax, TCS, Leopards, PostEx) for the first integration.
- Whether gateway payments launch with v1 or after COD is stable.
- Hosting provider: Render (simpler) or AWS ECS (more control).
