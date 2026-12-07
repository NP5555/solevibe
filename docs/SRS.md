---
title: "SRS - Software Requirements Specification"
subtitle: "Full-Stack E-Commerce Store (Men's Footwear, Pakistan) with Admin CRM"
date: "2026-12-02"
---

# 1. Introduction

## 1.1 Purpose
This SRS defines the functional and non-functional requirements for a custom-built online men's footwear store for Pakistan, with a unified admin CRM. It is the reference for product, design, engineering and QA.

## 1.2 Scope
In scope for v1:

- Customer storefront: catalog, size/colour/price filters, product pages, cart, checkout (guest and logged-in), order tracking, self-service return/exchange requests, policy pages, account.
- Admin CRM: products and variants, inventory, customers and segments, orders and COD pipeline, courier tracking, RMA/support desk, policies and CMS, coupons, store settings, audit log.

Out of scope for v1: marketplace seller onboarding, native mobile apps (the storefront is a responsive PWA), multi-warehouse 3PL integrations beyond courier AWB hooks.

## 1.3 Definitions
| Term | Meaning |
|---|---|
| COD | Cash on Delivery; the customer pays the courier on receipt. |
| RTO | Return to Origin; a parcel returned undelivered to the sender. |
| RMA | Return Merchandise Authorization; a return request with an approval decision. |
| AWB | Air Waybill; the courier's tracking number. |
| Variant (SKU) | One size and colour combination of a product. |
| Store credit | Balance issued to a customer instead of a cash refund, usable at checkout. |

## 1.4 References
- Competitor analysis of thesolevibe.com (accompanying PDF).
- TRD (Technical Requirements and Design) and ERD (Entity Relationship Design), delivered with this SRS.

# 2. Overall Description

## 2.1 User classes and roles
| Role | Description |
|---|---|
| CUSTOMER | Logged-in shopper; manages orders, addresses and returns. |
| GUEST | Checks out without an account; can track an order by order number and phone. |
| ADMIN | Full access, including staff accounts, policies and settings. |
| MANAGER | Manages products, variants, prices, media, coupons and reports. |
| SUPPORT | Handles customers, COD confirmations, order edits and RMAs. |
| WAREHOUSE | Packs and dispatches orders, updates stock and courier AWBs. |

## 2.2 Operating environment
- Storefront and admin: modern desktop and mobile browsers (last two versions of Chrome, Edge, Safari, Firefox; Android Chrome; iOS Safari).
- Backend: Node.js LTS, NestJS, PostgreSQL 16, Redis.
- Hosting: containers, served over HTTPS with a CDN for static and media assets.

## 2.3 Assumptions and dependencies
- Courier APIs (Trax, TCS, Leopards, PostEx) provide AWB creation and status webhooks or polling. Where an API is unavailable, the warehouse enters AWBs manually.
- Payment gateways (Safepay, PayFast, Stripe) are optional at launch; COD and bank transfer must work without them.
- SMS/WhatsApp OTP provider is available for phone verification.

# 3. Functional Requirements

## 3.1 Catalog and product browsing
- **FR-01** The system shall list products by category: Loafers, Formal Shoes, Peshawari Chappal, Sandals, Slippers, and Premium Quality (a cross-listing).
- **FR-02** The system shall filter products by EU size (39-44), colour, material, price range and stock availability.
- **FR-03** The system shall show each product with image swatches for colours and a size selector that disables out-of-stock sizes.
- **FR-04** The system shall display an interactive EU/UK/CM size guide on every product page.
- **FR-05** The system shall show sale and regular price, and the discount percentage.
- **FR-06** The system shall show customer reviews and an average rating per product.
- **FR-07** A customer shall be able to request a back-in-stock alert for an out-of-stock variant.
- **FR-08** The system shall hide categories that contain no published products in navigation.

## 3.2 Cart and checkout
- **FR-10** Guests and logged-in customers shall be able to add variants to a cart and change quantities.
- **FR-11** The cart shall reserve stock for 30 minutes; expired reservations are released automatically.
- **FR-12** Checkout shall collect contact details, a delivery address and a city. The city selects the COD fee rule and courier options.
- **FR-13** The system shall offer Cash on Delivery, Bank Transfer (with receipt upload), and online payments through configured gateways.
- **FR-14** COD orders shall optionally require OTP or WhatsApp confirmation before dispatch.
- **FR-15** The system shall apply coupons and store credit at checkout, subject to validity rules.
- **FR-16** The system shall display the "Allow to Open" parcel inspection notice before the customer confirms COD.

## 3.3 Orders, COD and shipping
- **FR-20** Each order shall move through the statuses: Pending COD Confirm, Confirmed, Packed, Dispatched, Delivered, Returned to Origin (RTO), Cancelled.
- **FR-21** Support and warehouse staff shall change order status from the admin kanban board, and every change shall be written to the audit log.
- **FR-22** The system shall create or record a courier AWB and store the courier name, tracking number and latest status.
- **FR-23** A customer or guest shall track an order by order number plus phone number.
- **FR-24** The system shall flag a customer whose COD orders are refused or returned repeatedly, and show the flag to support staff.

