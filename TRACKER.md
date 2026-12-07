# Build Tracker - SoleVibe

Status key: DONE (written and reviewed), PARTIAL (scaffolded, not complete), TODO, BLOCKED.
Verification key: `code-written` = source files exist; `compiled` = tsc/build passed; `tested` = tests run.

Last updated: 2026-12-02

## Environment
- Node 22.23.5 and npm 10.9.9 are present in the build sandbox.
- Package installs (`npm install`, `npx prisma`) are blocked: the sandbox network is off for package registries. Nothing below is `compiled` or `tested` yet.
- Run `npm install`, `npx prisma validate`, `npm run build` and `npm test` on a machine with network access, then update this file.

## Documents
| Item | Status | Verification |
|---|---|---|
| SRS.md | DONE | reviewed (text) |
| TRD.md | DONE | reviewed (text) |
| ERD.md | DONE | reviewed (text); Mermaid diagram not rendered-checked |

## Backend (NestJS)
| Module | FRs | Status | Verification |
|---|---|---|---|
| Bootstrap (main.ts, AppModule, Swagger) | - | PARTIAL | code-written |
| Auth + RBAC guard/decorator | FR-40, NFR-05 | PARTIAL | code-written |
| Prisma schema (from ERD) | ERD | PARTIAL | code-written; `prisma validate` not run |
| Catalog (products, variants) | FR-01-08, FR-60-64 | TODO | - |
| Inventory and reservations | FR-11, FR-61-62 | TODO | - |
| Cart | FR-10-11, FR-15 | TODO | - |
| Orders, COD, statuses | FR-12-14, FR-16, FR-20-24 | PARTIAL | state machine stub only |
| Payments (COD, bank transfer, gateways) | FR-13 | TODO | - |
| Shipping (courier adapters) | FR-22 | TODO | - |
| Returns / RMA | FR-30-35 | PARTIAL | 7-day rule and return-payer rule stubs |
| Store credit ledger | FR-34 | TODO | - |
| CMS (policies, FAQs, settings) | FR-50-53 | TODO | - |
| Coupons | FR-54 | TODO | - |
| Reports | FR-70 | TODO | - |
| Audit log | FR-80 | TODO | - |

## Frontend (Next.js)
| Area | FRs | Status | Verification |
|---|---|---|---|
| Layout and Tailwind setup | NFR-08 | PARTIAL | code-written |
| Storefront home | - | PARTIAL | placeholder |
| Shop (filters) | FR-01-02 | PARTIAL | placeholder |
| Product page (swatches, size guide) | FR-03-05 | TODO | - |
| Cart and checkout | FR-10-16 | TODO | - |
| Order tracking | FR-23 | PARTIAL | placeholder |
| Returns request | FR-30 | TODO | - |
| Admin CRM dashboard | FR-70 | PARTIAL | placeholder, no role check |
| Admin kanban orders | FR-20-21 | TODO | - |
| Customers 360 | FR-41-43 | TODO | - |
| Policies editor | FR-50-51 | TODO | - |

## Known gaps and risks
- Role checks on `/crm` are placeholders; server-side enforcement is required before any real data is loaded (SRS FR-40, TRD section 6).
- Money fields use integer paisa everywhere; confirm this in every DTO before adding endpoints.
- Courier and payment integrations need credentials and sandbox accounts before work can start.

## Next steps
1. Run install, `prisma validate` and build on a networked machine.
2. Implement catalog and inventory reservation with tests.
3. Implement checkout (COD) end to end, then the admin kanban.
