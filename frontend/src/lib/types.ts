export type UserRole = 'ADMIN' | 'MANAGER' | 'SUPPORT' | 'WAREHOUSE' | 'CUSTOMER';
export type CustomerSegment = 'REGULAR' | 'VIP' | 'WHOLESALE' | 'FLAGGED_RTO';
export type PaymentMethod = 'COD' | 'BACS' | 'CARD_ONLINE';
export type OrderStatus =
  | 'PENDING_COD_CONFIRM'
  | 'CONFIRMED'
  | 'PACKED'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RTO';
export type RmaType = 'EXCHANGE' | 'RETURN_REFUND';
export type RmaReason = 'SIZE_FIT' | 'DEFECTIVE' | 'WRONG_ITEM' | 'CHANGED_MIND';
export type RmaStatus =
  | 'SUBMITTED'
  | 'APPROVED'
  | 'IN_TRANSIT'
  | 'INSPECTED'
  | 'COMPLETED'
  | 'REJECTED';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  city?: string | null;
  address?: string | null;
  storeCreditPkr: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  color: string;
  colorHex: string;
  size: string;
  stockQty: number;
  lowStockThreshold: number;
  priceOverridePkr?: number | null;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  category: Category;
  name: string;
  slug: string;
  skuPrefix: string;
  shortDescription: string;
  description: string;
  material: string;
  careTips: string;
  pricePkr: number;
  compareAtPkr?: number | null;
  costPkr: number;
  badge?: string | null;
  isFeatured: boolean;
  isActive: boolean;
  allowToOpen: boolean;
  ratingAvg: number;
  reviewCount: number;
  imageUrl: string;
  galleryJson: string[];
  variants: ProductVariant[];
}

export interface OrderItem {
  id: string;
  productName: string;
  sku: string;
  color: string;
  size: string;
  qty: number;
  unitPricePkr: number;
}

export interface RmaRequest {
  id: string;
  rmaNumber: string;
  orderId: string;
  customerPhone: string;
  requestType: RmaType;
  reason: RmaReason;
  requestedSize?: string | null;
  requestedColor?: string | null;
  refundMethod: string;
  bankDetails?: string | null;
  evidenceNote?: string | null;
  status: RmaStatus;
  returnShippingPaidBy: string;
  adminNotes?: string | null;
  createdAt: string;
  order?: Order;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  orderStatus: OrderStatus;
  courierName?: string | null;
  trackingNumber?: string | null;
  subtotalPkr: number;
  shippingFeePkr: number;
  codFeePkr: number;
  discountPkr: number;
  storeCreditUsedPkr: number;
  totalPkr: number;
  couponCode?: string | null;
  allowToOpen: boolean;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
  rmaRequests?: RmaRequest[];
}

export interface Policy {
  id: string;
  slug: string;
  title: string;
  summary: string;
  contentMarkdown: string;
  version: number;
  isPublished: boolean;
  effectiveDate: string;
  updatedAt: string;
  revisions?: Array<{
    id: string;
    version: number;
    title: string;
    changeNote?: string | null;
    createdAt: string;
    editedBy?: { name: string; email: string } | null;
  }>;
}

export interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: 'PERCENT' | 'FIXED';
  value: number;
  minOrderPkr: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
}

export interface StoreSetting {
  key: string;
  value: string;
  group: string;
  label: string;
  description?: string | null;
}

export interface SupportTicket {
  id: string;
  channel: 'WHATSAPP' | 'EMAIL' | 'WEB' | 'PHONE';
  customerName: string;
  contact: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  resolution?: string | null;
  createdAt: string;
}

export interface CrmUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  segment: CustomerSegment;
  city?: string | null;
  storeCreditPkr: number;
  isActive: boolean;
  notes?: string | null;
  lifetimeValuePkr: number;
  _count: { orders: number; rmaRequests: number; tickets: number };
}