## 3.4 Returns and exchanges (RMA)
- **FR-30** A customer shall submit a return or exchange request within 7 days of delivery, using the order number, the items and photo or video evidence.
- **FR-31** The system shall reject requests outside the 7-day window or for items already returned.
- **FR-32** Support staff shall approve or reject requests; approval generates return instructions and a return AWB.
- **FR-33** Return shipping payer shall follow the rule: defective or wrong item = store pays; size fit or changed mind = customer pays.
- **FR-34** Refunds shall be issued as store credit or bank transfer, recorded in the store credit ledger.
- **FR-35** Exchanges shall create a new order for the replacement size or colour.

## 3.5 Customers and CRM
- **FR-40** Admins shall manage staff accounts and assign one role per staff member.
- **FR-41** The system shall show a customer 360 profile: order history, lifetime value (LTV), returns, store credit balance, segments and support notes.
- **FR-42** Customers shall be grouped into segments: VIP, Regular, Wholesale, and Flagged (RTO risk). Segments may be assigned manually or by rule.
- **FR-43** Staff shall add internal support notes to customers and orders.

## 3.6 Policies, content and settings
- **FR-50** Admins shall edit policies (Return & Exchange, Privacy Policy, Shipping & COD, FAQs, About) in a versioned editor.
- **FR-51** Each policy publish shall record an effective date and keep the previous version.
- **FR-52** The storefront shall support Urdu and English content for FAQs.
- **FR-53** Admins shall manage store settings: contact details, COD fee rules by city, delivery times, and homepage banners.
- **FR-54** Admins shall create coupons with code, percentage or fixed value, validity period, usage limit and minimum order value.

## 3.7 Inventory and product management
- **FR-60** Merchandisers shall create products with variants (size x colour), each with its own SKU, stock count, cost price and sale price.
- **FR-61** The system shall show cost-versus-sale margin per variant.
- **FR-62** The system shall alert staff when a variant's stock falls below its threshold.
- **FR-63** Staff shall import and export products and variants as CSV.
- **FR-64** Media shall be managed in a central library with image compression and alt text.

## 3.8 Reporting
- **FR-70** The dashboard shall show orders by status, COD confirmation rate, RTO rate, return rate, and revenue for a chosen period.

## 3.9 Audit and security
- **FR-80** All admin actions that change orders, prices, stock, policies or roles shall be recorded in an audit log with user, time and before/after values.

# 4. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Performance | Catalog and product pages shall reach first contentful paint in under 2.0 s on a mid-range Android device on 4G. |
| NFR-02 | Performance | API responses for catalog reads shall be under 300 ms at p95. |
| NFR-03 | Scalability | The platform shall support 500 concurrent shoppers and 10,000 SKUs without architecture change. |
| NFR-04 | Availability | Production uptime shall be 99.5% monthly, excluding planned maintenance. |
| NFR-05 | Security | Passwords hashed with bcrypt or argon2; sessions in httpOnly cookies; RBAC enforced on every API route. |
| NFR-06 | Security | All traffic over HTTPS; secrets in a managed secret store, never in source control. |
| NFR-07 | Privacy | Customer personal data shall be encrypted at rest; a privacy policy must describe COD, CRM and data retention practices. |
| NFR-08 | Accessibility | Storefront shall meet WCAG 2.1 AA for colour contrast, keyboard navigation and form labels. |
| NFR-09 | Localisation | Currency in PKR with thousand separators; dates in Asia/Karachi time; Urdu and English content. |
| NFR-10 | Backups | Daily database backups kept 30 days; restore tested quarterly. |
| NFR-11 | Maintainability | Backend and frontend written in TypeScript with lint and unit-test gates in CI. |
| NFR-12 | Observability | Errors reported to an error tracker; order and payment events logged as structured JSON. |

# 5. External Interface Requirements
- **Courier APIs**: create AWB, fetch status, receive webhooks.
- **Payment gateways**: create payment intent, receive signed webhooks, verify signatures.
- **OTP provider**: send and verify one-time codes via SMS or WhatsApp.
- **Email provider**: transactional email for order and return updates.
- **Analytics**: GA4 and Google Tag Manager on the storefront.

# 6. Acceptance Criteria (summary)
- A guest can complete a COD checkout for a 39-44 size variant and see a tracking number after dispatch.
- A customer can submit a return within 7 days; support can approve it; store credit appears in the ledger.
- A staff member with the SUPPORT role cannot change prices or access policy editing.
- A policy edit creates a new version with an effective date; the old version remains retrievable.
- A variant falling below its stock threshold triggers a low-stock alert.
