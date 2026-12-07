---
title: "ERD - Entity Relationship Design"
subtitle: "Full-Stack E-Commerce Store: PostgreSQL data model for Prisma"
date: "2026-12-02"
---

# 1. Conventions
- Primary keys: `id` as UUID v7 (time-ordered).
- Every table has `createdAt` and `updatedAt`. Soft-deletable tables have `deletedAt`.
- Money is stored in integer paisa (`Int`, PKR x 100) to avoid floating-point errors.
- Enums: `Role`, `OrderStatus`, `PaymentMethod`, `PaymentStatus`, `ShipmentStatus`, `ReturnStatus`, `ReturnReason`, `ReturnPayer`, `PolicyType`, `CustomerSegment`.
- Encrypted-at-rest fields are marked **(enc)**.

# 2. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ADDRESS : has
    USER ||--o{ ORDER : places
    USER ||--o{ CART : owns
    USER ||--o{ REVIEW : writes
    USER ||--o{ SUPPORT_NOTE : "written about"
    USER ||--o{ STORE_CREDIT_ENTRY : holds
    USER ||--o{ AUDIT_LOG : "acts in"
    CATEGORY ||--o{ PRODUCT : groups
    PRODUCT ||--o{ VARIANT : has
    PRODUCT ||--o{ PRODUCT_IMAGE : shows
    PRODUCT ||--o{ REVIEW : receives
    PRODUCT }o--o{ CATEGORY : "cross-listed"
    VARIANT ||--o{ STOCK_RESERVATION : "reserved by"
    VARIANT ||--o{ ORDER_ITEM : "sold as"
    VARIANT ||--o{ RETURN_ITEM : "returned as"
    CART ||--o{ CART_ITEM : contains
    CART_ITEM }o--|| VARIANT : "refers to"
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : settled_by
    ORDER ||--o| SHIPMENT : shipped_as
    ORDER ||--o{ RETURN_REQUEST : "may have"
    ORDER ||--o{ SUPPORT_NOTE : "noted on"
    ORDER }o--o| COUPON : "uses"
    RETURN_REQUEST ||--|{ RETURN_ITEM : contains
    RETURN_REQUEST ||--o{ RETURN_EVIDENCE : "supported by"
    RETURN_REQUEST ||--o| SHIPMENT : "returned via"
    POLICY ||--|{ POLICY_VERSION : versions
    COD_FEE_RULE }o--|| CITY : "applies to"
```

# 3. Entity Definitions

## 3.1 Identity and customers

**User**: one table for customers and staff.

| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| email | text, unique, nullable | Optional for guests |
| phone | text, unique (enc) | Used for OTP and COD confirmation |
| passwordHash | text, nullable | Null for OTP-only customers |
| fullName | text | |
| role | Role enum | CUSTOMER, GUEST, ADMIN, MANAGER, SUPPORT, WAREHOUSE |
| segment | CustomerSegment enum | VIP, REGULAR, WHOLESALE, FLAGGED_RTO |
| codRefusalCount | int | Incremented on refused COD deliveries |
| isActive | bool | |

**Address**: `id`, `userId` (nullable for guest orders), `line1` (enc), `line2`, `city`, `province`, `postalCode`, `isDefault`.

**SupportNote**: `id`, `userId` (nullable), `orderId` (nullable), `authorId`, `body`, `visibility` (INTERNAL).

## 3.2 Catalogue

**Category**: `id`, `slug` (unique), `nameEn`, `nameUr`, `parentId` (nullable), `position`, `isPublished`.

**Product**: `id`, `slug` (unique), `name`, `description`, `material`, `brand`, `isPublished`, `salePriceDefault`, `regularPriceDefault`, `seoTitle`, `seoDescription`.

**ProductCategory** (join table for cross-listing): `productId`, `categoryId`; composite PK.

**Variant**: one size x colour SKU.

| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| productId | FK | |
| sku | text, unique | |
| sizeEu | int | 39-44 |
| colour | text | |
| costPaisa | int | Used for margin |
| salePaisa | int | |
| regularPaisa | int | |
| stockOnHand | int | Never negative (check constraint) |
| lowStockThreshold | int | |

Unique constraint on `(productId, sizeEu, colour)`.

**ProductImage**: `id`, `productId`, `variantId` (nullable, for colour swatches), `url`, `altText`, `position`.

**Review**: `id`, `productId`, `userId`, `rating` (1-5), `body`, `isApproved`.

**BackInStockAlert**: `id`, `variantId`, `email` or `phone`, `notifiedAt`.

## 3.3 Cart and reservations

**Cart**: `id`, `userId` (nullable), `sessionToken` (unique), `couponId` (nullable).

**CartItem**: `id`, `cartId`, `variantId`, `quantity`. Unique on `(cartId, variantId)`.

**StockReservation**: `id`, `variantId`, `cartId`, `quantity`, `expiresAt`, `status` (ACTIVE, CONVERTED, RELEASED). Index on `(status, expiresAt)` for the release job.

## 3.4 Orders and payments

**Order**

| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| orderNumber | text, unique | Human-readable, e.g. SV-240001 |
| userId | FK, nullable | Null for guests |
| status | OrderStatus enum | PENDING_COD_CONFIRM, CONFIRMED, PACKED, DISPATCHED, DELIVERED, RTO, CANCELLED |
| contactPhone | text (enc) | |
| contactEmail | text, nullable | |
| shippingAddressSnapshot | jsonb (enc) | Snapshot at order time |
| city | text | Drives COD fee |
| subtotalPaisa, codFeePaisa, discountPaisa, creditAppliedPaisa, totalPaisa | int | |
| couponId | FK, nullable | |
| allowToOpenNoticeAcceptedAt | timestamp | Proof of notice shown |
| codConfirmedAt | timestamp, nullable | |

Index on `(status, createdAt)`; index on `orderNumber`.

**OrderItem**: `id`, `orderId`, `variantId`, `skuSnapshot`, `nameSnapshot`, `sizeSnapshot`, `colourSnapshot`, `unitPricePaisa`, `quantity`, `lineTotalPaisa`. Snapshots keep history correct if the catalogue changes.

**Payment**: `id`, `orderId`, `method` (COD, BANK_TRANSFER, SAFEPAY, PAYFAST, STRIPE), `status` (PENDING, RECEIVED, FAILED, REFUNDED), `amountPaisa`, `providerRef`, `receiptUrl` (for bank transfer), `providerEventId` (unique, for webhook idempotency).

**OrderStatusHistory**: `id`, `orderId`, `fromStatus`, `toStatus`, `actorId`, `note`, `createdAt`.

## 3.5 Shipping

**Shipment**

| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| orderId | FK, nullable | Set for outbound shipments |
| returnRequestId | FK, nullable | Set for return shipments |
| courier | enum | TRAX, TCS, LEOPARDS, POSTEX, MANUAL |
| awb | text, unique per courier | Tracking number |
| status | ShipmentStatus enum | CREATED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, RETURNED, FAILED |
| allowToOpen | bool | Parcel flagged for inspection |
| dispatchedAt, deliveredAt | timestamp, nullable | `deliveredAt` starts the 7-day return window |

Constraint: exactly one of `orderId` or `returnRequestId` is set.

**CodFeeRule**: `id`, `city` (unique), `feePaisa`, `isActive`. Default rule uses city `DEFAULT`.

## 3.6 Returns and store credit

**ReturnRequest**

| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| orderId | FK | |
| userId | FK | |
| type | RETURN or EXCHANGE | |
| status | ReturnStatus enum | SUBMITTED, APPROVED, REJECTED, RETURN_IN_TRANSIT, RECEIVED, REFUNDED, EXCHANGE_SHIPPED, CLOSED |
| reasonCode | ReturnReason enum | DEFECTIVE, WRONG_ITEM, SIZE_FIT, CHANGED_MIND |
| payer | ReturnPayer enum | STORE or CUSTOMER, set from reasonCode |
| requestedAt | timestamp | Must be within 7 days of `deliveredAt` |
| decisionById | FK, nullable | Support staff |
| refundMethod | STORE_CREDIT or BANK_TRANSFER | |

**ReturnItem**: `id`, `returnRequestId`, `orderItemId`, `quantity`, `condition` (UNWORN_BOXED, USED, DEFECTIVE).

**ReturnEvidence**: `id`, `returnRequestId`, `url`, `mimeType`, `kind` (PHOTO, VIDEO), `uploadedAt`, `scanStatus`.

**StoreCreditEntry** (append-only ledger): `id`, `userId`, `amountPaisa` (signed), `reason` (REFUND, MANUAL_ADJUSTMENT, SPENT_ON_ORDER), `orderId` (nullable), `returnRequestId` (nullable), `createdBy`, `createdAt`. Balance = sum of amounts.

## 3.7 Coupons, CMS and settings

**Coupon**: `id`, `code` (unique), `type` (PERCENT, FIXED), `value`, `minOrderPaisa`, `usageLimit`, `usedCount`, `validFrom`, `validUntil`, `isActive`.

**Policy**: `id`, `type` (RETURN_EXCHANGE, PRIVACY, SHIPPING_COD, FAQ, ABOUT), `title`.

**PolicyVersion**: `id`, `policyId`, `versionNumber`, `bodyEn`, `bodyUr`, `effectiveFrom`, `publishedById`, `createdAt`. Unique on `(policyId, versionNumber)`. The current version is the latest with `effectiveFrom <= now()`.

**StoreSetting**: `key` (PK), `valueJson`, `updatedById`, `updatedAt`.

**Banner**: `id`, `titleEn`, `titleUr`, `imageUrl`, `linkUrl`, `position`, `isActive`.

## 3.8 Audit

**AuditLog** (append-only): `id`, `actorId`, `action` (for example, ORDER_STATUS_CHANGED, PRICE_UPDATED, ROLE_CHANGED), `entityType`, `entityId`, `beforeJson`, `afterJson`, `ip`, `createdAt`. Index on `(entityType, entityId)` and `createdAt`. Application role has INSERT and SELECT only.

# 4. Key Relationships and Integrity Rules
- An order's items keep snapshot price and name; catalogue changes never rewrite history.
- `stockOnHand` is decremented in the same transaction that converts a reservation to an order item; a check constraint prevents negative stock.
- A return item can only reference an order item from an order that was DELIVERED, and the sum of returned quantities cannot exceed the purchased quantity.
- Store credit balances are derived from `StoreCreditEntry`; there is no balance column to edit.
- Deleting a user soft-deletes the row; orders and audit logs keep the reference.

# 5. Indexes Summary

| Table | Index | Purpose |
|---|---|---|
| Variant | (productId, sizeEu, colour) unique | Variant lookup and size filters |
| Product | slug unique | Product pages |
| Order | (status, createdAt) | Kanban and dashboard |
| Order | orderNumber unique | Guest tracking |
| Shipment | (courier, awb) unique | Webhook matching |
| Payment | providerEventId unique | Webhook idempotency |
| StockReservation | (status, expiresAt) | Release job |
| ReturnRequest | (orderId), (status) | Support queue |
| AuditLog | (entityType, entityId), createdAt | Investigations |

# 6. Prisma Notes
- Enums mapped with `@map` to lowercase snake_case in PostgreSQL.
- Encrypted fields use a Prisma middleware or a service-layer encrypt/decrypt helper with keys from the secret store.
- Seed script loads the 24 products and categories from the competitor catalogue as a starting dataset.
